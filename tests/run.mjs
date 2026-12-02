// Browser tests for the options page and the script.
// Run from a folder that has Playwright installed:  node <repo>/tests/run.mjs
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const script = join(repo, 'skills/pick-ui/scripts/shoot.mjs')
const require = createRequire(join(process.cwd(), 'package.json'))
let playwright
for (const name of ['playwright', '@playwright/test']) {
  try {
    playwright = require(name)
    break
  } catch {
    // try the next name
  }
}
assert(playwright, 'Run this from a folder with Playwright installed')

// A tiny app with a sign-in, to test saved sessions.
const server = createServer((request, response) => {
  const signedIn = /session=ok/.test(request.headers.cookie || '')
  if (request.url === '/signin') {
    response.writeHead(302, { 'set-cookie': 'session=ok; Path=/', location: '/dashboard' })
  } else if (request.url === '/dashboard' && !signedIn) {
    response.writeHead(302, { location: '/login' })
  } else {
    response.writeHead(200, { 'content-type': 'text/html' })
    response.write(`<!doctype html><meta name="viewport" content="width=device-width"><style>
      body{font:16px sans-serif;background:#fff;color:#111} @media (prefers-color-scheme:dark){body{background:#111;color:#eee}}
      button{height:48px;border-radius:8px;padding:6px 16px}</style><h1>${request.url}</h1><button>Save</button>`)
  }
  response.end()
})
await new Promise((done) => server.listen(0, done))
const origin = `http://localhost:${server.address().port}`

// The project folder must resolve Playwright, so work inside the current one.
const work = mkdtempSync(join(process.cwd(), 'pick-ui-test-'))
writeFileSync(join(work, 'package.json'), '{}')
const run = async (args, env = {}) =>
  (await promisify(execFile)(process.execPath, [script, ...args], { cwd: work, env: { ...process.env, ...env } })).stdout
const passed = (name) => console.log('ok', name)

try {
  assert.match(await run(['setup']), /Playwright and its browser: ok/)
  passed('setup')

  assert.match(await run(['page', `${origin}/dashboard`, 'out']), /landed on \/login/)
  passed('warns when a sign-in is needed')

  await run(['login', `${origin}/signin`], { PICK_UI_HEADLESS: '1', PICK_UI_LOGIN_SECONDS: '3' })
  assert(existsSync(join(work, '.pick-ui/auth.json')))
  assert.equal(readFileSync(join(work, '.pick-ui/.gitignore'), 'utf8'), '*\n')
  assert.doesNotMatch(await run(['page', `${origin}/dashboard`, 'out']), /landed on/)
  passed('saved sign-in is reused and ignored by git')

  const options = join(work, 'options.html')
  copyFileSync(join(repo, 'examples/start-a-rental/options.html'), options)
  // A header shared by the options must not be repeated on the current screen.
  writeFileSync(options, readFileSync(options, 'utf8').replace('<template id="shared">', '<template id="shared">' + '<header>Shared header</header>'))
  assert.match(await run(['current', `${origin}/dashboard`, 'options.html', 'both']), /light and dark/)
  passed('adds the current screen in both themes')

  const checked = await run(['check', 'options.html'])
  for (const expected of ['dark @ 390', 'long @ 390', 'many @ 390', 'empty @ 390', 'error @ 390', 'fits one phone screen']) {
    assert(checked.includes(expected), `check output is missing "${expected}"`)
  }
  console.log(checked)
  passed('check covers themes and stress states')

  await run(['logout'])
  assert(!existsSync(join(work, '.pick-ui/auth.json')))
  passed('logout')

  assert.match(await run(['consistency', `${origin}/a`, `${origin}/b`]), /button style: 1 different[\s\S]*|radius: 1 different/)
  passed('consistency')

  const browser = await playwright.chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1320, height: 1000 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(options).href)
  const press = (group, text) => page.locator(`#${group} button`, { hasText: text }).first().click()
  const frame = page.frameLocator('#frame')
  await press('widths', '390px')

  await press('themes', 'Dark')
  await assert.doesNotReject(frame.locator('html[data-theme="dark"]').waitFor({ state: 'attached' }))
  passed('theme switch')

  await press('states', 'No data')
  await frame.getByText('No plans yet').waitFor()
  assert(!(await frame.locator('.rows').isVisible()))
  await press('states', 'Many rows')
  await frame.locator('.rows label').nth(11).waitFor({ state: 'attached' })
  assert.equal(await frame.locator('.rows label').count(), 12)
  await press('states', 'Long text')
  await frame.getByText('weekday mornings only').first().waitFor()
  await press('states', 'Normal')
  passed('stress states')

  await page.locator('#compare').click()
  assert(await page.locator('#before').isVisible())
  await page.frameLocator('#beforeFrame').locator('picture.dark img').waitFor()
  assert.equal(await page.frameLocator('#beforeFrame').getByText('Shared header').count(), 0)
  assert.equal(await frame.getByText('Shared header').count(), 1)
  passed('side by side with current')

  page.on('dialog', (dialog) => dialog.accept('too big'))
  await page.locator('#comment').click()
  await frame.getByRole('button', { name: 'Start rental' }).click()
  await page.locator('#comments li').waitFor()
  assert.match(await page.locator('#comments li').innerText(), /B\. Rows, 390px, dark, button "Start rental": too big/)
  await page.locator('#pick').click()
  await page.waitForTimeout(500)
  const box = page.locator('#copied')
  if (await box.count()) assert.match(await box.inputValue(), /I pick option B[\s\S]*too big/)
  else assert.match(await page.locator('#pick').innerText(), /Copied/)
  passed('click to comment and copy')

  assert.match(await page.locator('#notes').innerText(), /Taps to start: 2/)
  assert.deepEqual(errors, [])
  passed('scorecard, no script errors')
  await page.screenshot({ path: join(process.cwd(), 'pick-ui-page.png') })
  await browser.close()
} finally {
  server.close()
  rmSync(work, { recursive: true, force: true })
}
console.log('All browser tests passed.')
