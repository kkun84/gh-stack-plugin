import { assert, mountWorker, test } from 'orca/testing'
import * as workerModule from './worker'

test('denies interactive gh stack commands in agent.tool.before', async () => {
  const worker = await mountWorker(workerModule)
  const cases = [
    'gh stack view',
    'gh stack submit',
    'gh stack init',
    'gh stack add',
    'gh stack checkout',
    'gh stack switch',
    'gh stack modify',
    'gh stack merge',
    'git status && gh stack view'
  ]

  for (const command of cases) {
    const res = await worker.hooks.fire('agent.tool.before', {
      agent: 'claude',
      workspaceId: 'ws-1',
      tool: 'Bash',
      input: { command }
    })
    assert.equal(res.kind, 'deny', `expected deny for: ${command}`)
  }

  await worker.deactivate()
})

test('allows non-interactive gh stack commands and non-shell tools', async () => {
  const worker = await mountWorker(workerModule)
  const allowed = [
    'gh stack view --json',
    'gh stack view --short',
    'gh stack submit --auto',
    'gh stack init feat/a feat/b',
    'gh stack add feat/c',
    'gh stack checkout 12',
    'gh stack merge --yes',
    'gh stack sync',
    'git status'
  ]

  for (const command of allowed) {
    const res = await worker.hooks.fire('agent.tool.before', {
      agent: 'claude',
      workspaceId: 'ws-1',
      tool: 'Bash',
      input: { command }
    })
    assert.equal(res.kind, 'continue', `expected continue for: ${command}`)
  }

  const nonShell = await worker.hooks.fire('agent.tool.before', {
    agent: 'claude',
    workspaceId: 'ws-1',
    tool: 'Write',
    input: { command: 'gh stack view' }
  })
  assert.equal(nonShell.kind, 'continue')

  await worker.deactivate()
})

test('guards terminal.send against interactive gh stack commands', async () => {
  const worker = await mountWorker(workerModule)

  const denied = await worker.hooks.fire('terminal.send', {
    terminalId: 'term-1',
    text: 'gh stack view',
    enter: true,
    inputKind: 'driving'
  })
  assert.equal(denied.kind, 'deny')

  const allowed = await worker.hooks.fire('terminal.send', {
    terminalId: 'term-1',
    text: 'gh stack view --json',
    enter: true,
    inputKind: 'driving'
  })
  assert.equal(allowed.kind, 'continue')

  await worker.deactivate()
})
