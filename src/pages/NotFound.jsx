import { PageHead } from '../layout/Layout.jsx'
import { textLink } from '../layout/parts.jsx'
import { page } from '../site.js'

export default function NotFound() {
  return (
    <PageHead light="This page" bold="does not exist">
      <a href={page()} className={textLink}>
        Go to the home page
      </a>
    </PageHead>
  )
}
