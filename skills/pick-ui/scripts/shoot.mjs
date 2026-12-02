// Screenshots and checks for pick-ui. Run from the user's project.
//
//   node shoot.mjs setup [--install]                       check Node and Playwright, optionally install
//   node shoot.mjs login <url>                             the user signs in once; later commands reuse it
//   node shoot.mjs logout                                  delete the saved sign-in
//   node shoot.mjs current <url> <options.html> [light|dark|both]   add the running screen as "Current"
//   node shoot.mjs font <options.html> <family> <file.woff2>        embed a project font in the mock-up
//   node shoot.mjs check <options.html>                    render every option and report problems
//   node shoot.mjs page <url> <outDir> [light|dark|both]   screenshot a built screen
//   node shoot.mjs consistency <url> [more urls]           count the styles actually in use
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const SIZES = [[390, 844], [820, 1180], [1180, 820], [1280, 800]]
const MARKER = '<!-- ============ FILL IN BELOW ============ -->'
const PRIVATE = '.pick-ui'
const AUTH = join(PRIVATE, 'auth.json')

function fail(message) {
  console.error(message)
  process.exit(1)
}

function playwright() {
  const require = createRequire(join(process.cwd(), 'package.json'))
  for (const name of ['playwright', '@playwright/test']) {
    try {
      return require(name)
    } catch {
      // try the next name
    }
  }
  return null
}

async function launch(settings) {
  const found = playwright()
  if (!found) fail('Playwright is not installed in this project. Run "shoot.mjs setup" and ask the user before installing.')
  return found.chromium.launch(settings)
}

async function setup(flag) {
  const major = Number(process.versions.node.split('.')[0])
  console.log(`Node ${process.versions.node}: ${major >= 18 ? 'ok' : 'too old, version 18 or newer is needed'}`)
  if (!existsSync('package.json')) fail('No package.json here. Run this from the project folder.')
  const steps = []
  if (!playwright()) steps.push('npm install --save-dev playwright', 'npx playwright install chromium')
  else {
    try {
      await (await playwright().chromium.launch()).close()
    } catch {
      steps.push('npx playwright install chromium')
    }
  }
  if (!steps.length) return console.log('Playwright and its browser: ok')
  if (flag !== '--install') {
    console.log(`Missing. These commands change the project, so ask the user first:\n  ${steps.join('\n  ')}\nThen run: shoot.mjs setup --install`)
    process.exit(1)
  }
  for (const step of steps) execSync(step, { stdio: 'inherit' })
  console.log('Setup finished.')
}

function session() {
  return existsSync(AUTH) ? { storageState: AUTH } : {}
}

async function login(url) {
  mkdirSync(PRIVATE, { recursive: true })
  writeFileSync(join(PRIVATE, '.gitignore'), '*\n')
  // The two variables exist for automated tests.
  const browser = await launch({ headless: process.env.PICK_UI_HEADLESS === '1' })
  const context = await browser.newContext({ viewport: null, ...session() })
  const page = await context.newPage()
  await page.goto(url)
  console.log('A browser window is open. Sign in there, then close the tab. Your password is not read or stored.')
  const limit = Date.now() + Number(process.env.PICK_UI_LOGIN_SECONDS || 600) * 1000
  let saved = false
  while (!page.isClosed() && browser.isConnected() && Date.now() < limit) {
    try {
      await context.storageState({ path: AUTH })
      saved = true
    } catch {
      break
    }
    await new Promise((done) => setTimeout(done, 1000))
  }
  // One last save, to catch anything set just before the tab closed.
  if (browser.isConnected()) await context.storageState({ path: AUTH }).then(() => { saved = true }, () => {})
  await browser.close()
  if (!saved) fail('Nothing was saved.')
  console.log(`Saved the sign-in to ${AUTH} (ignored by git). It works like a password: never share it. Delete it with "shoot.mjs logout".`)
}

function logout() {
  rmSync(AUTH, { force: true })
  console.log('Saved sign-in deleted.')
}

function schemes(value = 'light') {
  if (value === 'both') return ['light', 'dark']
  if (value === 'light' || value === 'dark') return [value]
  fail(`Unknown theme "${value}". Use light, dark or both.`)
}

async function open(browser, url, [width, height], scheme) {
  const isFile = url.startsWith('file:')
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, ...(isFile ? {} : session()) })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(800)
  if (!isFile && new URL(page.url()).pathname !== new URL(url).pathname) {
    console.log(`Note: asked for ${new URL(url).pathname} and landed on ${new URL(page.url()).pathname}. If that is a sign-in page, run "shoot.mjs login".`)
  }
  return { page, errors, close: () => context.close() }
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

