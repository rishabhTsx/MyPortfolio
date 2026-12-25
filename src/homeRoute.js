// These section URLs are rewritten to the portfolio document on Vercel.
const sections = new Set(['home', 'work', 'journey', 'about', 'photography', 'fitness', 'certificates', 'contact'])

export function homeSection(path) {
  if (path === '/' || path === '/index.html') return 'home'
  const section = path.slice(1).replace(/\/$/, '')
  return sections.has(section) ? section : null
}
