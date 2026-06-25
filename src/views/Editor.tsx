import { useState, useRef, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft, Download, ChevronLeft, ChevronRight, MessageSquare, Eye,
  GripVertical, GripHorizontal, Edit3, Database, Zap,
  LayoutGrid, X,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import StatusBadge from '../components/StatusBadge'
import ChatPanel from '../components/ChatPanel'
import PreviewPanel from '../components/PreviewPanel'
import ExportModal from '../components/ExportModal'
import TranslationSourceBar from '../components/TranslationSourceBar'
import type { SegmentStatus } from '../types'
import type { SourceFilterType } from '../components/TranslationSourceBar'
import type { ResourceContext } from '../lib/llm'

const STATUS_CYCLE: SegmentStatus[] = ['untranslated', 'draft', 'reviewed', 'locked']

export default function Editor() {
  const { projectId, fileId } = useParams<{ projectId: string; fileId: string }>()
  const navigate = useNavigate()
  const { getProject, getFile, updateSegment, updateSegmentStatus, getIntegration } = useStore()

  const project = getProject(projectId!)
  const file = getFile(projectId!, fileId!)

  const [activeSegIdx, setActiveSegIdx] = useState(0)
  const [jumpInput, setJumpInput] = useState('')
  const activeRef = useRef<HTMLDivElement>(null)

  // Panel visibility
  const [showEditor, setShowEditor] = useState(false)
  const [showChat, setShowChat] = useState(true)
  const [showPreview, setShowPreview] = useState(true)
  const [showExport, setShowExport] = useState(false)
  const [showPanelConfig, setShowPanelConfig] = useState(false)

  // Source bar
  const [sourceVisible, setSourceVisible] = useState(true)
  const [sourceDocked, setSourceDocked] = useState(false)
  const [sourceFilter, setSourceFilter] = useState<SourceFilterType>('all')

  // Right panel width (horizontal resize when editor visible)
  const [panelWidth, setPanelWidth] = useState(340)
  // Preview panel percentage (top in AI mode, or top in right panel in editor mode)
  const [previewPct, setPreviewPct] = useState(55)

  const showRightPanel = showChat || showPreview || sourceDocked

  const containerRef = useRef<HTMLDivElement>(null)
  const rightPanelRef = useRef<HTMLDivElement>(null)
  const panelConfigRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [activeSegIdx])

  // Close panel config on outside click
  useEffect(() => {
    if (!showPanelConfig) return
    function onDown(e: MouseEvent) {
      if (panelConfigRef.current && !panelConfigRef.current.contains(e.target as Node)) {
        setShowPanelConfig(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [showPanelConfig])

  // ── Horizontal resize (right panel width) ──────────────────────────────────
  const startHorizResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startW = panelWidth
    function onMove(ev: MouseEvent) {
      setPanelWidth(Math.max(260, Math.min(700, startW + (startX - ev.clientX))))
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [panelWidth])

  // ── Vertical resize (preview / chat split in right panel or AI mode) ────────
  const startVertResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const panel = rightPanelRef.current ?? containerRef.current
    if (!panel) return
    const panelH = panel.getBoundingClientRect().height
    const startY = e.clientY
    const startPct = previewPct
    function onMove(ev: MouseEvent) {
      const delta = ev.clientY - startY
      setPreviewPct(Math.max(20, Math.min(80, startPct + (delta / panelH) * 100)))
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [previewPct])

  // ── Vertical resize for AI-only mode ──────────────────────────────────────
  const startAiVertResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const containerH = containerRef.current?.getBoundingClientRect().height ?? 600
    const toolbarH = 48
    const availH = containerH - toolbarH
    const startY = e.clientY
    const startPct = previewPct
    function onMove(ev: MouseEvent) {
      const delta = ev.clientY - startY
      setPreviewPct(Math.max(20, Math.min(80, startPct + (delta / availH) * 100)))
    }
    function onUp() {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }, [previewPct])

  if (!project || !file) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        File not found.{' '}
        <Link to="/" className="ml-2 text-indigo-600 underline">Go home</Link>
      </div>
    )
  }

  const segments = file.segments
  const activeSeg = segments[activeSegIdx]
  const translatedCount = segments.filter(s => s.target && s.status !== 'untranslated').length
  const pct = Math.round((translatedCount / Math.max(segments.length, 1)) * 100)
  const targetLang = file.targetLang ?? project.targetLang

  // Build resource names for AI context
  const resourceNames: ResourceContext = {
    tmName: project.config.tmId ? (getIntegration(project.config.tmId)?.name) : undefined,
    mtName: project.config.mtId ? (getIntegration(project.config.mtId)?.name) : undefined,
    llmName: project.config.llmId ? (getIntegration(project.config.llmId)?.name) : undefined,
    terminologyName: project.config.terminologyId ? (getIntegration(project.config.terminologyId)?.name) : undefined,
  }

  function cycleStatus(segId: string, current: SegmentStatus) {
    const idx = STATUS_CYCLE.indexOf(current)
    updateSegmentStatus(projectId!, fileId!, segId, STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length])
  }

  function handleJump(e: React.FormEvent) {
    e.preventDefault()
    const n = parseInt(jumpInput, 10)
    if (!isNaN(n) && n >= 1 && n <= segments.length) setActiveSegIdx(n - 1)
    setJumpInput('')
  }

  function applyHint(content: string) {
    if (!activeSeg) return
    updateSegment(projectId!, fileId!, activeSeg.id, content)
  }

  function PanelToggleBtn({ active, onToggle, icon, label }: {
    active: boolean; onToggle: () => void; icon: React.ReactNode; label: string
  }) {
    return (
      <button
        onClick={onToggle}
        className={'flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors font-medium ' + (active
          ? 'bg-indigo-600 text-white border-indigo-600'
          : 'border-gray-200 text-gray-500 hover:border-indigo-300 hover:text-indigo-600')}
      >
        {icon}
        {label}
      </button>
    )
  }

  // ── Panel config popover ────────────────────────────────────────────────────
  function PanelConfigPopover() {
    const panels = [
      {
        id: 'editor', label: 'Segment Editor', icon: <Edit3 size={13} />,
        active: showEditor,
        toggle: () => setShowEditor(v => !v),
        note: showEditor ? '' : 'Hidden — AI mode active',
      },
      {
        id: 'sources', label: 'Translation Sources', icon: <Database size={13} />,
        active: sourceVisible,
        toggle: () => setSourceVisible(v => !v),
        note: sourceDocked ? 'Docked to side panel' : 'Inline above segments',
        extra: showEditor ? (
          <button
            onClick={() => setSourceDocked(v => !v)}
            className={'text-xs px-2 py-0.5 rounded border transition-colors ' + (sourceDocked ? 'bg-indigo-50 text-indigo-600 border-indigo-200' : 'border-gray-200 text-gray-400 hover:border-gray-300')}
          >
            {sourceDocked ? 'Docked' : 'Inline'}
          </button>
        ) : null,
      },
      {
        id: 'chat', label: 'AI Assistant', icon: <MessageSquare size={13} />,
        active: showChat,
        toggle: () => setShowChat(v => !v),
        note: '',
      },
      {
        id: 'preview', label: 'Live Preview', icon: <Eye size={13} />,
        active: showPreview,
        toggle: () => setShowPreview(v => !v),
        note: '',
      },
    ]

    return (
      <div ref={panelConfigRef} className="absolute right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 w-64 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Panel Layout</span>
          <button onClick={() => setShowPanelConfig(false)} className="text-gray-400 hover:text-gray-600">
            <X size={13} />
          </button>
        </div>
        <div className="p-2">
          {panels.map(panel => (
            <div key={panel.id} className="flex items-center gap-2.5 px-2 py-2.5 rounded-lg hover:bg-gray-50 transition-colors">
              <span className={'text-gray-400 ' + (panel.active ? '' : 'opacity-40')}>{panel.icon}</span>
              <div className="flex-1 min-w-0">
                <p className={'text-sm font-medium ' + (panel.active ? 'text-gray-800' : 'text-gray-400')}>{panel.label}</p>
                {panel.note && <p className="text-xs text-gray-400">{panel.note}</p>}
              </div>
              {panel.extra}
              {/* Toggle switch */}
              <button
                onClick={panel.toggle}
                className={'relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ' + (panel.active ? 'bg-indigo-600' : 'bg-gray-200')}
              >
                <span className={'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ' + (panel.active ? 'translate-x-4' : 'translate-x-0')} />
              </button>
            </div>
          ))}
        </div>
        {!showEditor && (
          <div className="mx-3 mb-3 px-3 py-2 bg-indigo-50 border border-indigo-100 rounded-lg">
            <p className="text-xs text-indigo-700 font-medium">AI Mode active</p>
            <p className="text-xs text-indigo-500 mt-0.5">Segment editor hidden. AI translates the full document via chat.</p>
          </div>
        )}
      </div>
    )
  }

  // ── Toolbar ─────────────────────────────────────────────────────────────────
  const toolbar = (
    <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-3 shrink-0 flex-wrap">
      <button onClick={() => navigate('/projects/' + projectId)}
        className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={14} />
        {project.name}
      </button>
      <span className="text-gray-200">/</span>
      <span className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{file.name}</span>
      {file.targetLang && (
        <span className="font-mono text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
          {project.sourceLang} → {file.targetLang}
        </span>
      )}
      {!showEditor && (
        <span className="inline-flex items-center gap-1 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
          <Zap size={10} />
          AI Mode
        </span>
      )}
      <span><StatusBadge status={file.status} small /></span>

      <div className="ml-auto flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={'h-full rounded-full transition-all ' + (pct === 100 ? 'bg-green-500' : 'bg-indigo-500')} style={{ width: pct + '%' }} />
          </div>
          <span>{translatedCount}/{segments.length}</span>
        </div>

        {showEditor && (
          <>
            <form onSubmit={handleJump}>
              <input value={jumpInput} onChange={e => setJumpInput(e.target.value)}
                placeholder="Go to #"
                className="w-16 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-300" />
            </form>
            <div className="flex items-center gap-1">
              <button onClick={() => setActiveSegIdx(i => Math.max(0, i - 1))} disabled={activeSegIdx === 0}
                className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30">
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs text-gray-400 px-1">{activeSegIdx + 1} / {segments.length}</span>
              <button onClick={() => setActiveSegIdx(i => Math.min(segments.length - 1, i + 1))} disabled={activeSegIdx === segments.length - 1}
                className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30">
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}

        <div className="flex items-center gap-1">
          <PanelToggleBtn active={showEditor} onToggle={() => setShowEditor(v => !v)}
            icon={<Edit3 size={13} />} label="Editor" />
          <PanelToggleBtn active={showChat} onToggle={() => setShowChat(v => !v)}
            icon={<MessageSquare size={13} />} label="AI" />
          <PanelToggleBtn active={showPreview} onToggle={() => setShowPreview(v => !v)}
            icon={<Eye size={13} />} label="Preview" />
        </div>

        {/* Panel layout config */}
        <div className="relative">
          <button
            onClick={() => setShowPanelConfig(v => !v)}
            title="Panel layout"
            className={'p-1.5 rounded-lg border transition-colors ' + (showPanelConfig ? 'bg-gray-100 border-gray-300 text-gray-700' : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600')}
          >
            <LayoutGrid size={15} />
          </button>
          {showPanelConfig && <PanelConfigPopover />}
        </div>

        <button onClick={() => setShowExport(true)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          <Download size={13} />Export
        </button>
      </div>
    </div>
  )

  // ── AI-only layout (editor hidden) — vertical stack: Preview top, Chat bottom
  if (!showEditor) {
    const noPanel = !showChat && !showPreview
    return (
      <div className="flex flex-col h-screen select-none" ref={containerRef}>
        {toolbar}
        <div className="flex-1 flex flex-col overflow-hidden">
          {noPanel ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 bg-gray-50">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <Zap size={22} className="text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-gray-600">AI Mode — no panels visible</p>
              <p className="text-xs text-gray-400">Enable AI or Preview from the toolbar to continue.</p>
            </div>
          ) : showPreview && showChat ? (
            // Vertical: Preview on top, Chat on bottom
            <>
              <div className="flex flex-col overflow-hidden" style={{ height: `${previewPct}%` }}>
                <PreviewPanel file={file} sourceLang={project.sourceLang} targetLang={targetLang} />
              </div>
              <div
                onMouseDown={startAiVertResize}
                className="h-1.5 shrink-0 bg-gray-100 hover:bg-indigo-300 cursor-row-resize active:bg-indigo-400 transition-colors flex items-center justify-center group"
                title="Drag to resize"
              >
                <GripHorizontal size={12} className="text-gray-300 group-hover:text-indigo-400 opacity-60" />
              </div>
              <div className="flex flex-col overflow-hidden" style={{ height: `${100 - previewPct}%` }}>
                <ChatPanel
                  projectId={projectId!}
                  fileId={fileId!}
                  segments={segments}
                  sourceLang={project.sourceLang}
                  targetLang={targetLang}
                  editorHidden
                  resourceNames={resourceNames}
                />
              </div>
            </>
          ) : showPreview ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              <PreviewPanel file={file} sourceLang={project.sourceLang} targetLang={targetLang} />
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              <ChatPanel
                projectId={projectId!}
                fileId={fileId!}
                segments={segments}
                sourceLang={project.sourceLang}
                targetLang={targetLang}
                editorHidden
                resourceNames={resourceNames}
              />
            </div>
          )}
        </div>
        {showExport && (
          <ExportModal file={file} projectName={project.name} onClose={() => setShowExport(false)} />
        )}
      </div>
    )
  }

  // ── Standard layout (editor visible) ───────────────────────────────────────
  return (
    <div className="flex flex-col h-screen select-none" ref={containerRef}>
      {toolbar}

      <div className="flex-1 flex overflow-hidden">
        {/* Left: segment area */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">

          {/* Source bar — inline mode */}
          {!sourceDocked && (
            <TranslationSourceBar
              segment={activeSeg}
              visible={sourceVisible}
              docked={false}
              filter={sourceFilter}
              onFilterChange={setSourceFilter}
              onToggleVisible={() => setSourceVisible(v => !v)}
              onToggleDocked={() => setSourceDocked(true)}
              onApply={applyHint}
            />
          )}

          <div className="grid grid-cols-2 text-xs text-gray-400 uppercase tracking-wide bg-gray-50 border-b border-gray-100 px-4 py-2 shrink-0 sticky top-0 z-10">
            <div className="pl-10">Source ({project.sourceLang})</div>
            <div className="pl-4">Target ({targetLang})</div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
            {segments.map((seg, idx) => {
              const isActive = idx === activeSegIdx
              return (
                <div key={seg.id} ref={isActive ? activeRef : undefined}
                  onClick={() => setActiveSegIdx(idx)}
                  className={'grid grid-cols-2 cursor-pointer transition-colors ' + (isActive ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-200' : 'hover:bg-gray-50')}>
                  <div className="flex gap-3 px-4 py-3">
                    <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                      <span className="text-xs text-gray-300 w-6 text-right">{idx + 1}</span>
                      <button onClick={e => { e.stopPropagation(); cycleStatus(seg.id, seg.status) }} title="Cycle status" className="mt-1">
                        <StatusBadge status={seg.status} type="segment" small />
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{seg.source}</p>
                  </div>

                  <div className="border-l border-gray-100 px-4 py-3">
                    {isActive ? (
                      <textarea autoFocus value={seg.target}
                        onChange={e => updateSegment(projectId!, fileId!, seg.id, e.target.value)}
                        placeholder="Type translation or use AI assistant…"
                        onClick={e => e.stopPropagation()}
                        rows={Math.max(3, seg.source.split(' ').length > 20 ? 4 : 2)}
                        className="w-full text-sm text-gray-900 leading-relaxed bg-transparent resize-none focus:outline-none placeholder:text-gray-300" />
                    ) : (
                      <p className={'text-sm leading-relaxed ' + (seg.target ? 'text-gray-900' : 'text-gray-300 italic')}>
                        {seg.target || 'Not translated'}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right panel */}
        {showRightPanel && (
          <div className="flex shrink-0" style={{ width: panelWidth }}>
            <div
              onMouseDown={startHorizResize}
              className="w-1.5 shrink-0 bg-gray-100 hover:bg-indigo-300 cursor-col-resize active:bg-indigo-400 transition-colors flex items-center justify-center group"
              title="Drag to resize"
            >
              <GripVertical size={12} className="text-gray-300 group-hover:text-indigo-400 opacity-60" />
            </div>

            <div ref={rightPanelRef} className="flex-1 flex flex-col overflow-hidden min-w-0 border-l border-gray-200">
              {/* Docked source bar */}
              {sourceDocked && (
                <div className="shrink-0 border-b border-gray-100 flex flex-col" style={{ maxHeight: 280 }}>
                  <TranslationSourceBar
                    segment={activeSeg}
                    visible={sourceVisible}
                    docked={true}
                    filter={sourceFilter}
                    onFilterChange={setSourceFilter}
                    onToggleVisible={() => setSourceVisible(v => !v)}
                    onToggleDocked={() => setSourceDocked(false)}
                    onApply={applyHint}
                  />
                </div>
              )}

              {/* Preview on top */}
              {showPreview && (
                <div
                  className="flex flex-col overflow-hidden"
                  style={{
                    height: showChat && showPreview ? previewPct + '%' : '100%',
                    minHeight: showChat ? '20%' : undefined,
                  }}
                >
                  <PreviewPanel
                    file={file}
                    sourceLang={project.sourceLang}
                    targetLang={targetLang}
                  />
                </div>
              )}

              {/* Vertical drag handle */}
              {showChat && showPreview && (
                <div
                  onMouseDown={startVertResize}
                  className="h-1.5 shrink-0 bg-gray-100 hover:bg-indigo-300 cursor-row-resize active:bg-indigo-400 transition-colors flex items-center justify-center group"
                  title="Drag to resize"
                >
                  <GripHorizontal size={12} className="text-gray-300 group-hover:text-indigo-400 opacity-60" />
                </div>
              )}

              {/* Chat on bottom */}
              {showChat && (
                <div
                  className="flex flex-col overflow-hidden"
                  style={{
                    height: showChat && showPreview ? (100 - previewPct) + '%' : '100%',
                    minHeight: showPreview ? '20%' : undefined,
                  }}
                >
                  <ChatPanel
                    projectId={projectId!}
                    fileId={fileId!}
                    segments={segments}
                    sourceLang={project.sourceLang}
                    targetLang={targetLang}
                    resourceNames={resourceNames}
                  />
                </div>
              )}

              {sourceDocked && !showChat && !showPreview && (
                <div className="flex-1 flex items-center justify-center text-xs text-gray-400 italic">
                  Enable AI or Preview from the toolbar
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showExport && (
        <ExportModal file={file} projectName={project.name} onClose={() => setShowExport(false)} />
      )}
    </div>
  )
}

