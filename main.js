/**
 * obsidian-tray v0.3.5
 * (c) 2023 dragonwocky <thedragonring.bod@gmail.com> (https://dragonwocky.me/)
 * (https://github.com/dragonwocky/obsidian-tray/) under the MIT license
 */

"use strict";

const LOG_PREFIX = "obsidian-tray",
  LOG_LOADING = "loading",
  LOG_CLEANUP = "cleaning up",
  LOG_SHOWING_WINDOWS = "showing windows",
  LOG_HIDING_WINDOWS = "hiding windows",
  LOG_WINDOW_CLOSE = "intercepting window close",
  LOG_TRAY_ICON = "creating tray icon",
  LOG_REGISTER_HOTKEY = "registering hotkey",
  LOG_UNREGISTER_HOTKEY = "unregistering hotkey",
  ACTION_QUICK_NOTE = "快速笔记",
  ACTION_SHOW = "显示仓库",
  ACTION_HIDE = "隐藏仓库",
  ACTION_RELAUNCH = "重新启动 Obsidian",
  ACTION_CLOSE = "关闭仓库",
  DEFAULT_DATE_FORMAT = "YYYY-MM-DD",
  ACCELERATOR_FORMAT = `
    此快捷键已全局注册，即使 Obsidian 没有键盘焦点也会生效。格式：
    <a href="https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts#accelerators" target="_blank" rel="noopener">
    Electron 加速键</a>
  `,
  MOMENT_FORMAT = `
    格式：
    <a href="https://momentjs.com/docs/#/displaying/format/" target="_blank" rel="noopener">
    Moment.js 格式字符串</a>
  `,
  // 16x16 base64 obsidian icon: generated from obsidian.asar/icon.png
  OBSIDIAN_BASE64_ICON = `data:image/png;base64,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`,
  LEGACY_OBSIDIAN_BASE64_ICON = `data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAHZSURBVDhPlZKxTxRBFMa/XZcF7nIG7mjxjoRCwomJxgsFdhaASqzQxFDzB1AQKgstLGxIiBQGJBpiCCGx8h+wgYaGgAWNd0dyHofeEYVwt/PmOTMZV9aDIL/s5pvZvPfN9yaL/+HR3eXcypta0m4juFbP5GHuXc9IbunDFc9db/G81/ZzhDMN7g8td47mll4R5BfHwZN4LOaA+fHa259PbUmIYzWkt3e2NZNo3/V9v1vvU6kkstk+tLW3ItUVr/m+c3N8MlkwxYqmBFcbwUQQCNOcyVzDwEAWjuPi5DhAMV/tKOYPX5hCyz8Gz1zX5SmWjBvZfmTSaRBJkGAIoxJHv+pVW2yIGNxOJ8bUVNcFEWLxuG1ia6JercTbttwQTeDwPS0kCMXiXtgk/jQrFUw7ptYSMWApF40yo/ytjHq98fdk3ayVE+cn2CxMb6ruz9qAJKFUKoWza1VJSi/n0+ffgYHdWW2gHuxXymg0gjCB0sjpmiaDnkL3RzDyzLqBUKns2ztQqUR0fk2TwSrGSf1eczqF5vsPZRCQSSAFLk6gqctgQRkc6TWRQLV2YMYQki9OoNkqzFQ9r+WOGuW5CrJbOzyAlPKr6MSGLbkcDwbf35oY/jRkt6cAfgNwowruAMz9AgAAAABJRU5ErkJggg==`,
  log = (message) => console.log(`${LOG_PREFIX}: ${message}`);

let tray, plugin;
const obsidian = require("obsidian"),
  { app, Tray, Menu } = require("electron").remote,
  { nativeImage, BrowserWindow } = require("electron").remote,
  { getCurrentWindow, globalShortcut } = require("electron").remote;

