declare module 'json-url' {
  type JsonUrlClient = {
    compress: (json: unknown) => Promise<string>
    decompress: (encoded: string) => Promise<unknown>
  }
  function createClient(algorithm: 'lzma' | 'lzstring' | 'lzw' | 'pack'): JsonUrlClient
  export default createClient
}