async function current(url, file, theme) {
  const wanted = schemes(theme)
  const browser = await launch()
  const pictures = []
  const seen = []
  for (const scheme of wanted) {
    const shots = []
    for (const size of SIZES) {
      const { page, close } = await open(browser, url, size, scheme)
      shots.push([size[0], (await page.screenshot({ type: 'jpeg', quality: 80, fullPage: true })).toString('base64')])
      await close()
    }
    seen.push(shots[0][1])
    const src = ([, data]) => `data:image/jpeg;base64,${data}`
    const sources = shots.slice(0, -1).map((s, i) => `<source media="(max-width: ${(s[0] + shots[i + 1][0]) / 2}px)" srcset="${src(s)}">`)
    pictures.push(`<picture class="${scheme}">${sources.join('')}<img alt="The screen as it is today, ${scheme}" src="${src(shots.at(-1))}"></picture>`)
  }
  await browser.close()
  const themes = wanted.length > 1 ? ' picture.dark, html[data-theme="dark"] picture.light { display: none } html[data-theme="dark"] picture.dark { display: block }' : ''
  const block = `<template class="option" data-current data-name="Current">
<style>body { margin: 0; padding: 0 } img { display: block; width: 100% }${themes}</style>
${pictures.join('\n')}
</template>`
  edit(file, (html) => html
    .replace(/<template class="option" data-current[\s\S]*?<\/template>\n*/g, '')
    .replace(MARKER, () => `${MARKER}\n\n${block}`))
  console.log(`Added the current screen (${wanted.join(' and ')}) to ${file}`)
  if (seen.length > 1 && seen[0] === seen[1]) {
    console.log('Note: light and dark look identical. The app may pick its theme with a setting instead of the system preference.')
  }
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
  // Uses the page's own builder, so the check sees what the user sees.
  const plan = await reader.evaluate(() => {
    const dark = /\[data-theme=["']?dark/.test(document.getElementById('shared').innerHTML)
    const states = used.filter((s) => s !== 'normal')
    const list = options.flatMap((t, i) => (isCurrent(i) ? [] : [{ i, id: letter(i), name: t.dataset.name }]))
    return list.map((option) => ({
      ...option,
      runs: [
        ...(dark ? ['light', 'dark'] : ['light']).flatMap((t) => [390, 820, 1180, 1280].map((w) => [t, 'normal', w])),
        ...states.map((s) => ['light', s, 390]),
      ].map(([t, s, w]) => {
        theme = t
        state = s
        return { theme: t, state: s, width: w, html: page(option.i, false) }
      }),
    }))
  })
  await reader.close()
  const temp = join(out, 'option.html')
  for (const option of plan) {
    for (const run of option.runs) {
      writeFileSync(temp, run.html)
      const size = SIZES.find(([w]) => w === run.width)
      const { page, errors, close } = await open(browser, pathToFileURL(temp).href, size)
      const tags = [run.theme === 'dark' && 'dark', run.state !== 'normal' && run.state].filter(Boolean)
      const result = await page.evaluate(audit)
      report([`${option.id}. ${option.name}`, ...tags].join(', '), run.width, result, errors)
      if (run.width === 390 && run.state === 'normal' && run.theme === 'light') {
        console.log(`  fits one phone screen: ${result.height <= size[1] ? 'yes' : 'no'}`)
      }
      await page.screenshot({ path: join(out, [option.id, ...tags, run.width].join('-') + '.png') })
      await close()
    }
  }
  rmSync(temp, { force: true })
  await browser.close()
  console.log(`Screenshots: ${out}\nThese checks are approximate. Look at the screenshots too.`)
}

async function built(url, out, theme) {
  const browser = await launch()
  mkdirSync(out, { recursive: true })
  for (const scheme of schemes(theme)) {
    for (const size of SIZES) {
      const { page, errors, close } = await open(browser, url, size, scheme)
      report(`${url} (${scheme})`, size[0], await page.evaluate(audit), errors)
      await page.screenshot({ path: join(out, `built-${scheme}-${size[0]}.png`) })
      await close()
    }
  }
  await browser.close()
}

// Runs inside the page.
function styles() {
  const found = { radius: [], 'font size': [], 'font weight': [], 'button style': [], 'spacing off the 4px scale': [] }
  for (const el of document.querySelectorAll('body *')) {
    const box = el.getBoundingClientRect()
    if (box.width < 2 || box.height < 2) continue
    const s = getComputedStyle(el)
    const radius = parseFloat(s.borderTopLeftRadius)
    if (radius > 0) found.radius.push(radius > 999 || s.borderTopLeftRadius.endsWith('%') ? 'round' : s.borderTopLeftRadius)
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      found['font size'].push(s.fontSize)
      found['font weight'].push(s.fontWeight)
    }
    if (el.matches('button, [role="button"], input[type="submit"]')) {
      found['button style'].push(`${Math.round(box.height)}px tall, radius ${s.borderTopLeftRadius}, fill ${s.backgroundColor}`)
    }
    for (const side of ['paddingTop', 'paddingLeft', 'marginTop', 'rowGap', 'columnGap']) {
      const value = parseFloat(s[side])
      // Large values are usually automatic centering, not a choice.
      if (value > 2 && value <= 64 && value % 4 !== 0) found['spacing off the 4px scale'].push(`${value}px`)
    }
  }
  return found
}

async function consistency(...urls) {
  const browser = await launch()
  const totals = {}
  for (const url of urls) {
    const { page, close } = await open(browser, url, SIZES[3], 'light')
    for (const [kind, values] of Object.entries(await page.evaluate(styles))) {
      totals[kind] ??= new Map()
      for (const value of values) totals[kind].set(value, (totals[kind].get(value) || 0) + 1)
    }
    await close()
  }
  await browser.close()
  console.log(`Styles in use across ${urls.length} screen(s), at 1280px, light theme. Value (times used):`)
  for (const [kind, map] of Object.entries(totals)) {
    const sorted = [...map].sort((a, b) => b[1] - a[1])
    console.log(`\n${kind}: ${sorted.length} different\n  ${sorted.slice(0, 12).map(([v, n]) => `${v} (${n})`).join('\n  ') || 'none'}`)
  }
}

const [command, ...args] = process.argv.slice(2)
const commands = {
  setup: [setup, 0], login: [login, 1], logout: [logout, 0], current: [current, 2],
  font: [font, 3], check: [check, 1], page: [built, 2], consistency: [consistency, 1],
}
const [run, needed] = commands[command] ?? []
if (!run || args.length < needed) fail('Usage: node shoot.mjs setup|login|logout|current|font|check|page|consistency (see the top of this file)')
await run(...args)
