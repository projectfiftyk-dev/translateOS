import { X, Download, CheckCircle, AlertCircle } from 'lucide-react'
import type { TranslationFile } from '../types'

interface Props {
  file: TranslationFile
  projectName: string
  onClose: () => void
}

export default function ExportModal({ file, projectName, onClose }: Props) {
  const translated = file.segments.filter(s => s.target && s.status !== 'untranslated').length
  const untranslated = file.segments.filter(s => !s.target || s.status === 'untranslated').length
  const total = file.segments.length
  const pct = Math.round((translated / total) * 100)

  function handleDownload() {
    const lines: string[] = [
      `# ${projectName} — ${file.name}`,
      `# Exported: ${new Date().toLocaleString()}`,
      '',
    ]
    file.segments.forEach((seg, i) => {
      lines.push(`## Segment ${i + 1}`)
      lines.push(`Source: ${seg.source}`)
      lines.push(`Target: ${seg.target || '[NOT TRANSLATED]'}`)
      lines.push('')
    })

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.name.replace(/\.[^.]+$/, '') + '_translated.txt'
    a.click()
    URL.revokeObjectURL(url)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Export File</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-sm text-gray-500 mb-1">File</p>
            <p className="font-medium text-gray-900 text-sm">{file.name}</p>
          </div>

          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Translation progress</span>
              <span>{pct}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-green-500' : 'bg-indigo-500'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 bg-green-50 rounded-lg p-3">
              <CheckCircle size={16} className="text-green-600 shrink-0" />
              <div>
                <p className="text-lg font-bold text-green-700">{translated}</p>
                <p className="text-xs text-green-600">Translated</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-amber-50 rounded-lg p-3">
              <AlertCircle size={16} className="text-amber-600 shrink-0" />
              <div>
                <p className="text-lg font-bold text-amber-700">{untranslated}</p>
                <p className="text-xs text-amber-600">Untranslated</p>
              </div>
            </div>
          </div>

          {untranslated > 0 && (
            <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
              {untranslated} segment{untranslated !== 1 ? 's' : ''} are not yet translated and will export as placeholders.
            </p>
          )}
        </div>

        <div className="px-6 pb-5 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Download size={15} />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  )
}
