const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const http = require("http");

let mainWindow;
let mailpitProcess = null;
let isMailpitRunning = false;

const MAILPIT_HTTP_PORT = 8025;
const MAILPIT_SMTP_PORT = 1025;

function getMailpitPath() {
  const isDev = !app.isPackaged;
  if (isDev) {
    return path.join(__dirname, "mailpit", "mailpit.exe");
  }
  return path.join(process.resourcesPath, "mailpit", "mailpit.exe");
}

function checkMailpitReady() {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${MAILPIT_HTTP_PORT}/`, (res) => {
      resolve(
        res.statusCode === 200 ||
          res.statusCode === 301 ||
          res.statusCode === 302,
      );
    });
    req.on("error", () => resolve(false));
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForMailpit(maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i++) {
    const ready = await checkMailpitReady();
    if (ready) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function sendStatus(status, message) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("mailpit:status-change", { status, message });
  }
}

async function startMailpit() {
  if (mailpitProcess) {
    sendStatus("running", "Mailpit is already running");
    return;
  }

  const mailpitPath = getMailpitPath();

  sendStatus("starting", "Starting Mailpit service...");

  try {
    mailpitProcess = spawn(
      mailpitPath,
      [
        "--listen",
        `0.0.0.0:${MAILPIT_HTTP_PORT}`,
        "--smtp",
        `0.0.0.0:${MAILPIT_SMTP_PORT}`,
      ],
      {
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    mailpitProcess.stdout.on("data", (data) => {
      console.log(`[Mailpit] ${data.toString().trim()}`);
    });

    mailpitProcess.stderr.on("data", (data) => {
      console.error(`[Mailpit ERR] ${data.toString().trim()}`);
    });

    mailpitProcess.on("error", (err) => {
      console.error("Failed to start Mailpit:", err);
      mailpitProcess = null;
      isMailpitRunning = false;
      sendStatus("error", `Failed to start: ${err.message}`);
    });

    mailpitProcess.on("exit", (code) => {
      console.log(`Mailpit exited with code ${code}`);
      mailpitProcess = null;
      isMailpitRunning = false;
      sendStatus("stopped", "Mailpit service stopped");
    });

    const ready = await waitForMailpit();
    if (ready) {
      isMailpitRunning = true;
      sendStatus(
        "running",
        `SMTP: ${MAILPIT_SMTP_PORT} | HTTP: ${MAILPIT_HTTP_PORT}`,
      );
    } else {
      sendStatus("error", "Mailpit started but UI not responding");
    }
  } catch (err) {
    sendStatus("error", `Failed to start Mailpit: ${err.message}`);
  }
}

function stopMailpit() {
  if (!mailpitProcess) {
    sendStatus("stopped", "Mailpit is not running");
    return;
  }

  sendStatus("stopping", "Stopping Mailpit service...");

  try {
    mailpitProcess.kill("SIGTERM");
    // Force kill after 3 seconds if still running
    setTimeout(() => {
      if (mailpitProcess) {
        mailpitProcess.kill("SIGKILL");
        mailpitProcess = null;
        isMailpitRunning = false;
        sendStatus("stopped", "Mailpit service force-stopped");
      }
    }, 3000);
  } catch (err) {
    console.error("Error stopping Mailpit:", err);
    mailpitProcess = null;
    isMailpitRunning = false;
    sendStatus("stopped", "Mailpit service stopped");
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: "#0f0f1a",
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: "#0f0f1a",
      symbolColor: "#a78bfa",
      height: 36,
    },
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      webviewTag: true,
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadFile("index.html");

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.handle("mailpit:start", async () => {
  await startMailpit();
  return isMailpitRunning;
});

ipcMain.handle("mailpit:stop", () => {
  stopMailpit();
  return true;
});

ipcMain.handle("mailpit:status", () => {
  return {
    running: isMailpitRunning,
    httpPort: MAILPIT_HTTP_PORT,
    smtpPort: MAILPIT_SMTP_PORT,
  };
});

app.whenReady().then(async () => {
  createWindow();
  // Auto-start Mailpit when app opens
  await startMailpit();
});

app.on("window-all-closed", () => {
  stopMailpit();
  app.quit();
});

app.on("before-quit", () => {
  stopMailpit();
});
