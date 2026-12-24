import { lazy, Suspense } from 'react'
import Hero from './hero/Hero.jsx'

// Dev server only. To show it in a production build too, set VITE_DEVTOOLS=true in .env
const showDevTools = import.meta.env.DEV || import.meta.env.VITE_DEVTOOLS === 'true'
const DevTools = showDevTools ? lazy(() => import('./devtools/DevTools.jsx')) : null

export default function App() {
  return (
    <>
      <main>
        <Hero />
        {/* Add the next home page sections here */}
      </main>
      {DevTools && (
        <Suspense fallback={null}>
          <DevTools />
        </Suspense>
      )}
    </>
  )
}