const vaultWindows = new Set(),
  maximizedWindows = new Set(),
  getWindows = () => [...vaultWindows],
  observeWindows = () => {
    const onWindowCreation = (win) => {
      vaultWindows.add(win);
      win.setSkipTaskbar(plugin.settings.hideTaskbarIcon);
      win.on("close", () => {
        if (win !== getCurrentWindow()) vaultWindows.delete(win);
      });
      // preserve maximised windows after minimisation
      if (win.isMaximized()) maximizedWindows.add(win);
      win.on("maximize", () => maximizedWindows.add(win));
      win.on("unmaximize", () => maximizedWindows.delete(win));
    };
    onWindowCreation(getCurrentWindow());
    getCurrentWindow().webContents.on("did-create-window", onWindowCreation);
    if (process.platform === "darwin") {
      // on macos, the "hide taskbar icon" option is implemented
      // via app.dock.hide(): thus, the app as a whole will be
      // hidden from the dock, including windows from other vaults.
      // when a vault is closed via the "close vault" button,
      // the cleanup process will call app.dock.show() to restore
      // access to any other open vaults w/out the tray enabled
      // => thus, this listener is required to re-hide the dock
      // if switching to another vault with the option enabled
      getCurrentWindow().on("focus", () => {
        if (plugin.settings.hideTaskbarIcon) hideTaskbarIcons();
      });
    }
  },
  showWindows = () => {
    log(LOG_SHOWING_WINDOWS);
    getWindows().forEach((win) => {
      if (maximizedWindows.has(win)) {
        win.maximize();
        win.focus();
      } else win.show();
    });
  },
  hideWindows = () => {
    log(LOG_HIDING_WINDOWS);
    getWindows().forEach((win) => [
      win.isFocused() && win.blur(),
      plugin.settings.runInBackground ? win.hide() : win.minimize(),
    ]);
  },
  toggleWindows = (checkForFocus = true) => {
    const openWindows = getWindows().some((win) => {
      return (!checkForFocus || win.isFocused()) && win.isVisible();
    });
    if (openWindows) hideWindows();
    else showWindows();
  };

const onWindowClose = (event) => event.preventDefault(),
  onWindowUnload = (event) => {
    log(LOG_WINDOW_CLOSE);
    getCurrentWindow().hide();
    event.stopImmediatePropagation();
    // setting return value manually is more reliable than
    // via `return false` according to electron
    event.returnValue = false;
  },
  interceptWindowClose = () => {
    // intercept in renderer
    window.addEventListener("beforeunload", onWindowUnload, true);
    // intercept in main: is asynchronously executed when registered
    // from renderer, so won't prevent close by itself, but counteracts
    // the 3-second delayed window force close in obsidian.asar/main.js
    getCurrentWindow().on("close", onWindowClose);
  },
  allowWindowClose = () => {
    getCurrentWindow().removeListener("close", onWindowClose);
    window.removeEventListener("beforeunload", onWindowUnload, true);
  };

const hideTaskbarIcons = () => {
    getWindows().forEach((win) => win.setSkipTaskbar(true));
    if (process.platform === "darwin") app.dock.hide();
  },
  showTaskbarIcons = () => {
    getWindows().forEach((win) => win.setSkipTaskbar(false));
    if (process.platform === "darwin") app.dock.show();
  },
  setLaunchOnStartup = () => {
    const { launchOnStartup, runInBackground, hideOnLaunch } = plugin.settings;
    app.setLoginItemSettings({
      openAtLogin: launchOnStartup,
      openAsHidden: runInBackground && hideOnLaunch,
    });
  };

const cleanup = () => {
    log(LOG_CLEANUP);
    unregisterHotkeys();
    showTaskbarIcons();
    allowWindowClose();
    destroyTray();
  },
  relaunchApp = () => {
    app.relaunch();
    app.exit(0);
  },
  closeVault = () => {
    log(LOG_CLEANUP);
    cleanup();
    const vaultWindows = getWindows(),
      obsidianWindows = BrowserWindow.getAllWindows();
    if (obsidianWindows.length === vaultWindows.length) {
      // quit app directly if only remaining windows are in the
      // current vault - necessary for successful quit on macos
      app.quit();
    } else vaultWindows.forEach((win) => win.destroy());
  };

