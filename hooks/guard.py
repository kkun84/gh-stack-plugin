#!/usr/bin/env python3
"""gh stack の対話コマンドを止め、mergeは確認を挟む。"""
import json, re, sys

try:
    cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
except Exception:
    sys.exit(0)

def out(decision, reason):
    print(json.dumps({"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": decision,
        "permissionDecisionReason": reason}}))
    sys.exit(0)

# コマンドを ; && || | 改行で分け、gh stack で始まるものだけ見る
for seg in re.split(r"&&|\|\||;|\||\n", cmd):
    m = re.match(r"\s*(?:\w+=\S+\s+)*gh\s+stack\s+(\S+)?(.*)", seg)
    if not m:
        continue
    sub, rest = m.group(1) or "", m.group(2)
    flags = rest.split()
    args = [f for f in flags if not f.startswith("-")]
    if sub == "view" and "--json" not in flags and "--short" not in flags:
        out("deny", "gh stack view はTUIで固まる。gh stack view --json を使う。")
    if sub == "submit" and "--auto" not in flags:
        out("deny", "gh stack submit はPRごとにタイトルを訊く。--auto を付ける。")
    if sub == "init" and not args:
        out("deny", "gh stack init はブランチ名を訊く。gh stack init <branch>... と名前を渡す。")
    if sub == "add" and not args:
        out("deny", "gh stack add は名前を訊く。gh stack add <branch> と名前を渡す。")
    if sub == "checkout" and not args:
        out("deny", "gh stack checkout は選択メニューを開く。対象を渡す。")
    if sub == "switch":
        out("deny", "gh stack switch はメニュー専用。up / down / top / bottom を使う。")
    if sub == "modify":
        out("deny", "gh stack modify はTUI専用で、非対話の経路が無い。")
    if sub == "merge":
        if "--yes" not in flags:
            out("deny", "gh stack merge は --yes が必要。")
        out("ask", "スタックをmergeする。取り消せないため確認する。")
sys.exit(0)
