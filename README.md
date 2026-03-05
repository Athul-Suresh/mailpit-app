# ✉️ Mailpit Desktop

A sleek Windows desktop application that wraps the [Mailpit](https://github.com/axllent/mailpit) email testing service into a self-contained Electron app. No separate install needed — just launch and go.

![Electron](https://img.shields.io/badge/Electron-40-47848F?logo=electron&logoColor=white)
![Mailpit](https://img.shields.io/badge/Mailpit-1.29-7c3aed)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-green)

---

## ✨ Features

- **Auto-start** — Mailpit service launches automatically when you open the app
- **Embedded web UI** — Full Mailpit inbox interface inside the app window
- **Start / Stop controls** — Manage the service lifecycle from the toolbar
- **Live status indicator** — Green (running), yellow (starting/stopping), red (stopped/error)
- **Port badges** — See SMTP (1025) and HTTP (8025) ports at a glance
- **Self-contained** — Mailpit binary is bundled, no external dependencies

---

## 📥 Installation

### Option 1: Download the Installer

1. Go to the [Releases](../../releases) page
2. Download `Mailpit Desktop Setup x.x.x.exe`
3. Run the installer — choose your install location and shortcut preferences
4. Launch **Mailpit Desktop** from your desktop or Start Menu

### Option 2: Build from Source

**Prerequisites:** [Node.js](https://nodejs.org/) (v18+)

```bash
# Clone the repo
git clone https://github.com/athul-suresh/mailpit-app.git
cd mailpit-app

# Install dependencies
npm install

# Run in development mode
npm start

# Build the installer
npm run build
```

The installer will be generated in the `dist/` folder.

---

## 🚀 Usage

1. **Launch the app** — Mailpit starts automatically
2. **Wait for green** — The status dot turns green when the service is ready
3. **Use the inbox** — The Mailpit web UI loads inside the app
4. **Send test emails** — Point your app's SMTP to `localhost:1025`
5. **Stop / Restart** — Use the toolbar buttons as needed

### SMTP Configuration

Configure your application to send emails through Mailpit:

| Setting            | Value       |
| ------------------ | ----------- |
| **SMTP Host**      | `localhost` |
| **SMTP Port**      | `1025`      |
| **Encryption**     | None        |
| **Authentication** | None        |

All emails sent to this SMTP server will appear in the Mailpit inbox.

---

## 🏗️ Project Structure

```
mailpit-app/
├── main.js          # Electron main process — spawns & manages Mailpit
├── preload.js       # IPC bridge (contextBridge)
├── index.html       # App shell — toolbar, splash, webview
├── styles.css       # Dark glassmorphism theme
├── renderer.js      # UI state management
├── package.json     # Config, scripts, build settings
├── mailpit/
│   └── mailpit.exe  # Bundled Mailpit binary
└── assets/
    ├── icon.png     # App icon (source)
    └── icon.ico     # App icon (Windows)
```

---

## 🛠️ Development

```bash
# Run the app in dev mode
npm start

# Build Windows installer (NSIS)
npm run build
```

---

## 📜 License

ISC

---

## 🙏 Credits

- [Mailpit](https://github.com/axllent/mailpit) by [axllent](https://github.com/axllent) — the email testing tool powering this app
- Built with [Electron](https://www.electronjs.org/)
