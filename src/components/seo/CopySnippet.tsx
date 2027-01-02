import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

function fallbackCopy(text: string): boolean {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.left = '-9999px'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  document.body.removeChild(area)
  return ok
}

export function CopySnippet({
  id,
  label,
  filename,
  href,
  text,
}: {
  id: string
  label: string
  filename: string
  href?: string
  text: string
}) {
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)

  async function copy() {
    setFailed(false)
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      if (!fallbackCopy(text)) {
        setFailed(true)
        return
      }
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section id={id} className="scroll-mt-16 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold tracking-tight">{label}</h3>
          <p className="font-mono text-[12px] text-[hsl(var(--muted-foreground))]">{filename}</p>
        </div>
        <div className="flex items-center gap-2">
          {href ? (
            <a
              href={href}
              download={filename}
              className="text-[13px] text-[hsl(var(--ring))] underline-offset-2 hover:underline"
            >
              Download
            </a>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>
      <pre className="max-h-[28rem] overflow-auto rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/40 p-3 font-mono text-[12px] leading-relaxed">
        {text}
      </pre>
      {copied ? (
        <p className="text-[12px] text-emerald-700 dark:text-emerald-400">Copied to clipboard</p>
      ) : null}
      {failed ? (
        <p className="text-[12px] text-[hsl(var(--destructive))]">
          Copy failed. Select the text and copy it manually, or use Download.
        </p>
      ) : null}
    </section>
  )
}
