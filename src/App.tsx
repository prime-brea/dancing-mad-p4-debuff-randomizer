import { useCallback, useRef, useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import {
  deleteElementEarlyDebuffs,
  deleteElementLateDebuffs,
  deleteGcEarlyDebuffs,
  deleteGcLateDebuffs,
  generateElement1,
  generateElement2,
  generateGrandCross1,
  generateGrandCross2,
} from './domain/debuffGenerator'
import {
  type PendingGeneration,
  isElement1Advanced,
  isElement2Advanced,
  isGc1Advanced,
  isGc2Advanced,
} from './domain/generationFlow'
import { createInitialState } from './domain/players'
import { createSharePayload, parseSharePayload, restoreStateFromSharePayload, stringifySharePayload } from './domain/sharePayload'
import type { AppState, RoleId } from './domain/types'
import { ControlPanel } from './components/ControlPanel'
import { PartyList } from './components/PartyList'
import { SharePanel } from './components/SharePanel'
import { StatusPanel } from './components/StatusPanel'
import { PHASE_TITLES, TruthModal } from './components/TruthModal'
import './styles.css'

function App() {
  const [state, setState] = useState<AppState>(() => createInitialState())
  const [pending, setPending] = useState<PendingGeneration | null>(null)
  const [showLies, setShowLies] = useState(false)
  const [jsonInput, setJsonInput] = useState('')
  const [exportedJson, setExportedJson] = useState('')
  const stateRef = useRef(state)
  stateRef.current = state

  const runGeneration = useCallback(
    (title: string, generator: (current: AppState) => AppState, isAdvanced: (previous: AppState, next: AppState) => boolean) => {
      const previous = stateRef.current
      const candidate = generator(previous)
      if (isAdvanced(previous, candidate)) {
        setPending({ title, nextState: candidate })
      } else {
        setState(candidate)
      }
    },
    [],
  )

  const handlePendingConfirm = useCallback(() => {
    if (!pending) return
    setState(pending.nextState)
    setPending(null)
  }, [pending])

  const handleReset = useCallback(() => {
    setState(createInitialState())
    setPending(null)
    setJsonInput('')
    setExportedJson('')
  }, [])

  const handleCopy = useCallback(async () => {
    const payload = createSharePayload(state)
    const json = stringifySharePayload(payload)

    try {
      await navigator.clipboard.writeText(json)
      setExportedJson('')
      setState((prev) => ({ ...prev, message: '共有用JSONをコピーしました。' }))
    } catch {
      setExportedJson(json)
      setState((prev) => ({
        ...prev,
        message: 'クリップボードにコピーできませんでした。下のテキストエリアから手動でコピーしてください。',
      }))
    }
  }, [state])

  const handleImport = useCallback(() => {
    try {
      const payload = parseSharePayload(jsonInput)
      const restored = restoreStateFromSharePayload(payload)
      setState({ ...restored, message: '共有JSONを読み込みました。' })
      setPending(null)
      setExportedJson('')
    } catch {
      setState((prev) => ({
        ...prev,
        message: '共有JSONの読み込みに失敗しました。内容を確認してください。',
      }))
    }
  }, [jsonInput])

  const handleReorder = useCallback((activeId: RoleId, overId: RoleId) => {
    setState((prev) => {
      const oldIndex = prev.playerOrder.indexOf(activeId)
      const newIndex = prev.playerOrder.indexOf(overId)
      if (oldIndex === -1 || newIndex === -1) {
        return prev
      }
      return {
        ...prev,
        playerOrder: arrayMove(prev.playerOrder, oldIndex, newIndex),
      }
    })
  }, [])

  const handleDeleteGcEarly = useCallback(() => {
    setState((prev) => deleteGcEarlyDebuffs(prev))
  }, [])

  const handleDeleteElementEarly = useCallback(() => {
    setState((prev) => deleteElementEarlyDebuffs(prev))
  }, [])

  const handleDeleteGcLate = useCallback(() => {
    setState((prev) => deleteGcLateDebuffs(prev))
  }, [])

  const handleDeleteElementLate = useCallback(() => {
    setState((prev) => deleteElementLateDebuffs(prev))
  }, [])

  return (
    <div className="app">
      <header className="appHeader">
        <h1>絶妖星乱舞 P4 練習用</h1>
      </header>

      {state.message && <p className="messageBanner">{state.message}</p>}

      <main className="appMain">
        <div className="sidebar">
          <ControlPanel
            onGenerateGc1={() => runGeneration(PHASE_TITLES.gc1, generateGrandCross1, isGc1Advanced)}
            onGenerateElement1={() => runGeneration(PHASE_TITLES.element1, generateElement1, isElement1Advanced)}
            onGenerateGc2={() => runGeneration(PHASE_TITLES.gc2, generateGrandCross2, isGc2Advanced)}
            onGenerateElement2={() => runGeneration(PHASE_TITLES.element2, generateElement2, isElement2Advanced)}
            onReset={handleReset}
            onDeleteGcEarly={handleDeleteGcEarly}
            onDeleteElementEarly={handleDeleteElementEarly}
            onDeleteGcLate={handleDeleteGcLate}
            onDeleteElementLate={handleDeleteElementLate}
          />
          <StatusPanel state={state} />
          <SharePanel
            jsonInput={jsonInput}
            exportedJson={exportedJson}
            onJsonInputChange={setJsonInput}
            onCopy={handleCopy}
            onImport={handleImport}
          />
        </div>
        <PartyList state={state} showLies={showLies} onShowLiesChange={setShowLies} onReorder={handleReorder} />
      </main>

      {pending && (
        <TruthModal title={pending.title} previousState={state} nextState={pending.nextState} onConfirm={handlePendingConfirm} />
      )}
    </div>
  )
}

export default App
