import { applySiteTokens } from '../config/site.ts'

export type ContentBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id?: string; text: string }
  | { type: 'ul'; items: readonly string[] }
  | { type: 'ol'; items: readonly string[] }
  | { type: 'pre'; text: string }
  | {
      type: 'copy'
      id: string
      label: string
      filename: string
      href?: string
      text: string
    }
  | { type: 'img'; src: string; alt: string; caption?: string }
  | { type: 'callout'; text: string }

function markdownFence(text: string): string {
  const runs = text.match(/`+/g) ?? []
  const longest = runs.reduce((max, run) => Math.max(max, run.length), 2)
  return '`'.repeat(Math.max(3, longest + 1))
}

export function blocksToMarkdown(blocks: readonly ContentBlock[], origin = ''): string {
  const fill = (text: string) => applySiteTokens(text, origin)
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'p':
          return fill(block.text)
        case 'h2':
          return `## ${block.text}`
        case 'h3':
          return `### ${block.text}`
        case 'ul':
          return block.items.map((item) => `- ${fill(item)}`).join('\n')
        case 'ol':
          return block.items.map((item, i) => `${i + 1}. ${fill(item)}`).join('\n')
        case 'pre':
          return `\`\`\`\n${block.text}\n\`\`\``
        case 'copy': {
          const fence = markdownFence(block.text)
          const download = block.href ? `\n\nDownload: ${block.href}` : ''
          return `### ${block.label}\n\nFile: \`${block.filename}\`${download}\n\n${fence}\n${block.text}\n${fence}`
        }
        case 'img':
          return block.caption
            ? `![${block.alt}](${block.src})\n\n*${fill(block.caption)}*`
            : `![${block.alt}](${block.src})`
        case 'callout':
          return `> ${fill(block.text)}`
      }
    })
    .join('\n\n')
}
