import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, expect, test } from 'vitest'

import { initProject } from '../src/init'

let parent: string

beforeEach(() => {
  parent = mkdtempSync(path.join(tmpdir(), 'ssac-init-'))
})

afterEach(() => {
  rmSync(parent, { recursive: true, force: true })
})

test('copies the template into a new folder and names the package after it', () => {
  const root = initProject(path.join(parent, 'My App'))
  for (const file of [
    '.gitignore',
    'ssac.config.ts',
    'tsconfig.json',
    'artworks/AppStore-iPhone69/01-welcome.tsx',
    'captures/en-US/AppStore-iPhone69/welcome.png',
  ]) {
    expect(existsSync(path.join(root, file)), file).toBe(true)
  }
  expect(existsSync(path.join(root, '_gitignore'))).toBe(false)
  expect(existsSync(path.join(root, 'node_modules'))).toBe(false)
  expect(JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).name).toBe('my-app')
})

test('refuses a folder that has files', () => {
  writeFileSync(path.join(parent, 'README.md'), '')
  expect(() => initProject(parent)).toThrow("isn't empty")
})
