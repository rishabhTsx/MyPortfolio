import { calendar } from '../scripts/contributions.mjs'
import fallback from '../src/data/github.json' with { type: 'json' }

export default async function contributions(request, response) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (request.method !== 'GET') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET')
    return response.end()
  }
  try {
    const data = await calendar()
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=900, stale-while-revalidate=60')
    response.end(JSON.stringify(data))
  } catch {
    response.setHeader('Cache-Control', 'no-store')
    response.end(JSON.stringify({ ...fallback, offline: true }))
  }
}
