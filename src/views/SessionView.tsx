import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Bot, User, Send, Plus, FileText, Files, Folder, X, ChevronDown, ChevronUp } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { FileDef, ProjectInstructions } from '../types'

type Phase = 'intro' | 'type' | 'target' | 'files' | 'instructions' | 'creating' | 'done'

interface Creation {
  scope?: 'project' | 'file'
  name?: string
  sourceLang: string
  targetLangs?: string[]
  fileDefs?: FileDef[]
  instructions?: ProjectInstructions
}

interface Message {
  id: string
  role: 'ai' | 'user'
  content: string
  chips?: string[]
  widget?: 'target-select' | 'instructions'
}

const ALL_LANGS = [
  { code: 'FR', label: 'French' },
  { code: 'DE', label: 'German' },
  { code: 'ES', label: 'Spanish' },
  { code: 'IT', label: 'Italian' },
  { code: 'PT', label: 'Portuguese' },
  { code: 'NL', label: 'Dutch' },
  { code: 'PL', label: 'Polish' },
  { code: 'JA', label: 'Japanese' },
  { code: 'ZH', label: 'Chinese' },
  { code: 'AR', label: 'Arabic' },
  { code: 'KO', label: 'Korean' },
  { code: 'RU', label: 'Russian' },
]

const MOCK_SINGLE_FILES: FileDef[] = [
  { id: 'mf-1', name: 'contract_nda.docx', fileType: 'docx' },
  { id: 'mf-2', name: 'annual_report.docx', fileType: 'docx' },
  { id: 'mf-3', name: 'ui_strings.json', fileType: 'json' },
  { id: 'mf-4', name: 'terms_of_service.txt', fileType: 'txt' },
  { id: 'mf-5', name: 'landing_page.html', fileType: 'html' },
]

interface MockFolder {
  name: string
  files: FileDef[]
}

const MOCK_FOLDERS: MockFolder[] = [
  {
    name: 'Marketing Pack',
    files: [
      { id: 'ff-1', name: 'brochure.docx', fileType: 'docx' },
      { id: 'ff-2', name: 'social_copy.txt', fileType: 'txt' },
      { id: 'ff-3', name: 'email_templates.html', fileType: 'html' },
    ],
  },
  {
    name: 'Product Docs',
    files: [
      { id: 'ff-4', name: 'user_manual.docx', fileType: 'docx' },
      { id: 'ff-5', name: 'api_reference.json', fileType: 'json' },
      { id: 'ff-6', name: 'release_notes.txt', fileType: 'txt' },
    ],
  },
  {
    name: 'Legal Bundle',
    files: [
      { id: 'ff-7', name: 'master_agreement.docx', fileType: 'docx' },
      { id: 'ff-8', name: 'nda.docx', fileType: 'docx' },
      { id: 'ff-9', name: 'terms.txt', fileType: 'txt' },
    ],
  },
]

const AUTO_TITLES = [
  'Meridian Campaign', 'Sapphire Initiative', 'Cobalt Series',
  'Elevate Content Pack', 'Aurora Product Launch', 'Eclipse Documentation',
  'Horizon Marketing Suite', 'Zenith Technical Docs', 'Nova Legal Bundle',
  'Solstice Brand Kit', 'Vertex Global Rollout', 'Atlas Content Suite',
  'Prism Localization Pack', 'Apex Documentation', 'Crescent Campaign',
]
function randomTitle(): string {
  return AUTO_TITLES[Math.floor(Math.random() * AUTO_TITLES.length)]
}

const STANDARD_FILES: FileDef[] = [
  { id: 'std-docx', name: 'executive_summary.docx', fileType: 'docx' },
  { id: 'std-html', name: 'product_launch.html', fileType: 'html' },
  { id: 'std-json', name: 'ui_strings.json', fileType: 'json' },
]

const FILE_TYPE_COLORS: Record<string, string> = {
  docx: 'text-blue-600 bg-blue-50 border-blue-200',
  json: 'text-amber-600 bg-amber-50 border-amber-200',
  html: 'text-violet-600 bg-violet-50 border-violet-200',
  txt: 'text-gray-500 bg-gray-50 border-gray-200',
}

