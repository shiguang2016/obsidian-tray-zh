"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "main.js"), "utf8");
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "manifest.json"), "utf8")
);

function loadPlugin() {
  const state = {
    loadedData: null,
    settings: [],
    settingTabs: [],
    menus: [],
    trayTooltip: "",
    saved: [],
  };
  const previewEl = { innerText: "", src: "" };

  class Setting {
    constructor(containerEl) {
      this.containerEl = containerEl;
      this.descEl = {
        previewEl,
        querySelector: () =>
          this.desc && this.desc.text.includes("data-preview") ? previewEl : null,
        createEl: (tag) => ({ tag, style: {} }),
      };
      state.settings.push(this);
    }
    setName(name) {
      this.name = name;
      return this;
    }
    setHeading() {
      this.heading = true;
      return this;
    }
    setDesc(desc) {
      this.desc = desc;
      return this;
    }
    addToggle(callback) {
      const api = {
        setValue(value) {
          this.value = value;
          return this;
        },
        onChange(fn) {
          this.onChange = fn;
          return this;
        },
      };
      callback(api);
      this.control = { type: "toggle", api };
      return this;
    }
    addButton(callback) {
      const api = {
        buttonEl: { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } },
        setIcon(icon) {
          this.icon = icon;
          return this;
        },
        onClick(fn) {
          this.click = fn;
          return this;
        },
      };
      callback(api);
      this.control = { type: "button", api };
      return this;
    }
    addMomentFormat(callback) {
      const api = {
        setSampleEl(el) {
          this.sampleEl = el;
          return this;
        },
        setPlaceholder(value) {
          this.placeholder = value;
          return this;
        },
        setDefaultFormat(value) {
          this.defaultFormat = value;
          return this;
        },
        setValue(value) {
          this.value = value;
          return this;
        },
        onChange(fn) {
          this.onChange = fn;
          return this;
        },
      };
      callback(api);
      this.control = { type: "moment", api };
      return this;
    }
    addText(callback) {
      const api = {
        setPlaceholder(value) {
          this.placeholder = value;
          return this;
        },
        setValue(value) {
          this.value = value;
          return this;
        },
        onChange(fn) {
          this.onChange = fn;
          return this;
        },
      };
      callback(api);
      this.control = { type: "text", api };
      return this;
    }
  }

  class Plugin {
    async loadData() {
      return state.loadedData;
    }
    async saveData(value) {
      state.saved.push(value);
    }
    addSettingTab(tab) {
      state.settingTabs.push(tab);
    }
    addCommand(command) {
      this.commands.push(command);
    }
    registerEvent(event) {
      return event;
    }
  }
  Plugin.prototype.commands = [];

  class PluginSettingTab {
    constructor(app, plugin) {
      this.app = app;
      this.plugin = plugin;
      this.containerEl = { empty() {} };
    }
  }

  const obsidian = { Plugin, PluginSettingTab, Setting };

  const currentWindow = {
    listeners: {},
    webContents: { on() {} },
    setSkipTaskbar(value) {
      this.skipTaskbar = value;
    },
    on(event, fn) {
      this.listeners[event] = fn;
      return this;
    },
    removeListener() {},
    isMaximized: () => false,
    isFocused: () => true,
    isVisible: () => true,
    show() {},
    hide() {},
    focus() {},
    blur() {},
    maximize() {},
    minimize() {},
  };
  const app = {
    vault: { getName: () => "测试仓库" },
    workspace: { onLayoutReady: (fn) => fn },
    setLoginItemSettings() {},
    relaunch() {},
    exit() {},
    quit() {},
    dock: { hide() {}, show() {} },
  };
  let activeTray;
  class Tray {
    constructor(icon) {
      this.icon = icon;
      activeTray = this;
    }
    setContextMenu(menu) {
      this.menu = menu;
      state.menus.push(menu);
    }
    setToolTip(text) {
      this.tooltip = text;
      state.trayTooltip = text;
    }
    on(event, fn) {
      this["on:" + event] = fn;
    }
    destroy() {
      this.destroyed = true;
    }
  }
  const electron = {
    remote: {
      app,
      Tray,
      Menu: { buildFromTemplate: (template) => template },
      nativeImage: { createFromDataURL: (url) => ({ url }) },
      BrowserWindow: { getAllWindows: () => [currentWindow] },
      getCurrentWindow: () => currentWindow,
      globalShortcut: { register() {}, unregister() {} },
    },
  };

  const sandbox = {
    module: { exports: {} },
    exports: {},
    require: (id) => {
      if (id === "obsidian") return obsidian;
      if (id === "electron") return electron;
      throw new Error("Unexpected import: " + id);
    },
    console,
    process,
    window: { addEventListener() {}, removeEventListener() {} },
    document: {
      createRange: () => ({
        createContextualFragment: (html) => ({
          text: html.replace(/\s+/g, " "),
        }),
      }),
    },
  };
  vm.runInNewContext(source, sandbox, { filename: "main.js" });
  return { TrayPlugin: sandbox.module.exports, state, app, activeTray: () => activeTray };
}

