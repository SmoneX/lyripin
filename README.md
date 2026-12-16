# Lyripin

**本地离线的歌词拼音工作台** —— 把中文歌词实时转成带声调的国语拼音或粤语拼音（粤拼），让 AI 音乐生成模型按正确读音演唱。

Lyripin 使用 Tauri 2 构建，界面采用 macOS 风格的三栏竖版工作区，词典与引擎全部内置，文本不会离开你的电脑。界面支持中文 / English 切换（默认中文，并记住你的选择）。

![Lyripin 界面预览](docs/screenshot.png)

## 为什么做这个

AI 音乐生成常常把多音字、生僻字唱错。把歌词里的汉字换成拼音后再交给模型，可以绕开大部分错音问题。Lyripin 把这件事做成一个即开即用的离线小工具：

- **三栏对照**：左栏输入歌词；中栏逐字对照，显示为「汉字：拼音」（如 `厂：chang3 长：zhang3`）；右栏输出纯拼音，复制即可放进提示词。
- **多音字可选读音**：中栏里标红的注音表示该字有多个读音，点击即可在弹层中选择；选好读音后注音恢复为蓝色，右栏、复制与导出会同步使用所选读音，切换声调样式时保持不变。手动选择仅在当前会话内有效，不会写入歌词或磁盘。
- **国语 / 粤语**：一键切换普通话拼音与粤语粤拼，各自带词组级别的多音字判断。
- **声调两种写法**：默认数字声调（`ni3 hao3` / 粤拼 `nei5 hou2`），中栏默认展示「汉字：数字拼音」；也可切换为声调符号（`字：nǐ`、`nǐ hǎo`）。
- **中文 / English 界面**：顶栏一键切换界面语言，默认中文；选择会被记住，窗口标题与导出对话框标题同步切换。
- **实时生成**：默认开启，输入即更新；关掉后可用「生成拼音」或 `Ctrl/Cmd + Enter` 手动触发，适合长歌词。
- **提示词保护**：`主歌`、`副歌`、`Chorus`、`[Bridge]`、`【尾奏】` 等结构与提示词不转拼音，原样保留在歌词和拼音结果中。
- **导入 / 导出 TXT**：导入自动识别 UTF-8、UTF-16、GB18030；导出可选 歌词 / 歌词 + 拼音 / 纯拼音。
- **纯本地离线**：不联网、不上传、不需要登录，没有遥测。

## 使用

1. 启动 Lyripin，在左栏粘贴歌词或点击「导入 TXT」。
2. 在顶部工具栏选择「语言」（国语 / 粤语）、声调样式（数字 / 符号），需要英文界面时点击右上角 `中文 / EN`。
3. 中栏查看逐字「汉字：拼音」对照，点击标红的多音字可以改选读音（选好后自动恢复蓝色）；右栏得到纯拼音。点击卡片右上角按钮复制。
4. 点击「导出 TXT」选择需要的 TXT 格式。

### 快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl/Cmd + O` | 导入 TXT |
| `Ctrl/Cmd + Enter` | 立即生成拼音（实时开关关闭时） |
| `Esc` | 关闭导出菜单 |
| `Ctrl + Z` / `Cmd + Z` | 在输入框内撤销（清空后也可用提示条里的「撤销」） |

### 导入编码

支持带 BOM 的 UTF-8、UTF-16 LE/BE，无 BOM 时先按严格 UTF-8 解码，失败后回退到 GB18030（覆盖 GBK / GB2312）。单个文件上限 2 MB。

### 导出格式

| 选项 | 内容 |
| --- | --- |
| 歌词 | 规范化换行后的原始歌词 |
| 歌词 + 拼音 | 逐字对照：每个汉字写成「汉字：拼音」，如 `厂：chang3 长：zhang3`；标点、英文、数字与提示词原样保留，无法识别的字显示 `字：?`；纯提示词行只出现一次 |
| 拼音 | 只保留拼音；提示词行原样保留（右栏内容） |

