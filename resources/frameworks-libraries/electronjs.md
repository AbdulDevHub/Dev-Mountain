---
id: electronjs
title: Electron.js
sidebar_label: Electron.js
description: "An Electron refresher in plain words: the main process, windows, the preload bridge, staying safe, and turning it into an installer."
tags: [electron, desktop, nodejs, javascript]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Electron turns a web page into a desktop app. It packs a browser and Node.js together, so your HTML can also open files, show menus and sit in the taskbar. VS Code, Slack and Discord are made with it.

Something not working? Go to [When It Breaks](#5-when-it-breaks).

<Nest
  caption="Like a bank: customers at the counter, a teller's window, and staff with the keys."
  boxes={[
    { label: "Your app", row: true, inside: [
      { label: "Renderer: the customer", note: "Your web page. Can't touch the computer" },
      { label: "Preload: the teller's window", note: "The few things a page may ask for", on: true },
      { label: "Main: the staff", note: "Node.js. Files, menus, windows" },
    ] },
  ]}
/>

## If You Only Remember Five Things

1. **Main** runs the app and can touch the computer, and there's only one.
2. **The renderer** is the web page in each window, and it's locked in on purpose.
3. **The preload** is the small, safe bridge between them.
4. **Never turn on `nodeIntegration`** to make an error go away. Add a function to the preload instead.
5. **Don't trust what a page sends you,** so check it in main.

## 1. A Tiny App

<div className="lead">

You need three scripts and a page. This app opens a file picker when you click a button.

</div>

**Main** makes the window, and answers when the page asks for a file:

```js
// main.js: the staff
const {
  app, BrowserWindow, dialog, ipcMain,
} = require("electron");
const path = require("node:path");

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });
  win.loadFile("index.html");
}

ipcMain.handle("open-file", async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ["openFile"],
  });
  return canceled ? null : filePaths[0];
});

app.whenReady().then(() => {
  createWindow();
  // Mac: clicking the dock icon
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Mac apps stay open
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
```

**The preload** gives the page one function, and nothing else:

```js
// preload.js: the teller's window
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  openFile: () => ipcRenderer.invoke("open-file"),
});
```

**The page** calls that function:

```js
// renderer.js: the customer, loaded by index.html
const button = document.getElementById("open");

button.addEventListener("click", async () => {
  const file = await window.api.openFile();
  console.log(file);
});
```

## 2. How the Two Sides Talk

<div className="lead">

The page and main are separate programs, so they send each other messages. This is called **IPC**.

</div>

<Flow
  caption="The same path every time: page, bridge, main, and back."
  play
  loop="The answer comes back the same way"
  steps={[
    { title: "Page asks", note: "window.api.openFile()" },
    { title: "Preload passes it on", note: "ipcRenderer.invoke" },
    { title: "Main does it", note: "ipcMain.handle" },
  ]}
/>

<Choose
  caption="The first one covers most cases."
  rows={[
    { when: "The page wants an answer", pick: "invoke and handle" },
    { when: "The page just tells main something", pick: "send and on" },
    { when: "Main tells the page something", pick: "webContents.send and on", why: "Such as \"the download finished\"" },
  ]}
/>

## 3. Staying Safe

<div className="lead">

If a bad script gets into your page, it can do whatever your page can do. So give the page very little.

</div>

<Compare
  caption="The defaults are already safe. Most trouble comes from switching them off."
  items={[
    { level: "bad", title: "The whole toolbox", text: "exposeInMainWorld(\"ipc\",\n  ipcRenderer)", note: "The page can send anything" },
    { level: "good", title: "One small job", text: "exposeInMainWorld(\"api\", {\n  openFile: () => ...\n})", note: "It can only do this" },
  ]}
/>

- **Leave the defaults alone:** `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false` and `webSecurity: true`.
- **Check every message in main,** as if a stranger sent it. A page that can say "delete this path" can delete any path.
- **Check who sent it too,** with `event.senderFrame.url`, if your app ever shows other people's pages.
- **Add a Content-Security-Policy** to your page, so only your own scripts run.
- **Update Electron often,** because it contains a whole browser, and browsers get security fixes all the time.

### Open Outside Links in the Real Browser

Otherwise a stranger's page loads in your window and gets your `window.api`:

```js
// add this in main.js, after making the window
const { shell } = require("electron");

win.webContents.setWindowOpenHandler(({ url }) => {
  if (url.startsWith("https://")) shell.openExternal(url);
  return { action: "deny" };  // no new windows inside the app
});

win.webContents.on("will-navigate", (event) => {
  event.preventDefault();     // don't leave our page
  if (event.url.startsWith("https://")) {
    shell.openExternal(event.url);
  }
});
```

## 4. Is It the Right Tool?

<div className="lead">

Electron is easy if you know the web. The price is size and memory, because every app brings its own browser.

</div>

<Choose
  caption="Match your situation."
  rows={[
    { when: "You know web, and want Windows, Mac and Linux", pick: "Electron" },
    { when: "The app must be tiny", pick: [{ name: "Tauri", to: "https://tauri.app/" }], why: "Uses the browser already on the computer. Its backend is in Rust" },
    { when: "It doesn't need files, menus or the taskbar", pick: "A normal website", why: "People can still install it as a PWA" },
  ]}
/>

## 5. When It Breaks

<div className="lead">

Most problems come from code on the wrong side of the bridge, or from paths that change once the app is packaged.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "\"require is not defined\" in the page", pick: "Move that code to main, and add a bridge function" },
    { when: "window.api is undefined", pick: "Check the preload path, and its console errors" },
    { when: "Preload can't load a package", pick: "Bundle it", why: "A sandboxed preload can only require electron and a few others" },
    { when: "Works in development, not once packaged", pick: "Check your file paths", why: "Your files are now inside one file, app.asar" },
    { when: "Saving next to the app fails", pick: "Save in app.getPath(\"userData\")" },
    { when: "\"compiled against a different Node.js version\"", pick: "Run @electron/rebuild", why: "Happens with packages like better-sqlite3" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which part can read files: main or renderer?", answer: "Main. The renderer is locked in, so it has to ask." },
    { ask: "What is the preload script for?", answer: "It gives the page a few safe functions to call." },
    { ask: "The page wants an answer from main. Which pair do you use?", answer: "ipcRenderer.invoke and ipcMain.handle." },
    { ask: "Why not expose all of ipcRenderer?", answer: "A bad script in the page could then send any message to main." },
    { ask: "Why are Electron apps big?", answer: "Each one brings its own browser and Node.js." },
  ]}
