const KEY = 'implanty.ostatnie'
const MAX = 5
export interface Recent { hash: string; title: string; sub: string; color: string }

export function readRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch { return [] }
}

export function addRecent(r: Recent) {
  localStorage.setItem(KEY, JSON.stringify([r, ...readRecent().filter((x) => x.hash !== r.hash)].slice(0, MAX)))
}
