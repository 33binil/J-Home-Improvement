export const wrap = 'mx-auto w-full max-w-[84rem] px-6 sm:px-10'
export const button =
  'inline-flex min-h-12 items-center justify-center rounded-sm bg-brand px-6 py-3 font-semibold text-black transition-colors hover:bg-white'
export const textLink = 'font-semibold underline decoration-brand decoration-2 underline-offset-[6px] transition-colors hover:text-brand'

// The film's title style: a purple rule, a light line, then a bold one.
export function Title({ as: Tag = 'h2', light, bold, size = 'md', className = '' }) {
  const sizes = {
    lg: 'text-[clamp(2.25rem,6.4vw,5rem)] leading-[1.05]',
    md: 'text-[clamp(1.875rem,4vw,3.25rem)] leading-[1.1]',
    sm: 'text-[clamp(1.5rem,2.6vw,2.125rem)] leading-[1.15]',
  }
  return (
    <Tag className={`border-l-[3px] border-brand pl-4 font-light text-balance sm:pl-5 ${sizes[size]} ${className}`}>
      {light && <span className="block">{light} </span>}
      <span className="block font-bold">{bold}</span>
    </Tag>
  )
}
