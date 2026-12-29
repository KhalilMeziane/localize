import { describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { decodeFragmentToProject, encodeProjectToFragment } from '@/core/url-codec/codec'
import { useProjectStore } from '@/store/projectStore'
import { getValueAtPath } from '@/core/key-path/tree'

describe('collaboration workflow', () => {
  it('import → share → restore → edit → re-share', async () => {
    useProjectStore.getState().resetProject()
    const project = createProject(
      'Collab',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"auth":{"login":"Login"}}' }),
        parseFileContent({ filename: 'de.json', text: '{"auth":{"login":"Anmelden"}}' }),
      ]),
    )
    useProjectStore.getState().setProject(project)

    const url1 = await encodeProjectToFragment(useProjectStore.getState().project!, 'http://test')
    expect(url1.tier).not.toBe('blocked')

    const load1 = await decodeFragmentToProject(url1.encoded)
    expect(load1.ok).toBe(true)
    if (!load1.ok) return

    useProjectStore.getState().setProject(load1.project, { fromShare: true })
    const enFile = load1.project.files.find((f) => f.filename === 'en.json')!
    useProjectStore.getState().setTranslationValue(enFile.id, ['auth', 'login'], 'Sign in')

    const url2 = await encodeProjectToFragment(useProjectStore.getState().project!, 'http://test')
    const load2 = await decodeFragmentToProject(url2.encoded)
    expect(load2.ok).toBe(true)
    if (load2.ok) {
      const en = load2.project.files.find((f) => f.filename === 'en.json')!
      expect(getValueAtPath(en.translations, ['auth', 'login'])).toBe('Sign in')
    }
  })
})