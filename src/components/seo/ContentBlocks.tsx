import type { ContentBlock } from '@/ai-visibility/blocks'
import { CopySnippet } from '@/components/seo/CopySnippet'
import { RichText } from '@/components/seo/RichText'
import { applySiteTokens } from '@/config/site'

export function ContentBlocks({ blocks }: { blocks: readonly ContentBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'p':
            return (
              <p
                key={index}
                className="text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]"
              >
                <RichText text={applySiteTokens(block.text)} />
              </p>
            )
          case 'h2':
            return (
              <h2
                key={block.id}
                id={block.id}
                className="scroll-mt-16 text-[15px] font-semibold tracking-tight"
              >
                {block.text}
              </h2>
            )
          case 'h3':
            return (
              <h3
                key={`${block.text}-${index}`}
                id={block.id}
                className="scroll-mt-16 text-[13px] font-semibold tracking-tight"
              >
                {block.text}
              </h3>
            )
          case 'ul':
            return (
              <ul
                key={index}
                className="list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]"
              >
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={applySiteTokens(item)} />
                  </li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol
                key={index}
                className="list-decimal space-y-1.5 pl-5 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]"
              >
                {block.items.map((item) => (
                  <li key={item}>
                    <RichText text={applySiteTokens(item)} />
                  </li>
                ))}
              </ol>
            )
          case 'pre':
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-3 font-mono text-[12px] leading-relaxed"
              >
                {block.text}
              </pre>
            )
          case 'copy':
            return (
              <CopySnippet
                key={block.id}
                id={block.id}
                label={block.label}
                filename={block.filename}
                href={block.href}
                text={block.text}
              />
            )
          case 'img':
            return (
              <figure key={block.src} className="space-y-2">
                <img
                  src={block.src}
                  alt={block.alt}
                  width={1200}
                  height={720}
                  className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]"
                  loading="lazy"
                />
                {block.caption ? (
                  <figcaption className="text-center text-[12px] text-[hsl(var(--muted-foreground))]">
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            )
          case 'callout':
            return (
              <p
                key={index}
                className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 px-3 py-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]"
              >
                <RichText text={applySiteTokens(block.text)} />
              </p>
            )
        }
      })}
    </div>
  )
}
