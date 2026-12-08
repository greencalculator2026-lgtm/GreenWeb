import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const clientDir = new URL('../.output/public/_nuxt/', import.meta.url)
const expectedRoutes = [
  '/api/v1/system/capabilities',
  '/api/v1/system/reports',
  '/api/v1/system/reports/{reportId}',
  '/api/v1/system/reports/{reportId}/export',
  '/api/v1/system/jobs/{jobId}',
  '/api/v2/operations/tasks/{jobId}/approve',
]

const files = (await readdir(clientDir)).filter((file) => file.endsWith('.js'))
const chunks = await Promise.all(
  files.map(async (file) => readFile(join(clientDir.pathname, file), 'utf8')),
)
const bundle = chunks.join('\n')
const missing = expectedRoutes.filter((route) => !bundle.includes(route))

if (missing.length > 0) {
  console.error(`Operations contract missing from client bundle: ${missing.join(', ')}`)
  process.exitCode = 1
} else {
  console.log(`Verified ${expectedRoutes.length} operations contract routes in client bundle.`)
}
