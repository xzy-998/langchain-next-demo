const assert = require('node:assert/strict')
const fsp = require('fs').promises
const http = require('http')
const os = require('os')
const path = require('path')
const {
  compareFeedVersions,
  getLocalUpdateDirectory,
  normalizeUpdateFeedUrl,
  publishLocalUpdate,
  publishPlatformLiveFeed,
  readLatestYamlVersion,
  resolveLocalUpdateDirectory,
  sanitizeProductKey,
  startLocalUpdateServer
} = require('./update-feed')

assert.deepEqual(normalizeUpdateFeedUrl(''), { kind: 'local', url: 'local' })
assert.deepEqual(normalizeUpdateFeedUrl('  local  '), { kind: 'local', url: 'local' })
assert.deepEqual(normalizeUpdateFeedUrl('https://cdn.example.com/updates'), { kind: 'remote', url: 'https://cdn.example.com/updates/' })
assert.deepEqual(normalizeUpdateFeedUrl('http://127.0.0.1:8080/win/'), { kind: 'remote', url: 'http://127.0.0.1:8080/win/' })
assert.deepEqual(normalizeUpdateFeedUrl('http://updates.example.com/win/'), { kind: 'remote', url: 'http://updates.example.com/win/' })
assert.throws(() => normalizeUpdateFeedUrl('gitee.com/foo'), /http 或 https/)
assert.equal(sanitizeProductKey('llamp-web'), 'llamp-web')
assert.equal(sanitizeProductKey('foo bar'), 'foo_bar')
assert.equal(compareFeedVersions('0.1.1', '0.1.0'), 1)
assert.equal(compareFeedVersions('0.1.0', '0.1.1'), -1)

async function main () {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'update-feed-'))
  const source = path.join(dir, 'win')
  await fsp.mkdir(source, { recursive: true })
  await fsp.writeFile(path.join(source, 'latest.yml'), 'version: 1.0.12\n')
  await fsp.writeFile(path.join(source, 'app.exe'), 'installer')
  assert.equal(readLatestYamlVersion(source), '1.0.12')
  assert.equal(readLatestYamlVersion(path.join(dir, 'missing')), '')
  const published = await publishLocalUpdate(source, { productKey: 'feed-test-app' })
  assert.equal(resolveLocalUpdateDirectory({ productKey: 'feed-test-app' }), published.directory)
  assert.equal(published.linked, false)
  const server = await startLocalUpdateServer(published.directory)
  const response = await new Promise((resolve, reject) => {
    http.get(`${server.url}latest.yml`, (res) => {
      const chunks = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    }).on('error', reject)
  })
  assert.equal(response.status, 200)
  assert.match(response.body, /1\.0\.12/)
  const stable = await new Promise((resolve, reject) => {
    http.get(`${server.url}stable.yml`, (res) => {
      const chunks = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    }).on('error', reject)
  })
  assert.equal(stable.status, 200)
  assert.match(stable.body, /1\.0\.12/)
  await new Promise((resolve) => server.server.close(resolve))

  const win = path.join(dir, 'platform')
  const oldBuild = path.join(win, '20260907-095112')
  const newBuild = path.join(win, '20260907-095632')
  await fsp.mkdir(oldBuild, { recursive: true })
  await fsp.mkdir(newBuild, { recursive: true })
  await fsp.writeFile(path.join(oldBuild, 'latest.yml'), 'version: 0.1.0\n')
  await fsp.writeFile(path.join(oldBuild, 'app.exe'), 'old')
  await fsp.writeFile(path.join(newBuild, 'latest.yml'), 'version: 0.1.1\n')
  await fsp.writeFile(path.join(newBuild, 'app.exe'), 'new')
  assert.equal(
    resolveLocalUpdateDirectory({ localUpdateDir: win, productKey: 'feed-test-app-empty' }),
    newBuild
  )
  const liveDir = await publishPlatformLiveFeed(newBuild)
  assert.equal(liveDir, win)
  assert.equal(readLatestYamlVersion(win), '0.1.1')
  assert.equal(await fsp.readFile(path.join(win, 'app.exe'), 'utf8'), 'new')
  assert.equal(
    readLatestYamlVersion(resolveLocalUpdateDirectory({ localUpdateDir: win, productKey: 'feed-test-app-empty' })),
    '0.1.1'
  )

  await fsp.rm(getLocalUpdateDirectory('feed-test-app'), { recursive: true, force: true })
  await fsp.rm(dir, { recursive: true, force: true })
  console.log('update-feed.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