async function setup(loadedData = null) {
  const env = loadPlugin();
  env.state.loadedData = loadedData;
  const plugin = new env.TrayPlugin();
  plugin.app = env.app;
  plugin.commands = [];
  await plugin.onload();
  assert.equal(env.state.settingTabs.length, 1);
  env.state.settingTabs[0].display();
  return { ...env, plugin };
}

test("manifest keeps compatibility metadata and uses localized copy", () => {
  assert.equal(manifest.id, "tray");
  assert.equal(manifest.name, "托盘");
  assert.equal(manifest.version, "0.3.5");
  assert.equal(manifest.author, "dragonwocky");
  assert.equal(manifest.isDesktopOnly, true);
  assert.equal(manifest.minAppVersion, "1.0.0");
  assert.match(manifest.description, /系统托盘/);
  assert.match(manifest.description, /快速笔记/);
  assert.match(manifest.description, /内置高清托盘图标包/);
  assert.match(manifest.description, /简单汉化版/);
});

test("all settings headings, labels, descriptions and placeholders are localized", async () => {
  const { state } = await setup();
  const headings = state.settings.filter((item) => item.heading);
  assert.deepEqual(headings.map((item) => item.name), ["窗口管理", "快速笔记"]);

  const fields = state.settings.filter((item) => !item.heading);
  assert.deepEqual(fields.map((item) => item.name), [
    "登录时启动",
    "启动时隐藏",
    "在后台运行",
    "隐藏任务栏图标",
    "创建托盘图标",
    "托盘图标图片",
    "托盘图标提示文字",
    "切换窗口焦点快捷键",
    "快速笔记保存位置",
    "快速笔记日期格式",
    "快速笔记快捷键",
  ]);

  const byName = Object.fromEntries(fields.map((item) => [item.name, item]));
  assert.equal(byName["快速笔记保存位置"].control.api.placeholder, "示例：notes/quick");
  assert.equal(byName["快速笔记日期格式"].control.api.placeholder, "示例：YYYY-MM-DD");
  assert.equal(byName["托盘图标提示文字"].control.api.placeholder, "示例：{{vault}} | Obsidian");
  assert.equal(
    byName["托盘图标图片"].desc.text.includes("默认使用内置的 64×64 像素透明 PNG"),
    true
  );
  assert.equal(byName["托盘图标图片"].desc.text.includes("16×16 至 512×512"), true);
  assert.equal(byName["托盘图标图片"].desc.text.includes("预览："), true);
  assert.equal(byName["托盘图标提示文字"].desc.text.includes("<code>{{vault}}</code> 占位符会被替换为仓库名称。"), true);

  for (const item of fields) {
    const text = item.desc.text;
    assert.match(text, /[\u3400-\u9fff]/, item.name + " should have a Chinese description");
    for (const leftover of [
      "Window management",
      "Quick notes",
      "Example:",
      "Preview:",
      "Format:",
      "Recommended size:",
      "New quick notes",
    ]) {
      assert.equal(text.includes(leftover), false, item.name + " left English copy: " + leftover);
    }
  }
});

test("tray menu, tooltip and commands use Chinese labels with original shortcuts", async () => {
  const { state, activeTray, plugin } = await setup();
  const tray = activeTray();
  assert.equal(state.trayTooltip, "测试仓库 | Obsidian");
  assert.deepEqual(
    Array.from(tray.menu, (item) => item.label ?? item.type),
    ["快速笔记", "显示仓库", "隐藏仓库", "separator", "重新启动 Obsidian", "关闭仓库"]
  );
  assert.equal(tray.menu[0].accelerator, "CmdOrCtrl+Shift+Q");
  assert.equal(tray.menu[1].accelerator, "CmdOrCtrl+Shift+Tab");
  assert.equal(tray.menu[2].accelerator, "CmdOrCtrl+Shift+Tab");
  assert.deepEqual(
    plugin.commands.map((item) => ({
      id: item.id,
      name: item.name,
      callbackMatches: item.callback === tray.menu.find((entry) => entry.label === item.name).click,
    })),
    [
      { id: "relaunch-app", name: "重新启动 Obsidian", callbackMatches: true },
      { id: "close-vault", name: "关闭仓库", callbackMatches: true },
    ]
  );
});

