// Screenshots and checks for pick-ui. Run from the user's project, which must have Playwright.
//
//   node shoot.mjs current <url> <options.html> [light|dark]   add the running screen as "Current"
//   node shoot.mjs font <options.html> <family> <file.woff2>   embed a project font in the mock-up
//   node shoot.mjs check <options.html>                        render every option and report problems
//   node shoot.mjs page <url> <outDir> [light|dark]            screenshot a built screen
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const SIZES = [[390, 844], [820, 1180], [1180, 820], [1280, 800]]
const MARKER = '<!-- ============ FILL IN BELOW ============ -->'

function fail(message) {
  console.error(message)
  process.exit(1)
}

async function launch() {
  const require = createRequire(join(process.cwd(), 'package.json'))
  for (const name of ['playwright', '@playwright/test']) {
    let found
    try {
      found = require(name)
    } catch {
      continue
    }
    return found.chromium.launch()
  }
  fail('Playwright is not installed in this project. Ask the user before installing it:\n  npm i -D playwright && npx playwright install chromium')
}

async function open(browser, url, [width, height], scheme) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  return { page, errors }
}

// Runs inside the page.
function audit() {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (color) => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = color
    canvas.fillRect(0, 0, 1, 1)
    return [...canvas.getImageData(0, 0, 1, 1).data]
  }
  const luminance = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const background = (el) => {
    for (; el; el = el.parentElement) {
      const s = getComputedStyle(el)
      if (s.backgroundImage !== 'none') return null
      const c = rgba(s.backgroundColor)
      if (c[3] === 255) return c
      if (c[3] > 0) return null
    }
    return [255, 255, 255, 255]
  }
  const label = (el) => (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30)
  const visible = (el) => {
    const box = el.getBoundingClientRect()
    return box.width > 1 && box.height > 1 && getComputedStyle(el).visibility !== 'hidden'
  }
  const small = [...document.querySelectorAll('button, a[href], input, select, textarea')]
    .filter((el) => visible(el) && !el.disabled)
    .filter((el) => {
      const box = (el.closest('label') || el).getBoundingClientRect()
      return box.height < 44 || box.width < 44
    })
    .map(label)
  const faint = [...document.querySelectorAll('body *')]
    .filter((el) => visible(el) && !el.closest(':disabled') && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
    .flatMap((el) => {
      const s = getComputedStyle(el)
      const bg = background(el)
      const fg = rgba(s.color)
      if (!bg || fg[3] < 255) return []
      const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a)
      const ratio = (hi + 0.05) / (lo + 0.05)
      const size = parseFloat(s.fontSize)
      const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5
      return ratio < need ? [`${label(el)} (${ratio.toFixed(1)}:1)`] : []
    })
  const root = document.documentElement
  return { sideways: root.scrollWidth - root.clientWidth, height: root.scrollHeight, small, faint }
}

function report(name, width, result, errors) {
  const list = (items) => [...new Set(items)].slice(0, 5).join('; ')
  const problems = [
    result.sideways > 0 && `scrolls sideways by ${result.sideways}px`,
    result.small.length && `${result.small.length} targets under 44px: ${list(result.small)}`,
    result.faint.length && `low contrast: ${list(result.faint)}`,
    errors.length && `script errors: ${list(errors)}`,
  ].filter(Boolean)
  console.log(`${name} @ ${width}: ${result.height}px tall. ${problems.join(' | ') || 'no problems found'}`)
}

function edit(file, change) {
  const html = readFileSync(file, 'utf8')
  if (!html.includes(MARKER)) fail(`${file} was not made from templates/options.html`)
  writeFileSync(file, change(html))
}

async function current(url, file, scheme = 'light') {
  const browser = await launch()
  const shots = []
  for (const size of SIZES) {
    const { page } = await open(browser, url, size, scheme)
    shots.push([size[0], (await page.screenshot({ type: 'jpeg', quality: 80, fullPage: true })).toString('base64')])
    await page.close()
  }
  await browser.close()
  const src = ([, data]) => `data:image/jpeg;base64,${data}`
  const sources = shots.slice(0, -1).map((s, i) => `<source media="(max-width: ${(s[0] + shots[i + 1][0]) / 2}px)" srcset="${src(s)}">`)
  const block = `<template class="option" data-current data-name="Current">
<style>body { margin: 0; padding: 0 } img { display: block; width: 100% }</style>
<picture>${sources.join('')}<img alt="The screen as it is today" src="${src(shots.at(-1))}"></picture>
</template>`
  edit(file, (html) => html
    .replace(/<template class="option" data-current[\s\S]*?<\/template>\n*/g, '')
    .replace(MARKER, () => `${MARKER}\n\n${block}`))
  console.log(`Added the current screen (${scheme}) to ${file}`)
}

function font(file, family, path) {
  const face = `<style data-font="${family}">@font-face { font-family: "${family}"; font-weight: 100 900; src: url(data:font/woff2;base64,${readFileSync(path).toString('base64')}) }</style>`
  edit(file, (html) => html.replace('<template id="shared">', () => `<template id="shared">\n${face}`))
  console.log(`Embedded ${basename(path)} as "${family}"`)
}

async function check(file) {
  const browser = await launch()
  const out = resolve(file.replace(/\.html$/, '') + '-shots')
  mkdirSync(out, { recursive: true })
  const reader = await browser.newPage()
  await reader.goto(pathToFileURL(resolve(file)).href)
  const options = await reader.evaluate(() => {
    const shared = document.getElementById('shared').innerHTML
    return [...document.querySelectorAll('template.option:not([data-current])')].map((t) => ({
      name: t.dataset.name,
      html: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + shared + t.innerHTML,
    }))
  })
  await reader.close()
  const temp = join(out, 'option.html')
  for (const [i, option] of options.entries()) {
    const letter = String.fromCharCode(65 + i)
    writeFileSync(temp, option.html)
    for (const size of SIZES) {
      const { page, errors } = await open(browser, pathToFileURL(temp).href, size)
      report(`${letter}. ${option.name}`, size[0], await page.evaluate(audit), errors)
      await page.screenshot({ path: join(out, `${letter}-${size[0]}.png`) })
      await page.close()
    }
  }
  rmSync(temp)
  await browser.close()
  console.log(`Screenshots: ${out}\nThese checks are approximate. Look at the screenshots too.`)
}

async function built(url, out, scheme = 'light') {
  const browser = await launch()
  mkdirSync(out, { recursive: true })
  for (const size of SIZES) {
    const { page, errors } = await open(browser, url, size, scheme)
    report(url, size[0], await page.evaluate(audit), errors)
    await page.screenshot({ path: join(out, `built-${size[0]}.png`) })
    await page.close()
  }
  await browser.close()
}

const [command, ...args] = process.argv.slice(2)
const commands = { current: [current, 2], font: [font, 3], check: [check, 1], page: [built, 2] }
const [run, needed] = commands[command] ?? []
if (!run || args.length < needed) fail('Usage: node shoot.mjs current|font|check|page ... (see the top of this file)')
await run(...args)