/>

## Extra Details

<details>
<summary>Making an Installer</summary>

| Tool | Good to know |
|---|---|
| **Electron Forge** | The official one. Starts, packages and publishes your app |
| **electron-builder** | Very popular, with lots of installer options and auto-update |
| **electron-vite** | Fast setup with Vite. Packages through one of the two above |

```bash
npx create-electron-app@latest my-app   # start with Forge
cd my-app
npm start                               # run it
npm run make                            # build the installer
```

**Code signing** proves who made the app. Without it, Windows and Mac warn people not to open it.

</details>

<details>
<summary>Useful Parts of Electron</summary>

| Part | What it's for |
|---|---|
| `app` | Starting, quitting, and folders like `app.getPath("userData")` |
| `BrowserWindow` | A window |
| `Menu`, `Tray` | Menus, and the small icon by the clock |
| `dialog` | Open, save and message boxes |
| `shell` | Open links and files in their normal app |
| `Notification` | System notifications |
| `autoUpdater` | Installing new versions |

</details>

<details>
<summary>Development and the Finished App</summary>

While working, load your dev server so changes show right away. In the finished app, load the built files.

```js
if (app.isPackaged) win.loadFile("dist/index.html");
else win.loadURL("http://localhost:5173");
```

Each window uses about as much memory as a browser tab, so don't keep many hidden ones.

</details>

<details>
<summary>import Instead of require</summary>

Main can use `import` if `package.json` has `"type": "module"`. A sandboxed preload can't, so keep `require` there and name the file `preload.cjs`.

</details>

**Go deeper:** [Electron docs](https://www.electronjs.org/docs/latest/), the [security checklist](https://www.electronjs.org/docs/latest/tutorial/security), [Electron Forge](https://www.electronforge.io/) and [electron-builder](https://www.electron.build/).
