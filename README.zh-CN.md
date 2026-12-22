<img alt="" src="tray.png" align="right" height="128px">

# Tray（托盘）· Obsidian 简体中文简单汉化版

**Tray** 是一款 [Obsidian](https://obsidian.md/) 桌面端插件：在系统登录时自动启动
Obsidian，并让它驻留在后台；通过系统托盘图标和全局快捷键，随时显示、隐藏窗口或新建
快速笔记。

本仓库是 [dragonwocky/obsidian-tray](https://github.com/dragonwocky/obsidian-tray)
**v0.3.5** 的简体中文简单汉化版，基于上游提交
`ac353bb5a6e59fea9339befcf1c89fe0d4d97920`。原项目作者为
[dragonwocky](https://dragonwocky.me/)，原项目及本汉化版均以 MIT 许可证发布。

## 声明

- **简单汉化，非官方中文版**：只汉化了常用设置、托盘菜单、命令和说明，没有逐句翻译代码
  注释或仅供排错使用的日志，也没有新增或改动插件业务功能。
- **内置高清托盘图标包**：默认托盘图标为 64×64 透明 PNG；另附 15 种尺寸
  （16×16 至 512×512）的官方宝石图标，既单独归档，也放进了插件发布包的
  `tray/tray-icons/` 目录，安装后无需联网下载。
- **版本号不变**：`manifest.json` 与发布包仍标记为 `0.3.5`，与本次所基于的上游版本一致；
  这是汉化修订，不是上游新版本。

## 汉化内容

- 插件名称与描述：Obsidian 的第三方插件列表和设置页中显示为 **托盘**。
- 设置界面：「窗口管理」「快速笔记」两个分组，11 个设置项的名称、说明、占位提示、
  预览文字和默认值示例。
- 托盘右键菜单：「快速笔记」「显示仓库」「隐藏仓库」「重新启动 Obsidian」「关闭仓库」。
- 命令面板：「托盘: 重新启动 Obsidian」「托盘: 关闭仓库」。
- 默认托盘图标：由上游内嵌的 16×16 小图改为内置的 64×64 高清透明图标（由官方
  512×512 原图重采样）；旧配置中保存的原版默认小图会自动迁移，用户主动选择的自定义
  图标不受影响。
- 本中文使用说明。

以下内容保持上游原样，以确保兼容性和功能不变：

- 插件 ID `tray`、版本号 `0.3.5`、设置键名与全部快捷键；
- 除托盘图标默认图片以外的默认设置；
- 快速笔记的默认日期格式 `YYYY-MM-DD` 与托盘提示文字的 `{{vault}}` 占位符；
- 品牌名（Obsidian、Electron、Moment.js、Linux）及上游文档链接；
- 代码注释和仅供排错使用的控制台日志。

## 安装

适用于 Obsidian 桌面端 1.0.0 及以上版本（Windows、macOS、Linux）。本汉化版通过压缩包
手动安装，社区插件市场的 **Tray** 仍是上游英文版。

1. 完全退出 Obsidian，避免它覆盖或重复加载插件文件。
2. 找到你的 Obsidian 仓库目录，进入其中的 `.obsidian/plugins` 文件夹。
3. 如果之前安装过原版 Tray，先将已有的 `tray` 文件夹重命名为 `tray.upstream.bak`
   作为备份。
4. 将 `obsidian-tray-zh-v0.3.5.zip` 解压到 `.obsidian/plugins`。压缩包内已包含
   `tray` 文件夹，解压后的结构应为：

   ```text
   你的仓库/
   └── .obsidian/
       └── plugins/
           └── tray/
               ├── main.js
               ├── manifest.json
               ├── README.zh-CN.md
               ├── README.md
               ├── LICENSE
               ├── obsidian.png
               ├── tray.png
               └── tray-icons/              # 发布包内置图标包
                   ├── README.md
                   ├── preview.png
                   ├── obsidian-tray-16x16.png
                   ├── …                    # 共 15 种尺寸
                   └── obsidian-tray-512x512.png
   ```

5. 如需保留原版中的自定义设置，把第 3 步备份里的 `data.json` 复制到新的
   `.obsidian/plugins/tray/data.json`。没有 `data.json` 时，插件会使用原版默认设置。
6. 启动 Obsidian，打开 **设置 → 第三方插件**（部分版本显示为「社区插件」或
   Community plugins），在已安装插件中找到 **托盘**（列表排序后可能位于 T 附近或
   中文名称所在位置），关闭原版 **Tray** 的开关（如有），再启用 **托盘**。
7. 点击 **托盘** 旁边的齿轮进入设置，看到「窗口管理」和「快速笔记」即为汉化版生效。

> 提示：汉化版沿用原版的插件 ID `tray`，因此能读取原版配置，但不能与已启用的原版
> 同时加载，否则托盘图标和全局快捷键会冲突。请勿保留两个同时启用的副本。

### 恢复原版

退出 Obsidian，删除或重命名 `.obsidian/plugins/tray`，再把
`.obsidian/plugins/tray.upstream.bak` 改回 `tray`，重新启动并启用即可。升级、重装或
从社区市场更新原插件可能覆盖汉化文件，请保留本压缩包。

## 设置说明

### 窗口管理

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 登录时启动 | 每次登录电脑时，自动启动 Obsidian。 | 关闭 |
| 启动时隐藏 | 每次启动 Obsidian 时自动将其最小化。如果启用了「在后台运行」，窗口会隐藏到系统托盘/菜单栏，而不是最小化到任务栏/程序坞。 | 关闭 |
| 在后台运行 | 按下窗口关闭按钮或切换窗口焦点的快捷键时，隐藏应用并让它在后台继续运行，而不是退出应用。 | 关闭 |
| 隐藏任务栏图标 | 从任务栏/程序坞隐藏窗口图标。使用此选项前，建议先启用托盘图标。此选项在部分 Linux 系统上可能无效。 | 关闭 |
| 创建托盘图标 | 在系统托盘/菜单栏中添加一个图标，点击它可让隐藏的 Obsidian 窗口重新显示，也可通过右键菜单完全退出或重新启动应用。 | 开启 |
| 托盘图标图片 | 设置托盘/菜单栏图标所使用的图片。默认使用内置的 64×64 像素透明 PNG，也可从内置图标包中选择其他尺寸（16×16 至 512×512）。点击图片按钮选择新图片。 | 内置 Obsidian 官方高清图标（64×64） |
| 托盘图标提示文字 | 设置用于标识托盘/菜单栏图标的标题。`{{vault}}` 占位符会被替换为仓库名称。 | `{{vault}} \| Obsidian` |
| 切换窗口焦点快捷键 | 全局注册，即使 Obsidian 没有键盘焦点也会生效。格式：[Electron 加速键](https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts#accelerators)。 | `CmdOrCtrl+Shift+Tab` |

托盘菜单中的「重新启动 Obsidian」和「关闭仓库」也可从命令面板执行；需要应用内快捷键时，
可在 Obsidian 自带的快捷键设置中为这两个命令绑定。

### 快速笔记

| 设置项 | 说明 | 默认值 |
| --- | --- | --- |
| 快速笔记保存位置 | 新建的快速笔记将保存在此文件夹中；示例占位提示为 `notes/quick`。 | 空白（仓库根目录） |
| 快速笔记日期格式 | 新建的快速笔记将使用符合以下格式的文件名。格式：[Moment.js 格式字符串](https://momentjs.com/docs/#/displaying/format/)。 | `YYYY-MM-DD` |
| 快速笔记快捷键 | 全局注册，即使 Obsidian 没有键盘焦点也会生效。格式：[Electron 加速键](https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts#accelerators)。 | `CmdOrCtrl+Shift+Q` |

`CmdOrCtrl` 表示 Windows/Linux 上的 `Ctrl` 和 macOS 上的 `Command`。快捷键、日期格式、
文件夹路径均为技术配置，不随界面语言改变。

## 内置托盘图标包与默认图标

上游内嵌的 Obsidian 图标只有 16×16 像素，在 Windows 高缩放比例下会被系统放大，容易
发虚。本版从本机安装的 Obsidian 官方资源 `obsidian.asar/icon.png` 中取得 512×512 的
原始应用图标（透明背景，SHA-256 `eb979906d8258fc9ea69548a8f743f2480e99790354e0de39aa18720675b39d8`），
在预乘 alpha 下用双三次（Bicubic）重采样，得到 64×64 的透明 PNG 并内嵌为
`main.js` 的默认托盘图标。新安装无需选择图片即可使用；旧版保存的 16×16 默认小图会在
加载时自动迁移为 64×64，自定义图标保持不变。内嵌默认图不依赖外部文件或网络。

仓库的 `assets/tray-icons/` 收录了完整图标包：15 种尺寸的透明 PNG、包内说明及预览图。
独立下载包为 `dist/obsidian-tray-icons.zip`；同样的图标包也放进了插件发布包
`obsidian-tray-zh-v0.3.5.zip` 的 `tray/tray-icons/` 目录。`assets/tray-icons-preview.png`
可在深色、浅色背景下按实际像素查看效果。

| 尺寸 | 参考场景 |
| --- | --- |
| 16×16、20×20、24×24 | Windows 100%、125%、150% 缩放 |
| 28×28、32×32、36×36 | Windows 175%、200%、225% 缩放 |
| 40×40、48×48、56×56 | Windows 250%、300%、350% 缩放 |
| 64×64 | 当前版本内置默认图标；也对应约 400% 的托盘显示 |
| 80×80、96×96、128×128 | 较大尺寸展示，或非整数缩放时微调 |
| 256×256、512×512 | 可手动上传的大尺寸高清版；512×512 为未重采样的官方母版 |

上表的百分比只是 Windows 以 16 px 为基准的常见对应关系，实际像素由系统托盘和显示器
DPI 决定。插件的默认值已是内置 64×64，不需要再上传；如果某些缩放比例下仍想微调，
可在 **设置 → 托盘 → 托盘图标图片 → 点击图片按钮** 中从图标包选择其他尺寸的 PNG，
选后立即预览并更新托盘图标，无需重启。图标在深色和浅色任务栏上均可辨认，但紫色下半部
在深色背景上的对比度会略低，这是官方原图的配色。

## 验证

界面部分仅替换用户可见文本，托盘图标部分仅调整默认图片并迁移旧默认值，不改变设置键、
快捷键或托盘功能逻辑。仓库内附无第三方依赖的验证脚本：

```powershell
node --check main.js
node tests/localization.test.cjs
```

验证脚本使用模拟的 Obsidian/Electron 接口实际加载 `main.js`，检查设置页的全部标题、
标签、说明与占位提示，托盘菜单与命令名称，设置键名、默认值、快捷键和保存流程，并校验
内嵌图标的 64×64 尺寸、RGBA 透明通道、SHA-256 及旧配置迁移。当前 6 项测试全部通过。

发布包与校验文件可以用仓库内仅依赖 Python 标准库的脚本重新生成：

```powershell
python scripts/package_release.py
```

脚本会核对 15 个图标尺寸、官方 512×512 母版哈希和内嵌 64×64 默认图是否一致，然后写入
`dist/obsidian-tray-zh-v0.3.5.zip`、`dist/obsidian-tray-icons.zip` 和
`dist/SHA256SUMS.txt`。

## 上游说明与许可

上游英文说明主体保留在 `README.md`（顶部加入了中文版声明），许可证见 `LICENSE`。

This plugin is provided as-is and is designed for personal use. The Obsidian logo is
distributed as the default tray/menubar icon and remains the property of the Obsidian
project; it is not covered by the MIT license that applies to the plugin's source code.
