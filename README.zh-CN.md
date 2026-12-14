# AnySearch for DeepSeek Harness

[English](README.md) · **简体中文** · [npm](https://www.npmjs.com/package/dsh-web-search-anysearch) · [下载发行包](https://github.com/mcxianyujun/dsh-web-search-anysearch/releases/latest) · [更新记录](CHANGELOG.md)

让 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的 `web_search` 工具通过 [AnySearch](https://anysearch.com) 搜索网页，返回标题、链接和摘要，并按网址去重。插件使用 Harness 原生搜索接口，无需另开 MCP 服务。

**插件 v0.1.3 需要 AnySearch API Key。** [AnySearch 官方提供少量免密钥调用](https://www.anysearch.com/docs/usage-and-rate-limits)，但[当前版本](src/index.ts)会在发出请求前检查密钥。 DeepSeek 的模型密钥不能用于 AnySearch。插件只接管网页搜索，网页获取和模型选择保持原样。

## 桌面端快速开始

以下步骤适用于 Windows 版 DeepSeek Harness 0.3.0-rc.2 和插件 v0.1.3。已在桌面端验证提供方加载，并在独立配置中验证安装与卸载。

### 1. 安装或升级

首次使用先打开一次桌面端。通过「应用 → 管理 dsh 命令」配置命令行，然后从「应用 → 退出」完全退出。只关闭窗口可能让程序留在托盘。

打开新的 PowerShell 窗口，运行以下命令。通过 npm 安装的旧版也可用这条命令升级。

```powershell
dsh plugin --profile desktop add dsh-web-search-anysearch@0.1.3
```

如果 PowerShell 找不到 `dsh`，默认安装位置可直接运行以下命令。

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add dsh-web-search-anysearch@0.1.3
```

<details>
<summary>改用 GitHub 发行包安装</summary>

从 [v0.1.3](https://github.com/mcxianyujun/dsh-web-search-anysearch/releases/tag/v0.1.3) 下载 `dsh-web-search-anysearch-0.1.3.tgz` 和 `SHA256SUMS`。在固定目录中保存安装包，核对 SHA-256 后运行以下命令。配置会引用本地文件路径，请保留安装包。

```powershell
Get-FileHash ./dsh-web-search-anysearch-0.1.3.tgz -Algorithm SHA256
dsh plugin --profile desktop add ./dsh-web-search-anysearch-0.1.3.tgz
```

</details>

### 2. 选择提供方并保存密钥

1. 重新打开桌面端，进入「插件 → 内置插件配置 → 网页搜索与获取」。
2. 将**网页搜索提供方**设为 `anysearch` 并保存。「网页获取提供方」可以保持原设置。
3. 在「网页搜索（AnySearch）」设置中填入 AnySearch API Key，保存后检查是否显示已配置。已有密钥时可跳过此步。

从 Web 迁移时，插件需要在 `desktop` 配置中单独安装。若同一配置中的旧版通过源码脚本安装，先用对应脚本卸载旧注册，避免重复加载。

### 3. 验证搜索

在新会话中发送以下请求。

> 请调用 web_search 查找 DeepSeek Harness 的最新 GitHub Release，给出版本号和原始链接。

展开工具调用，检查是否返回来源链接。仅看到插件已安装或密钥已配置，仍需实际搜索才能验证联网和额度。请求会把查询词发往配置的 AnySearch 接口。

## 搜索选项

默认配置适用于首次使用。**保存时留空会保留原值。重置会清除插件保存的全部字段，包括 API Key。** 界面显示密钥状态，不回显密钥。

| 设置 | 凭据引用 | 默认值与用法 |
| --- | --- | --- |
| API Key | `ANYSEARCH_API_KEY` | 必填，使用 AnySearch 的密钥 |
| 接口地址 | `ANYSEARCH_BASE_URL` | `https://api.anysearch.com`，插件自动追加 `/v1/search` |
| 最大结果数 | `ANYSEARCH_MAX_RESULTS` | 默认 10，可填 1–20 |
| 区域 | `ANYSEARCH_ZONE` | 可选，`cn` 或 `intl` |
| 语言 | `ANYSEARCH_LANGUAGE` | 可选，例如 `zh-CN`、`en` |
| 格式 | `ANYSEARCH_FORMAT` | 默认 `json`，也支持 `markdown` |

插件会把密钥随请求发送到接口地址，请只使用可信地址。通过 Harness 凭据服务保存密钥，避免把密钥写进仓库、聊天或诊断日志。

## Web 与 Headless

按使用方式选择一条命令。桌面端用户无需执行。

```sh
dsh plugin --profile web add dsh-web-search-anysearch@0.1.3
dsh plugin --profile headless add dsh-web-search-anysearch@0.1.3
```

在有界面的配置中选择 `anysearch`。无界面运行时，确保 Harness 能读取 `ANYSEARCH_API_KEY`，并在 `<DSH_HOME>/profiles/<profile>/cordis.patch.yml` 中合并以下配置。已有 `id: web` 时只更新对应字段，保留其他设置。重启目标进程后生效。

```yaml
- id: web
  config:
    searchProvider: anysearch
```

CLI 已注册插件，无需再手写 `insert`。旧版 Windows 源码脚本会自行添加注册和提供方设置，请勿混用。

## 卸载

先切换到其他搜索提供方并保存，退出桌面端后运行以下命令。

```sh
dsh plugin --profile desktop remove dsh-web-search-anysearch
```

Web 或 Headless 用户将 `desktop` 换成对应配置名。手动写入的 `searchProvider: anysearch` 需要自行移除或还原。如需删除保存的密钥，请在卸载前使用插件的重置功能。

## 常见问题

| 现象 | 处理方法 |
| --- | --- |
| `anysearch（未加载）` 或版本不兼容 | 检查当前配置和插件版本。桌面端 0.3.0-rc.2 请安装 v0.1.3，并完全退出后重开。 |
| 搜索仍使用其他服务 | 检查「网页搜索提供方」是否已保存为 `anysearch`，以及是否选错了配置。 |
| `WEB_PROVIDER_CREDENTIAL_MISSING` | 为当前 Harness 进程配置 `ANYSEARCH_API_KEY`。 |
| HTTP 401 / 403 | 检查密钥、接口地址和访问权限。 |
| HTTP 429 | 降低请求频率并检查 AnySearch 额度。 |

## 开发与旧版脚本

从源码构建可使用 Node.js 22 和 pnpm 9，与仓库 CI 一致。测试使用模拟响应，不需要真实密钥。

```sh
pnpm install --frozen-lockfile
pnpm check
```

`lib/` 由构建生成。兼容范围见 [package.json](package.json) 的 `peerDependencies`。插件保留了 Harness 0.1 系列的设置注册逻辑，0.2 和 0.3 系列可在缺少旧接口时注册提供方。

在已构建的源码目录中，旧版 Windows 用户可按需运行以下脚本。将 `-Web` 换为 `-Headless` 或 `-Both` 可调整作用范围。使用链接安装后请保留源码目录。

| 操作 | PowerShell |
| --- | --- |
| 预览 | `.\scripts\install.ps1 -Web -DryRun` |
| 安装 | `.\scripts\install.ps1 -Web` |
| 卸载 | `.\scripts\uninstall.ps1 -Web` |

[MIT 许可证](LICENSE) · 感谢 DeepSeek Harness 和 AnySearch 社区。项目开发使用了 AI 编程助手。
