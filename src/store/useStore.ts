import { create } from 'zustand'
import type { Project, Segment, SegmentStatus, ChatMessage, FileStatus, Integration, ProjectConfig, ProjectInstructions, TranslationTemplate, ProjectTemplate, TaskTemplate, PipelineTask, FileDef, SupportedFileType, TranslationFile } from '../types'
import { seedProjects, seedIntegrations } from '../data/seedData'

const MOCK_SEGMENTS: Record<SupportedFileType, string[]> = {
  // 17 segments matching the HTML preview renderer slot-for-slot
  html: [
    'Introducing PowerFlow Pro',
    'Transform your workflow with AI-powered automation',
    'The next generation of enterprise productivity is here.',
    'Key Features',
    'Smart Automation',
    'Eliminate repetitive tasks with intelligent workflows that learn from your patterns.',
    'Real-Time Analytics',
    'Gain deep insights with live dashboards and predictive reporting.',
    'Seamless Integration',
    'Connect with 200+ tools your team already uses — no code required.',
    'What Our Customers Say',
    'PowerFlow Pro cut our reporting time by 70%. We launched in three weeks with zero dev resources.',
    '— Maria Vasquez, Head of Operations at Meridian Group',
    'Ready to Get Started?',
    'Join 5,000+ companies already running on PowerFlow Pro.',
    'Start Free Trial',
    'No credit card required. 14-day free trial.',
  ],
  // Docx with table rows — detected by | separator in the preview renderer
  docx: [
    'Executive Summary — Annual Report 2024',
    'This document outlines the strategic direction and financial performance for fiscal year 2024.',
    'Revenue grew by 18% year-over-year, driven by strong performance in the EMEA region.',
    'Operating costs remained flat despite inflationary pressures across supply chains.',
    'Project Milestones',
    'Phase | Timeline | Budget',
    'Market Research & Analysis | Q1 2024 | $45,000',
    'Product Development | Q2–Q3 2024 | $120,000',
    'Regional Launch Campaign | Q4 2024 | $85,000',
    'Looking ahead, we anticipate continued growth in digital service offerings.',
  ],
  // JSON UI strings — all covered by SEGMENT_LOOKUP translations
  json: [
    'Save changes',
    'Cancel',
    'Are you sure? This action cannot be undone.',
    'Loading, please wait…',
    'No results found.',
    'Something went wrong. Please try again.',
    'Dashboard',
    'Settings',
    'This field is required.',
    'Invalid email address format.',
  ],
  txt: [
    'This document requires professional localization.',
    'Preserve all formatting markers during translation.',
    'Contact the project manager for any clarifications.',
    'All translated content must be reviewed before delivery.',
  ],
}

function makeMockFile(def: FileDef, targetLang: string, index: number): TranslationFile {
  const sources = MOCK_SEGMENTS[def.fileType]
  const segments: Segment[] = sources.map((src, i) => ({
    id: `seg-${Date.now()}-${index}-${i}`,
    source: src,
    target: '',
    status: 'untranslated',
  }))
  const dotIdx = def.name.lastIndexOf('.')
  const nameWithLang = dotIdx >= 0
    ? `${def.name.slice(0, dotIdx)}-${targetLang}${def.name.slice(dotIdx)}`
    : `${def.name}-${targetLang}`
  return {
    id: `file-${Date.now()}-${index}`,
    name: nameWithLang,
    fileType: def.fileType,
    targetLang,
    status: 'untranslated',
    wordCount: Math.floor(segments.reduce((s, seg) => s + seg.source.split(' ').length, 0) * 1.1),
    segments,
  }
}

