import type { OrcaWorkerApi } from 'orca/worker'

const SHELL_TOOL_RE = /^(?:bash|sh|shell|exec|terminal|run_command|execute_command)$/i

export function checkGhStackCommand(command: string): string | null {
  for (const seg of command.split(/&&|\|\||;|\||\n/)) {
    const match = seg.match(/^\s*(?:\w+=\S+\s+)*gh\s+stack\s+(\S+)?(.*)/)
    if (!match) continue

    const sub = match[1] ?? ''
    const rest = (match[2] ?? '').trim()
    const flags = rest ? rest.split(/\s+/) : []
    const args = flags.filter((f) => !f.startsWith('-'))

    if (sub === 'view' && !flags.includes('--json') && !flags.includes('--short')) {
      return 'gh stack view はTUIで固まる。gh stack view --json を使う。'
    }
    if (sub === 'submit' && !flags.includes('--auto')) {
      return 'gh stack submit はPRごとにタイトルを訊く。--auto を付ける。'
    }
    if (sub === 'init' && args.length === 0) {
      return 'gh stack init はブランチ名を訊く。gh stack init <branch>... と名前を渡す。'
    }
    if (sub === 'add' && args.length === 0) {
      return 'gh stack add は名前を訊く。gh stack add <branch> と名前を渡す。'
    }
    if (sub === 'checkout' && args.length === 0) {
      return 'gh stack checkout は選択メニューを開く。対象を渡す。'
    }
    if (sub === 'switch') {
      return 'gh stack switch はメニュー専用。up / down / top / bottom を使う。'
    }
    if (sub === 'modify') {
      return 'gh stack modify はTUI専用で、非対話の経路が無い。'
    }
    if (sub === 'merge' && !flags.includes('--yes')) {
      return 'gh stack merge は --yes が必要。'
    }
  }
  return null
}

function extractCommand(input: unknown): string | null {
  if (!input || typeof input !== 'object') return null
  const record = input as Record<string, unknown>
  if (typeof record.command === 'string') return record.command
  if (typeof record.CommandLine === 'string') return record.CommandLine
  return null
}

export default function activate(orca: OrcaWorkerApi) {
  orca.hooks.on('agent.tool.before', (event) => {
    if (!SHELL_TOOL_RE.test(event.tool)) return
    const command = extractCommand(event.input)
    if (!command) return
    const reason = checkGhStackCommand(command)
    if (reason) return { deny: reason }
  })

  orca.hooks.on('terminal.send', (event) => {
    const reason = checkGhStackCommand(event.text)
    if (reason) return { deny: reason }
  })
}