导出为 UTF-8 文本，文件名基于导入的文件名或 `lyripin` 自动生成，例如 `lyripin-歌词拼音.txt`（中文界面）或 `lyripin-lyrics-pinyin.txt`（英文界面）。

## 提示词保护规则

以下内容不会被转成拼音，而是原样保留：

- 任意 `[...]` 或 `【...】` 片段，例如 `[Bridge]`、`【副歌】`，可出现在行首或歌词行内。
- **独占一行**的提示词：内置中文 / 英文结构词，可带编号、可被 `()`、`（）`、`〔〕` 包裹，末尾可带冒号。例如 `主歌`、`副歌2`、`（桥段）`、`Chorus:`、`Pre-Chorus 1`、`Guitar Solo`。
- **行首前缀**：`副歌：如果明天……`、`主歌1: ……`、`Chorus: ……` 中冒号前的提示词部分。

判定是整行 / 行首锚定的，所以歌词句子里的「主歌里藏着……」「故事的开头」仍会正常转拼音。

内置中文提示词包括：主歌、副歌、预副歌、导歌、桥段、间奏、前奏、尾奏、过门、伴奏、序曲、尾声、高潮、过渡、开头、结尾、重复、纯音乐、乐器、独奏、合奏、即兴、说唱、念白、独白、对白、旁白、朗诵、哼唱、和声、伴唱、合唱、人声、男声、女声、童声、口哨、掌声、笑声、呐喊、鼓点、弦乐、钢琴、吉他、贝斯、笛子、二胡、古筝、琵琶等；英文包括 verse、chorus、bridge、intro、outro、interlude、pre-chorus、post-chorus、hook、refrain、rap、spoken、instrumental、solo、break、drop、ending、fade、chant、ad-libs、background vocals、guitar solo、drum fill、sound effect、sfx 等。

## 声调说明

默认使用数字声调；切换到「符号」后中栏显示为 `字：nǐ` 形式。

### 国语（普通话）

- 数字：每音节后加声调数字，轻声标 `0`，如 `ni3 hao3`、`de0`。
- 符号：标准汉语拼音声调符号，如 `nǐ hǎo`、`lǜ`、`nǚ`。

### 粤语（粤拼 Jyutping）

粤拼本身用数字 1–6 标调。Lyripin 在「符号」模式下把 1–6 声映射为附加符号，便于直接放进提示词：

| 声调 | 映射 | 例（`nei5 hou2`） |
| --- | --- | --- |
| 1 | 阴平 ˉ（macron） | `nēi` |
| 2 | 阴上 ˊ（acute） | `hóu` |
| 3 | 阴去 不标 | `nei` |
| 4 | 阳平 ˋ（grave） | `nèi` |
| 5 | 阳上 ˇ（caron） | `něi` |
| 6 | 阳去 ˆ（circumflex） | `nêi` |

元音组合按粤拼书写顺序把符号标在第一个元音上；自成音节的 `m` / `ng` 标在首字母上（如 `m4` → `m̀`、`ng5` → `ňg`）。需要标准 Jyutping 写法时请切换到「数字」模式。

## 离线与隐私

- 所有前端资源（词典、脚本、字体、图标）都嵌入应用二进制，不加载任何远程资源。
- 前端 CSP 仅允许 `'self'` 与 Tauri IPC 连接，没有外部网络请求；Rust 端也没有网络调用代码。
- 仅有的文件访问是：导入时浏览器读取你选择的 TXT，导出时通过系统保存对话框写入你指定的路径。

## 运行与构建

### 直接运行

从发布产物中运行即可，无需安装 Node 或 Rust 运行时：

- Windows：`lyripin.exe`（需要系统自带 WebView2，Win11 已内置）
- macOS：`Lyripin.app`
- Linux：`lyripin`（需要 WebKitGTK 4.1 运行库，主流桌面发行版通常已安装）

### 从源码构建

依赖：

- Rust 1.77.2 及以上
- Tauri 2 的系统依赖：
  - **Windows**：MSVC Build Tools 与 Windows SDK（WebView2 运行时）
  - **macOS**：Xcode Command Line Tools
  - **Ubuntu / Debian**：
    ```bash
    sudo apt-get update
    sudo apt-get install -y \
      libwebkit2gtk-4.1-dev build-essential curl wget file \
      libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
    ```

