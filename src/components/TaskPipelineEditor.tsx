import { useState } from 'react'
import { GripVertical, Lock } from 'lucide-react'
import type { PipelineTask, TaskType } from '../types'
import { useStore } from '../store/useStore'

const FIXED_TYPES: TaskType[] = ['analysis', 'convert']

const TASK_STYLE: Record<TaskType, { bg: string; text: string; border: string }> = {
  analysis:          { bg: 'bg-gray-50',     text: 'text-gray-600',    border: 'border-gray-200' },
  convert:           { bg: 'bg-gray-50',     text: 'text-gray-600',    border: 'border-gray-200' },
  apply_tm:          { bg: 'bg-emerald-50',  text: 'text-emerald-700', border: 'border-emerald-200' },
  apply_terminology: { bg: 'bg-violet-50',   text: 'text-violet-700',  border: 'border-violet-200' },
  apply_mt:          { bg: 'bg-blue-50',     text: 'text-blue-700',    border: 'border-blue-200' },
  apply_llm:         { bg: 'bg-indigo-50',   text: 'text-indigo-700',  border: 'border-indigo-200' },
}

const TASK_INTEGRATION_TYPE: Partial<Record<TaskType, string>> = {
  apply_tm: 'tm',
  apply_terminology: 'terminology',
  apply_mt: 'mt',
  apply_llm: 'llm',
}

interface Props {
  tasks: PipelineTask[]
  onChange: (tasks: PipelineTask[]) => void
  showIntegrationPicker?: boolean
}

export default function TaskPipelineEditor({ tasks, onChange, showIntegrationPicker = true }: Props) {
  const { integrations } = useStore()
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const fixedTasks = tasks.filter(t => FIXED_TYPES.includes(t.type))
  const draggable = tasks.filter(t => !FIXED_TYPES.includes(t.type))

  function reorder(from: number, to: number) {
    const next = [...draggable]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    onChange([...fixedTasks, ...next])
  }

  function toggleEnabled(taskId: string) {
    onChange(tasks.map(t => t.id === taskId ? { ...t, enabled: !t.enabled } : t))
  }

  function setIntegration(taskId: string, integrationId: string) {
    onChange(tasks.map(t => t.id === taskId ? { ...t, integrationId: integrationId || undefined } : t))
  }

  function renderTask(task: PipelineTask, index: number, isDraggable: boolean) {
    const style = TASK_STYLE[task.type]
    const integrationType = TASK_INTEGRATION_TYPE[task.type]
    const compatibleIntegrations = integrationType
      ? integrations.filter(i => i.type === integrationType)
      : []
    const isOver = isDraggable && dragOverIndex === index && dragIndex !== index

    return (
      <div
        key={task.id}
        draggable={isDraggable}
        onDragStart={isDraggable ? () => setDragIndex(index) : undefined}
        onDragOver={isDraggable ? (e) => { e.preventDefault(); setDragOverIndex(index) } : undefined}
        onDragEnd={isDraggable ? () => { setDragIndex(null); setDragOverIndex(null) } : undefined}
        onDrop={isDraggable ? (e) => { e.preventDefault(); if (dragIndex !== null) reorder(dragIndex, index); setDragIndex(null); setDragOverIndex(null) } : undefined}
        className={`border rounded-lg overflow-hidden transition-all ${style.border} ${!task.enabled && isDraggable ? 'opacity-50' : ''} ${isOver ? 'ring-2 ring-indigo-400 ring-offset-1' : ''}`}
      >
        <div className={`flex items-center gap-3 px-3 py-2.5 ${style.bg}`}>
          {isDraggable ? (
            <GripVertical size={14} className="text-gray-300 cursor-grab active:cursor-grabbing shrink-0" />
          ) : (
            <Lock size={12} className="text-gray-300 shrink-0" />
          )}

          <div className="flex-1 min-w-0">
            <span className={`text-sm font-medium ${style.text}`}>{task.label}</span>
          </div>

          {isDraggable && (
            <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
              <div
                onClick={() => toggleEnabled(task.id)}
                className={`w-8 h-4 rounded-full transition-colors relative cursor-pointer ${task.enabled ? 'bg-indigo-500' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-transform ${task.enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
              </div>
            </label>
          )}
        </div>

        {isDraggable && task.enabled && showIntegrationPicker && compatibleIntegrations.length > 0 && (
          <div className="px-3 pb-2.5 pt-1 bg-white border-t border-gray-100">
            <select
              value={task.integrationId ?? ''}
              onChange={e => setIntegration(task.id, e.target.value)}
              className="w-full text-xs border border-gray-200 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-300 bg-gray-50"
            >
              <option value="">— select integration —</option>
              {compatibleIntegrations.map(i => (
                <option key={i.id} value={i.id} disabled={i.status === 'disconnected'}>
                  {i.name}{i.status === 'disconnected' ? ' ⚠' : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      {/* Fixed tasks */}
      {fixedTasks.map((t, i) => renderTask(t, i, false))}

      {/* Divider */}
      <div className="flex items-center gap-2 py-1">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">drag to reorder</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Draggable tasks */}
      {draggable.map((t, i) => renderTask(t, i, true))}
    </div>
  )
}

export const DEFAULT_PIPELINE_TASKS: PipelineTask[] = [
  { id: 'dp-a', type: 'analysis',          label: 'Analysis',                   enabled: true },
  { id: 'dp-b', type: 'convert',           label: 'Convert to translatable',    enabled: true },
  { id: 'dp-c', type: 'apply_tm',          label: 'Apply Translation Memory',   enabled: true },
  { id: 'dp-d', type: 'apply_terminology', label: 'Apply Terminology',          enabled: true },
  { id: 'dp-e', type: 'apply_mt',          label: 'Apply Machine Translation',  enabled: true },
  { id: 'dp-f', type: 'apply_llm',         label: 'Apply LLM Translation',      enabled: false },
]