test("localization changes do not alter settings keys, defaults or save flow", async () => {
  const { state, plugin } = await setup();
  assert.deepEqual([...Object.keys(plugin.settings)], [
    "undefined", // generated by the upstream OPTIONS.map over section heading strings
    "launchOnStartup",
    "hideOnLaunch",
    "runInBackground",
    "hideTaskbarIcon",
    "createTrayIcon",
    "trayIconImage",
    "trayIconTooltip",
    "toggleWindowFocusHotkey",
    "quickNoteLocation",
    "quickNoteDateFormat",
    "quickNoteHotkey",
  ]);
  assert.equal(plugin.settings.launchOnStartup, false);
  assert.equal(plugin.settings.hideOnLaunch, false);
  assert.equal(plugin.settings.runInBackground, false);
  assert.equal(plugin.settings.hideTaskbarIcon, false);
  assert.equal(plugin.settings.createTrayIcon, true);
  assert.match(plugin.settings.trayIconImage, /^data:image\/png;base64,/);
  assert.equal(plugin.settings.trayIconTooltip, "{{vault}} | Obsidian");
  assert.equal(plugin.settings.toggleWindowFocusHotkey, "CmdOrCtrl+Shift+Tab");
  assert.equal(plugin.settings.quickNoteLocation, undefined);
  assert.equal(plugin.settings.quickNoteDateFormat, "YYYY-MM-DD");
  assert.equal(plugin.settings.quickNoteHotkey, "CmdOrCtrl+Shift+Q");

  const location = state.settings.find((item) => item.name === "快速笔记保存位置");
  await location.control.api.onChange("收件箱/速记");
  assert.equal(plugin.settings.quickNoteLocation, "收件箱/速记");
  assert.equal(state.saved.at(-1).quickNoteLocation, "收件箱/速记");

  const tooltip = state.settings.find((item) => item.name === "托盘图标提示文字");
  await tooltip.control.api.onChange("我的仓库 | 自定义提示");
  assert.equal(plugin.settings.trayIconTooltip, "我的仓库 | 自定义提示");
  assert.equal(tooltip.descEl.previewEl.innerText, "我的仓库 | 自定义提示");
});

test("default tray icon embeds the bundled 64px transparent PNG", async () => {
  const { plugin } = await setup();
  const prefix = "data:image/png;base64,";
  assert.equal(plugin.settings.trayIconImage.startsWith(prefix), true);
  const png = Buffer.from(plugin.settings.trayIconImage.slice(prefix.length), "base64");
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 64);
  assert.equal(png.readUInt32BE(20), 64);
  assert.equal(png[24], 8, "PNG should use 8-bit samples");
  assert.equal(png[25], 6, "PNG should be RGBA with an alpha channel");
  assert.equal(
    crypto.createHash("sha256").update(png).digest("hex"),
    "8d2f785ac46b3fa8881a31b6360ae0fbbccae1f7867a388f3c6266c18e037819"
  );
  assert.equal(
    png.equals(
      fs.readFileSync(path.join(root, "assets", "tray-icons", "obsidian-tray-64x64.png"))
    ),
    true,
    "embedded default should match the 64px icon in the bundled icon pack"
  );
});

test("saved legacy upstream tray icon is upgraded, while custom icons are preserved", async () => {
  const legacy = fs.readFileSync(
    path.join(__dirname, "fixtures", "legacy-upstream-tray-icon.txt"),
    "utf8"
  ).trim();
  const upgraded = await setup({ trayIconImage: legacy, createTrayIcon: true });
  assert.notEqual(upgraded.plugin.settings.trayIconImage, legacy);
  assert.equal(
    upgraded.plugin.settings.trayIconImage,
    "data:image/png;base64," + fs.readFileSync(
      path.join(__dirname, "..", "assets", "tray-icons", "obsidian-tray-64x64.png")
    ).toString("base64")
  );
  assert.equal(upgraded.state.saved.length, 1);
  assert.equal(upgraded.state.saved[0].trayIconImage, upgraded.plugin.settings.trayIconImage);

  const custom = "data:image/png;base64,USER_CHOSEN_ICON";
  const preserved = await setup({ trayIconImage: custom, createTrayIcon: true });
  assert.equal(preserved.plugin.settings.trayIconImage, custom);
  assert.equal(preserved.state.saved.length, 0);
});
