import { image } from '../site.js'

// Reception has no picture yet, so it gets a drawing in the style of the logo.
function DeskDrawing({ label }) {
  return (
    <svg viewBox="0 0 800 600" role="img" aria-label={label} className="size-full bg-panel" preserveAspectRatio="xMidYMid slice" fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinejoin="round">
      <g opacity=".35">
        <path d="M0 470h800M400 240 0 60M400 240 800 60M400 470 40 600M400 470l360 130" />
      </g>
      <path fill="var(--color-panel)" d="M130 300h540v170H130z" />
      <path fill="var(--color-brand)" fillOpacity=".9" d="M110 282h580v18H110z" />
      <path fill="var(--color-panel)" d="M430 236h210v46H430z" />
      <path d="M430 300v170M640 300v170M150 318h260v134H150zM237 318v134M323 318v134M448 318h174v38H448zM448 366h174v38H448zM448 414h174v38H448zM515 337h40M515 385h40M515 433h40" />
      <path d="M205 282v-14h70v14M190 200h100v62H190zM240 262v6" />
    </svg>
  )
}

export default function Picture({ product, sizes = '100vw', eager = false, className = '' }) {
  if (!product.picture) return <DeskDrawing label={product.alt} />
  return (
    <img
      src={image(product.picture)}
      srcSet={product.small ? `${image(`${product.picture}-small`)} 960w, ${image(product.picture)} 1920w` : undefined}
      sizes={product.small ? sizes : undefined}
      alt={product.alt}
      loading={eager ? 'eager' : 'lazy'}
      className={`size-full object-cover ${className}`}
    />
  )
}
