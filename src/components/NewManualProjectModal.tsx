import { useState } from 'react'
import { X, Layers, FileStack, CheckCircle, ChevronRight, Plus, Trash2, FileText } from 'lucide-react'
import { useStore } from '../store/useStore'
import TaskPipelineEditor, { DEFAULT_PIPELINE_TASKS } from './TaskPipelineEditor'
import type { PipelineTask, FileDef, SupportedFileType } from '../types'

const ALL_LANGS = ['EN', 'FR', 'DE', 'ES', 'IT', 'PT', 'NL', 'PL', 'JA', 'ZH']
const FILE_TYPES: SupportedFileType[] = ['docx', 'json', 'html', 'txt']
const TYPE_COLOR: Record<SupportedFileType, string> = {
  docx: 'bg-blue-100 text-blue-700',
  json: 'bg-amber-100 text-amber-700',
  html: 'bg-violet-100 text-violet-700',
  txt: 'bg-gray-100 text-gray-500',
}

function LangToggle({ lang, selected, color, onToggle }: { lang: string; selected: boolean; color: 'indigo' | 'emerald'; onToggle: () => void }) {
  const active = color === 'indigo'
    ? 'bg-indigo-600 text-white border-indigo-600'
    : 'bg-emerald-600 text-white border-emerald-600'
  return (
    <button type="button" onClick={onToggle}
      className={`px-2.5 py-1 text-xs rounded-lg border font-mono font-semibold transition-colors ${selected ? active : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
      {lang}
    </button>
  )
}

interface Props {
  onClose: () => void
}

export default function NewManualProjectModal({ onClose }: Props) {
  const { projectTemplates, translationTemplates, taskTemplates, addProject, getTaskTemplate } = useStore()

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1)

  // Step 1 — template selection
  const [chosenProjectTemplate, setChosenProjectTemplate] = useState<string | null>(null)

  // Step 2 — project details
  const [name, setName] = useState('')
  const [sourceLangs, setSourceLangs] = useState<string[]>(['EN'])
  const [targetLangs, setTargetLangs] = useState<string[]>([])

  // Step 3 — files
  const [fileDefs, setFileDefs] = useState<FileDef[]>([
    { id: 'fd-1', name: 'document.docx', fileType: 'docx' },
  ])

  // Step 4 — translation config
  const [translationMode, setTranslationMode] = useState<'template' | 'manual'>('template')
  const [chosenTranslationTemplate, setChosenTranslationTemplate] = useState('')
  const [llmId, setLlmId] = useState('')
  const [mtId, setMtId] = useState('')
  const [tmId, setTmId] = useState('')
  const [termId, setTermId] = useState('')

  // Step 5 — task pipeline
  const [taskMode, setTaskMode] = useState<'template' | 'manual'>('template')
  const [chosenTaskTemplate, setChosenTaskTemplate] = useState('')
  const [tasks, setTasks] = useState<PipelineTask[]>(DEFAULT_PIPELINE_TASKS.map((t, i) => ({ ...t, id: `new-${i}` })))

  const { integrations } = useStore()
  const llms = integrations.filter(i => i.type === 'llm')
  const mts = integrations.filter(i => i.type === 'mt')
  const tms = integrations.filter(i => i.type === 'tm')
  const terms = integrations.filter(i => i.type === 'terminology')

  function applyProjectTemplate(templateId: string) {
    const pt = projectTemplates.find(t => t.id === templateId)
    if (!pt) return
    setSourceLangs(pt.sourceLanguages)
    setTargetLangs(pt.targetLanguages)
    if (pt.translationTemplateIds[0]) {
      setTranslationMode('template')
      setChosenTranslationTemplate(pt.translationTemplateIds[0])
    }
    if (pt.taskTemplateId) {
      setTaskMode('template')
      setChosenTaskTemplate(pt.taskTemplateId)
      const tt = getTaskTemplate(pt.taskTemplateId)
      if (tt) setTasks(tt.tasks.map((t, i) => ({ ...t, id: `new-${i}` })))
    }
  }

  function toggleLang(lang: string, list: string[], setList: (v: string[]) => void) {
    setList(list.includes(lang) ? list.filter(l => l !== lang) : [...list, lang])
  }

  function handleTaskTemplateChange(id: string) {
    setChosenTaskTemplate(id)
    const tt = getTaskTemplate(id)
    if (tt) setTasks(tt.tasks.map((t, i) => ({ ...t, id: `new-${i}` })))
  }

  // File def helpers
  function addFileDef() {
    setFileDefs(d => [...d, { id: `fd-${Date.now()}`, name: 'new_file.docx', fileType: 'docx' }])
  }
  function updateFileDef(id: string, patch: Partial<FileDef>) {
    setFileDefs(d => d.map(f => f.id === id ? { ...f, ...patch } : f))
  }
  function removeFileDef(id: string) {
    setFileDefs(d => d.filter(f => f.id !== id))
  }

  function buildConfig() {
    if (translationMode === 'template' && chosenTranslationTemplate) {
      const tt = translationTemplates.find(t => t.id === chosenTranslationTemplate)
      return { llmId: tt?.llmId, mtId: tt?.mtId, tmId: tt?.tmId, terminologyId: tt?.terminologyId }
    }
    return { llmId: llmId || undefined, mtId: mtId || undefined, tmId: tmId || undefined, terminologyId: termId || undefined }
  }

  function handleCreate() {
    if (!name.trim() || targetLangs.length === 0) return
    const config = buildConfig()
    const finalTasks = taskMode === 'template' && chosenTaskTemplate
      ? (getTaskTemplate(chosenTaskTemplate)?.tasks ?? tasks)
      : tasks
    addProject(name.trim(), sourceLangs[0] ?? 'EN', targetLangs, config, finalTasks, fileDefs.length > 0 ? fileDefs : undefined)
    onClose()
  }

  const STEPS = ['Starting point', 'Project details', 'Files', 'Translation config', 'Task pipeline']
  const canNext2 = name.trim().length > 0 && targetLangs.length > 0

  const totalFiles = fileDefs.length * targetLangs.length

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-semibold text-gray-900">New Manual Project</h2>
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center gap-1">
                  <div className={`flex items-center gap-1 text-xs font-medium ${i + 1 === step ? 'text-indigo-600' : i + 1 < step ? 'text-emerald-600' : 'text-gray-300'}`}>
                    {i + 1 < step
                      ? <CheckCircle size={12} />
                      : <span className="w-4 h-4 rounded-full border text-center leading-3 text-xs inline-flex items-center justify-center" style={{ borderColor: 'currentColor' }}>{i + 1}</span>}
                    <span className="hidden sm:inline">{s}</span>
                  </div>
                  {i < STEPS.length - 1 && <ChevronRight size={12} className="text-gray-200" />}
                </div>
              ))}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={18} /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {/* ── Step 1: Template selection ── */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500">Start from a project template to pre-fill languages and configuration, or build from scratch.</p>
              <div className="grid grid-cols-1 gap-3">
                <button type="button" onClick={() => setChosenProjectTemplate(null)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${chosenProjectTemplate === null ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 text-lg">📄</div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Blank project</p>
                    <p className="text-xs text-gray-500 mt-0.5">Configure everything manually</p>
                  </div>
                  {chosenProjectTemplate === null && <CheckCircle size={18} className="ml-auto text-indigo-500 shrink-0" />}
                </button>
                {projectTemplates.map(pt => (
                  <button key={pt.id} type="button" onClick={() => { setChosenProjectTemplate(pt.id); applyProjectTemplate(pt.id) }}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${chosenProjectTemplate === pt.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                      <Layers size={18} className="text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 text-sm">{pt.name}</p>
                      {pt.description && <p className="text-xs text-gray-500 mt-0.5">{pt.description}</p>}
                      <span className="text-xs font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded mt-1.5 inline-block">
                        {pt.sourceLanguages.join(', ')} → {pt.targetLanguages.join(', ')}
                      </span>
                    </div>
                    {chosenProjectTemplate === pt.id && <CheckCircle size={18} className="ml-auto text-indigo-500 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 2: Project details ── */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Project name *</label>
                <input autoFocus value={name} onChange={e => setName(e.target.value)}
                  placeholder="e.g. Product Brochure Q3 2026"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Source language(s)</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_LANGS.map(l => (
                    <LangToggle key={l} lang={l} selected={sourceLangs.includes(l)} color="indigo" onToggle={() => toggleLang(l, sourceLangs, setSourceLangs)} />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target language(s) *</label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_LANGS.map(l => (
                    <LangToggle key={l} lang={l} selected={targetLangs.includes(l)} color="emerald" onToggle={() => toggleLang(l, targetLangs, setTargetLangs)} />
                  ))}
                </div>
                {targetLangs.length === 0 && <p className="text-xs text-red-400 mt-1.5">Select at least one target language.</p>}
              </div>
            </div>
          )}

          {/* ── Step 3: Files ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 font-medium">Define project files</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {fileDefs.length} file{fileDefs.length !== 1 ? 's' : ''} × {targetLangs.length} language{targetLangs.length !== 1 ? 's' : ''} = <strong className="text-gray-700">{totalFiles} translation file{totalFiles !== 1 ? 's' : ''}</strong> total
                  </p>
                </div>
                <button onClick={addFileDef}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium">
                  <Plus size={12} />Add file
                </button>
              </div>

              <div className="space-y-2">
                {fileDefs.map(f => (
                  <div key={f.id} className="flex items-center gap-2 p-3 border border-gray-200 rounded-xl bg-gray-50">
                    <FileText size={15} className="text-gray-400 shrink-0" />
                    <input
                      value={f.name}
                      onChange={e => updateFileDef(f.id, { name: e.target.value })}
                      className="flex-1 text-sm bg-transparent focus:outline-none text-gray-800 min-w-0"
                      placeholder="filename.docx"
                    />
                    <select
                      value={f.fileType}
                      onChange={e => {
                        const ft = e.target.value as SupportedFileType
                        const ext = f.name.split('.').pop() ?? ''
                        const newName = FILE_TYPES.includes(ext as SupportedFileType)
                          ? f.name.replace(/\.[^.]+$/, `.${ft}`)
                          : `${f.name}.${ft}`
                        updateFileDef(f.id, { fileType: ft, name: newName })
                      }}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-300 shrink-0"
                    >
                      {FILE_TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
                    </select>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${TYPE_COLOR[f.fileType]}`}>{f.fileType.toUpperCase()}</span>
                    <button onClick={() => removeFileDef(f.id)}
                      className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors shrink-0">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}

                {fileDefs.length === 0 && (
                  <div className="py-10 text-center border border-dashed border-gray-300 rounded-xl">
                    <FileText size={24} className="mx-auto mb-2 text-gray-200" />
                    <p className="text-sm text-gray-400">No files defined.</p>
                    <p className="text-xs text-gray-400">Click "Add file" to add one, or continue without files.</p>
                  </div>
                )}
              </div>

              {targetLangs.length > 1 && fileDefs.length > 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-700">
                  Files will be created for each target language:
                  <span className="font-mono font-semibold ml-1">{targetLangs.join(', ')}</span>
                </div>
              )}
            </div>
          )}

          {/* ── Step 4: Translation configuration ── */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex gap-2">
                {(['template', 'manual'] as const).map(m => (
                  <button key={m} type="button" onClick={() => setTranslationMode(m)}
                    className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-colors ${translationMode === m ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
                    {m === 'template' ? 'Use translation template' : 'Configure manually'}
                  </button>
                ))}
              </div>
              {translationMode === 'template' && (
                <div className="space-y-2">
                  {translationTemplates.map(tt => (
                    <button key={tt.id} type="button" onClick={() => setChosenTranslationTemplate(tt.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${chosenTranslationTemplate === tt.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <FileStack size={16} className="text-indigo-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{tt.name}</p>
                        {tt.description && <p className="text-xs text-gray-500">{tt.description}</p>}
                      </div>
                      {chosenTranslationTemplate === tt.id && <CheckCircle size={16} className="text-indigo-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
              {translationMode === 'manual' && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'LLM / AI', options: llms, value: llmId, onChange: setLlmId },
                    { label: 'Machine Translation', options: mts, value: mtId, onChange: setMtId },
                    { label: 'Translation Memory', options: tms, value: tmId, onChange: setTmId },
                    { label: 'Terminology', options: terms, value: termId, onChange: setTermId },
                  ].map(({ label, options, value, onChange }) => (
                    <div key={label}>
                      <label className="block text-xs text-gray-500 mb-1">{label}</label>
                      <select value={value} onChange={e => onChange(e.target.value)}
                        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300">
                        <option value="">None</option>
                        {options.map(i => (
                          <option key={i.id} value={i.id} disabled={i.status === 'disconnected'}>
                            {i.name}{i.status === 'disconnected' ? ' ⚠' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Step 5: Task pipeline ── */}
          {step === 5 && (
            <div className="space-y-5">
              <div className="flex gap-2">
                {(['template', 'manual'] as const).map(m => (
                  <button key={m} type="button" onClick={() => setTaskMode(m)}
                    className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-colors ${taskMode === m ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-indigo-300'}`}>
                    {m === 'template' ? 'Use task template' : 'Configure manually'}
                  </button>
                ))}
              </div>
              {taskMode === 'template' && (
                <div className="space-y-2">
                  {taskTemplates.map(tt => (
                    <button key={tt.id} type="button" onClick={() => handleTaskTemplateChange(tt.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${chosenTaskTemplate === tt.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 text-sm">⚙️</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{tt.name}</p>
                        {tt.description && <p className="text-xs text-gray-500">{tt.description}</p>}
                        <p className="text-xs text-gray-400 mt-0.5">{tt.tasks.filter(t => t.enabled).length} active tasks</p>
                      </div>
                      {chosenTaskTemplate === tt.id && <CheckCircle size={16} className="text-indigo-500 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
              {taskMode === 'manual' && (
                <TaskPipelineEditor tasks={tasks} onChange={setTasks} />
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center gap-3 shrink-0">
          {step > 1
            ? <button onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">← Back</button>
            : <button onClick={onClose} className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          }
          <div className="flex-1" />
          {step < 5
            ? <button onClick={() => setStep((s) => (s + 1) as 2 | 3 | 4 | 5)} disabled={step === 2 && !canNext2}
                className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 font-medium">
                Next →
              </button>
            : <button onClick={handleCreate} disabled={!name.trim() || targetLangs.length === 0}
                className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-40 font-medium">
                Create Project
              </button>
          }
        </div>
      </div>
    </div>
  )
}
