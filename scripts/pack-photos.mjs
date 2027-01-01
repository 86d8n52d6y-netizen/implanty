// Szyfruje zdjęcia użyte w danych z .photos/ do public/photos.bin. Hasło: zmienna PHOTOS_PASSWORD albo Pęk kluczy macOS (usługa „implanty-zdjecia”).
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { SYSTEMS } from '../src/data/index.ts'
import { ITERATIONS, normalize } from '../src/photos.ts'
import { pack } from './pack.ts'

const [dir = '.photos', out = 'public/photos.bin'] = process.argv.slice(2)
const password = process.env.PHOTOS_PASSWORD ?? execFileSync('security', ['find-generic-password', '-s', 'implanty-zdjecia', '-w'], { encoding: 'utf8' }).trim()
const ids = [...new Set(JSON.stringify(SYSTEMS).match(/(?<="photo":")[^"]+/g))].sort()
const files = Object.fromEntries(ids.map((id) => [id, readFileSync(`${dir}/${id}.webp`)]))
const bin = await pack(files, normalize(password)) // aplikacja tak samo upraszcza wpisane hasło
writeFileSync(out, bin)
console.log(`${ids.length} zdjęć → ${out}, ${(bin.length / 1e6).toFixed(2)} MB, PBKDF2 ×${ITERATIONS}`)
