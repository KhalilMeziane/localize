import { KofiIcon } from '@/components/icons/KofiIcon'
import { Button } from '@/components/ui/button'
import { trackEvent } from '@/analytics/ga'
import { isKofiSupportVisible, kofiUrl } from '@/config/support'

export function SupportCta({ compact = false }: { compact?: boolean }) {
  if (!isKofiSupportVisible()) return null

  const href = kofiUrl()

  function onClick() {
    trackEvent('support_click', { provider: 'kofi' })
  }

  if (compact) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={onClick}
        className="hover:text-[hsl(var(--foreground))]"
      >
        Support on Ko-fi
      </a>
    )
  }

  return (
    <section
      aria-labelledby="support-heading"
      className="mt-10 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-5"
    >
      <div className="flex flex-col items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#FF5E5B]">
          <KofiIcon className="h-5 w-5 text-white" />
        </div>
        <div className="space-y-2">
          <h3 id="support-heading" className="text-lg font-semibold tracking-tight">
            Support Localize
          </h3>
          <p className="max-w-xl text-[15px] leading-relaxed text-[hsl(var(--muted-foreground))]">
            Localize is free and runs entirely in your browser. If it helps your translation work, you
            can support me on Ko-fi. Checkout happens on Ko-fi. Your locale files stay on this
            device.
          </p>
        </div>
        <Button size="lg" asChild>
          <a href={href} target="_blank" rel="noreferrer" onClick={onClick}>
            <KofiIcon className="h-3.5 w-3.5" />
            Support on Ko-fi
          </a>
        </Button>
      </div>
    </section>
  )
}
