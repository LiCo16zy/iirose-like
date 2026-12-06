import { copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
copyFileSync(resolve(here, '../../assets/tokens.css'), resolve(here, '../src/tokens.css'))
console.log('tokens.css synced')
