import { describe, expect, it } from 'vitest'
import { createProject, previewsToTranslationFiles, parseFileContent } from '@/core/import/importFiles'
import {
  decodeFragmentToProject,
  decodeHashToProject,
  encodeProjectToFragment,
} from '@/core/url-codec/codec'

function sampleProject() {
  return createProject(
    'Share test',
    previewsToTranslationFiles([
      parseFileContent({
        filename: 'en.json',
        text: JSON.stringify({ auth: { login: 'Login' }, emoji: '🙂' }),
      }),
      parseFileContent({
        filename: 'de.yaml',
        text: 'auth:\n  login: Anmelden\n',
      }),
    ]),
  )
}

describe('url codec', () => {
  it('round-trips project through compression', async () => {
    const project = sampleProject()
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    expect(encoded.error).toBeUndefined()
    const restored = await decodeFragmentToProject(encoded.encoded)
    expect(restored.ok).toBe(true)
    if (restored.ok) {
      expect(restored.project.name).toBe(project.name)
      expect(restored.project.files).toHaveLength(2)
      for (const file of project.files) {
        const restoredFile = restored.project.files.find(
          (f) => f.language === file.language && f.filename === file.filename,
        )
        expect(restoredFile).toBeDefined()
        expect(restoredFile?.translations).toEqual(file.translations)
      }
    }
  })

  it('restores from hash', async () => {
    const project = sampleProject()
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    const hash = `#${encoded.fragment}`
    const restored = await decodeHashToProject(hash)
    expect(restored.ok).toBe(true)
  })

  it('restores a hash that the browser percent-encoded', async () => {
    const project = sampleProject()
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    const raw = encoded.fragment.replace(/^data=/, '')
    const hashed = `#data=${encodeURIComponent(raw)}`
    if (hashed === `#${encoded.fragment}`) return
    const restored = await decodeHashToProject(hashed)
    expect(restored.ok).toBe(true)
  })

  it('rejects corrupt payload', async () => {
    const result = await decodeFragmentToProject('not-valid-lz')
    expect(result.ok).toBe(false)
  })

  it('rejects unsupported version', async () => {
    const bad = JSON.stringify({ version: 99, format: 'translation-project', project: {} })
    const { compressToEncodedURIComponent } = await import('lz-string')
    const payload = compressToEncodedURIComponent(bad)
    const result = await decodeFragmentToProject(payload)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.code).toBe('unsupported_version')
  })
})