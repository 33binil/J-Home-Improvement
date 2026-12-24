import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/montserrat'
import './index.css'
import App from './App.jsx'

// Each page has its own .html file, which names the page here. Only that page's code is downloaded.
const PAGES = {
  home: () => import('./pages/Home.jsx'),
  shop: () => import('./pages/Shop.jsx'),
  product: () => import('./pages/Product.jsx'),
  cart: () => import('./pages/Cart.jsx'),
  order: () => import('./pages/Order.jsx'),
  services: () => import('./pages/Services.jsx'),
  renovations: () => import('./pages/Renovations.jsx'),
  about: () => import('./pages/About.jsx'),
  contact: () => import('./pages/Contact.jsx'),
  notfound: () => import('./pages/NotFound.jsx'),
}

const root = document.getElementById('root')
const { page: id, item } = root.dataset
const { default: Page } = await PAGES[id]()

createRoot(root).render(
  <StrictMode>
    <App id={id} item={item} Page={Page} />
  </StrictMode>,
)

// The content did not exist yet when the browser looked for the #part of the address.
const target = window.location.hash.length > 1 && window.location.hash.slice(1)
if (target) requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView())
