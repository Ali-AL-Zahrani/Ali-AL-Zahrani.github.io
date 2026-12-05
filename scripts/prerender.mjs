// Injects the server-rendered Log page into dist/index.html.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const ssr = await import(pathToFileURL(resolve('dist-ssr/prerender.js')).href)
const html = readFileSync('dist/index.html', 'utf8')
const marker = '<div id="root"></div>'
if (!html.includes(marker)) throw new Error('root marker not found in dist/index.html')
writeFileSync('dist/index.html', html.replace(marker, `<div id="root">${ssr.render()}</div>`))
rmSync('dist-ssr', { recursive: true, force: true })
console.log('prerendered Log page into dist/index.html')
