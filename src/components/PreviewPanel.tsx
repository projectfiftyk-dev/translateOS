import { useState, useRef, useCallback } from 'react'
import type { TranslationFile } from '../types'

interface Props {
  file: TranslationFile
  sourceLang: string
  targetLang: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function segText(s: { source: string; target: string }, mode: 'target' | 'source'): string {
  return mode === 'source' ? s.source : (s.target || s.source)
}

function segStyled(s: { source: string; target: string }, mode: 'target' | 'source'): string {
  if (mode === 'source') return s.source
  return s.target
    ? s.target
    : `<span style="color:#d1d5db;font-style:italic">${s.source}</span>`
}

// ─── HTML product landing page renderer ──────────────────────────────────────

function buildHtmlFilePreview(file: TranslationFile, mode: 'target' | 'source'): string {
  const segs = file.segments
  const [title, subtitle, intro, featHeader, f1Title, f1Desc, f2Title, f2Desc, f3Title, f3Desc,
    testiHeader, testiQuote, testiAuthor, ctaHeader, ctaBody, ctaBtn, ctaNote] =
    segs.map(s => segStyled(s, mode))

  return `
<div style="font-family:system-ui,-apple-system,sans-serif;color:#1e1b4b;max-width:720px;margin:0 auto;padding:32px 24px;">
  <div style="text-align:center;padding:56px 24px;background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 100%);border-radius:20px;color:white;margin-bottom:40px;">
    <div style="display:inline-block;background:rgba(255,255,255,0.15);color:white;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;padding:6px 16px;border-radius:99px;margin-bottom:20px;">New Release</div>
    <h1 style="font-size:2.6rem;font-weight:800;margin:0 0 16px;letter-spacing:-0.03em;line-height:1.1;">${title}</h1>
    <p style="font-size:1.15rem;opacity:0.9;margin:0 0 32px;max-width:480px;margin-left:auto;margin-right:auto;">${subtitle}</p>
    <p style="font-size:1rem;opacity:0.8;margin:0;">${intro}</p>
  </div>
  <h2 style="font-size:1.5rem;font-weight:700;margin:0 0 24px;color:#111827;">${featHeader}</h2>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;margin-bottom:48px;">
    <div style="background:#eef2ff;border-radius:14px;padding:24px;">
      <div style="font-size:1.75rem;margin-bottom:12px;">⚡</div>
      <h3 style="font-size:1rem;font-weight:700;color:#4338ca;margin:0 0 8px;">${f1Title}</h3>
      <p style="font-size:0.875rem;color:#4b5563;margin:0;line-height:1.6;">${f1Desc}</p>
    </div>
    <div style="background:#f0fdf4;border-radius:14px;padding:24px;">
      <div style="font-size:1.75rem;margin-bottom:12px;">📊</div>
      <h3 style="font-size:1rem;font-weight:700;color:#15803d;margin:0 0 8px;">${f2Title}</h3>
      <p style="font-size:0.875rem;color:#4b5563;margin:0;line-height:1.6;">${f2Desc}</p>
    </div>
    <div style="background:#fdf4ff;border-radius:14px;padding:24px;">
      <div style="font-size:1.75rem;margin-bottom:12px;">🔗</div>
      <h3 style="font-size:1rem;font-weight:700;color:#7e22ce;margin:0 0 8px;">${f3Title}</h3>
      <p style="font-size:0.875rem;color:#4b5563;margin:0;line-height:1.6;">${f3Desc}</p>
    </div>
  </div>
  <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:16px;padding:32px;margin-bottom:40px;">
    <h2 style="font-size:1.1rem;font-weight:700;color:#92400e;margin:0 0 20px;">${testiHeader}</h2>
    <blockquote style="font-size:1.05rem;color:#1c1917;font-style:italic;margin:0 0 16px;line-height:1.7;border-left:4px solid #f59e0b;padding-left:20px;">"${testiQuote}"</blockquote>
    <p style="font-size:0.875rem;color:#78716c;margin:0;font-weight:500;">${testiAuthor}</p>
  </div>
  <div style="text-align:center;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:white;border-radius:20px;padding:48px 32px;">
    <h2 style="font-size:1.75rem;font-weight:800;margin:0 0 12px;">${ctaHeader}</h2>
    <p style="font-size:1rem;opacity:0.75;margin:0 0 28px;">${ctaBody}</p>
    <div style="display:inline-block;background:#6366f1;color:white;padding:14px 36px;border-radius:10px;font-size:1rem;font-weight:700;margin-bottom:12px;">${ctaBtn}</div>
    <p style="font-size:0.8rem;opacity:0.5;margin:8px 0 0;">${ctaNote}</p>
  </div>
</div>`
}

// ─── JSON dark monospace renderer ────────────────────────────────────────────

function buildJsonFilePreview(file: TranslationFile, targetLang: string, mode: 'target' | 'source'): string {
  const segs = file.segments
  const lines = segs.map(s => {
    const key = s.source.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28)
    const value = mode === 'source' ? s.source : (s.target || s.source)
    const translated = mode === 'target' ? !!s.target : true
    const valueStyle = translated ? 'color:#a6e3a1' : 'color:#585b70;font-style:italic'
    return `<div style="margin-bottom:4px;"><span style="color:#89dceb">"${key}"</span><span style="color:#cdd6f4">: </span><span style="${valueStyle}">"${value}"</span><span style="color:#6c7086">,</span></div>`
  }).join('\n')

