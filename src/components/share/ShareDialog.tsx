import { Check, Copy, Download, Link2 } from 'lucide-react'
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
import { downloadTextFile } from '@/core/export/exportFile'
import { encodeProjectToFragment } from '@/core/url-codec/codec'
import { sizeTierMessage } from '@/core/url-codec/limits'
import { createShareFile } from '@/core/url-codec/shareFile'
import { useProjectStore } from '@/store/projectStore'

interface ShareDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShareDialog({ open, onOpenChange }: ShareDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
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
        {/* Unmounts with the dialog content, so each opening starts fresh. */}
        <ShareDialogBody />
      </DialogContent>
    </Dialog>
  )
}

function ShareDialogBody() {
  const project = useProjectStore((s) => s.project)
  const [url, setUrl] = useState('')
  const [encodedSize, setEncodedSize] = useState(0)
  const [decompressedSize, setDecompressedSize] = useState(0)
  const [warn, setWarn] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tooLarge, setTooLarge] = useState(false)
  const [copied, setCopied] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedName, setSavedName] = useState<string | null>(null)

  async function generate() {
    if (!project) return
    setGenerating(true)
    setError(null)
    setTooLarge(false)
    setCopied(false)
    try {
      const result = await encodeProjectToFragment(project, window.location.origin)
      if (result.error) {
        setTooLarge(true)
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
    } catch {
      setUrl('')
      setError('Could not generate a link. Try downloading a share file.')
    } finally {
      setGenerating(false)
    }
  }

  async function downloadFile() {
    if (!project) return
    setSaving(true)
    setError(null)
    setSavedName(null)
    try {
      const result = await createShareFile(project)
      if (!result.ok) {
        setError(result.message)
        return
      }
      downloadTextFile(result.filename, result.text, 'application/json')
      setSavedName(result.filename)
      trackEvent('download_share_file', { file_count: project.files.length })
    } catch {
      setError('Could not create the share file.')
    } finally {
      setSaving(false)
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
    <div className="min-w-0 space-y-4">
      {tooLarge ? (
        <div role="status" className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-700 dark:text-amber-400">
          <p className="font-medium">This project is too large for a link</p>
          <p className="mt-0.5">Download it as a share file and send that. It keeps every language and folder.</p>
        </div>
      ) : (
        <Button onClick={generate} disabled={generating || !project} className="w-full">
          {generating ? 'Generating…' : 'Generate shareable link'}
        </Button>
      )}
      {warn && !error && url && (
        <p className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-700 dark:text-amber-400">
          {warn}
        </p>
      )}
      {url && (
        <>
          <div className="flex gap-2">
            <Input readOnly value={url} className="font-mono text-xs" />
            <Button type="button" variant="secondary" size="icon" className="shrink-0" onClick={copy} aria-label="Copy URL">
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

      <div className={tooLarge ? 'space-y-2' : 'space-y-2 border-t border-[hsl(var(--border))] pt-4'}>
        <Button
          variant={tooLarge ? 'default' : 'outline'}
          onClick={downloadFile}
          disabled={saving || !project}
          className="w-full"
        >
          <Download />
          {saving ? 'Preparing…' : 'Download share file'}
        </Button>
        {savedName && (
          <p className="break-all text-[13px] text-emerald-700 dark:text-emerald-400">Downloaded {savedName}</p>
        )}
        <p className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
          The recipient opens the project by dropping this file on the upload page at{' '}
          <span className="font-mono">{window.location.host}</span>.
        </p>
      </div>
      {error && (
        <p role="alert" className="rounded-md border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[13px] text-rose-700 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  )
}