const seedTaskTemplates: TaskTemplate[] = [
  {
    id: 'tsk-1',
    name: 'Standard Pipeline',
    description: 'TM leverage → Terminology → MT fill',
    tasks: [
      { id: 'tsk-1-a', type: 'analysis', label: 'Analysis', enabled: true },
      { id: 'tsk-1-b', type: 'convert', label: 'Convert to translatable', enabled: true },
      { id: 'tsk-1-c', type: 'apply_tm', label: 'Apply Translation Memory', enabled: true, integrationId: 'tm-internal' },
      { id: 'tsk-1-d', type: 'apply_terminology', label: 'Apply Terminology', enabled: true, integrationId: 'term-internal' },
      { id: 'tsk-1-e', type: 'apply_mt', label: 'Apply Machine Translation', enabled: true, integrationId: 'mt-deepl' },
      { id: 'tsk-1-f', type: 'apply_llm', label: 'Apply LLM Translation', enabled: false },
    ],
  },
  {
    id: 'tsk-2',
    name: 'AI-First Pipeline',
    description: 'TM leverage → LLM translate → Terminology check',
    tasks: [
      { id: 'tsk-2-a', type: 'analysis', label: 'Analysis', enabled: true },
      { id: 'tsk-2-b', type: 'convert', label: 'Convert to translatable', enabled: true },
      { id: 'tsk-2-c', type: 'apply_tm', label: 'Apply Translation Memory', enabled: true, integrationId: 'tm-internal' },
      { id: 'tsk-2-d', type: 'apply_llm', label: 'Apply LLM Translation', enabled: true, integrationId: 'llm-claude' },
      { id: 'tsk-2-e', type: 'apply_terminology', label: 'Apply Terminology', enabled: true, integrationId: 'term-microsoft' },
      { id: 'tsk-2-f', type: 'apply_mt', label: 'Apply Machine Translation', enabled: false },
    ],
  },
  {
    id: 'tsk-3',
    name: 'MT Only',
    description: 'Fast machine translation, no AI review',
    tasks: [
      { id: 'tsk-3-a', type: 'analysis', label: 'Analysis', enabled: true },
      { id: 'tsk-3-b', type: 'convert', label: 'Convert to translatable', enabled: true },
      { id: 'tsk-3-c', type: 'apply_mt', label: 'Apply Machine Translation', enabled: true, integrationId: 'mt-deepl' },
      { id: 'tsk-3-d', type: 'apply_tm', label: 'Apply Translation Memory', enabled: false },
      { id: 'tsk-3-e', type: 'apply_terminology', label: 'Apply Terminology', enabled: false },
      { id: 'tsk-3-f', type: 'apply_llm', label: 'Apply LLM Translation', enabled: false },
    ],
  },
]

const seedTranslationTemplates: TranslationTemplate[] = [
  { id: 'tt-1', name: 'Full AI Pipeline', description: 'Claude LLM + DeepL MT + internal TM', llmId: 'llm-claude', mtId: 'mt-deepl', tmId: 'tm-internal', terminologyId: 'term-internal' },
  { id: 'tt-2', name: 'MT Only', description: 'DeepL machine translation, no AI review', mtId: 'mt-deepl' },
  { id: 'tt-3', name: 'Human Review', description: 'Google MT with TM leverage, terminology checked', mtId: 'mt-google', tmId: 'tm-xtm', terminologyId: 'term-microsoft' },
]

const seedProjectTemplates: ProjectTemplate[] = [
  { id: 'pt-1', name: 'EU Localization Bundle', description: 'Standard EN→EU languages package', sourceLanguages: ['EN'], targetLanguages: ['FR', 'DE', 'ES', 'IT', 'NL', 'PL'], translationTemplateIds: ['tt-1', 'tt-2'] },
  { id: 'pt-2', name: 'APAC Release', description: 'East Asian market rollout', sourceLanguages: ['EN'], targetLanguages: ['JA', 'ZH'], translationTemplateIds: ['tt-1'] },
  { id: 'pt-3', name: 'Technical Docs', description: 'Multi-source technical documentation', sourceLanguages: ['EN', 'DE'], targetLanguages: ['FR', 'ES', 'PT'], translationTemplateIds: ['tt-3'] },
]

interface StoreState {
  projects: Project[]
  integrations: Integration[]
  translationTemplates: TranslationTemplate[]
  projectTemplates: ProjectTemplate[]
  taskTemplates: TaskTemplate[]
  chatMessages: Record<string, ChatMessage[]>
  streamingMessage: string | null

  addProject: (name: string, sourceLang: string, targetLangs: string[], config: ProjectConfig, tasks?: PipelineTask[], fileDefs?: FileDef[], scope?: 'project' | 'file', instructions?: ProjectInstructions) => string
  addStandaloneFile: (name: string, sourceLang: string, targetLang: string, instructions?: ProjectInstructions) => string
  addMockFile: (projectId: string) => void
  renameProject: (id: string, name: string) => void
  removeProject: (id: string) => void
  updateFileStatus: (projectId: string, fileId: string, status: FileStatus) => void

