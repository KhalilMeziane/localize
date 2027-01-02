import { Link } from 'react-router-dom'
import {
  DISAMBIGUATION,
  FAQS,
  FEATURE_CARDS,
  FORMATS,
  HOW_TO_STEPS,
  PRODUCT_IDENTITY,
  USE_CASES,
} from '@/ai-visibility/facts'
import { LANDING_PAGES } from '@/ai-visibility/pages'
import { CtaBanner } from '@/components/seo/CtaBanner'
import { FaqList } from '@/components/seo/FaqList'
import { SupportCta } from '@/components/seo/SupportCta'

export function HomeSections() {
  return (
    <div className="mt-16 space-y-16 border-t border-[hsl(var(--border))] pt-10">
      <section id="about-localize" aria-labelledby="about-localize-heading">
        <h2 id="about-localize-heading" className="text-lg font-semibold tracking-tight">
          A JSON and YAML localization editor
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          {PRODUCT_IDENTITY} Import locale files, edit them side by side, find missing keys, and
          export or share a snapshot. Translation data is not uploaded to a Localize backend.
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          {DISAMBIGUATION}
        </p>
      </section>

      <section id="formats" aria-labelledby="formats-heading">
        <h2 id="formats-heading" className="text-lg font-semibold tracking-tight">
          Supported formats
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          Localize imports nested locale files whose root is an object (a mapping). Arrays at the
          root are rejected; nested arrays are edited as one JSON leaf.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {FORMATS.map((format) => (
            <li
              key={format.ext}
              className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-3"
            >
              <p className="font-mono text-[13px] font-medium">{format.ext}</p>
              <p className="mt-1 text-[12px] text-[hsl(var(--muted-foreground))]">{format.label}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px]">
          <Link
            to="/json-translation-editor"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            JSON translation editor
          </Link>
          {' · '}
          <Link
            to="/yaml-translation-editor"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            YAML translation editor
          </Link>
        </p>
      </section>

      <section id="features" aria-labelledby="features-heading">
        <h2 id="features-heading" className="text-lg font-semibold tracking-tight">
          Features
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {FEATURE_CARDS.map((feature) => (
            <li
              key={feature.title}
              className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-3"
            >
              <h3 className="text-[13px] font-medium tracking-tight">{feature.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
                {feature.body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="how-it-works" aria-labelledby="how-it-works-heading">
        <h2 id="how-it-works-heading" className="text-lg font-semibold tracking-tight">
          How it works
        </h2>
        <ol className="mt-4 space-y-3">
          {HOW_TO_STEPS.map((step, index) => (
            <li key={step.name} className="flex gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--muted))] text-[11px] font-medium">
                {index + 1}
              </span>
              <div>
                <h3 className="text-[13px] font-medium tracking-tight">{step.name}</h3>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px]">
          <Link
            to="/docs/getting-started"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Getting started guide
          </Link>
          {' · '}
          <Link
            to="/docs/i18n-best-practices"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            i18n best practices for developers
          </Link>
          {' · '}
          <Link
            to="/docs/i18n-skill"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Copy i18n AI skill
          </Link>
        </p>
      </section>

      <section id="use-cases" aria-labelledby="use-cases-heading">
        <h2 id="use-cases-heading" className="text-lg font-semibold tracking-tight">
          Use cases
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          These are file-based workflows, not framework integrations. Localize does not ship a React,
          Next.js, Vue, or Node SDK. For catalog design, read{' '}
          <Link
            to="/docs/i18n-best-practices"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            i18n best practices for developers
          </Link>
          .
        </p>
        <ul className="mt-4 space-y-4">
          {USE_CASES.map((item) => (
            <li key={item.title}>
              <h3 className="text-[13px] font-medium tracking-tight">{item.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
                {item.body}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="privacy" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading" className="text-lg font-semibold tracking-tight">
          Privacy and architecture
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          Parsing, editing, compare, and export run in the browser. Saved workspaces use IndexedDB
          on this device. Share links put a compressed snapshot in the URL hash, which is not sent
          to the Localize origin on the HTTP request. Anyone with the link can still read it.
          Optional Google Analytics, when configured, records page views and feature events, not
          file contents.
        </p>
        <p className="mt-2 text-[13px]">
          <Link
            to="/privacy-first-localization"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Privacy-first localization
          </Link>
          {' · '}
          <Link to="/privacy" className="text-[hsl(var(--ring))] underline-offset-2 hover:underline">
            Privacy notice
          </Link>
          {' · '}
          <Link
            to="/share-translation-files"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Sharing translation files
          </Link>
        </p>
      </section>

      <section aria-labelledby="guides-heading">
        <h2 id="guides-heading" className="text-lg font-semibold tracking-tight">
          Guides
        </h2>
        <ul className="mt-3 space-y-2 text-[13px]">
          {LANDING_PAGES.map((page) => (
            <li key={page.path}>
              <Link
                to={page.path}
                className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
              >
                {page.h1}
              </Link>
              <span className="text-[hsl(var(--muted-foreground))]">: {page.intro}</span>
            </li>
          ))}
          <li>
            <Link
              to="/docs/i18n-best-practices"
              className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
            >
              i18n best practices for developers
            </Link>
            <span className="text-[hsl(var(--muted-foreground))]">
              : Nested JSON and YAML catalogs, key names, interpolation, placeholders, and one tree
              per language.
            </span>
          </li>
          <li>
            <Link
              to="/docs/i18n-skill"
              className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
            >
              Copy i18n AI skill
            </Link>
            <span className="text-[hsl(var(--muted-foreground))]">
              : Copy SKILL.md and paste it into a coding agent, or install it as a Cursor skill.
            </span>
          </li>
        </ul>
      </section>

      <FaqList items={FAQS} />
      <CtaBanner title="Edit locale files in the browser" />
      <SupportCta />
    </div>
  )
}
