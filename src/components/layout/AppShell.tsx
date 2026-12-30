import { Languages, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { GitHubIcon } from '@/components/icons/GitHubIcon'
import { Button } from '@/components/ui/button'
import { SupportCta } from '@/components/seo/SupportCta'
import { WorkspaceSwitcher } from '@/components/workspace/WorkspaceSwitcher'
import { useProjectStore } from '@/store/projectStore'
import { githubRepositoryLink } from '@/config/github'
import { cn } from '@/lib/utils'

export function AppShell() {
  const { resolvedTheme, setTheme } = useTheme()
  const hasProject = useProjectStore((s) => s.project !== null)
  const storageError = useProjectStore((s) => s.storageError)

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/90 backdrop-blur supports-[backdrop-filter]:bg-[hsl(var(--background))]/80">
        <div className="mx-auto flex h-12 max-w-[1600px] items-center justify-between gap-2 px-4 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              to="/"
              aria-label="Localize home"
              className="flex shrink-0 items-center gap-2 text-[13px] font-semibold tracking-tight"
            >
              <Languages className="h-4 w-4 text-[hsl(var(--ring))]" />
              <span className={cn(hasProject && 'hidden sm:inline')}>Localize</span>
            </Link>
            <WorkspaceSwitcher />
          </div>
          <nav className="flex shrink-0 items-center gap-1 text-[13px]">
            {hasProject ? (
              <>
                <HeaderNav to="/workspace">Workspace</HeaderNav>
                <HeaderNav to="/compare">Compare</HeaderNav>
              </>
            ) : (
              <HeaderNav to="/docs">Docs</HeaderNav>
            )}
            <Button variant="ghost" size="icon" asChild>
              <a
                href={githubRepositoryLink('navbar')}
                target="_blank"
                rel="noreferrer"
                aria-label="View source on GitHub"
              >
                <GitHubIcon className="h-4 w-4" />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />
            </Button>
          </nav>
        </div>
      </header>
      {storageError && (
        <p role="alert" className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-[13px] text-amber-700 dark:text-amber-400">
          Workspaces could not be saved in this browser. Export your files before closing this tab.
        </p>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-[hsl(var(--border))]">
        <div className="mx-auto flex h-10 max-w-[1600px] items-center justify-between gap-4 px-4 text-xs text-[hsl(var(--muted-foreground))]">
          <Link to="/" className="hover:text-[hsl(var(--foreground))]">
            Localize
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <SupportCta compact />
            <Link to="/docs" className="hover:text-[hsl(var(--foreground))]">
              Docs
            </Link>
            <Link to="/json-translation-editor" className="hidden hover:text-[hsl(var(--foreground))] sm:inline">
              JSON
            </Link>
            <Link to="/yaml-translation-editor" className="hidden hover:text-[hsl(var(--foreground))] sm:inline">
              YAML
            </Link>
            <Link to="/compare-translations" className="hidden hover:text-[hsl(var(--foreground))] sm:inline">
              Compare files
            </Link>
            <a
              href={githubRepositoryLink('footer')}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[hsl(var(--foreground))]"
            >
              GitHub
            </a>
            <Link to="/privacy" className="hover:text-[hsl(var(--foreground))]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function HeaderNav({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'inline-flex h-7 items-center rounded-md px-2.5 font-medium',
          isActive
            ? 'bg-[hsl(var(--ring))]/10 text-[hsl(var(--ring))]'
            : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]',
        )
      }
    >
      {children}
    </NavLink>
  )
}
