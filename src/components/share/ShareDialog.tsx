import { Check, Copy, Link2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { trackEvent } from '@/analytics/ga'
import { encodeProjectToFragment } from '@/core/url-codec/codec'
import { sizeTierMessage } from '@/core/url-codec/limits'
import { useProjectStore } from '@/store/projectStore'

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShareDialog({ open, onOpenChange }: ShareDialogProps) {
  const project = useProjectStore((s) => s.project)
  const [url, setUrl] = useState('')
  const [encodedSize, setEncodedSize] = useState(0)
  const [decompressedSize, setDecompressedSize] = useState(0)
  const [warn, setWarn] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generating, setGenerating] = useState(false)

  async function generate() {
    if (!project) return
    setGenerating(true)
    setError(null)
    setCopied(false)
    try {
      const result = await encodeProjectToFragment(project, window.location.origin)
      if (result.error) {
        setError(result.error)
        setUrl('')
        trackEvent('generate_share_link', { success: false })
      } else {
        setUrl(result.urlPath)
        setEncodedSize(result.encodedLength)
        setDecompressedSize(result.decompressedLength)
        setWarn(sizeTierMessage(result.tier, result.encodedLength))
        trackEvent('generate_share_link', {
          success: true,
          encoded_length: result.encodedLength,
        })
      }
    } finally {
      setGenerating(false)
    }
  }

  async function copy() {
    if (!url) return
    await navigator.clipboard.writeText(url)
    trackEvent('copy_share_link')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="h-4 w-4" />
            Share project
          </DialogTitle>
          <DialogDescription>
            A snapshot of your project is embedded in the URL fragment. It is not sent to our servers
            when you open the page, but anyone with the link can read its contents.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Button onClick={generate} disabled={generating || !project} className="w-full">
            {generating ? 'Generating…' : 'Generate shareable link'}
          </Button>
          {error && (
            <p className="rounded-md border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[13px] text-rose-700 dark:text-rose-400">
              {error}
            </p>
          )}
          {warn && !error && (
            <p className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-700 dark:text-amber-400">
              {warn}
            </p>
          )}
          {url && (
            <>
              <div className="flex gap-2">
                <Input readOnly value={url} className="font-mono text-xs" />
                <Button type="button" variant="secondary" size="icon" onClick={copy} aria-label="Copy URL">
                  {copied ? <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              {copied && <p className="text-[13px] text-emerald-700 dark:text-emerald-400">Copied to clipboard</p>}
              <dl className="grid grid-cols-2 gap-2 text-[11px] uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
                <div>
                  <dt>Compressed payload</dt>
                  <dd className="mt-0.5 font-mono text-[13px] font-medium normal-case tracking-normal text-[hsl(var(--foreground))] tabular-nums">
                    {encodedSize.toLocaleString()} chars
                  </dd>
                </div>
                <div>
                  <dt>URL length</dt>
                  <dd className="mt-0.5 font-mono text-[13px] font-medium normal-case tracking-normal text-[hsl(var(--foreground))] tabular-nums">
                    {url.length.toLocaleString()} chars
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt>JSON size (decompressed)</dt>
                  <dd className="mt-0.5 font-mono text-[13px] font-medium normal-case tracking-normal text-[hsl(var(--foreground))] tabular-nums">
                    {decompressedSize.toLocaleString()} chars
                  </dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}