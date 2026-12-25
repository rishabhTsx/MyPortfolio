const url = new URL(process.env.SITE_URL || 'https://rishabhtripathiportfolio.vercel.app')
if (url.protocol !== 'https:' || url.href !== url.origin + '/') {
  throw new Error('SITE_URL must be an HTTPS origin without a path')
}
export const origin = url.origin

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export function head(page, profile, social, cases) {
  const home = page.path === '/'
  const url = origin + page.path
  const image = origin + social
  const project = page.path.startsWith('/projects/') && page.project
  const alt = project?.alt || 'Portrait of ' + profile.name + ', full-stack developer'
  const title = home ? page.title : page.title + ' | ' + profile.name
  const author = {
    '@type': 'Person', '@id': origin + '/#person', name: profile.name,
    url: origin + '/', jobTitle: 'Full-Stack Developer',
    image: origin + profile.portrait,
    address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
    sameAs: [profile.github, profile.linkedin],
    knowsAbout: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB'],
  }
  const article = !!page.sections
  const entity = {
    '@type': home ? 'ProfilePage' : article ? 'TechArticle' : 'CollectionPage',
    '@id': url + '#page', url, name: title, description: page.description, image,
    inLanguage: 'en', author: { '@id': author['@id'] },
    ...(article && { headline: page.heading }),
    ...(home && { mainEntity: { '@id': author['@id'] },
      hasPart: cases.map(p => ({ '@type': 'TechArticle', name: p.heading, url: origin + p.path })) }),
    ...(project && { about: { '@type': 'SoftwareSourceCode', name: project.name,
      codeRepository: profile.github + '/' + project.repo, url: project.live, keywords: project.stack } }),
  }
  const data = { '@context': 'https://schema.org', '@graph': [author, entity] }
  const tags = {
    description: page.description, author: profile.name, robots: 'max-image-preview:large',
    'og:type': article ? 'article' : 'website', 'og:site_name': profile.name, 'og:locale': 'en_IN',
    'og:title': title, 'og:description': page.description, 'og:url': url, 'og:image': image,
    'og:image:secure_url': image, 'og:image:type': 'image/jpeg',
    'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': alt,
    'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': page.description,
    'twitter:image': image, 'twitter:image:alt': alt,
  }
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + url + '" />',
    ...Object.entries(tags).map(([name, value]) =>
      '<meta ' + (name.startsWith('og:') ? 'property' : 'name') + '="' + name + '" content="' + escape(value) + '" />'),
    '<script type="application/ld+json">' + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>',
  ].join('\n    ')
}
