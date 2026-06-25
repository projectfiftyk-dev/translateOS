import Anthropic from '@anthropic-ai/sdk'
import type { Segment } from '../types'
import { streamMockTranslation } from './mockTranslate'
import type { ResourceContext } from './mockTranslate'

export type { ResourceContext }

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY

export function hasApiKey(): boolean {
  return !!API_KEY && API_KEY !== 'your_api_key_here'
}

export async function streamTranslationChat(
  userMessage: string,
  segments: Segment[],
  sourceLang: string,
  targetLang: string,
  onChunk: (text: string) => void,
  onComplete: (fullText: string) => void,
  resources?: ResourceContext,
) {
  if (!hasApiKey()) {
    return streamMockTranslation(userMessage, segments, targetLang, onChunk, onComplete, resources)
  }

  const client = new Anthropic({ apiKey: API_KEY, dangerouslyAllowBrowser: true })

  const segmentContext = segments
    .map((s, i) => `[${i + 1}] ID:${s.id} | Status:${s.status}\n  Source: ${s.source}\n  Target: ${s.target || '(empty)'}`)
    .join('\n\n')

  const resourceSection = resources
    ? [
        resources.tmName && `- Translation Memory: ${resources.tmName}`,
        resources.mtName && `- Machine Translation: ${resources.mtName}`,
        resources.llmName && `- LLM: ${resources.llmName}`,
        resources.terminologyName && `- Terminology: ${resources.terminologyName}`,
      ].filter(Boolean).join('\n')
    : ''

  const systemPrompt = `You are a professional translation assistant embedded in a translation workspace.

The current file contains ${segments.length} segments being translated from ${sourceLang} to ${targetLang}.
${resourceSection ? `\nConfigured translation resources:\n${resourceSection}\n` : ''}
Current segments:
${segmentContext}

When the user asks you to translate segments, provide translations in this exact format for each segment you translate:
<translation id="SEGMENT_ID">translated text here</translation>

Always explain what you did briefly after providing translations. If asked to use specific resources (TM, MT, terminology), acknowledge which ones you used.
Keep translations professional and accurate. Respect the register and style of the source text.`

  let fullText = ''
  const stream = client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      fullText += event.delta.text
      onChunk(event.delta.text)
    }
  }
  onComplete(fullText)
}

export function parseTranslationsFromResponse(text: string): Record<string, string> {
  const result: Record<string, string> = {}
  const regex = /<translation id="([^"]+)">([^<]+)<\/translation>/g
  let match
  while ((match = regex.exec(text)) !== null) {
    result[match[1]] = match[2].trim()
  }
  return result
}