  const translatedCount = segs.filter(s => s.target).length
  const label = mode === 'source' ? 'EN source' : `${translatedCount}/${segs.length} translated`

  return `<div style="font-family:'Consolas','Monaco',monospace;background:#1e1e2e;color:#cdd6f4;padding:24px;min-height:100%;">
  <div style="margin-bottom:16px;display:flex;align-items:center;gap:8px;">
    <span style="background:#313244;color:#89b4fa;font-size:10px;font-weight:700;padding:3px 8px;border-radius:4px;letter-spacing:0.05em;">JSON</span>
    <span style="color:#6c7086;font-size:11px;">${file.name}</span>
    <span style="margin-left:auto;font-size:11px;color:#a6e3a1;">${label}</span>
  </div>
  <div style="color:#89b4fa">{</div>
  <div style="margin-left:20px;font-size:0.875rem;line-height:1.8;">${lines}</div>
  <div style="color:#89b4fa">}</div>
</div>`
}

// ─── DOCX / generic document renderer (table detection via | separator) ───────

function buildDocxFilePreview(file: TranslationFile, targetLang: string, mode: 'target' | 'source'): string {
  const segs = file.segments
  const fileLabel = file.name.split('.').pop()?.toUpperCase() ?? 'DOC'
  const fileColor = ({ docx: '#2563eb', json: '#d97706', html: '#7c3aed', txt: '#6b7280' } as Record<string, string>)[file.fileType ?? 'docx'] ?? '#6b7280'

  type Block = { kind: 'para'; seg: typeof segs[0]; idx: number } | { kind: 'table'; rows: typeof segs }
  const blocks: Block[] = []
  let i = 0
  while (i < segs.length) {
    const text = segText(segs[i], mode)
    if (text.includes('|')) {
      const tableSegs: typeof segs = []
      while (i < segs.length && segText(segs[i], mode).includes('|')) {
        tableSegs.push(segs[i])
        i++
      }
      blocks.push({ kind: 'table', rows: tableSegs })
    } else {
      blocks.push({ kind: 'para', seg: segs[i], idx: i })
      i++
    }
  }

  const content = blocks.map(block => {
    if (block.kind === 'table') {
      const [headerRow, ...dataRows] = block.rows
      const headerCells = segText(headerRow, mode).split('|').map(h => h.trim())
      const headerHtml = headerCells.map(h =>
        `<th style="padding:8px 14px;text-align:left;font-size:0.78rem;font-weight:700;color:#4f46e5;background:#eef2ff;border:1px solid #c7d2fe;white-space:nowrap;">${h}</th>`
      ).join('')
      const bodyHtml = dataRows.map((r, ri) => {
        const cells = segText(r, mode).split('|').map(c => c.trim())
        const isUntranslated = mode === 'target' && !r.target
        const cellStyle = `padding:8px 14px;font-size:0.85rem;border:1px solid #e5e7eb;color:${isUntranslated ? '#9ca3af' : '#374151'};${isUntranslated ? 'font-style:italic;' : ''}background:${ri % 2 === 0 ? '#fff' : '#f9fafb'};`
        return `<tr>${cells.map(c => `<td style="${cellStyle}">${c}</td>`).join('')}</tr>`
      }).join('')
      return `<table style="width:100%;border-collapse:collapse;margin:16px 0 20px;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
  <thead><tr>${headerHtml}</tr></thead>
  <tbody>${bodyHtml}</tbody>
</table>`
    }
    const text = mode === 'source' ? block.seg.source : (block.seg.target || block.seg.source)
    const isUntranslated = mode === 'target' && !block.seg.target
    const color = isUntranslated ? '#9ca3af' : '#111827'
    const italic = isUntranslated ? 'font-style:italic;' : ''
    if (block.idx === 0) {
      return `<h1 style="font-size:1.5rem;font-weight:800;margin:0 0 20px;color:#1e1b4b;line-height:1.25;">${text}</h1>`
    }
    if (text.length < 48 && !text.endsWith('.') && !text.endsWith(',') && !text.endsWith('—') && block.idx > 0) {
      return `<h2 style="font-size:1rem;font-weight:700;margin:24px 0 10px;color:#1e1b4b;">${text}</h2>`
    }
    return `<p style="margin:0 0 14px;line-height:1.75;font-size:0.9rem;color:${color};${italic}">${text}</p>`
  }).join('\n')

  return `
<div style="font-family:system-ui,-apple-system,sans-serif;max-width:680px;margin:0 auto;padding:28px 24px;">
  <div style="display:flex;align-items:center;gap:10px;margin-bottom:24px;padding-bottom:14px;border-bottom:1px solid #e5e7eb;">
    <span style="background:${fileColor};color:white;font-size:10px;font-weight:700;padding:3px 8px;border-radius:5px;letter-spacing:0.05em;">${fileLabel}</span>
    <span style="color:#6b7280;font-size:0.875rem;">${file.name}</span>
    <span style="margin-left:auto;font-size:0.75rem;color:#9ca3af;">${targetLang}</span>
  </div>
  ${content}
</div>`
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function buildHtmlPreview(file: TranslationFile, targetLang: string, mode: 'target' | 'source' = 'target'): string {
  if (file.fileType === 'html') return buildHtmlFilePreview(file, mode)
  if (file.fileType === 'json') return buildJsonFilePreview(file, targetLang, mode)
  return buildDocxFilePreview(file, targetLang, mode)
}

// ─── Self-contained split view (used in Editor) ───────────────────────────────

function SplitView({ file, sourceLang, targetLang }: { file: TranslationFile; sourceLang: string; targetLang: string }) {
  const [splitPct, setSplitPct] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    dragging.current = true
    function onMove(ev: MouseEvent) {
      if (!dragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      setSplitPct(Math.min(80, Math.max(20, Math.round(((ev.clientX - rect.left) / rect.width) * 100))))
    }
    function onUp() {
      dragging.current = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  return (
    <div ref={containerRef} className="flex-1 flex flex-row overflow-hidden min-h-0">
      <div className="flex flex-col min-h-0 overflow-hidden shrink-0" style={{ width: `${splitPct}%` }}>
        <div className="bg-gray-100 border-b border-gray-200 px-3 py-1 shrink-0">
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">{sourceLang} — Source</span>
        </div>
        <div className="flex-1 overflow-y-auto bg-gray-50">
          <div dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, sourceLang, 'source') }} />
        </div>
      </div>
      <div
        onMouseDown={startResize}
        className="w-1.5 shrink-0 bg-gray-200 hover:bg-indigo-400 cursor-col-resize transition-colors flex items-center justify-center group"
      >
        <div className="w-0.5 h-8 bg-gray-400 group-hover:bg-white rounded-full transition-colors" />
      </div>
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden min-w-0">
        <div className="bg-indigo-50 border-b border-indigo-100 px-3 py-1 shrink-0">
          <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wide">{targetLang} — Translation</span>
        </div>
        <div className="flex-1 overflow-y-auto bg-white">
          <div dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, targetLang, 'target') }} />
        </div>
      </div>
    </div>
  )
}

