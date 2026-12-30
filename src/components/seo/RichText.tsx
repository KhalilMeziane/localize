import { Link } from 'react-router-dom'

const TOKEN = /(\[[^\]]+\]\([^)]+\)|https:\/\/[^\s]+)/g

export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN)
  return (
    <>
      {parts.map((part, index) => {
        const md = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (md) {
          const [, label, href] = md
          if (href.startsWith('/')) {
            return (
              <Link
                key={`${href}-${index}`}
                to={href}
                className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
              >
                {label}
              </Link>
            )
          }
          return (
            <a
              key={`${href}-${index}`}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
            >
              {label}
            </a>
          )
        }
        if (part.startsWith('https://')) {
          const href = part.replace(/[.,)]+$/, '')
          const trailing = part.slice(href.length)
          return (
            <span key={`${href}-${index}`}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
              >
                {href.replace(/^https:\/\//, '')}
              </a>
              {trailing}
            </span>
          )
        }
        return <span key={index}>{part}</span>
      })}
    </>
  )
}
