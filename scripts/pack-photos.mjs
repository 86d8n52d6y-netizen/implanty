// Szyfruje .photos/*.webp do public/photos.bin. Hasło: zmienna PHOTOS_PASSWORD albo Pęk kluczy macOS (usługa „implanty-zdjecia”).
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { normalize } from '../src/photos.ts'
import { ITERATIONS, pack } from './pack.mjs'

const [dir = '.photos', out = 'public/photos.bin'] = process.argv.slice(2)
const password = process.env.PHOTOS_PASSWORD ?? execFileSync('security', ['find-generic-password', '-s', 'implanty-zdjecia', '-w'], { encoding: 'utf8' }).trim()
const files = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.webp')).sort().map((f) => [f.slice(0, -5), readFileSync(`${dir}/${f}`).toString('base64')]))
const bin = await pack(files, normalize(password)) // aplikacja tak samo upraszcza wpisane hasło
writeFileSync(out, bin)
console.log(`${Object.keys(files).length} zdjęć → ${out}, ${(bin.length / 1e6).toFixed(2)} MB, PBKDF2 ×${ITERATIONS}`)
