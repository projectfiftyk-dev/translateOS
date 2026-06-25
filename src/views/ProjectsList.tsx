import { FolderOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useStore } from '../store/useStore'
import StatusBadge from '../components/StatusBadge'
import type { FileStatus } from '../types'

function projectStatus(files: { status: FileStatus }[]): FileStatus {
  if (files.length === 0) return 'untranslated'
  if (files.every(f => f.status === 'exported')) return 'exported'
  if (files.every(f => f.status === 'translated' || f.status === 'exported')) return 'translated'
  if (files.some(f => f.status === 'in_progress' || f.status === 'translated')) return 'in_progress'
  return 'untranslated'
}

export default function ProjectsList() {
  const navigate = useNavigate()
  const { projects } = useStore()

  return (
    <div className="h-full overflow-y-auto">
    <div className="max-w-5xl mx-auto w-full px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Select a project from the sidebar, or create a new one with the + button.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {projects.map(project => {
          const totalSegs = project.files.reduce((s, f) => s + f.segments.length, 0)
          const doneSegs = project.files.reduce((s, f) => s + f.segments.filter(seg => seg.target && seg.status !== 'untranslated').length, 0)
          const pct = totalSegs > 0 ? Math.round((doneSegs / totalSegs) * 100) : 0

          return (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
              className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                  <FolderOpen size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <span className="font-mono text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded">
                      {project.sourceLang} → {project.targetLang}
                    </span>
                    <StatusBadge status={projectStatus(project.files)} small />
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-xs text-gray-400">{project.files.length} file{project.files.length !== 1 ? 's' : ''}</span>
                    <span className="text-xs text-gray-400">Modified {project.lastModified}</span>
                    <div className="flex items-center gap-2 ml-auto">
                      <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${pct === 100 ? 'bg-green-500' : 'bg-indigo-400'}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400">{pct}%</span>
                    </div>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-indigo-500 transition-colors mt-1 shrink-0" />
              </div>
            </div>
          )
        })}

        {projects.length === 0 && (
          <div className="bg-white border border-dashed border-gray-200 rounded-2xl py-20 text-center">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FolderOpen size={26} className="text-indigo-400" />
            </div>
            <p className="text-base font-semibold text-gray-700 mb-1">Create your first project</p>
            <p className="text-sm text-gray-400 mb-6 max-w-xs mx-auto">Start a new translation session to get going — files, preview and AI chat are ready for you.</p>
            <button
              onClick={() => navigate('/session')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
            >
              <ArrowRight size={15} />
              New session
            </button>
          </div>
        )}
      </div>
    </div>
    </div>
  )
}
