---
description: Pi Agent 是一款极简、可扩展的终端 AI 编码代理。本文带你完成安装、模型配置与首次任务，并整理常用工具、斜杠命令和 CLI 选项速查。
date: 2027-01-01
tags:
  - pi
  - agent
  - cli
---

# Pi Agent 入门

Pi 读作：“派”（π），是 Earendil 团队开源的终端 AI 编码代理，官方对它的定义是：**一个极简、可扩展、可以完全按你的工作流定制的 agent harness**。

用官方的话说：_Adapt Pi to your workflows, not the other way around.（让 pi 适应你自己的工作流，而不是反过来让你去适应 pi agent）_

## Pi 有什么特点

- **终端里的编码代理**：直接在当前目录工作，能理解项目结构、执行命令、编辑文件。
- **极简内核，按需扩展**：默认自带 `read`、`bash`、`edit`、`write` 四个工具；不内置子代理和计划模式，需要时可以自己写扩展或安装包。
- **模型无关**：支持 40 多个模型提供商（Anthropic、OpenAI、Google、DeepSeek、OpenRouter、Ollama 等），可用订阅、API Key 或本地模型。
- **会话自动保存且可分支**：会话以树结构存储，支持 `/tree`、`/fork`、`/clone`、`/compact`，也能导出或分享。
- **多种使用方式**：交互式终端界面、打印模式（`--print`）、JSON 事件流、RPC 以及 TypeScript SDK。
- **开源**：MIT 协议，代码托管在 [earendil-works/pi](https://github.com/earendil-works/pi)。

## 安装

macOS / Linux 推荐使用官方安装脚本（会固定依赖版本）：

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

Windows：

```powershell
powershell -c "irm https://pi.dev/install.ps1 | iex"
```

也可以用 npm 安装，需要 Node.js 22.19 或更高版本：

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

macOS / Linux 的 Nix 用户可以用：

```bash
nix profile add github:earendil-works/pi/stable
```

安装完成后验证：

```bash
pi --version
```

日常升级用 `pi update`；如果装了很多扩展包，可以用 `pi update --extensions` 一起更新。卸载 npm 安装的版本：

```bash
npm uninstall -g @earendil-works/pi-coding-agent
```

> 卸载不会删除 `~/.pi/agent/` 下的配置、凭据、会话和已安装的包。

## 配置模型

先进入你想让 Pi 工作的项目目录，再启动它：

```bash
cd /path/to/project
pi
```

在 Pi 的输入框里输入 `/login`，选择模型提供商，按提示完成订阅登录或填入 API Key。之后用 `/model` 选择具体模型；`/thinking` 可以调整推理强度。

也可以不登录、直接用环境变量提供 API Key，适合 CI 或不想把密钥存盘的情况：

```bash
export DEEPSEEK_API_KEY=sk-...
pi
```

常用提供商对应的环境变量包括 `ANTHROPIC_API_KEY`、`OPENAI_API_KEY`、`GEMINI_API_KEY`、`DEEPSEEK_API_KEY`、`OPENROUTER_API_KEY` 等，完整列表见官方 Providers 文档。

如果你想接入 Ollama、LM Studio、vLLM 等兼容 OpenAI 协议的本地服务，可以在 `~/.pi/agent/models.json` 里声明：

```json
{
  "providers": {
    "ollama": {
      "baseUrl": "http://localhost:11434/v1",
      "api": "openai-completions",
      "apiKey": "ollama",
      "models": [{ "id": "qwen2.5-coder:7b" }]
    }
  }
}
```

Pi 内置了 llama.cpp 路由器支持，可以直接用 `/llama` 管理本地 GGUF 模型。

## 第一个任务

启动后直接输入任务即可，例如：

```text
解释这个仓库的结构，以及如何运行它的检查。
```

```text
总结 @meeting-notes.md，并把待办事项保存到 action-items.md。
```

```text
比较 @previous.csv 和 @current.csv，并总结其中的重要变化。
```

几个好用的输入技巧：

| 操作           | 说明                                   |
| -------------- | -------------------------------------- |
| `@`            | 搜索并插入文件路径，例如 `@src/app.ts` |
| `Tab`          | 补全路径                               |
| 拖入或粘贴图片 | 让模型查看图片                         |
| `Shift+Enter`  | 输入换行（`Ctrl+J` 也可以）            |
| `Ctrl+G`       | 用外部编辑器编辑较长提示词             |
| `!git status`  | 执行命令并把输出带入对话               |
| `!!git status` | 执行命令但不把输出发给模型             |

执行过程中 Pi 会展示每一次工具调用和结果，`Ctrl+O` 展开或折叠工具输出，`Ctrl+T` 显示或隐藏思考过程。

Pi 在工作时你也可以继续输入：

| 你想做的事           | 操作                                 |
| -------------------- | ------------------------------------ |
| 调整当前任务         | 输入消息后按 `Enter`（下轮响应生效） |
| 追加后续任务         | 按 `Alt+Enter`，等当前任务结束后执行 |
| 把排队消息收回编辑器 | 按 `Alt+Up`                          |
| 中止当前任务         | 按 `Escape`                          |

## 管理会话

Pi 会自动保存会话（按工作目录分组，默认位于 `~/.pi/agent/sessions/`）。退出后，在同一个目录下可以恢复：

```bash
pi --continue   # 继续当前目录最近一次会话
pi --resume     # 打开会话选择器
```

在交互界面里，常用的会话命令：

| 命令           | 作用                                       |
| -------------- | ------------------------------------------ |
| `/new`         | 开始新会话                                 |
| `/resume`      | 切换到其他已保存的会话                     |
| `/name <名称>` | 给当前会话命名                             |
| `/session`     | 查看会话文件、ID、消息数、Token 用量与费用 |
| `/tree`        | 在会话树中跳转到任意历史节点继续           |
| `/fork`        | 从某条历史消息新建会话                     |
| `/clone`       | 复制当前分支为新会话                       |
| `/compact`     | 压缩上下文（默认接近上限时也会自动压缩）   |
| `/copy`        | 复制最后一条助手回复                       |
| `/export`      | 导出为 HTML 或 JSONL                       |
| `/share`       | 上传会话并获取查看链接                     |

分享或导出前请检查内容，会话中可能包含提示词、命令输出、文件内容和凭据。

## 内置工具

默认启用的四个核心工具：

| 工具    | 作用                       |
| ------- | -------------------------- |
| `read`  | 读取文本文件和受支持的图片 |
| `bash`  | 执行 Shell 命令            |
| `edit`  | 对已有文件做精确文本替换   |
| `write` | 创建或覆盖文件             |

此外还内置了 `grep`（搜索文件内容）、`find`（按 glob 查找路径）、`ls`（列出目录）、`powershell`（Windows），以及两个默认关闭的工具：

- `codemode`：在 QuickJS 沙箱里运行 JavaScript，用脚本批量调用其他工具（例如并发调用、过滤大输出），只有脚本结果会返回给模型。
- `tool_search`：按需搜索并加载未直接声明的工具（例如 MCP 工具）。

用 `--tools` 临时指定本次运行的工具，例如只看不改：

```bash
pi --tools read,grep,find,ls --print "Review this project"
```

启用 `codemode` 可以临时加参数，或写入设置长期开启：

```bash
pi --tools +codemode
```

```json
{
  "defaultTools": ["+codemode"]
}
```

设置文件位于 `~/.pi/agent/settings.json`（全局）或 `.pi/settings.json`（项目级）。

### 接入 MCP

Pi 原生支持 Model Context Protocol，可以直接接入已有的 MCP 服务器：

```bash
pi mcp add filesystem -- npx -y @modelcontextprotocol/server-filesystem .
pi mcp list
pi
```

会话中用 `/mcp` 查看连接状态、登录、重连或调整工具暴露方式。MCP 工具统一命名为 `mcp__<server>__<tool>`，默认通过 `codemode` 调用。

## 常用命令速查

### CLI 命令

| 命令                                     | 说明                                   |
| ---------------------------------------- | -------------------------------------- |
| `pi`                                     | 在当前目录启动交互式界面               |
| `pi "任务描述"`                          | 启动并带上初始提示词                   |
| `pi -p "总结这个仓库"`                   | 打印模式：执行一次，输出最终文本后退出 |
| `git diff \| pi --print "审查这次改动"`  | 把管道输入作为上下文                   |
| `pi --mode json "检查项目"`              | 输出 JSONL 事件流                      |
| `pi --mode rpc`                          | 通过 stdin/stdout 的 JSON 协议控制 Pi  |
| `pi --model sonnet:high`                 | 指定模型与思考等级启动                 |
| `pi --thinking high`                     | 设置思考等级（`off` 到 `max`）         |
| `pi --continue` / `pi --resume`          | 继续最近会话 / 选择会话                |
| `pi --list-models`                       | 列出可用模型                           |
| `pi install <source>`                    | 安装扩展包（npm、git 或本地路径）      |
| `pi list`                                | 列出已安装的包                         |
| `pi remove <source>`                     | 移除扩展包                             |
| `pi update`                              | 更新 Pi 自身                           |
| `pi update --extensions`                 | 更新所有已安装的包                     |
| `pi config`                              | 配置要加载的包资源与内置扩展           |
| `pi auth login <provider>`               | 在终端完成提供商登录                   |
| `pi mcp add <server>`                    | 添加 MCP 服务器                        |
| `pi mcp list` / `pi mcp remove <server>` | 查看 / 移除 MCP 服务器                 |

### 斜杠命令

| 命令                  | 说明                                         |
| --------------------- | -------------------------------------------- |
| `/login`、`/logout`   | 管理提供商登录与凭据                         |
| `/model`、`/thinking` | 选择模型、设置思考等级                       |
| `/settings`           | 打开常用设置                                 |
| `/trust`              | 保存当前项目的信任决定                       |
| `/mcp`                | 管理 MCP 服务器                              |
| `/reload`             | 重新加载快捷键、扩展、技能、模板和上下文文件 |
| `/hotkeys`            | 查看当前生效的快捷键                         |
| `/changelog`          | 查看更新日志                                 |
| `/bug [描述]`         | 准备私有问题报告                             |
| `/quit`               | 退出 Pi                                      |

技能会以 `/skill:<name>` 的形式出现，提示模板则以文件名作为斜杠命令。输入 `/` 可以搜索当前会话中所有可用命令。

### 常用快捷键

| 快捷键                  | 作用                               |
| ----------------------- | ---------------------------------- |
| `Enter` / `Shift+Enter` | 发送 / 换行                        |
| `Escape`                | 中止当前任务；连按两次打开 `/tree` |
| `Ctrl+L`                | 打开模型选择器                     |
| `Ctrl+P`                | 在可用模型间切换                   |
| `Shift+Tab`             | 循环切换思考等级                   |
| `Ctrl+O`                | 展开或折叠工具输出                 |
| `Ctrl+T`                | 显示或隐藏思考块                   |
| `Ctrl+X`                | 复制最后一条助手回复               |
| `Ctrl+C`                | 清空输入（连按两次退出）           |
| `Ctrl+D`                | 退出 Pi（编辑器为空时）            |

## 按需定制 Pi

Pi 的扩展体系按"从轻到重"分成几层，官方建议从最轻的机制开始选：

| 需求                             | 用什么                                        |
| -------------------------------- | --------------------------------------------- |
| 给某个目录设定长期生效的指令     | `AGENTS.md`                                   |
| 复用一段固定的提示词             | Prompt Template（`~/.pi/agent/prompts/*.md`） |
| 为一类任务提供专门说明和配套文件 | Skill（`SKILL.md` + 脚本/参考）               |
| 添加可执行工具、命令或事件处理   | Extension（TypeScript 模块）                  |
| 换一套终端配色或界面             | Theme                                         |
| 打包分发以上资源                 | Pi Package                                    |

例如在 `~/.pi/agent/prompts/review.md` 写一个模板，文件名就会变成 `/review` 命令；在 `~/.pi/agent/extensions/` 放一个 TypeScript 文件，就能注册自定义工具、拦截工具调用或添加新命令。改完之后在会话中执行 `/reload` 即可生效。

配置文件分为两层：用户级在 `~/.pi/agent/`，项目级在项目根目录的 `.pi/`（需要先授予项目信任才会加载）。

## 安装与管理扩展

Pi 的扩展、技能、提示模板和主题可以打包成 **Pi Package**，通过 npm、git 或本地路径分发。官方提供了包目录，可以在里面搜索并查看每个包的说明、下载量和来源。

### 搜索扩展

打开官方 [Pi 包目录](https://pi.dev/packages) 搜索或浏览：

- **Official / Made by Earendil**：官方维护的包，例如语音输入、Radius 集成等；
- **Most downloaded / Rising**：按下载量排序的热门包，如 `pi-mcp-adapter`、`pi-subagents` 等；
- 点击包名可以进入详情页查看 README 与安装命令。

安装前建议先看一眼包的说明和源码。扩展会以你的系统权限在 Pi 进程内运行，只应安装可信来源的包。

### 安装扩展

找到包名后，用 `pi install <source>` 安装：

```bash
# 从 npm 安装
pi install npm:pi-mcp-adapter

# 从 git 仓库安装（可指定 tag 或 commit）
pi install git:github.com/user/repo@v1

# 从本地目录安装
pi install ./local-package

# 只安装到当前项目，而不是全局
pi install -l npm:pi-mcp-adapter
```

不想写入配置、只想临时试用，可以用 `-e` 加载一次：

```bash
pi -e npm:@example/pi-tools
pi -e ./my-extension.ts
```

### 安装到哪里

通过 `pi install` 安装的包会记录在设置文件的 `packages` 字段中，Pi 启动时自动加载：

| 范围           | 设置文件                    | 说明                                                                     |
| -------------- | --------------------------- | ------------------------------------------------------------------------ |
| 全局（默认）   | `~/.pi/agent/settings.json` | 所有项目生效；npm 包实际安装在 Pi 的 npm 目录（默认 `~/.pi/agent/npm/`） |
| 项目级（`-l`） | `.pi/settings.json`         | 仅当前项目生效，需要先授予项目信任才会加载                               |

也可以不打包，直接把单个扩展文件放到自动发现目录：

```text
~/.pi/agent/extensions/     # 全局：支持 *.ts、*.js、子目录 index.ts 或带 pi.extensions 的 package.json
.pi/extensions/             # 项目级：结构相同，需要项目信任
```

放好文件后在 Pi 里执行 `/reload` 即可生效。

### 管理已安装的扩展

| 命令                     | 作用                                                                              |
| ------------------------ | --------------------------------------------------------------------------------- |
| `pi list`                | 查看已安装的包                                                                    |
| `pi config`              | 打开 TUI，启用或禁用包里的扩展、技能、模板等资源（`pi config -l` 编辑项目级配置） |
| `pi update --extensions` | 更新所有已安装的包                                                                |
| `pi update <source>`     | 更新指定的包                                                                      |
| `pi remove <source>`     | 移除包及其设置项记录                                                              |

如果在当前会话里修改了扩展文件，执行 `/reload` 重新加载。

## 安全提醒

Pi 的设计是"不打断"：它**不会在每次工具调用前询问确认**，工具和扩展以启动 Pi 的操作系统用户权限运行，并且没有内置沙箱。项目信任只控制项目内配置和资源是否加载，并不是运行时隔离。

建议：

- 重要工作前先用 Git 或备份留好退路；
- 不要用它直接操作来历不明的仓库、扩展或技能；
- 无人值守或不可信内容的场景，把 Pi 放进容器或沙箱中运行；
- 导出或分享会话前检查内容，避免泄露密钥与敏感信息。

## 参考来源

- [Pi 官网](https://pi.dev)
- [Pi 官方文档](https://docs.earendil.com/pi/latest)
- [Pi GitHub 仓库](https://github.com/earendil-works/pi)
- [模型目录](https://pi.dev/models)
- [Pi 包目录](https://pi.dev/packages)