function makeId() {
  return 'm-' + Date.now() + '-' + Math.random().toString(36).slice(2)
}

function aiMsg(content: string, chips?: string[], widget?: Message['widget']): Message {
  return { id: makeId(), role: 'ai', content, chips, widget }
}

function userMsg(content: string): Message {
  return { id: makeId(), role: 'user', content }
}

// Inline widget: multi-select target language grid
function TargetSelectWidget({ onConfirm }: { onConfirm: (langs: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>([])

  function toggle(code: string) {
    setSelected(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code])
  }

  return (
    <div className="mt-3 p-4 rounded-xl bg-gray-50 border border-gray-200">
      <p className="text-xs text-gray-500 font-medium mb-3">Select one or more target languages</p>
      <div className="grid grid-cols-3 gap-1.5 mb-4">
        {ALL_LANGS.map(lang => {
          const active = selected.includes(lang.code)
          return (
            <button
              key={lang.code}
              onClick={() => toggle(lang.code)}
              className={'flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all ' + (
                active
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
              )}
            >
              <span className={'w-4 h-4 rounded-sm flex items-center justify-center text-[9px] font-bold ' + (active ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-400')}>
                {lang.code.slice(0, 2)}
              </span>
              {lang.label}
            </button>
          )
        })}
      </div>
      {selected.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {selected.map(c => (
              <span key={c} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">{c}</span>
            ))}
          </div>
          <button
            onClick={() => onConfirm(selected)}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Confirm →
          </button>
        </div>
      )}
    </div>
  )
}

// Inline widget: instructions form
function InstructionsWidget({
  fileTypes,
  onConfirm,
}: {
  fileTypes: string[]
  onConfirm: (instructions: ProjectInstructions) => void
}) {
  const [general, setGeneral] = useState('')
  const [perType, setPerType] = useState<Record<string, string>>({})
  const [showPerType, setShowPerType] = useState(false)
  const mixedTypes = fileTypes.filter((t, i, a) => a.indexOf(t) === i).filter(t => !!t)
  const hasMixed = mixedTypes.length > 1

  function handleConfirm() {
    const instructions: ProjectInstructions = {}
    if (general.trim()) instructions.general = general.trim()
    if (hasMixed) {
      const ptFiltered: Record<string, string> = {}
      Object.entries(perType).forEach(([k, v]) => { if (v.trim()) ptFiltered[k] = v.trim() })
      if (Object.keys(ptFiltered).length > 0) instructions.perFileType = ptFiltered
    }
    onConfirm(instructions)
  }

  return (
    <div className="mt-3 p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
      <div>
        <label className="text-xs text-gray-500 font-medium block mb-1.5">General instructions</label>
        <textarea
          value={general}
          onChange={e => setGeneral(e.target.value)}
          placeholder="e.g. Keep formal tone, preserve brand names, use inclusive language..."
          rows={3}
          className="w-full text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none placeholder:text-gray-300"
        />
      </div>

      {hasMixed && (
        <div>
          <button
            onClick={() => setShowPerType(s => !s)}
            className="flex items-center gap-1.5 text-xs text-gray-500 font-medium hover:text-gray-700 transition-colors"
          >
            {showPerType ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            Per file type instructions
            <span className="text-gray-400">({mixedTypes.join(', ')})</span>
          </button>
          {showPerType && (
            <div className="mt-2.5 space-y-2.5">
              {mixedTypes.map(t => (
                <div key={t}>
                  <label className="text-xs text-gray-400 font-medium block mb-1 uppercase tracking-wide">.{t}</label>
                  <textarea
                    value={perType[t] ?? ''}
                    onChange={e => setPerType(prev => ({ ...prev, [t]: e.target.value }))}
                    placeholder={t === 'html' ? 'e.g. Do not translate HTML attributes' : t === 'json' ? 'e.g. Keep JSON keys in English' : 'Instructions for .' + t + ' files...'}
                    rows={2}
                    className="w-full text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none placeholder:text-gray-300"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button
          onClick={() => onConfirm({})}
          className="text-xs text-gray-400 hover:text-gray-600 px-3 py-1.5 transition-colors"
        >
          Skip
        </button>
        <button
          onClick={handleConfirm}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Save &amp; continue →
        </button>
      </div>
    </div>
  )
}

export default function SessionView() {
  const navigate = useNavigate()
  const { addProject, addStandaloneFile } = useStore()

  const [phase, setPhase] = useState<Phase>('intro')
  const [creation, setCreation] = useState<Creation>({ sourceLang: 'EN' })
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const [fileMode, setFileMode] = useState<null | 'single' | 'multiple'>(null)
  const [showFileOptions, setShowFileOptions] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<FileDef[]>([])
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null)

  // Track which widget messages have been "consumed" (confirmed)
  const [confirmedWidgets, setConfirmedWidgets] = useState<Set<string>>(new Set())

  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    setTimeout(() => {
      setMessages([aiMsg(
        "What would you like to translate today? I can set up a single file translation or a full project with multiple documents.",
        ["Single file", "Project with multiple files"]
      )])
    }, 300)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  const lastAiMsg = [...messages].reverse().find(m => m.role === 'ai')
  const suggestions = (lastAiMsg?.chips && !lastAiMsg.widget) ? lastAiMsg.chips : []

  function isChipDisabled(chip: string): boolean {
    const lower = chip.toLowerCase()
    if (fileMode === 'multiple' && lower.includes('single')) return true
    if (fileMode === 'single' && (lower.includes('multiple') || lower.includes('project'))) return true
    return false
  }

  function pushAi(content: string, chips?: string[], widget?: Message['widget']) {
    setMessages(prev => [...prev, aiMsg(content, chips, widget)])
  }

  function pushUser(content: string) {
    setMessages(prev => [...prev, userMsg(content)])
  }

  function think(then: () => void, delay = 450) {
    setIsThinking(true)
    setTimeout(() => {
      setIsThinking(false)
      then()
    }, delay)
  }

  function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || isThinking) return
    setInput('')
    setShowSuggestions(false)
    handleUserInput(trimmed)
  }

  function handleTargetConfirm(langs: string[]) {
    const widgetMsg = [...messages].reverse().find(m => m.widget === 'target-select')
    if (widgetMsg) setConfirmedWidgets(prev => new Set([...prev, widgetMsg.id]))
    const label = langs.join(', ')
    pushUser(label)
    setCreation(c => ({ ...c, targetLangs: langs, fileDefs: STANDARD_FILES }))
    goToInstructions(STANDARD_FILES)
  }

  function goToInstructions(fileDefs: FileDef[]) {
    setPhase('instructions')
    think(() => {
      pushAi(
        "Any additional instructions for the translation?",
        undefined,
        'instructions'
      )
      // Store fileDefs in creation
      setCreation(c => ({ ...c, fileDefs }))
    })
  }

  function handleInstructionsConfirm(instructions: ProjectInstructions, widgetMsgId: string) {
    setConfirmedWidgets(prev => new Set([...prev, widgetMsgId]))
    const hasInstructions = instructions.general || (instructions.perFileType && Object.keys(instructions.perFileType).length > 0)
    pushUser(hasInstructions ? 'Instructions added' : 'No additional instructions')
    setCreation(c => ({ ...c, instructions }))
    showSummary({ ...creation, instructions })
  }

  function showSummary(c: Creation) {
    const targetLangs = c.targetLangs ?? []
    const fileNames = STANDARD_FILES.map(f => f.name).join(', ')
    const summary = [
      'Type: ' + (c.scope === 'file' ? 'Single file' : 'Multi-file project'),
      'Name: ' + (c.name ?? '—'),
      'Languages: EN → ' + (targetLangs.join(', ') || '—'),
      'Files: ' + fileNames,
    ].join('\n')

    think(() => {
      pushAi("Here's a summary of what I'll create:\n\n" + summary, ["Create →"])
      setPhase('creating')
    })
  }

  function handleUserInput(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    pushUser(trimmed)

    switch (phase) {
      case 'intro':
      case 'type': {
        const lower = trimmed.toLowerCase()
        let scope: 'project' | 'file'
        if (fileMode === 'single') scope = 'file'
        else if (fileMode === 'multiple') scope = 'project'
        else scope = (lower.includes('project') || lower.includes('multiple')) ? 'project' : 'file'
        const autoName = randomTitle()
        setCreation(c => ({ ...c, scope, name: autoName, fileDefs: STANDARD_FILES }))
        setPhase('target')
        think(() => {
          pushAi('Which target languages?', undefined, 'target-select')
        })
        break
      }

      case 'files': {
        let fileDefs: FileDef[]
        if (trimmed === 'Use default name' || trimmed === 'Use example files') {
          const isFile = creation.scope === 'file'
          fileDefs = isFile
            ? [{ id: 'fd-1', name: creation.name ?? 'document.docx', fileType: 'docx' }]
            : [
                { id: 'fd-1', name: 'main_document.docx', fileType: 'docx' },
                { id: 'fd-2', name: 'ui_strings.json', fileType: 'json' },
              ]
        } else {
          fileDefs = trimmed.split(',').map((f, i) => {
            const name = f.trim()
            const ext = name.split('.').pop() ?? 'docx'
            const fileType = (['docx', 'json', 'html', 'txt'].includes(ext) ? ext : 'docx') as FileDef['fileType']
            return { id: 'fd-' + i, name, fileType }
          })
        }
        setCreation(c => ({ ...c, fileDefs }))
        goToInstructions(fileDefs)
        break
      }

      case 'creating': {
        if (trimmed === 'Create →' || trimmed.toLowerCase().includes('create')) {
          streamCreate()
        }
        break
      }
    }
  }

  async function streamCreate() {
    setPhase('done')
    const c = creation
    const isFile = c.scope === 'file'
    const targetLangStr = (c.targetLangs ?? ['FR']).join(', ')
    const fileNames = (c.fileDefs ?? []).map(f => f.name).join(', ')

    const steps = [
      (isFile ? 'Setting up file translation' : 'Creating project "' + (c.name ?? 'Project') + '"') + '...',
      '✓  EN → ' + targetLangStr,
      '✓  ' + (fileNames || 'document.docx'),
      ...(c.instructions?.general ? ['✓  Custom instructions applied'] : []),
      '✓  All set — opening now...',
    ]

    const msgId = makeId()
    setMessages(prev => [...prev, { id: msgId, role: 'ai' as const, content: '' }])

    let built = ''
    for (const step of steps) {
      await new Promise(r => setTimeout(r, 420))
      built += (built ? '\n' : '') + step
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, content: built } : m))
    }

    await new Promise(r => setTimeout(r, 380))

    const targetLangs = c.targetLangs ?? ['FR']
    const sourceLang = 'EN'

    if (c.scope === 'file') {
      const projId = addStandaloneFile(
        c.fileDefs?.[0]?.name ?? c.name ?? 'document.docx',
        sourceLang,
        targetLangs[0],
        c.instructions
      )
      const proj = useStore.getState().projects.find(p => p.id === projId)
      if (proj?.files[0]) navigate('/projects/' + projId + '/files/' + proj.files[0].id)
    } else {
      const projId = addProject(
        c.name ?? 'New Project',
        sourceLang,
        targetLangs,
        {},
        undefined,
        c.fileDefs ?? [],
        'project',
        c.instructions
      )
      navigate('/projects/' + projId)
    }
  }

  function toggleSingleFile(file: FileDef) {
    setSelectedFiles(prev =>
      prev.some(f => f.id === file.id)
        ? prev.filter(f => f.id !== file.id)
        : [file]
    )
  }

  function toggleFolder(folder: MockFolder) {
    if (selectedFolder === folder.name) {
      setSelectedFolder(null)
      setSelectedFiles([])
    } else {
      setSelectedFolder(folder.name)
      setSelectedFiles(folder.files)
    }
  }

  function removeAttachedFile(id: string) {
    setSelectedFiles(prev => prev.filter(f => f.id !== id))
    if (selectedFiles.length <= 1) setSelectedFolder(null)
  }

  const showInputArea = phase !== 'done' && phase !== 'target' && phase !== 'instructions'

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center gap-3 shrink-0">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-indigo-600 rounded-md flex items-center justify-center">
            <Bot size={13} className="text-white" />
          </div>
          <span className="font-semibold text-gray-900 text-sm">New Session</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-5">
          {messages.map(msg => (
            <div key={msg.id} className="flex flex-col gap-2.5">
              <div className={'flex gap-3 ' + (msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
                <div className={'shrink-0 w-8 h-8 rounded-full flex items-center justify-center ' + (msg.role === 'user' ? 'bg-indigo-600' : 'bg-white border border-gray-200 shadow-sm')}>
                  {msg.role === 'user'
                    ? <User size={14} className="text-white" />
                    : <Bot size={14} className="text-indigo-600" />
                  }
                </div>
                <div className={'max-w-[84%] w-full ' + (msg.role === 'user' ? 'flex justify-end' : '')}>
                  <div className={'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ' + (
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-sm inline-block max-w-full'
                      : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm w-full'
                  )}>
                    {msg.content}
                    {msg.role === 'ai' && msg.content && phase === 'done' && msg === [...messages].reverse().find(m => m.role === 'ai') && (
                      <span className="inline-block w-1 h-3.5 bg-indigo-400 ml-0.5 align-middle animate-pulse" />
                    )}
                  </div>

                  {/* Inline widgets — only shown if not yet confirmed */}
                  {msg.widget === 'target-select' && !confirmedWidgets.has(msg.id) && (
                    <TargetSelectWidget onConfirm={handleTargetConfirm} />
                  )}
                  {msg.widget === 'instructions' && !confirmedWidgets.has(msg.id) && (
                    <InstructionsWidget
                      fileTypes={(creation.fileDefs ?? []).map(f => f.fileType)}
                      onConfirm={(instr) => handleInstructionsConfirm(instr, msg.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex gap-3">
              <div className="shrink-0 w-8 h-8 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center">
                <Bot size={14} className="text-indigo-600" />
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1 items-center h-4">
                  <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-indigo-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input area — hidden during widget phases */}
      {showInputArea && (
        <div
          className="shrink-0 px-4 pb-5 pt-2"
          onMouseEnter={() => setShowSuggestions(true)}
          onMouseLeave={() => { if (!inputFocused) setShowSuggestions(false) }}
        >
          <div className="max-w-2xl mx-auto">

            {/* Suggestions panel */}
            {(showSuggestions || inputFocused) && suggestions.length > 0 && (
              <div className="mb-3 p-3 rounded-2xl bg-white/95 backdrop-blur border border-gray-200 shadow-lg">
                <p className="text-xs text-gray-400 font-medium mb-2 uppercase tracking-wide">Suggestions</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map(chip => {
                    const disabled = isChipDisabled(chip)
                    return (
                      <button
                        key={chip}
                        onClick={() => { if (!disabled) { setInput(chip); inputRef.current?.focus() } }}
                        disabled={disabled}
                        className={'px-3 py-1.5 text-xs rounded-full border font-medium transition-all ' + (
                          disabled
                            ? 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed'
                            : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 cursor-pointer'
                        )}
                      >
                        {chip}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Attached files preview */}
            {selectedFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {selectedFiles.map(f => (
                  <span key={f.id} className={'flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border font-medium ' + (FILE_TYPE_COLORS[f.fileType] ?? FILE_TYPE_COLORS.txt)}>
                    <FileText size={10} />
                    {f.name}
                    <button onClick={() => removeAttachedFile(f.id)} className="ml-0.5 opacity-60 hover:opacity-100 transition-opacity">
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Input row */}
            <div className="flex items-center gap-3 border-t border-gray-200 pt-3">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                onFocus={() => { setInputFocused(true); setShowSuggestions(true) }}
                onBlur={() => setInputFocused(false)}
                placeholder="Type a message…"
                disabled={isThinking}
                className="flex-1 text-sm bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-gray-300 text-gray-800 disabled:opacity-40"
              />
              <button
                onClick={handleSend}
                disabled={isThinking || !input.trim()}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors font-medium text-sm shrink-0"
              >
                <Send size={14} />
                Send
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