先拉取依赖再运行：

```bash
cargo fetch
cargo run
```

构建发布版可执行文件：

```bash
cargo build --release
# 产物：target/release/lyripin（Windows 为 lyripin.exe）
```

生成各平台安装包（需要 Tauri CLI，不需要 Node 发包工具）：

```bash
cargo install tauri-cli --version "^2"
cargo tauri build
```

`Cargo.lock` 已随仓库提交，可复现相同依赖版本。前端没有打包步骤，`ui/` 目录直接被嵌入。

### 运行测试

需要 Node.js 20+（仅测试使用）：

```bash
node --test
```

`tests/conversion.test.mjs` 覆盖多音字默认判断与候选读音、手动改选读音、国语与粤语、声调样式、逐字「汉字：拼音」对照格式、标点与英文混排、提示词保护、换行与示例歌词。

### 持续集成

GitHub Actions 工作流位于 `.github/workflows/build.yml`：

- 每次推送与 PR：在 Ubuntu / Windows / macOS 上运行测试并构建发布版可执行文件，作为工作流产物上传（附带 `LICENSE` 与 `THIRD_PARTY_LICENSES.md`）。
- 推送 `v*` 标签或手动触发 `bundle` 任务：使用 `tauri-action` 打包 Windows（NSIS / MSI）、macOS（universal DMG）、Linux（deb / AppImage），标签构建会生成草稿 Release。

## 项目结构

```
.
├── Cargo.toml            Rust 包与 Tauri 依赖
├── tauri.conf.json       Tauri 配置（窗口、CSP、图标、Bundle）
├── build.rs
├── src/main.rs           应用入口、export_txt 与 set_window_title 命令
├── ui/
│   ├── index.html        三栏界面
│   ├── styles.css        macOS 风格样式与中英双语排版
│   ├── core.js           纯转换核心（语言调度、提示词、多音字候选与逐字对照排版）
│   ├── app.js            界面状态、中英文切换、多音字选择弹层、渲染、导入导出
│   ├── vendor/           pinyin-pro、to-jyutping（含许可）
│   └── fonts/            字标字体资源（含 OFL；当前界面使用系统字体）
├── icons/                各尺寸 PNG / ICO / ICNS
├── scripts/              图标生成与打包脚本
├── tests/                Node 测试
├── docs/                 截图等文档资源
└── .github/workflows/    CI
```

## 已知限制

- 拼音转换基于词组的静态词典，不结合整句语法。极少数人名、地名、古语或上下文多音字默认读音可能不准，可在中栏点击标红的字手动改选；手动选择仅在当前会话内有效。
- 多音字按引擎默认词典判断；不提供姓式优先模式（该模式会误伤常用词）。
- 提示词表是内置的，可通过修改 `ui/core.js` 中的 `CN_TAGS` / `EN_TAGS` 扩展；不带关键字的任意方括号片段 `[...]` 和 `【...】` 始终受保护。
- macOS 与 Linux 产物需在对应系统上打包；本项目作者仅在 Windows 上完成了本地构建与运行验证。

## 免责声明

- 拼音结果由第三方开源词典自动生成，仅供参考，不保证多音字、生僻字、人名地名等读音完全准确；发布前请自行核对。
- 用户导入、转换和导出的歌词内容由用户自行负责版权与合规；本工具不存储、不上传歌词。
- 使用生成的拼音歌词在 AI 音乐平台创作时，需遵守对应平台的服务条款；本软件与任何 AI 平台无关联。
- 软件按“现状”提供，不附带任何明示或默示担保；因使用本软件产生的损失，作者不承担责任。

## 许可

Lyripin 本体以 [Apache License 2.0](LICENSE) 发布，Copyright 2026 lyripin contributors。

内置的第三方组件（pinyin-pro、to-jyutping、Fraunces 字体等）及其许可全文见 [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)。
