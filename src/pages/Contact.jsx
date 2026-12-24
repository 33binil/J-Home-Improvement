import { useState } from 'react'
import { PageHead } from '../layout/Layout.jsx'
import { button, Title, wrap } from '../layout/parts.jsx'
import { connected, sendQuote } from '../shop/api.js'
import { COMPANY } from '../site.js'

const TYPES = ['Dental clinic cabinetry', 'Replacing existing cabinetry', 'Countertops or millwork', 'Kitchen or bathroom', 'Basement', 'Renovation or repair', 'Something else']
const field = 'mt-2 block w-full rounded-sm border border-white/45 bg-ink px-4 py-3 text-base text-white focus:border-brand'

const about = new URLSearchParams(window.location.search).get('about')?.slice(0, 100)

const NOTES = {
  sent: 'Thank you. Your request is with us and we will get back to you.',
  failed: `That did not go through. Try again, or write to ${COMPANY.email}.`,
  opened: `Your email app should now be open with the message ready to send. If it did not open, write to ${COMPANY.email}.`,
}

export default function Contact() {
  const [state, setState] = useState('') // sending, sent, failed, or opened (the email app)

  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (connected) {
      setState('sending')
      try {
        await sendQuote(data)
        form.reset()
        setState('sent')
      } catch {
        setState('failed')
      }
      return
    }
    // Before Supabase is connected the form writes the email and the visitor sends it.
    const body = [data.message, '', `Name: ${data.name}`]
    if (data.phone) body.push(`Phone: ${data.phone}`)
    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(`Quote request: ${data.type}`)}&body=${encodeURIComponent(body.join('\r\n'))}`
    setState('opened')
  }

  return (
    <>
      <PageHead light="Request" bold="a quote">
        Tell us about the room and what you need. A phone call works just as well.
      </PageHead>
      <div className={`${wrap} grid gap-16 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-24`}>
        <section className="flex flex-col gap-8">
          <Title light="Call or" bold="write" size="sm" />
          <div>
            <p className="text-white/70">Phone</p>
            <a href={COMPANY.phoneLink} className="mt-1 inline-block py-1 text-2xl font-semibold tabular-nums hover:text-brand">
              {COMPANY.phone}
            </a>
          </div>
          <div>
            <p className="text-white/70">Email</p>
            <a href={`mailto:${COMPANY.email}`} className="mt-1 inline-block py-1 text-lg font-semibold break-all hover:text-brand sm:text-2xl">
              {COMPANY.email}
            </a>
          </div>
        </section>
        <form onSubmit={submit} className="flex flex-col gap-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <label>
              Name
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" className={field} />
            </label>
            <label className="sm:col-span-2">
              Phone (optional)
              <input name="phone" type="tel" autoComplete="tel" className={field} />
            </label>
          </div>
          <label>
            Type of project
            <select name="type" className={`${field} min-h-12`}>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            What do you need?
            <textarea name="message" required rows="6" maxLength="5000" defaultValue={about && `I would like a price for: ${about}\n`} className={field} />
          </label>
          <div className="flex flex-col items-start gap-4">
            <button disabled={state === 'sending'} className={`${button} cursor-pointer disabled:opacity-60`}>{state === 'sending' ? 'Sending…' : 'Send request'}</button>
            <p role="status" className="max-w-[52ch] text-white/80">
              {NOTES[state] ?? (connected ? '' : 'This opens your email app with the message filled in, ready for you to send.')}
            </p>
          </div>
        </form>
      </div>
    </>
  )
}
