# gh-stack-plugin

GitHubの[`gh-stack`](https://github.com/github/gh-stack)をAIコーディングエージェントから安全に扱うためのプラグインです。

## 含まれる機能

### 1. 公式スキル（`skills/gh-stack/`）

`github/gh-stack`同梱の公式スキルとリファレンスをそのまま利用できます。

### 2. スラッシュコマンド（`commands/`）

| コマンド | 説明 |
| --- | --- |
| `split` | 現在の作業をレビューしやすいスタックPRに分割する |
| `status` | `gh stack view --json`でスタックの状態・PR状況・rebase要否を報告する |
| `sync` | 作業ツリーを確認したうえでスタックを最新のtrunkに同期する |

### 3. 対話コマンドの安全ガード（`hooks/guard.py` / `orca/worker.ts`）

非対話環境でTUIや入力待ちになって固まる`gh stack`コマンドをブロックし、代替フラグを案内します。

| 対象コマンド | 条件 | 案内される対処 |
| --- | --- | --- |
| `gh stack view` | `--json` / `--short`なし | `gh stack view --json`を使う |
| `gh stack submit` | `--auto`なし | `--auto`を付ける |
| `gh stack init` | ブランチ名なし | `gh stack init <branch>...`と名前を渡す |
| `gh stack add` | ブランチ名なし | `gh stack add <branch>`と名前を渡す |
| `gh stack checkout` | 対象指定なし | 対象ブランチ・番号を渡す |
| `gh stack switch` | 常時 | `up` / `down` / `top` / `bottom`を使う |
| `gh stack modify` | 常時 | TUI専用のため非対話実行不可 |
| `gh stack merge` | `--yes`なし | `--yes`を付ける（Claude Codeでは実行前に確認を挟む） |

### 4. 自動セットアップ（`hooks/ensure-gh-stack.sh`）

セッション開始時に`gh stack`が未導入であれば`gh extension install github/gh-stack`を試みます。

## 対応環境

| 環境 | 設定ファイル | 導入方法 |
| --- | --- | --- |
| **Claude Code** | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `hooks/hooks.json` | マーケットプレイスまたはローカルプラグインとして追加 |
| **Codex** | `.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json` | プラグインとして追加 |
| **GitHub Copilot CLI / Agent Plugins 1.0** | `plugin.json`, `.github/plugin/marketplace.json` | プラグインとして追加 |
| **Orca** | `orca-plugin.json`, `orca/worker.ts` | Settings → Pluginsでルートフォルダーを選択、または`orca plugin install <path>` |

## 追加したファイル

<details>
<summary>ファイル一覧を見る</summary>

### プラグイン・マーケットプレイス定義
- `plugin.json` — Agent Plugins 1.0マニフェスト
- `.claude-plugin/plugin.json` / `.claude-plugin/marketplace.json`
- `.codex-plugin/plugin.json` / `.agents/plugins/marketplace.json`
- `.github/plugin/marketplace.json`
- `orca-plugin.json`

### コマンド・フック・ワーカー
- `commands/split.md`
- `commands/status.md`
- `commands/sync.md`
- `hooks/hooks.json`
- `hooks/guard.py`
- `hooks/ensure-gh-stack.sh`
- `orca/worker.ts`
- `orca/worker.test.ts`

</details>