  updateSegment: (projectId: string, fileId: string, segmentId: string, target: string) => void
  updateSegmentStatus: (projectId: string, fileId: string, segmentId: string, status: SegmentStatus) => void
  applySegmentTranslation: (projectId: string, fileId: string, segmentId: string, target: string) => void

  addChatMessage: (fileId: string, message: ChatMessage) => void
  setStreamingMessage: (text: string | null) => void

  toggleIntegration: (id: string) => void
  updateIntegrationKey: (id: string, apiKey: string) => void

  addTranslationTemplate: (t: Omit<TranslationTemplate, 'id'>) => void
  deleteTranslationTemplate: (id: string) => void
  addProjectTemplate: (t: Omit<ProjectTemplate, 'id'>) => void
  deleteProjectTemplate: (id: string) => void
  addTaskTemplate: (t: Omit<TaskTemplate, 'id'>) => void
  deleteTaskTemplate: (id: string) => void

  getProject: (id: string) => Project | undefined
  getFile: (projectId: string, fileId: string) => Project['files'][0] | undefined
  getIntegration: (id: string) => Integration | undefined
  getTranslationTemplate: (id: string) => TranslationTemplate | undefined
  getTaskTemplate: (id: string) => TaskTemplate | undefined
}

function computeFileStatus(segments: Segment[]): FileStatus {
  const total = segments.length
  const translated = segments.filter(s => s.status === 'reviewed' || s.status === 'locked').length
  const hasDraft = segments.some(s => s.status === 'draft' || s.target)
  if (translated === total) return 'translated'
  if (hasDraft || translated > 0) return 'in_progress'
  return 'untranslated'
}

