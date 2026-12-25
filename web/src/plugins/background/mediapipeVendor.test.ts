import { test, expect } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Guards the MediaPipe pin. Neither failure shows up in a build or a type check: 1.x posts
 * usage metrics to Google, and a package bump leaves the vendored runtime out of step.
 */

const web = join(import.meta.dir, '../../..')
const pkg = join(web, 'node_modules/@mediapipe/tasks-vision')

test('the MediaPipe bundle contains no Google API endpoint', () => {
  const bundle = readFileSync(join(pkg, 'vision_bundle.mjs'), 'utf8')
  expect(bundle.match(/https?:\/\/[\w.-]*googleapis\.com[^"'`\s]*/g) ?? []).toEqual([])
})

test('the vendored MediaPipe runtime matches the installed package', () => {
  for (const file of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) {
    const vendored = readFileSync(join(web, 'public/mediapipe', file))
    const installed = readFileSync(join(pkg, 'wasm', file))
    // A boolean, so a mismatch doesn't print megabytes of WASM.
    expect({ file, matches: vendored.equals(installed) }).toEqual({ file, matches: true })
  }
})
