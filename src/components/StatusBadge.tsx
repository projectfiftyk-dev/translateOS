import type { SegmentStatus, FileStatus } from '../types'

const segmentColors: Record<SegmentStatus, string> = {
  untranslated: 'bg-gray-100 text-gray-500',
  draft: 'bg-amber-100 text-amber-700',
  reviewed: 'bg-green-100 text-green-700',
  locked: 'bg-blue-100 text-blue-700',
}

const fileColors: Record<FileStatus, string> = {
  untranslated: 'bg-gray-100 text-gray-500',
  in_progress: 'bg-amber-100 text-amber-700',
  translated: 'bg-green-100 text-green-700',
  exported: 'bg-blue-100 text-blue-700',
}

const labels: Record<string, string> = {
  untranslated: 'Untranslated',
  draft: 'Draft',
  reviewed: 'Reviewed',
  locked: 'Locked',
  in_progress: 'In Progress',
  translated: 'Translated',
  exported: 'Exported',
}

interface Props {
  status: SegmentStatus | FileStatus
  type?: 'segment' | 'file'
  small?: boolean
}

export default function StatusBadge({ status, type = 'file', small = false }: Props) {
  const colors = type === 'segment' ? segmentColors : fileColors
  const color = (colors as Record<string, string>)[status] ?? 'bg-gray-100 text-gray-500'
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${small ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-0.5 text-xs'} ${color}`}>
      {labels[status] ?? status}
    </span>
  )
}
