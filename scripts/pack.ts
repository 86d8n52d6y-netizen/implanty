import { ITERATIONS } from '../src/photos.ts'

/** Odwrotność `decrypt` z src/photos.ts, tam jest opis formatu. */
export async function pack(files: Record<string, Uint8Array>, password: string) {
  const index = Buffer.from(JSON.stringify(Object.entries(files).map(([id, file]) => [id, file.length])))
  const size = Buffer.alloc(4)
  size.writeUInt32BE(index.length)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, Buffer.concat([size, index, ...Object.values(files)]))
  return Buffer.concat([salt, iv, Buffer.from(data)])
}
