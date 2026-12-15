# Lyripin 第三方组件与许可说明

Lyripin 本体以 Apache License 2.0 发布（见 `LICENSE`）。应用内嵌了以下第三方组件，其版权与许可声明如下。各组件的完整许可原文也随源码保存在对应目录中。

## 1. pinyin-pro 3.29.5（国语拼音引擎）

- 项目：https://github.com/zh-lx/pinyin-pro
- 用途：按词组上下文将汉字转换为带调或数字声调的普通话拼音。
- 许可：MIT
- 版权：Copyright (c) 2022-present zh-lx
- 随附文件：`ui/vendor/pinyin-pro.js`、`ui/vendor/pinyin-pro.LICENSE.txt`

```
MIT License

Copyright (c) 2022-present zh-lx

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. to-jyutping 3.1.1（粤语粤拼引擎）

- 项目：https://github.com/CanCLID/to-jyutping
- 用途：按粤语词典将汉字转换为粤拼（Jyutping），支持简化字与粤语口语字。
- 许可：BSD 2-Clause
- 版权：Copyright (c) 2024 Cantonese Computational Linguistics Infrastructure Development Workgroup
- 随附文件：`ui/vendor/to-jyutping.mjs`、`ui/vendor/to-jyutping.LICENSE.txt`

```
BSD 2-Clause License

Copyright (c) 2024 Cantonese Computational Linguistics Infrastructure Development Workgroup
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## 3. Fraunces 可变字体（品牌字标）

- 项目：https://github.com/undercasetype/Fraunces
- 用途：仅用于界面字标 “lyripin” 的展示；使用未经修改的官方拉丁字符子集。
- 许可：SIL Open Font License 1.1
- 版权：Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces)
- 随附文件：`ui/fonts/fraunces-latin-wght.woff2`、`ui/fonts/fraunces.LICENSE.txt`（含 OFL 1.1 全文）

## 4. Tauri 2 及 Rust 生态依赖

- Tauri：https://tauri.app/ ，MIT / Apache-2.0
- tao、wry、tauri-plugin-dialog、serde 等 Rust crate：均为 MIT / Apache-2.0 许可，具体版本见 `Cargo.lock`。

## 5. 示例歌词

界面中的国语、粤语示例歌词为 Lyripin 项目原创，随项目以 Apache-2.0 发布，不涉及任何第三方歌词版权。
