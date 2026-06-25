export type SegmentStatus = 'untranslated' | 'draft' | 'reviewed' | 'locked'
export type FileStatus = 'untranslated' | 'in_progress' | 'translated' | 'exported'
export type IntegrationType = 'llm' | 'mt' | 'tm' | 'terminology'
export type IntegrationStatus = 'connected' | 'disconnected'

export interface Segment {
  id: string
  source: string
  target: string
  status: SegmentStatus
}

export type SupportedFileType = 'docx' | 'json' | 'html' | 'txt'

export interface FileDef {
  id: string
  name: string
  fileType: SupportedFileType
}

export interface TranslationFile {
  id: string
  name: string
  status: FileStatus
  segments: Segment[]
  wordCount: number
  fileType?: SupportedFileType
  targetLang?: string
}

export interface ProjectConfig {
  llmId?: string
  mtId?: string
  tmId?: string
  terminologyId?: string
}

export interface ProjectInstructions {
  general?: string
  perFileType?: Record<string, string>
}

export interface Project {
  id: string
  name: string
  sourceLang: string
  targetLang: string
  targetLangs?: string[]
  files: TranslationFile[]
  lastModified: string
  config: ProjectConfig
  tasks?: PipelineTask[]
  scope?: 'project' | 'file'
  instructions?: ProjectInstructions
}

export interface Integration {
  id: string
  type: IntegrationType
  provider: string
  name: string
  status: IntegrationStatus
  apiKey?: string
  model?: string
  details?: Record<string, string>
  icon?: string
}

export type TaskType = 'analysis' | 'convert' | 'apply_tm' | 'apply_terminology' | 'apply_mt' | 'apply_llm'

export interface PipelineTask {
  id: string
  type: TaskType
  label: string
  enabled: boolean
  integrationId?: string
}

export interface TaskTemplate {
  id: string
  name: string
  description?: string
  tasks: PipelineTask[]
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface TranslationTemplate {
  id: string
  name: string
  description?: string
  llmId?: string
  mtId?: string
  tmId?: string
  terminologyId?: string
}

export interface ProjectTemplate {
  id: string
  name: string
  description?: string
  sourceLanguages: string[]
  targetLanguages: string[]
  translationTemplateIds: string[]
  taskTemplateId?: string
}
