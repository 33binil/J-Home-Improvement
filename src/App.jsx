import { lazy, Suspense } from 'react'
import Layout from './layout/Layout.jsx'

// Dev server only. To show it in a production build too, set VITE_DEVTOOLS=true in .env
const showDevTools = import.meta.env.DEV || import.meta.env.VITE_DEVTOOLS === 'true'
const DevTools = showDevTools ? lazy(() => import('./devtools/DevTools.jsx')) : null

export default function App({ id, item, Page }) {
  return (
    <>
      <Layout current={id}>
        <Page item={item} />
      </Layout>
      {DevTools && id === 'home' && (
        <Suspense fallback={null}>
          <DevTools />
        </Suspense>
      )}
    </>
  )
}
