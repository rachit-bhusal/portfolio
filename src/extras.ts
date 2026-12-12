import { studies, profile } from './profile'
import { sections } from './ui'
import { demo } from './lab'

const safe = (s: string) => encodeURIComponent(s)
export function setup(root: HTMLElement, id: string, visit: (id: string) => void) {
  const form = root.querySelector<HTMLFormElement>('#contact')
  if (form) {
    const output = form.querySelector('output')!,
      send = form.querySelector('button')!
    let live = false
    if (import.meta.env.VITE_CONTACT_API === 'true') {
      live = true
      send.lastChild!.textContent = 'Send message'
    }
    form.onsubmit = async (e) => {
      e.preventDefault()
      const data = Object.fromEntries(new FormData(form)) as Record<string, string>
      if (data.website || !data.name.trim() || data.message.trim().length < 10) {
        output.textContent = 'Please include your name and at least 10 characters in your message.'
        return
      }
      const link = document.createElement('a')
      link.href =
        'mailto:' +
        profile.email +
        '?subject=' +
        safe('Portfolio inquiry from ' + data.name) +
        '&body=' +
        safe(data.message + '\n\n' + data.name + '\n' + data.email)
      link.textContent = 'Open email app ↗'
      if (!live) {
        output.replaceChildren('Draft ready. Send it from your email app. ', link)
        return
      }
      send.disabled = true
      output.textContent = 'Sending…'
      try {
        const result = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          signal: AbortSignal.timeout(12000),
        })
        if (!result.ok || !(await result.json()).ok) throw Error()
        output.textContent = 'Message sent. Thank you for getting in touch.'
        form.reset()
      } catch {
        output.replaceChildren('Delivery could not be confirmed. ', link)
      } finally {
        send.disabled = false
      }
    }
  }
  if (id === 'cv') {
    const box = root.querySelector<HTMLElement>('.viewer')!
    import('./viewer')
      .then((m) => m.viewer(box))
      .catch(() => {
        box.textContent = 'Preview unavailable. Use the download links above.'
      })
  }
  if (id === 'terminal') {
    const shell = root.querySelector<HTMLFormElement>('#shell')!,
      log = root.querySelector('pre')!
    shell.onsubmit = (e) => {
      e.preventDefault()
      const cmd = String(new FormData(shell).get('command')).trim().toLowerCase()
      shell.reset()
      const action = cmd === 'papers' ? 'research' : cmd === 'resume' ? 'cv' : cmd
      if (cmd === 'clear') log.textContent = ''
      else if ([...sections, 'namaste'].includes(action)) visit(action)
      else
        log.textContent +=
          '\n〉' +
          cmd +
          '\n' +
          (cmd === 'help'
            ? 'about education experience research papers skills leadership contact resume namaste clear'
            : 'Unknown command. Type help.')
    }
  }
  const el = root.querySelector<HTMLElement>('[data-study]')
  if (el) demo(el, el.dataset.study!)
  const cite = root.querySelector<HTMLButtonElement>('.cite')
  if (cite) {
    const p = studies.find((p) => 'research/' + p.slug === id)!
    const bib = `@inproceedings{${p.slug.replaceAll('-', '')}2026,
  title = {{${p.title}}},
  author = {${p.authors!.split(', ').join(' and ')}},
  booktitle = {IEEE UEMCON},
  year = {2026},
  doi = {${p.doi}}
}`
    cite.onclick = async () => {
      try {
        await navigator.clipboard.writeText(bib)
        cite.textContent = 'Copied'
      } catch {
        const text = document.createElement('pre')
        text.textContent = bib
        cite.replaceWith(text)
      }
    }
  }
}