// ─── Default export: PreviewPanel with built-in mode selector ─────────────────

export default function PreviewPanel({ file, sourceLang, targetLang }: Props) {
  const [mode, setMode] = useState<'source' | 'split' | 'target'>('target')
  const translated = file.segments.filter(s => s.target).length
  const total = file.segments.length
  const pct = Math.round((translated / total) * 100)

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200">
      {/* Header with mode selector */}
      <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2 shrink-0">
        <span className="text-xs font-semibold text-gray-700 shrink-0">Preview</span>
        <span className="text-[10px] text-gray-400 truncate">{sourceLang} → {targetLang}</span>

        {/* Mode selector */}
        <div className="flex items-center bg-gray-100 rounded-md p-0.5 gap-0 ml-auto mr-2 shrink-0">
          {(['source', 'split', 'target'] as const).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${mode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {m === 'source' ? 'EN' : m === 'split' ? '⇔' : 'Target'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-10 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[10px] text-gray-400">{pct}%</span>
        </div>
      </div>

      {mode === 'split' ? (
        <SplitView file={file} sourceLang={sourceLang} targetLang={targetLang} />
      ) : (
        <div className="flex-1 overflow-y-auto">
          <div className="min-h-full" dangerouslySetInnerHTML={{ __html: buildHtmlPreview(file, targetLang, mode) }} />
        </div>
      )}

      {mode !== 'split' && (
        <div className="px-3 py-2 border-t border-gray-50 bg-gray-50 shrink-0">
          <p className="text-[10px] text-gray-400">{translated}/{total} segments · live</p>
        </div>
      )}
    </div>
  )
}