const addQuickNote = () => {
    const { quickNoteLocation, quickNoteDateFormat } = plugin.settings,
      pattern = quickNoteDateFormat || DEFAULT_DATE_FORMAT,
      date = obsidian.moment().format(pattern),
      name = obsidian
        .normalizePath(`${quickNoteLocation ?? ""}/${date}`)
        .replace(/\*|"|\\|<|>|:|\||\?/g, "-"),
      // manually create and open file instead of depending
      // on createAndOpenMarkdownFile to force file creation
      // relative to the root instead of the active file
      // (in case user has default location for new notes
      // set to "same folder as current file")
      leaf = plugin.app.workspace.getLeaf(),
      root = plugin.app.fileManager.getNewFileParent(""),
      openMode = { active: true, state: { mode: "source" } };
    plugin.app.fileManager
      .createNewMarkdownFile(root, name)
      .then((file) => leaf.openFile(file, openMode));
    showWindows();
  },
  replaceVaultName = (str) => {
    return str.replace(/{{vault}}/g, plugin.app.vault.getName());
  },
  destroyTray = () => {
    tray?.destroy();
    tray = undefined;
  },
  createTrayIcon = () => {
    destroyTray();
    if (!plugin.settings.createTrayIcon) return;
    log(LOG_TRAY_ICON);
    const obsidianIcon = nativeImage.createFromDataURL(
        plugin.settings.trayIconImage ?? OBSIDIAN_BASE64_ICON
      ),
      contextMenu = Menu.buildFromTemplate([
        {
          type: "normal",
          label: ACTION_QUICK_NOTE,
          accelerator: plugin.settings.quickNoteHotkey,
          click: addQuickNote,
        },
        {
          type: "normal",
          label: ACTION_SHOW,
          accelerator: plugin.settings.toggleWindowFocusHotkey,
          click: showWindows,
        },
        {
          type: "normal",
          label: ACTION_HIDE,
          accelerator: plugin.settings.toggleWindowFocusHotkey,
          click: hideWindows,
        },
        { type: "separator" },
        { label: ACTION_RELAUNCH, click: relaunchApp },
        { label: ACTION_CLOSE, click: closeVault },
      ]);
    tray = new Tray(obsidianIcon);
    tray.setContextMenu(contextMenu);
    tray.setToolTip(replaceVaultName(plugin.settings.trayIconTooltip));
    tray.on("click", () => {
      if (process.platform === "darwin") {
        // macos does not register separate left/right click actions
        // for menu items, icon should open menu w/out causing toggle
        tray.popUpContextMenu();
      } else toggleWindows(false);
    });
  };

const registerHotkeys = () => {
    log(LOG_REGISTER_HOTKEY);
    try {
      const { toggleWindowFocusHotkey, quickNoteHotkey } = plugin.settings;
      if (toggleWindowFocusHotkey) {
        globalShortcut.register(toggleWindowFocusHotkey, toggleWindows);
      }
      if (quickNoteHotkey) {
        globalShortcut.register(quickNoteHotkey, addQuickNote);
      }
    } catch {}
  },
  unregisterHotkeys = () => {
    log(LOG_UNREGISTER_HOTKEY);
    try {
      globalShortcut.unregister(plugin.settings.toggleWindowFocusHotkey);
      globalShortcut.unregister(plugin.settings.quickNoteHotkey);
    } catch {}
  };

const OPTIONS = [
  "窗口管理",
  {
    key: "launchOnStartup",
    desc: "每次登录电脑时，自动启动 Obsidian。",
    type: "toggle",
    default: false,
    onChange: setLaunchOnStartup,
  },
  {
    key: "hideOnLaunch",
    desc: `
      每次启动 Obsidian 时自动将其最小化。如果启用了“在后台运行”，窗口会
      隐藏到系统托盘/菜单栏，而不是最小化到任务栏/程序坞。
    `,
    type: "toggle",
    default: false,
  },
  {
    key: "runInBackground",
    desc: `
      按下窗口关闭按钮或切换窗口焦点的快捷键时，隐藏应用并让它在后台继续
      运行，而不是退出应用。
    `,
    type: "toggle",
    default: false,
    onChange() {
      setLaunchOnStartup();
      if (plugin.settings.runInBackground) interceptWindowClose();
      else [allowWindowClose(), showWindows()];
    },
  },
  {
    key: "hideTaskbarIcon",
    desc: `
      从任务栏/程序坞隐藏窗口图标。使用此选项前，建议先启用托盘图标。
      此选项在部分 Linux 系统上可能无效。
    `,
    type: "toggle",
    default: false,
    onChange() {
      if (plugin.settings.hideTaskbarIcon) hideTaskbarIcons();
      else showTaskbarIcons();
    },
  },
  {
    key: "createTrayIcon",
    desc: `
      在系统托盘/菜单栏中添加一个图标，点击它可让隐藏的 Obsidian 窗口重新
      显示，也可通过右键菜单完全退出或重新启动应用。
    `,
    type: "toggle",
    default: true,
    onChange: createTrayIcon,
  },
  {
    key: "trayIconImage",
    desc: `
      设置托盘/菜单栏图标所使用的图片。默认使用内置的 64×64 像素透明 PNG；
      也可从内置图标包中选择其他尺寸（16×16 至 512×512），点击图片按钮上传。
      <br>预览：<img data-preview style="height: 16px; vertical-align: bottom;">
    `,
    type: "image",
    default: OBSIDIAN_BASE64_ICON,
    onChange: createTrayIcon,
  },
  {
    key: "trayIconTooltip",
    desc: `
      设置用于标识托盘/菜单栏图标的标题。
      <code>{{vault}}</code> 占位符会被替换为仓库名称。
      <br>预览：<b class="u-pop" data-preview></b>
    `,
    type: "text",
    default: "{{vault}} | Obsidian",
    postprocessor: replaceVaultName,
    onChange: createTrayIcon,
  },
  {
    key: "toggleWindowFocusHotkey",
    desc: ACCELERATOR_FORMAT,
    type: "hotkey",
    default: "CmdOrCtrl+Shift+Tab",
    onBeforeChange: unregisterHotkeys,
    onChange: registerHotkeys,
  },
  "快速笔记",
  {
    key: "quickNoteLocation",
    desc: "新建的快速笔记将保存在此文件夹中。",
    type: "text",
    placeholder: "示例：notes/quick",
  },
  {
    key: "quickNoteDateFormat",
    desc: `
      新建的快速笔记将使用符合以下格式的文件名。${MOMENT_FORMAT}
      <br>预览：<b class="u-pop" data-preview></b>
    `,
    type: "moment",
    default: DEFAULT_DATE_FORMAT,
  },
  {
    key: "quickNoteHotkey",
    desc: ACCELERATOR_FORMAT,
    type: "hotkey",
    default: "CmdOrCtrl+Shift+Q",
    onBeforeChange: unregisterHotkeys,
    onChange: registerHotkeys,
  },
];

const OPTION_LABELS = {
  launchOnStartup: "登录时启动",
  hideOnLaunch: "启动时隐藏",
  runInBackground: "在后台运行",
  hideTaskbarIcon: "隐藏任务栏图标",
  createTrayIcon: "创建托盘图标",
  trayIconImage: "托盘图标图片",
  trayIconTooltip: "托盘图标提示文字",
  toggleWindowFocusHotkey: "切换窗口焦点快捷键",
  quickNoteLocation: "快速笔记保存位置",
  quickNoteDateFormat: "快速笔记日期格式",
  quickNoteHotkey: "快速笔记快捷键",
};

const keyToLabel = (key) =>
    key[0].toUpperCase() +
    key
      .slice(1)
      .split(/(?=[A-Z])/)
      .map((word) => word.toLowerCase())
      .join(" "),
  htmlToFragment = (html) =>
    document
      .createRange()
      .createContextualFragment((html ?? "").replace(/\s+/g, " "));

class SettingsTab extends obsidian.PluginSettingTab {
  display() {
    this.containerEl.empty();
    for (const opt of OPTIONS) {
      const setting = new obsidian.Setting(this.containerEl);
      if (typeof opt === "string") {
        setting.setName(opt);
        setting.setHeading();
      } else {
        if (opt.default) opt.placeholder ??= `示例：${opt.default}`;
        setting.setName(OPTION_LABELS[opt.key] ?? keyToLabel(opt.key));
        setting.setDesc(htmlToFragment(opt.desc));
        const onChange = async (value) => {
          await opt.onBeforeChange?.();
          plugin.settings[opt.key] = value;
          await plugin.saveSettings();
          await opt.onChange?.();
        };

        const value = plugin.settings[opt.key] ?? opt.default ?? "";
        if (opt.type === "toggle") {
          setting.addToggle((toggle) => {
            toggle.setValue(value).onChange(onChange);
          });
        } else if (opt.type === "image") {
          const previewImg = setting.descEl.querySelector("img[data-preview");
          if (previewImg) previewImg.src = value;
          const fileUpload = setting.descEl.createEl("input");
          fileUpload.style.visibility = "hidden";
          fileUpload.type = "file";
          fileUpload.onchange = (event) => {
            const file = event.target.files[0],
              reader = new FileReader();
            reader.onloadend = () => {
              onChange(reader.result);
              if (previewImg) previewImg.src = reader.result;
            };
            reader.readAsDataURL(file);
          };
          setting.addButton((button) => {
            button.setIcon("image").onClick(() => fileUpload.click());
          });
        } else if (opt.type === "moment") {
          setting.addMomentFormat((moment) => {
            const previewEl = setting.descEl.querySelector("[data-preview]");
            if (previewEl) moment.setSampleEl(previewEl);
            moment
              .setPlaceholder(opt.placeholder)
              .setDefaultFormat(opt.default ?? "")
              .setValue(value)
              .onChange(onChange);
          });
        } else {
          const previewEl = setting.descEl.querySelector("[data-preview]"),
            updatePreview = (value) => {
              if (!previewEl) return;
              previewEl.innerText = opt?.postprocessor(value) ?? value;
            };
          updatePreview(value);
          setting.addText((text) => {
            text
              .setPlaceholder(opt.placeholder)
              .setValue(value)
              .onChange((value) => [onChange(value), updatePreview(value)]);
          });
        }
      }
    }
  }
}

class TrayPlugin extends obsidian.Plugin {
  async onload() {
    log(LOG_LOADING);
    await this.loadSettings();
    this.addSettingTab(new SettingsTab(this.app, this));
    const { settings } = this;

    plugin = this;
    createTrayIcon();
    registerHotkeys();
    setLaunchOnStartup();
    observeWindows();
    if (settings.runInBackground) interceptWindowClose();
    if (settings.hideTaskbarIcon) hideTaskbarIcons();
    if (settings.hideOnLaunch) {
      this.registerEvent(this.app.workspace.onLayoutReady(hideWindows));
    }

    // add as command: can be called from command palette
    // and can have non-global hotkey assigned via in-app menu
    this.addCommand({
      id: "relaunch-app",
      name: ACTION_RELAUNCH,
      callback: relaunchApp,
    });
    this.addCommand({
      id: "close-vault",
      name: ACTION_CLOSE,
      callback: closeVault,
    });
  }
  onunload() {
    cleanup();
  }

  getCurrentWindow = getCurrentWindow
  getWindows = getWindows;
  showWindows = showWindows;
  hideWindows = hideWindows;
  toggleWindows = toggleWindows;

  async loadSettings() {
    const DEFAULT_SETTINGS = OPTIONS.map((opt) => ({ [opt.key]: opt.default }));
    this.settings = Object.assign(...DEFAULT_SETTINGS, await this.loadData());
    // Upgrade the tiny upstream default to the bundled 64×64 icon for existing
    // installs, without touching icons that the user deliberately chose.
    if (this.settings.trayIconImage === LEGACY_OBSIDIAN_BASE64_ICON) {
      this.settings.trayIconImage = OBSIDIAN_BASE64_ICON;
      await this.saveSettings();
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
}
module.exports = TrayPlugin;
