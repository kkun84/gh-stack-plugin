# gh-stack プラグイン化の追加分

このリポジトリは [github/gh-stack](https://github.com/github/gh-stack) の全体に、プラグインとマーケットプレイスのファイルだけを足したものです。公式のファイルは変更していません。足したのは次のファイルです: `plugin.json`、`.claude-plugin/`、`.codex-plugin/`、`.github/plugin/`、`.agents/plugins/`、`hooks/`、`commands/`、この `PLUGIN.md`。

[Agent Plugins 1.0](https://github.com/agentplugins/agent-plugins-spec) に従う共通部分と、Claude Code専用の追加物でできています。

## 構成

| 場所 | 内容 | 対応 |
|---|---|---|
| `plugin.json` | Agent Plugins 1.0 のマニフェスト | 共通 |
| `skills/gh-stack/` | GitHub公式のスキル(このリポジトリ自体が持つもの) | 共通 |
| `hooks/`, `commands/`, `.claude-plugin/plugin.json` | 安全ガード、起動時のCLI導入、`/gh-stack:split` `:status` `:sync` | Claude Code専用 |
| `.codex-plugin/plugin.json` | Codex用のマニフェスト | Codex専用 |
| `.claude-plugin/marketplace.json` | マーケットプレイス | Claude Code |
| `.github/plugin/marketplace.json` | マーケットプレイス(同じ内容) | GitHub Copilot |
| `.agents/plugins/marketplace.json` | マーケットプレイス | Codex |

フックとコマンドは、Agent Plugins 1.0 の対象外です。そのため、Claude Code以外では共通のスキルだけが効きます。

## 入れ方

Claude Code:

```
/plugin marketplace add kkun84/gh-stack-plugin
/plugin install gh-stack@gh-stack-marketplace
```

クラウドで常に有効にするには、リポジトリの `.claude/settings.json` に書きます。

```json
{
  "extraKnownMarketplaces": {
    "gh-stack-marketplace": { "source": { "source": "github", "repo": "kkun84/gh-stack-plugin" } }
  },
  "enabledPlugins": { "gh-stack@gh-stack-marketplace": true }
}
```

GitHub Copilot CLI と VS Code では、このリポジトリをマーケットプレイスとして追加します。VS Code では設定 `chat.plugins.marketplaces` に追加します。

## 前提

`gh stack` 拡張が要ります。Claude Codeでは、起動時に無ければ自動で入れます。他では手動で入れます。

```
gh extension install github/gh-stack
```

スタックPRは、GitHubがその機能を有効にしたリポジトリでしか動きません。

## 動作確認の状況

- 確認済み: 安全ガードの単体テスト、JSONの構文
- 未確認: 各製品での実際のインストール(特にCodexとCopilot)、`/gh-stack:*` の3コマンド
