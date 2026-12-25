import { projects } from './projects'
import { studies } from './studies'

export const notes = [
  {
    path: '/notes/react-route-refresh',
    title: 'Fixing React Router 404s on Refresh',
    heading: 'Why did my React route return 404 on refresh?',
    description: 'Rishabh Tripathi traces a refresh error in SkyMart and explains when to use a React Router fallback and when to serve a separate HTML page for each URL.',
    project: 'skymart',
    sections: [
      ['A link click and a refresh take different paths',
        'In SkyMart, the signup screen worked when I followed a link. Refreshing the same address failed. An internal navigation let React Router update the view. Refreshing asked the hosting service to find a page at that path before any JavaScript ran.'],
      ['How I check which layer failed',
        'I open the URL in a fresh tab and look at the first document request in the Network panel. A 404 on that request sends me to the host configuration. A 200 with the right document and an empty screen sends me to the application code. A 200 containing the wrong document can be a rewrite that matches too many paths.',
        'For SkyMart, a single-page application, a fallback to the entry document lets React Router handle the shop and sign-in routes. I still check that a missing image or script returns a real error. A browser cannot use a page of HTML as a missing JavaScript file.'],
      ['Why this portfolio works differently',
        'Each portfolio case study has its own document at build time. A direct request should return that project’s title, heading and text. My quickest check is to disable JavaScript, open the project in a new tab and follow the link back to the writing index.'],
    ],
  },
  {
    path: '/notes/threejs-loading',
    title: 'Loading Three.js on Slow Connections',
    heading: 'How I load a Three.js hero on a slow connection',
    description: 'Rishabh Tripathi describes how a static WebP, viewport detection and on-demand rendering keep a Three.js portfolio hero usable on slower connections.',
    project: null,
    sections: [
      ['Start with the first frame',
        'The smiling computer on my homepage is visible before the 3D code arrives. I render a still from the scene and ship it as a WebP with the same proportions as the canvas. The browser can reserve its space while the rest of the page loads.'],
      ['When to request the scene',
        'The application checks whether the hero is in view. Once it is, I schedule the scene setup during idle time and import the Three.js interaction code separately. The poster remains in place until the first render is ready.',
        'On touch-first devices, on connections reporting 3G or slower, or with data saving enabled, a button lets visitors choose whether to download the model. Where supported, a worker builds and renders the scene so that scrolling stays responsive. Pausing motion brings back the still image.'],
      ['When to stop drawing',
        'Dragging changes the target rotation. I request frames until the model catches up, then let it rest. A blink or a resize can request another draw. A visibility observer keeps the scene from drawing behind the rest of the portfolio as someone scrolls into the project list.',
        'To check this behaviour, I start with an empty cache, throttle the connection and inspect the network requests. I also open the page directly at the gallery to see whether the hero tries to load while I am several screens away.'],
    ],
  },
]

export const cases = projects.map(project => ({
  ...studies[project.slug], project, path: '/projects/' + project.slug, heading: project.name,
}))
export const index = {
  path: '/notes',
  title: 'Technical Notes on React and Three.js',
  heading: 'Technical notes',
  description: 'Read Rishabh Tripathi’s frontend development notes on React routing, static HTML, loading Three.js on slow networks and testing browser performance.',
}

export const pages = [index, ...notes, ...cases]
