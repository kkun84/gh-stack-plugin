---
description: スタックを最新のtrunkに同期する
---
gh-stackスキルに従い、スタックを同期する。

1. `gh stack view --json` で現状を確かめる。作業ツリーが汚れていたら止めて報告する。
2. remoteが複数ある場合は `--remote <name>` を付ける。
3. `gh stack sync` を実行し、conflictが出たら内容を報告して判断を仰ぐ。
