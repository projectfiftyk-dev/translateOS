import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Upload, FileText, ChevronRight, BarChart3, Zap, Globe, Database,
  BookOpen, Star, Check, X, Eye, EyeOff, MessageSquare, ChevronDown, Files,
  Maximize2, Minimize2, Columns2,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import StatusBadge from '../components/StatusBadge'
import ProjectChatPanel from '../components/ProjectChatPanel'
import { buildHtmlPreview } from '../components/PreviewPanel'
import type { TranslationFile } from '../types'

const LANG_NAMES: Record<string, string> = {
  EN: 'English', FR: 'French', DE: 'German', ES: 'Spanish',
  IT: 'Italian', PT: 'Portuguese', NL: 'Dutch', PL: 'Polish',
  JA: 'Japanese', ZH: 'Chinese',
}

const TYPE_COLOR: Record<string, string> = {
  docx: 'bg-blue-100 text-blue-700',
  json: 'bg-amber-100 text-amber-700',
  html: 'bg-violet-100 text-violet-700',
  txt: 'bg-gray-100 text-gray-500',
}

// ─── Split preview — source left, target right, draggable divider ────────────
function SplitPreview({
  file, targetLang, splitPct, onStartResize,
}: {
  file: TranslationFile
  targetLang: string
  splitPct: number
  onStartResize: (e: React.MouseEvent, el: HTMLElement) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  return (
    <div ref={containerRef} className="flex-1 flex flex-row overflow-hidden min-h-0">
      {/* Source column */}
      <div className="overflow-y-auto bg-gray-50 min-h-0 shrink-0" style={{ width: `${splitPct}%` }}>
        <div className="sticky top-0 z-10 bg-gray-100 border-b border-gray-200 px-3 py-1">
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">EN — Source</span>
        </div>
        <div dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, 'EN', 'source') }} />
      </div>

      {/* Drag handle */}
      <div
        onMouseDown={e => containerRef.current && onStartResize(e, containerRef.current)}
        className="w-1.5 shrink-0 bg-gray-200 hover:bg-indigo-400 cursor-col-resize transition-colors flex items-center justify-center group"
      >
        <div className="w-0.5 h-8 bg-gray-400 group-hover:bg-white rounded-full transition-colors" />
      </div>

      {/* Target column */}
      <div className="flex-1 overflow-y-auto bg-white min-h-0">
        <div className="sticky top-0 z-10 bg-indigo-50 border-b border-indigo-100 px-3 py-1">
          <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wide">{targetLang} — Translation</span>
        </div>
        <div dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, targetLang, 'target') }} />
      </div>
    </div>
  )
}

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { addMockFile, getIntegration, addTranslationTemplate, addTaskTemplate } = useStore()

  // Subscribe to the live project so the view re-renders on every segment change
  const liveProject = useStore(s => s.projects.find(p => p.id === projectId))

  const [selectedLang, setSelectedLang] = useState<string | 'all'>('all')
  const [showSaveTemplate, setShowSaveTemplate] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [saveConfig, setSaveConfig] = useState(true)
  const [savePipeline, setSavePipeline] = useState(false)
  const [templateSaved, setTemplateSaved] = useState(false)

  // Right panel state
  const [panelWidth, setPanelWidth] = useState(500)
  const [showPreviewPanel, setShowPreviewPanel] = useState(true)
  const [showChatPanel, setShowChatPanel] = useState(true)
  const [previewPct, setPreviewPct] = useState(52)
  // empty Set = no files open; add files via the selector
  const [previewFileIds, setPreviewFileIds] = useState<Set<string>>(new Set())
  const [showFileSelector, setShowFileSelector] = useState(false)
  const [viewMode, setViewMode] = useState<'target' | 'split' | 'source'>('target')
  const [splitPct, setSplitPct] = useState(50)
  const [fullWindow, setFullWindow] = useState(false)
  const [leftHidden, setLeftHidden] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const rightPanelRef = useRef<HTMLDivElement>(null)
  const fileSelectorRef = useRef<HTMLDivElement>(null)
  const horizDragging = useRef(false)
  const vertDragging = useRef(false)
  const splitDragging = useRef(false)

  useEffect(() => {
    if (!showFileSelector) return
    function onDown(e: MouseEvent) {
      if (fileSelectorRef.current && !fileSelectorRef.current.contains(e.target as Node)) {
        setShowFileSelector(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [showFileSelector])

  if (!liveProject) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        Project not found.{' '}
        <Link to="/" className="ml-2 text-indigo-600 underline">Go home</Link>
      </div>
    )
  }

  const targetLangs = liveProject.targetLangs ?? [liveProject.targetLang]
  const isMultiLang = targetLangs.length > 1

  const visibleFiles = selectedLang === 'all'
    ? liveProject.files
    : liveProject.files.filter(f => (f.targetLang ?? liveProject.targetLang) === selectedLang)

  const groupedFiles: { lang: string; files: TranslationFile[] }[] = isMultiLang && selectedLang === 'all'
    ? targetLangs.map(lang => ({
        lang,
        files: liveProject.files.filter(f => (f.targetLang ?? liveProject.targetLang) === lang),
      }))
    : []

  const totalSegments = visibleFiles.reduce((sum, f) => sum + f.segments.length, 0)
  const translatedSegments = visibleFiles.reduce((sum, f) => sum + f.segments.filter(s => s.target && s.status !== 'untranslated').length, 0)
  const totalWords = visibleFiles.reduce((sum, f) => sum + f.wordCount, 0)
  const overallPct = totalSegments === 0 ? 0 : Math.round((translatedSegments / totalSegments) * 100)

  // Files shown in preview (only explicitly opened ones)
  const previewFiles = liveProject.files.filter(f => previewFileIds.has(f.id))

  function progressPct(file: TranslationFile) {
    if (file.segments.length === 0) return 0
    const done = file.segments.filter(s => s.target && s.status !== 'untranslated').length
    return Math.round((done / file.segments.length) * 100)
  }

  function handleSaveTemplate() {
    if (!templateName.trim()) return
    if (saveConfig) {
      addTranslationTemplate({
        name: templateName.trim(),
        description: `Saved from project "${liveProject!.name}"`,
        llmId: liveProject!.config.llmId,
        mtId: liveProject!.config.mtId,
        tmId: liveProject!.config.tmId,
        terminologyId: liveProject!.config.terminologyId,
      })
    }
    if (savePipeline && liveProject!.tasks && liveProject!.tasks.length > 0) {
      addTaskTemplate({
        name: templateName.trim(),
        description: `Pipeline from project "${liveProject!.name}"`,
        tasks: liveProject!.tasks,
      })
    }
    setTemplateSaved(true)
    setTimeout(() => { setShowSaveTemplate(false); setTemplateSaved(false); setTemplateName('') }, 1500)
  }

  // ── Horizontal resize (right panel width) ─────────────────────────────────
  const startHorizResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    horizDragging.current = true
    const startX = e.clientX
    const startW = panelWidth
    function onMove(ev: MouseEvent) {
      if (!horizDragging.current) return
      const containerWidth = containerRef.current?.clientWidth ?? 1000
      const newW = Math.max(340, Math.min(containerWidth - 100, startW + (startX - ev.clientX)))
      setPanelWidth(newW)
      setLeftHidden(newW > containerWidth * 0.5)
    }
    function onUp() {
      horizDragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [panelWidth])

  // ── Vertical resize (preview / chat split) ────────────────────────────────
  const startVertResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    vertDragging.current = true
    const panel = rightPanelRef.current
    if (!panel) return
    function onMove(ev: MouseEvent) {
      if (!vertDragging.current) return
      const rect = panel!.getBoundingClientRect()
      const pct = Math.min(80, Math.max(20, Math.round(((ev.clientY - rect.top) / rect.height) * 100)))
      setPreviewPct(pct)
    }
    function onUp() {
      vertDragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  // ── Split-view resize (source / target column ratio) ─────────────────────
  const startSplitResize = useCallback((e: React.MouseEvent, containerEl: HTMLElement) => {
    e.preventDefault()
    e.stopPropagation()
    splitDragging.current = true
    function onMove(ev: MouseEvent) {
      if (!splitDragging.current) return
      const rect = containerEl.getBoundingClientRect()
      const pct = Math.min(80, Math.max(20, Math.round(((ev.clientX - rect.left) / rect.width) * 100)))
      setSplitPct(pct)
    }
    function onUp() {
      splitDragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  function togglePreviewFile(fileId: string) {
    setPreviewFileIds(prev => {
      const next = new Set(prev)
      if (next.has(fileId)) next.delete(fileId)
      else next.add(fileId)
      return next
    })
  }

  function closePreviewFile(fileId: string) {
    setPreviewFileIds(prev => {
      const next = new Set(prev)
      next.delete(fileId)
      return next
    })
  }

  const llm = liveProject.config.llmId ? getIntegration(liveProject.config.llmId) : null
  const mt = liveProject.config.mtId ? getIntegration(liveProject.config.mtId) : null
  const tm = liveProject.config.tmId ? getIntegration(liveProject.config.tmId) : null
  const term = liveProject.config.terminologyId ? getIntegration(liveProject.config.terminologyId) : null

  const configItems = [
    { label: 'LLM', icon: <Zap size={13} />, value: llm?.name, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'MT', icon: <Globe size={13} />, value: mt?.name, color: 'text-blue-600 bg-blue-50' },
    { label: 'TM', icon: <Database size={13} />, value: tm?.name, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Terminology', icon: <BookOpen size={13} />, value: term?.name, color: 'text-violet-600 bg-violet-50' },
  ].filter(c => c.value)

  function FileRow({ file }: { file: TranslationFile }) {
    const pct = progressPct(file)
    const ext = file.name.split('.').pop() ?? 'txt'
    return (
      <tr
        onClick={() => navigate(`/projects/${projectId}/files/${file.id}`)}
        className="hover:bg-gray-50 cursor-pointer transition-colors"
      >
        <td className="px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
              <FileText size={14} className="text-gray-500" />
            </div>
            <div>
              <span className="font-medium text-gray-900 text-sm block">{file.name}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${TYPE_COLOR[ext] ?? TYPE_COLOR.txt}`}>{ext.toUpperCase()}</span>
            </div>
          </div>
        </td>
        <td className="px-4 py-4"><StatusBadge status={file.status} /></td>
        <td className="px-4 py-4 text-gray-500 text-sm">{file.wordCount.toLocaleString()}</td>
        <td className="px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full ${pct === 100 ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-gray-400">{pct}%</span>
          </div>
        </td>
        <td className="px-4 py-4 text-gray-300"><ChevronRight size={16} /></td>
      </tr>
    )
  }

  function FilesTable({ files }: { files: TranslationFile[] }) {
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase tracking-wide">
            <th className="text-left px-5 py-3">File</th>
            <th className="text-left px-4 py-3">Status</th>
            <th className="text-left px-4 py-3">Words</th>
            <th className="text-left px-4 py-3">Progress</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {files.map(file => <FileRow key={file.id} file={file} />)}
        </tbody>
      </table>
    )
  }

  const showRightPanel = showPreviewPanel || showChatPanel

  return (
    <div ref={containerRef} className="flex h-full overflow-hidden">

      {/* ── Left: scrollable project content ── */}
      {!leftHidden && !fullWindow && <div className="flex-1 overflow-y-auto min-w-0">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
            <ArrowLeft size={14} />
            All Projects
          </button>

          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{liveProject.name}</h1>
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {liveProject.sourceLang} → {targetLangs.join(', ')}
                </span>
                <span className="text-xs text-gray-400">Last modified {liveProject.lastModified}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {overallPct === 100 && (
                <div className="relative">
                  <button
                    onClick={() => { setShowSaveTemplate(s => !s); setTemplateName(liveProject.name) }}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600"
                  >
                    <Star size={15} />
                    Save as Template
                  </button>
                  {showSaveTemplate && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-800">Save as Template</h3>
                        <button onClick={() => setShowSaveTemplate(false)} className="text-gray-400 hover:text-gray-600"><X size={14} /></button>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Template name</label>
                        <input value={templateName} onChange={e => setTemplateName(e.target.value)} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-300" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500 font-medium">What to save:</p>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={saveConfig} onChange={e => setSaveConfig(e.target.checked)} className="rounded text-amber-500" />
                          <span className="text-sm text-gray-700">Translation config (LLM/MT/TM/Terminology)</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={savePipeline} onChange={e => setSavePipeline(e.target.checked)} className="rounded text-amber-500" />
                          <span className="text-sm text-gray-700">Task pipeline</span>
                        </label>
                      </div>
                      {templateSaved ? (
                        <div className="flex items-center gap-2 text-sm text-green-600 font-medium"><Check size={15} /> Saved!</div>
                      ) : (
                        <button onClick={handleSaveTemplate} disabled={!templateName.trim() || (!saveConfig && !savePipeline)} className="w-full py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 disabled:opacity-40">Save</button>
                      )}
                    </div>
                  )}
                </div>
              )}
              <button onClick={() => addMockFile(projectId!)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                <Upload size={15} />
                Upload File
              </button>
            </div>
          </div>

          {configItems.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {configItems.map(item => (
                <span key={item.label} className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border ${item.color}`}>
                  {item.icon}
                  <span className="text-gray-500">{item.label}:</span>
                  {item.value}
                </span>
              ))}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'Total Words', value: totalWords.toLocaleString(), icon: BarChart3, color: 'text-indigo-600 bg-indigo-50' },
              { label: 'Segments', value: totalSegments, icon: FileText, color: 'text-emerald-600 bg-emerald-50' },
              { label: 'Translated', value: `${translatedSegments}/${totalSegments}`, icon: BarChart3, color: 'text-amber-600 bg-amber-50' },
            ].map(stat => (
              <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon size={17} />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Overall progress bar */}
          <div className="mb-6 bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-600">Overall Progress</span>
              <span className="text-xs font-bold text-gray-900">{overallPct}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-500 ${overallPct === 100 ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${overallPct}%` }} />
            </div>
          </div>

          {/* Files table */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-3 flex-wrap">
              <h2 className="font-semibold text-sm text-gray-900 shrink-0">Files</h2>
              {isMultiLang && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button onClick={() => setSelectedLang('all')} className={`px-3 py-1 text-xs rounded-full border font-medium transition-colors ${selectedLang === 'all' ? 'bg-gray-800 text-white border-gray-800' : 'border-gray-200 text-gray-500 hover:border-gray-400'}`}>All languages</button>
                  {targetLangs.map(lang => {
                    const langFiles = liveProject.files.filter(f => (f.targetLang ?? liveProject.targetLang) === lang)
                    const done = langFiles.reduce((s, f) => s + f.segments.filter(sg => sg.target).length, 0)
                    const total = langFiles.reduce((s, f) => s + f.segments.length, 0)
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0
                    return (
                      <button key={lang} onClick={() => setSelectedLang(lang)} className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded-full border font-medium transition-colors ${selectedLang === lang ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'}`}>
                        <span className="font-mono">{liveProject.sourceLang} → {lang}</span>
                        <span className={selectedLang === lang ? 'text-indigo-200' : 'text-gray-400'}>{pct}%</span>
                      </button>
                    )
                  })}
                </div>
              )}
              <span className="ml-auto text-xs text-gray-400 shrink-0">{visibleFiles.length} file{visibleFiles.length !== 1 ? 's' : ''}</span>
            </div>

            {isMultiLang && selectedLang === 'all' ? (
              <div>
                {groupedFiles.map(({ lang, files }, gi) => (
                  <div key={lang}>
                    <div className={`flex items-center gap-2 px-5 py-2.5 ${gi > 0 ? 'border-t border-gray-100' : ''} bg-gray-50`}>
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{liveProject.sourceLang} → {lang}</span>
                      <span className="text-xs text-gray-400">{LANG_NAMES[lang] ?? lang}</span>
                      <span className="ml-auto text-xs text-gray-400">{files.length} file{files.length !== 1 ? 's' : ''}</span>
                    </div>
                    {files.length > 0 ? <FilesTable files={files} /> : <div className="px-5 py-4 text-xs text-gray-400">No files for this language pair.</div>}
                  </div>
                ))}
              </div>
            ) : (
              <>
                <FilesTable files={visibleFiles} />
                {visibleFiles.length === 0 && (
                  <div className="py-16 text-center text-gray-400">
                    <FileText size={32} className="mx-auto mb-3 text-gray-200" />
                    <p className="text-sm">No files yet. Upload a file to start translating.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>}

      {/* ── Right panel (preview + chat) ── */}
      {showRightPanel && (
        <>
          {/* Horizontal resize grip */}
          {!fullWindow && !leftHidden && (
            <div
              onMouseDown={startHorizResize}
              className="w-1.5 shrink-0 bg-gray-100 hover:bg-indigo-300 cursor-col-resize transition-colors flex items-center justify-center"
            >
              <div className="w-0.5 h-8 bg-gray-300 rounded-full" />
            </div>
          )}

          <div
            ref={rightPanelRef}
            style={fullWindow || leftHidden ? undefined : { width: panelWidth }}
            className={`shrink-0 flex flex-col h-full overflow-hidden border-l border-gray-200 ${fullWindow || leftHidden ? 'flex-1' : ''}`}
          >
            {/* Control bar */}
            <div className="flex items-center gap-1.5 px-3 py-2 border-b border-gray-200 bg-gray-50 shrink-0">

              {/* ← Files — only when left panel is hidden */}
              {(leftHidden || fullWindow) && (
                <button
                  onClick={() => { setLeftHidden(false); setFullWindow(false) }}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors border-r border-gray-200 pr-3 mr-0.5 shrink-0"
                >
                  <ArrowLeft size={12} />
                  Files
                </button>
              )}

              {/* Preview toggle */}
              <button
                onClick={() => setShowPreviewPanel(s => !s)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${showPreviewPanel ? 'bg-white border border-gray-200 text-gray-700 shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              >
                {showPreviewPanel ? <Eye size={13} /> : <EyeOff size={13} />}
                Preview
              </button>

              {/* Chat toggle */}
              <button
                onClick={() => setShowChatPanel(s => !s)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${showChatPanel ? 'bg-white border border-gray-200 text-gray-700 shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              >
                <MessageSquare size={13} />
                Chat
              </button>

              {/* View mode: Source | Split | Target */}
              {showPreviewPanel && (
                <div className="flex items-center bg-gray-100 rounded-lg p-0.5 gap-0">
                  {(['source', 'split', 'target'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setViewMode(m)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors capitalize ${viewMode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      {m === 'split' ? <><Columns2 size={11} />Split</> : m === 'source' ? 'EN' : 'Target'}
                    </button>
                  ))}
                </div>
              )}

              {/* Full-window toggle */}
              {showPreviewPanel && (
                <button
                  onClick={() => { setFullWindow(fw => !fw); if (fullWindow) setLeftHidden(false) }}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  title={fullWindow ? 'Restore' : 'Full window'}
                >
                  {fullWindow ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                </button>
              )}

              {/* File selector (only relevant when preview is on) */}
              {showPreviewPanel && (
                <div ref={fileSelectorRef} className="relative ml-auto">
                  <button
                    onClick={() => setShowFileSelector(s => !s)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <Files size={13} />
                    {previewFileIds.size === 0 ? 'Open files…' : `${previewFileIds.size} open`}
                    <ChevronDown size={11} />
                  </button>
                  {showFileSelector && (
                    <div className="absolute right-0 top-full mt-1 w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 py-1.5 overflow-hidden">
                      <div className="px-3 py-1.5 border-b border-gray-100">
                        <span className="text-xs font-semibold text-gray-500">Open in preview</span>
                      </div>
                      {liveProject.files.map(file => {
                        const ext = file.name.split('.').pop() ?? 'txt'
                        const checked = previewFileIds.has(file.id)
                        return (
                          <label key={file.id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => togglePreviewFile(file.id)}
                              className="rounded text-indigo-600 focus:ring-indigo-300"
                            />
                            <span className={`text-[10px] font-bold px-1 py-0.5 rounded shrink-0 ${TYPE_COLOR[ext] ?? TYPE_COLOR.txt}`}>{ext.toUpperCase()}</span>
                            <span className="text-xs text-gray-700 truncate flex-1">{file.name}</span>
                          </label>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Preview panel — horizontal side-by-side columns */}
            {showPreviewPanel && (
              <div
                className="overflow-hidden flex flex-col min-h-0 border-b border-gray-200"
                style={{ height: showChatPanel ? `${previewPct}%` : '100%' }}
              >
                <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-2 shrink-0 bg-white">
                  <Eye size={13} className="text-indigo-400" />
                  <span className="text-xs font-semibold text-gray-700">Live Preview</span>
                  <span className="ml-auto text-xs text-indigo-600 font-medium">{overallPct}% translated</span>
                </div>
                {previewFiles.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center bg-gray-50 gap-2">
                    <Eye size={24} className="text-gray-200" />
                    <p className="text-xs text-gray-400 font-medium">No files open</p>
                    <p className="text-[11px] text-gray-300">Use "Open files…" above to add files to the preview</p>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-row overflow-hidden min-h-0">
                    {previewFiles.map((file, i) => {
                      const targetLang = file.targetLang ?? liveProject.targetLang
                      const pct = progressPct(file)
                      const ext = file.name.split('.').pop() ?? 'txt'
                      return (
                        <div
                          key={file.id}
                          className={`flex flex-col min-w-0 flex-1 ${i > 0 ? 'border-l border-gray-200' : ''}`}
                        >
                          {/* File tab header */}
                          <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-gray-100 shrink-0">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${TYPE_COLOR[ext] ?? TYPE_COLOR.txt}`}>
                              {ext.toUpperCase()}
                            </span>
                            <span className="text-xs font-medium text-gray-600 truncate flex-1">{file.name}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <div className="w-10 h-1 bg-gray-100 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full transition-all duration-300 ${pct === 100 ? 'bg-green-400' : 'bg-indigo-400'}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-[10px] text-gray-400 w-6 text-right">{pct}%</span>
                              <button
                                onClick={() => closePreviewFile(file.id)}
                                className="ml-1 text-gray-300 hover:text-gray-500 transition-colors"
                                title="Close preview"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>

                          {/* Rendered content — target / source / split */}
                          {viewMode === 'split'
                            ? (
                              <SplitPreview
                                file={file}
                                targetLang={targetLang}
                                splitPct={splitPct}
                                onStartResize={startSplitResize}
                              />
                            ) : (
                              <div className="flex-1 overflow-y-auto bg-gray-50 min-h-0">
                                <div dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, targetLang, viewMode === 'source' ? 'source' : 'target') }} />
                              </div>
                            )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Vertical resize grip — only when both panels are open */}
            {showPreviewPanel && showChatPanel && (
              <div
                onMouseDown={startVertResize}
                className="h-1.5 bg-gray-100 hover:bg-indigo-200 cursor-row-resize transition-colors shrink-0 flex items-center justify-center"
              >
                <div className="w-8 h-0.5 bg-gray-300 rounded-full" />
              </div>
            )}

            {/* Chat panel */}
            {showChatPanel && (
              <div className="flex-1 overflow-hidden min-h-0">
                <ProjectChatPanel projectId={projectId!} />
              </div>
            )}
          </div>
        </>
      )}

      {/* When both panels are hidden, show a tab bar to restore */}
      {!showRightPanel && (
        <div className="w-10 shrink-0 border-l border-gray-200 flex flex-col items-center py-4 gap-3 bg-gray-50">
          <button
            onClick={() => setShowPreviewPanel(true)}
            title="Show Preview"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Eye size={15} />
          </button>
          <button
            onClick={() => setShowChatPanel(true)}
            title="Show Chat"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <MessageSquare size={15} />
          </button>
        </div>
      )}
    </div>
  )
}
