import { Fragment, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Analytics } from '@/analytics/Analytics'
import { AppShell } from '@/components/layout/AppShell'
import { ScrollToTop } from '@/components/layout/ScrollToTop'
import { DocumentTitle } from '@/components/seo/DocumentTitle'
import { ThemeProvider } from '@/components/theme-provider'
import { useShareRestore } from '@/hooks/useShareRestore'
import { ComparePage } from '@/pages/ComparePage'
import { PrivacyPage } from '@/pages/PrivacyPage'
import { UploadPage } from '@/pages/UploadPage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { useProjectStore } from '@/store/projectStore'

function StorageBootstrap({ children }: { children: ReactNode }) {
  const hydrated = useProjectStore((s) => s.hydrated)
  const hydrate = useProjectStore((s) => s.hydrate)

  useEffect(() => {
    void hydrate()
  }, [hydrate])

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[13px] text-[hsl(var(--muted-foreground))]">
        Loading workspaces…
      </div>
    )
  }

  return children
}

function PerWorkspace({ children }: { children: ReactNode }) {
  const key = useProjectStore((s) => s.viewSession)
  return <Fragment key={key}>{children}</Fragment>
}

function ShareBootstrap({ children }: { children: ReactNode }) {
  const { loading, error } = useShareRestore()

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[13px] text-[hsl(var(--muted-foreground))]">
        Restoring shared project…
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h2 className="text-[15px] font-semibold tracking-tight">Could not load shared project</h2>
        <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">{error.message}</p>
        <a href="/" className="mt-6 inline-block text-[13px] text-[hsl(var(--ring))] hover:underline">
          Start from upload
        </a>
      </div>
    )
  }

  return children
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Analytics />
        <ScrollToTop />
        <StorageBootstrap>
          <ShareBootstrap>
            <DocumentTitle />
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<UploadPage />} />
                <Route
                  path="workspace"
                  element={
                    <PerWorkspace>
                      <WorkspacePage />
                    </PerWorkspace>
                  }
                />
                <Route
                  path="compare"
                  element={
                    <PerWorkspace>
                      <ComparePage />
                    </PerWorkspace>
                  }
                />
                <Route path="privacy" element={<PrivacyPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </ShareBootstrap>
        </StorageBootstrap>
      </BrowserRouter>
    </ThemeProvider>
  )
}