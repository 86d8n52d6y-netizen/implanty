import { useSyncExternalStore } from 'react'

// public/photos.bin = sól (16 B) + IV (12 B) + AES-GCM(długość spisu (4 B) + spis [[id, rozmiar], …] + pliki webp po kolei). Tworzy go scripts/pack-photos.mjs.
export const ITERATIONS = 600_000
const KEY = 'implanty.haslo'

type State = { status: 'zamkniete' | 'otwieram' | 'otwarte' | 'zle-haslo' | 'brak-pliku'; urls: Record<string, string> }
let state: State = { status: 'zamkniete', urls: {} }
const listeners = new Set<() => void>()
const set = (s: State) => { state = s; listeners.forEach((l) => l()) }

export async function decrypt(buf: ArrayBuffer, password: string): Promise<Record<string, Blob>> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: buf.slice(0, 16), iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(16, 28) }, key, buf.slice(28))
  let at = 4 + new DataView(plain).getUint32(0)
  const index: [id: string, size: number][] = JSON.parse(new TextDecoder().decode(plain.slice(4, at)))
  return Object.fromEntries(index.map(([id, size]) => {
    const file = new Blob([new Uint8Array(plain, at, size)], { type: 'image/webp' })
    at += size
    return [id, file]
  }))
}

/** Sprowadza hasło do postaci xxxx-xxxx-…: liczą się tylko litery a–z i cyfry, bez wielkości liter. Tak samo robi scripts/pack-photos.mjs. */
export const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').match(/.{1,4}/g)?.join('-') ?? ''

export async function unlock(typed: string) {
  const password = normalize(typed)
  set({ status: 'otwieram', urls: {} })
  let buf: ArrayBuffer
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}photos.bin`)
    if (!res.ok) throw new Error(String(res.status))
    buf = await res.arrayBuffer()
  } catch {
    return set({ status: 'brak-pliku', urls: {} })
  }
  try {
    const files = await decrypt(buf, password)
    localStorage.setItem(KEY, password)
    set({ status: 'otwarte', urls: Object.fromEntries(Object.entries(files).map(([id, file]) => [id, URL.createObjectURL(file)])) })
  } catch {
    localStorage.removeItem(KEY)
    set({ status: 'zle-haslo', urls: {} })
  }
}

export function unlockSaved() {
  const saved = localStorage.getItem(KEY)
  if (saved) void unlock(saved)
}

export const usePhotos = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => state)