export const useStore = create<StoreState>((set, get) => ({
  projects: [],
  integrations: seedIntegrations,
  translationTemplates: seedTranslationTemplates,
  projectTemplates: seedProjectTemplates,
  taskTemplates: seedTaskTemplates,
  chatMessages: {},
  streamingMessage: null,

  addProject: (name, sourceLang, targetLangs, config, tasks, fileDefs, scope, instructions) => {
    const files: TranslationFile[] = []
    if (fileDefs && fileDefs.length > 0) {
      fileDefs.forEach((def, di) => {
        targetLangs.forEach((tl, ti) => {
          files.push(makeMockFile(def, tl, di * 100 + ti))
        })
      })
    }
    const id = `proj-${Date.now()}`
    const project: Project = {
      id,
      name,
      sourceLang,
      targetLang: targetLangs[0] ?? 'EN',
      targetLangs,
      lastModified: new Date().toISOString().split('T')[0],
      files,
      config,
      tasks,
      scope,
      instructions,
    }
    set(s => ({ projects: [...s.projects, project] }))
    return id
  },

  addStandaloneFile: (name, sourceLang, targetLang, instructions) => {
    const now = Date.now()
    const fileId = `file-${now}-0`
    const def: FileDef = { id: `def-${now}`, name, fileType: 'docx' }
    const file = makeMockFile(def, targetLang, now)
    file.id = fileId
    const id = `proj-${now}`
    const project: Project = {
      id,
      name: `${name} (${sourceLang}→${targetLang})`,
      sourceLang,
      targetLang,
      targetLangs: [targetLang],
      lastModified: new Date().toISOString().split('T')[0],
      files: [file],
      config: {},
      scope: 'file',
      instructions,
    }
    set(s => ({ projects: [...s.projects, project] }))
    return id
  },

  addMockFile: (projectId) => {
    const project = get().projects.find(p => p.id === projectId)
    if (!project) return
    const targetLangs = project.targetLangs ?? [project.targetLang]
    const now = Date.now()
    const newFiles = targetLangs.map((tl, i) =>
      makeMockFile(
        { id: `def-${now}-${i}`, name: `uploaded_document_${new Date().toISOString().slice(0, 10)}.docx`, fileType: 'docx' },
        tl,
        now + i
      )
    )
    set(s => ({
      projects: s.projects.map(p =>
        p.id === projectId
          ? { ...p, files: [...p.files, ...newFiles], lastModified: new Date().toISOString().split('T')[0] }
          : p
      ),
    }))
  },

  renameProject: (id, name) => set(s => ({
    projects: s.projects.map(p => p.id === id ? { ...p, name } : p)
  })),
  removeProject: (id) => set(s => ({
    projects: s.projects.filter(p => p.id !== id)
  })),

  updateFileStatus: (projectId, fileId, status) => {
    set(s => ({
      projects: s.projects.map(p =>
        p.id === projectId
          ? { ...p, files: p.files.map(f => f.id === fileId ? { ...f, status } : f) }
          : p
      ),
    }))
  },

  updateSegment: (projectId, fileId, segmentId, target) => {
    set(s => ({
      projects: s.projects.map(p => {
        if (p.id !== projectId) return p
        const files = p.files.map(f => {
          if (f.id !== fileId) return f
          const segments = f.segments.map(seg =>
            seg.id === segmentId
              ? { ...seg, target, status: target ? ('draft' as SegmentStatus) : seg.status }
              : seg
          )
          return { ...f, segments, status: computeFileStatus(segments) }
        })
        return { ...p, files, lastModified: new Date().toISOString().split('T')[0] }
      }),
    }))
  },

  updateSegmentStatus: (projectId, fileId, segmentId, status) => {
    set(s => ({
      projects: s.projects.map(p => {
        if (p.id !== projectId) return p
        const files = p.files.map(f => {
          if (f.id !== fileId) return f
          const segments = f.segments.map(seg => seg.id === segmentId ? { ...seg, status } : seg)
          return { ...f, segments, status: computeFileStatus(segments) }
        })
        return { ...p, files }
      }),
    }))
  },

  applySegmentTranslation: (projectId, fileId, segmentId, target) => {
    set(s => ({
      projects: s.projects.map(p => {
        if (p.id !== projectId) return p
        const files = p.files.map(f => {
          if (f.id !== fileId) return f
          const segments = f.segments.map(seg =>
            seg.id === segmentId ? { ...seg, target, status: 'draft' as SegmentStatus } : seg
          )
          return { ...f, segments, status: computeFileStatus(segments) }
        })
        return { ...p, files, lastModified: new Date().toISOString().split('T')[0] }
      }),
    }))
  },

  addChatMessage: (fileId, message) => {
    set(s => ({
      chatMessages: {
        ...s.chatMessages,
        [fileId]: [...(s.chatMessages[fileId] ?? []), message],
      },
    }))
  },

  setStreamingMessage: (text) => set({ streamingMessage: text }),

  toggleIntegration: (id) => {
    set(s => ({
      integrations: s.integrations.map(i =>
        i.id === id
          ? { ...i, status: i.status === 'connected' ? 'disconnected' : 'connected' }
          : i
      ),
    }))
  },

  updateIntegrationKey: (id, apiKey) => {
    set(s => ({
      integrations: s.integrations.map(i =>
        i.id === id ? { ...i, apiKey, status: 'connected' } : i
      ),
    }))
  },

  addTranslationTemplate: (t) => {
    const template: TranslationTemplate = { ...t, id: `tt-${Date.now()}` }
    set(s => ({ translationTemplates: [...s.translationTemplates, template] }))
  },
  deleteTranslationTemplate: (id) => set(s => ({ translationTemplates: s.translationTemplates.filter(t => t.id !== id) })),

  addProjectTemplate: (t) => {
    const template: ProjectTemplate = { ...t, id: `pt-${Date.now()}` }
    set(s => ({ projectTemplates: [...s.projectTemplates, template] }))
  },
  deleteProjectTemplate: (id) => set(s => ({ projectTemplates: s.projectTemplates.filter(t => t.id !== id) })),

  addTaskTemplate: (t) => {
    const template: TaskTemplate = { ...t, id: `tsk-${Date.now()}` }
    set(s => ({ taskTemplates: [...s.taskTemplates, template] }))
  },
  deleteTaskTemplate: (id) => set(s => ({ taskTemplates: s.taskTemplates.filter(t => t.id !== id) })),

  getProject: (id) => get().projects.find(p => p.id === id),
  getFile: (projectId, fileId) => get().projects.find(p => p.id === projectId)?.files.find(f => f.id === fileId),
  getIntegration: (id) => get().integrations.find(i => i.id === id),
  getTranslationTemplate: (id) => get().translationTemplates.find(t => t.id === id),
  getTaskTemplate: (id) => get().taskTemplates.find(t => t.id === id),
}))


