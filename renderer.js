const statusDot = document.getElementById("statusDot");
const statusLabel = document.getElementById("statusLabel");
const btnStart = document.getElementById("btnStart");
const btnStop = document.getElementById("btnStop");
const portBadges = document.getElementById("portBadges");
const splash = document.getElementById("splash");
const splashSubtitle = document.getElementById("splashSubtitle");
const splashSpinner = document.getElementById("splashSpinner");
const mailpitView = document.getElementById("mailpitView");

const MAILPIT_URL = "http://localhost:8025";

function updateUI(status, message) {
  // Reset dot classes
  statusDot.className = "status-dot";

  switch (status) {
    case "running":
      statusDot.classList.add("running");
      statusLabel.textContent = message || "Running";
      btnStart.disabled = true;
      btnStop.disabled = false;
      portBadges.style.display = "flex";

      // Show webview, hide splash
      mailpitView.src = MAILPIT_URL;
      mailpitView.style.visibility = "visible";
      splash.classList.add("hidden");
      break;

    case "starting":
      statusDot.classList.add("starting");
      statusLabel.textContent = message || "Starting...";
      btnStart.disabled = true;
      btnStop.disabled = true;
      portBadges.style.display = "none";

      // Show splash
      splash.classList.remove("hidden");
      splashSubtitle.textContent =
        message || "Starting email testing service...";
      splashSpinner.style.display = "block";
      break;

    case "stopping":
      statusDot.classList.add("stopping");
      statusLabel.textContent = message || "Stopping...";
      btnStart.disabled = true;
      btnStop.disabled = true;
      break;

    case "stopped":
      statusLabel.textContent = message || "Stopped";
      btnStart.disabled = false;
      btnStop.disabled = true;
      portBadges.style.display = "none";

      // Hide webview, show splash
      mailpitView.style.visibility = "hidden";
      mailpitView.src = "about:blank";
      splash.classList.remove("hidden");
      splashSubtitle.textContent = "Service is stopped. Click Start to begin.";
      splashSpinner.style.display = "none";
      break;

    case "error":
      statusDot.classList.add("error");
      statusLabel.textContent = message || "Error";
      btnStart.disabled = false;
      btnStop.disabled = true;
      portBadges.style.display = "none";

      splash.classList.remove("hidden");
      splashSubtitle.textContent = message || "An error occurred";
      splashSpinner.style.display = "none";
      break;
  }
}

// Listen for status changes from main process
window.mailpitAPI.onStatusChange((data) => {
  updateUI(data.status, data.message);
});

// Button handlers
btnStart.addEventListener("click", async () => {
  btnStart.disabled = true;
  await window.mailpitAPI.start();
});

btnStop.addEventListener("click", async () => {
  btnStop.disabled = true;
  await window.mailpitAPI.stop();
});

// Webview error handling
mailpitView.addEventListener("did-fail-load", (e) => {
  console.log("Webview load failed:", e.errorDescription);
});

// Initial state
updateUI("starting", "Initializing Mailpit service...");
