# AnySearch for DeepSeek Harness

**English** · [简体中文](README.zh-CN.md) · [npm](https://www.npmjs.com/package/dsh-web-search-anysearch) · [Releases](https://github.com/mcxianyujun/dsh-web-search-anysearch/releases/latest) · [Changelog](CHANGELOG.md)

Use [AnySearch](https://anysearch.com) with the native `web_search` tool in [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). The plugin returns titles, links and snippets, deduplicates URLs and leaves web fetching and model selection unchanged. No separate MCP server is required.

**Plugin v0.1.3 requires an AnySearch API key.** [AnySearch offers limited keyless access](https://www.anysearch.com/docs/usage-and-rate-limits), but [this version](src/index.ts) checks for a key before sending a request. A DeepSeek model key cannot authenticate an AnySearch request.

## Desktop quick start

These steps target Windows Desktop 0.3.0-rc.2 and plugin v0.1.3. We verified provider registration on Desktop and tested installation and removal in an isolated profile.

### 1. Install or upgrade

Launch Desktop once. Use the application menu to set up the `dsh` command, then choose **Quit**. Closing the window can leave the app running in the system tray.

Open a new PowerShell window and run the following command. It also upgrades an earlier npm installation.

```powershell
dsh plugin --profile desktop add dsh-web-search-anysearch@0.1.3
```

If PowerShell cannot find `dsh`, use the bundled CLI at the default Windows installation path.

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add dsh-web-search-anysearch@0.1.3
```

<details>
<summary>Install from a GitHub release instead</summary>

Download `dsh-web-search-anysearch-0.1.3.tgz` and `SHA256SUMS` from [v0.1.3](https://github.com/mcxianyujun/dsh-web-search-anysearch/releases/tag/v0.1.3). Keep the tarball in a permanent directory because the profile references its path. Compare the hash with the published checksum before installing.

```powershell
Get-FileHash ./dsh-web-search-anysearch-0.1.3.tgz -Algorithm SHA256
dsh plugin --profile desktop add ./dsh-web-search-anysearch-0.1.3.tgz
```

</details>

### 2. Select the provider and save your key

1. Reopen Desktop. In **Plugins**, open the built-in **Web Search and Fetch** settings.
2. Select `anysearch` as the **web search provider** and save. Leave the fetch provider unchanged.
3. In **Web Search (AnySearch)**, save your AnySearch API key and check its status. Skip this step if the key is already configured.

Desktop and Web use separate profiles. Install the plugin in `desktop` even if you previously used it in Web. When switching from a source installation in the same profile, use the matching uninstaller first to avoid duplicate registration.

### 3. Verify a search

Try this prompt in a new conversation.

> Use web_search to find the latest DeepSeek Harness release on GitHub. Give me its version and the original link.

Expand the tool call and check the returned sources. A live search verifies connectivity and available quota. Your query goes to the configured AnySearch endpoint.

## Search settings

Start with the defaults. **Saving blank fields preserves their values. Reset clears all saved plugin fields, including the API key.** The form shows key status without displaying the secret.

| Setting | Credential reference | Default and accepted values |
| --- | --- | --- |
| API key | `ANYSEARCH_API_KEY` | Required by v0.1.3 |
| Base URL | `ANYSEARCH_BASE_URL` | `https://api.anysearch.com`. The plugin appends `/v1/search`. |
| Max results | `ANYSEARCH_MAX_RESULTS` | 10 by default, range 1–20 |
| Zone | `ANYSEARCH_ZONE` | Optional, `cn` or `intl` |
| Language | `ANYSEARCH_LANGUAGE` | Optional, e.g. `zh-CN` or `en` |
| Format | `ANYSEARCH_FORMAT` | `json` by default, also accepts `markdown` |

The configured endpoint receives the API key. Use a trusted endpoint and store the key through Harness credentials. Keep secrets out of repositories, chat messages and diagnostic logs.

## Web and Headless

Choose the command for your profile. Desktop users can skip this section.

```sh
dsh plugin --profile web add dsh-web-search-anysearch@0.1.3
dsh plugin --profile headless add dsh-web-search-anysearch@0.1.3
```

Select `anysearch` in the UI when available. For Headless, make `ANYSEARCH_API_KEY` available to Harness and merge the following into `<DSH_HOME>/profiles/<profile>/cordis.patch.yml`. If an `id: web` entry exists, update only the relevant field. Restart the target process.

```yaml
- id: web
  config:
    searchProvider: anysearch
```

The CLI registers the bundle. Adding another `insert` entry or running the legacy installer in the same profile can register the plugin twice.

## Uninstall

Select and save another search provider first. Quit Desktop and run the following command.

```sh
dsh plugin --profile desktop remove dsh-web-search-anysearch
```

For Web or Headless, replace `desktop` with the profile name. Restore or remove any manual `searchProvider: anysearch` override. To delete saved credentials, use the plugin's Reset action before uninstalling.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| AnySearch is unloaded or incompatible | Check the profile and plugin version. Install v0.1.3 for Desktop 0.3.0-rc.2, fully quit the app and reopen it. |
| Another provider handles searches | Check that `anysearch` is saved as the search provider in the active profile. |
| `WEB_PROVIDER_CREDENTIAL_MISSING` | Configure `ANYSEARCH_API_KEY` for the running Harness process. |
| HTTP 401 or 403 | Check the key, endpoint and access permissions. |
| HTTP 429 | Reduce request frequency and check your AnySearch quota. |

## Development and legacy scripts

Use Node.js 22 and pnpm 9 to match CI. Tests use mocked responses and require no live API key.

```sh
pnpm install --frozen-lockfile
pnpm check
```

The build generates `lib/`. See [package.json](package.json) for supported peer versions. The plugin retains the Harness 0.1 settings installer and registers the provider on 0.2 and 0.3 without that legacy method.

For legacy Windows source installs, run the appropriate script from the built checkout. Replace `-Web` with `-Headless` or `-Both` to change scope. Keep the checkout in place while linked.

| Action | PowerShell |
| --- | --- |
| Preview | `.\scripts\install.ps1 -Web -DryRun` |
| Install | `.\scripts\install.ps1 -Web` |
| Uninstall | `.\scripts\uninstall.ps1 -Web` |

[MIT license](LICENSE) · Thanks to the DeepSeek Harness and AnySearch communities. AI coding assistants contributed to development.
