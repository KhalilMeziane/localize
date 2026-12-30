export type ContentBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id?: string; text: string }
  | { type: 'ul'; items: readonly string[] }
  | { type: 'ol'; items: readonly string[] }
  | { type: 'pre'; text: string }
  | { type: 'img'; src: string; alt: string; caption?: string }
  | { type: 'callout'; text: string }

export function blocksToMarkdown(blocks: readonly ContentBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'p':
          return block.text
        case 'h2':
          return `## ${block.text}`
        case 'h3':
          return `### ${block.text}`
        case 'ul':
          return block.items.map((item) => `- ${item}`).join('\n')
        case 'ol':
          return block.items.map((item, i) => `${i + 1}. ${item}`).join('\n')
        case 'pre':
          return `\`\`\`\n${block.text}\n\`\`\``
        case 'img':
          return block.caption
            ? `![${block.alt}](${block.src})\n\n*${block.caption}*`
            : `![${block.alt}](${block.src})`
        case 'callout':
          return `> ${block.text}`
      }
    })
    .join('\n\n')
}
