import { Check, Copy, Link2, Share } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { baseName } from '@/core/import/detectLanguage'
import { encodeProjectToFragment, type EncodeResult } from '@/core/url-codec/codec'
import { FULL_URL_COPY_MAX, sizeTierMessage } from '@/core/url-codec/limits'
import { createShareFile } from '@/core/url-codec/shareFile'
import {
  defaultSelection,
  describeScope,
  sliceProject,
  type ShareSelection,
} from '@/core/url-codec/shareSlice'
import { shareOrDownloadFile } from '@/core/url-codec/shareViaWeb'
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
        <ShareDialogBody />
      </DialogContent>
    </Dialog>
  )
}

function ShareDialogBody() {
  const project = useProjectStore((s) => s.project)
  const [selection, setSelection] = useState<ShareSelection | null>(null)
  const [estimate, setEstimate] = useState<EncodeResult | null>(null)
  const [estimating, setEstimating] = useState(false)
  const [url, setUrl] = useState('')
  const [warn, setWarn] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [sharingFile, setSharingFile] = useState(false)
  const [fileStatus, setFileStatus] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const estimateGen = useRef(0)

  useEffect(() => {
    if (project) setSelection(defaultSelection(project))
    else setSelection(null)
  }, [project])

  const slice = useMemo(() => {
    if (!project || !selection) return null
    return sliceProject(project, selection)
  }, [project, selection])

  const partialHint = useMemo(() => {
    if (!project || !slice?.scope) return null
    return `This share includes only part of the project (${describeScope(slice.scope, project.files)}).`
  }, [project, slice?.scope])

  const runEstimate = useCallback(async () => {
    if (!project || !slice || slice.project.files.length === 0) return
    const gen = ++estimateGen.current
    setEstimating(true)
    setError(null)
    try {
      const result = await encodeProjectToFragment(slice.project, window.location.origin, {
        scope: slice.scope,
      })
      if (gen !== estimateGen.current) return
      setEstimate(result)
      setWarn(sizeTierMessage(result.tier, result.urlPath.length))
    } catch {
      if (gen !== estimateGen.current) return
      setEstimate(null)
    } finally {
      if (gen === estimateGen.current) setEstimating(false)
    }
  }, [project, slice])

  useEffect(() => {
    if (!project || !selection) return
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      void runEstimate()
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [project, selection, runEstimate])

  const fitsChatLink =
    estimate != null &&
    estimate.linkOffered &&
    estimate.urlPath.length <= FULL_URL_COPY_MAX &&
    !estimate.error

  const linkOffered =
    estimate != null && estimate.linkOffered && !estimate.error && selection!.fileIds.length > 0

  const preferFile = !fitsChatLink

  async function generate() {
    if (!slice || !linkOffered) return
    setGenerating(true)
    setError(null)
    setCopied(false)
    try {
      const result = await encodeProjectToFragment(slice.project, window.location.origin, {
        scope: slice.scope,
      })
      if (result.error || !result.linkOffered) {
        setUrl('')
        trackEvent('generate_share_link', { success: false })
        setError(result.error ?? 'This selection is too large for a link.')
      } else {
        setUrl(result.urlPath)
        setEstimate(result)
        setWarn(sizeTierMessage(result.tier, result.urlPath.length))
        trackEvent('generate_share_link', {
          success: true,
          encoded_length: result.encodedLength,
        })
      }
    } catch {
      setUrl('')
      setError('Could not generate a link. Try sharing as a file.')
    } finally {
      setGenerating(false)
    }
  }

  async function shareFile() {
    if (!slice || slice.project.files.length === 0) return
    setSharingFile(true)
    setError(null)
    setFileStatus(null)
    try {
      const result = await createShareFile(slice.project, slice.scope)
      if (!result.ok) {
        setError(result.message)
        return
      }
      const outcome = await shareOrDownloadFile(result.filename, result.text, 'application/json')
      setFileStatus(
        outcome === 'shared' ? `Shared ${result.filename}` : `Downloaded ${result.filename}`,
      )
      trackEvent('download_share_file', { file_count: slice.project.files.length })
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError('Could not create the share file.')
    } finally {
      setSharingFile(false)
    }
  }

  async function copy() {
    if (!url) return
    await navigator.clipboard.writeText(url)
    trackEvent('copy_share_link')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!project || !selection || !slice) return null

  const languages = [...new Set(project.files.map((f) => f.language))].sort((a, b) =>
    a.localeCompare(b),
  )

  function toggleLanguage(lang: string) {
    setUrl('')
    setCopied(false)
    const langFiles = project!.files.filter((f) => f.language === lang)
    const allSelected = langFiles.every((f) => selection!.fileIds.includes(f.id))
    if (allSelected) {
      const fileIds = selection!.fileIds.filter((id) => !langFiles.some((f) => f.id === id))
      const languageCodes = selection!.languageCodes.filter((l) => l !== lang)
      setSelection({ languageCodes, fileIds })
    } else {
      const fileIds = [...new Set([...selection!.fileIds, ...langFiles.map((f) => f.id)])]
      const languageCodes = [...new Set([...selection!.languageCodes, lang])]
      setSelection({ languageCodes, fileIds })
    }
  }

  function toggleFile(fileId: string) {
    setUrl('')
    setCopied(false)
    const file = project!.files.find((f) => f.id === fileId)
    if (!file) return
    const has = selection!.fileIds.includes(fileId)
    let fileIds: string[]
    let languageCodes: string[]
    if (has) {
      fileIds = selection!.fileIds.filter((id) => id !== fileId)
      const langsLeft = new Set(
        project!.files.filter((f) => fileIds.includes(f.id)).map((f) => f.language),
      )
      languageCodes = selection!.languageCodes.filter((l) => langsLeft.has(l))
    } else {
      fileIds = [...selection!.fileIds, fileId]
      languageCodes = [...new Set([...selection!.languageCodes, file.language])]
    }
    setSelection({ languageCodes, fileIds })
  }

  const fileLabel = (f: (typeof project.files)[0]) =>
    project.files.some((o) => o.id !== f.id && o.language === f.language)
      ? `${f.language} · ${baseName(f.filename)}`
      : `${f.language} (${f.filename})`

  const selectionEmpty = selection.fileIds.length === 0

  return (
    <div className="min-w-0 space-y-4">
      <fieldset className="space-y-3 rounded-md border border-[hsl(var(--border))] p-3">
        <legend className="px-1 text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          Languages
        </legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2" role="group">
          {languages.map((lang) => {
            const checked = selection.languageCodes.includes(lang)
            return (
              <label key={lang} className="flex cursor-pointer items-center gap-2 text-[13px]">
                <input
                  type="checkbox"
                  className="size-4 rounded border-[hsl(var(--input))]"
                  checked={checked}
                  onChange={() => toggleLanguage(lang)}
                />
                {lang}
              </label>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="max-h-40 space-y-2 overflow-y-auto rounded-md border border-[hsl(var(--border))] p-3">
        <legend className="px-1 text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
          Files
        </legend>
        {project.files.map((f) => (
          <label key={f.id} className="flex cursor-pointer items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              className="size-4 rounded border-[hsl(var(--input))]"
              checked={selection.fileIds.includes(f.id)}
              onChange={() => toggleFile(f.id)}
            />
            <span className="truncate font-mono text-xs">{fileLabel(f)}</span>
          </label>
        ))}
      </fieldset>

      {partialHint && (
        <p className="text-[13px] text-[hsl(var(--muted-foreground))]">{partialHint}</p>
      )}

      {selectionEmpty && (
        <p role="status" className="text-[13px] text-amber-700 dark:text-amber-400">
          Select at least one file to share.
        </p>
      )}

      {!selectionEmpty && (
        <div className="rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 px-3 py-2 text-[13px]">
          <p className="font-medium text-[hsl(var(--foreground))]">
            {estimating
              ? 'Estimating link size…'
              : estimate
                ? fitsChatLink
                  ? 'Fits in a chat link'
                  : linkOffered
                    ? 'Too long for Slack, Discord, or Messenger'
                    : 'Too large for a link'
                : '—'}
          </p>
          {estimate && (
            <p className="mt-0.5 tabular-nums text-[hsl(var(--muted-foreground))]">
              Estimated URL: {estimate.urlPath.length.toLocaleString()} characters
              {estimate.payloadVersion === 2 ? ' · compact format' : ''}
            </p>
          )}
        </div>
      )}

      {preferFile && linkOffered && !selectionEmpty && (
        <div
          role="status"
          className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-700 dark:text-amber-400"
        >
          <p className="font-medium">This project is too big for a chat link</p>
          <p className="mt-0.5">Attach the share file to your message, or include fewer languages and files.</p>
        </div>
      )}

      {!linkOffered && estimate?.error && !selectionEmpty && (
        <div
          role="status"
          className="rounded-md border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[13px] text-amber-700 dark:text-amber-400"
        >
          <p className="font-medium">This selection cannot be shared as a link</p>
          <p className="mt-0.5">Use a share file or narrow your selection.</p>
        </div>
      )}

      {linkOffered && (
        <Button
          onClick={generate}
          disabled={generating || estimating}
          className="w-full"
          variant={fitsChatLink ? 'default' : 'outline'}
        >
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
          {estimate?.copyAllowed && (
            <div className="flex gap-2">
              <Input readOnly value={url} className="font-mono text-xs" />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="shrink-0"
                onClick={copy}
                aria-label="Copy URL"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
          {!estimate?.copyAllowed && (
            <p className="break-all font-mono text-xs text-[hsl(var(--muted-foreground))]">{url}</p>
          )}
          {copied && (
            <p className="text-[13px] text-emerald-700 dark:text-emerald-400">Copied to clipboard</p>
          )}
          {estimate && (
            <dl className="grid grid-cols-2 gap-2 text-[11px] uppercase tracking-wider text-[hsl(var(--muted-foreground))]">
              <div>
                <dt>Compressed payload</dt>
                <dd className="mt-0.5 font-mono text-[13px] font-medium normal-case tracking-normal text-[hsl(var(--foreground))] tabular-nums">
                  {estimate.encodedLength.toLocaleString()} chars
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
                  {estimate.decompressedLength.toLocaleString()} chars
                </dd>
              </div>
            </dl>
          )}
        </>
      )}

      <div className="space-y-2 border-t border-[hsl(var(--border))] pt-4">
        <Button
          variant={preferFile ? 'default' : 'outline'}
          onClick={shareFile}
          disabled={sharingFile || selectionEmpty}
          className="w-full"
        >
          <Share className="h-4 w-4" />
          {sharingFile ? 'Preparing…' : 'Share as file'}
        </Button>
        {fileStatus && (
          <p className="break-all text-[13px] text-emerald-700 dark:text-emerald-400">{fileStatus}</p>
        )}
        <p className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
          Recipients open a share file by dropping it on the upload page at{' '}
          <span className="font-mono">{window.location.host}</span>.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[13px] text-rose-700 dark:text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  )
}