import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { file } from './ui'
GlobalWorkerOptions.workerSrc = worker
export function viewer(box: HTMLElement, source = file) {
  const pdf = box.querySelector<HTMLElement>('#pdf,.pages')!,
    scale = box.querySelector('span')!
  let zoom = 1,
    task: ReturnType<typeof getDocument> | undefined,
    version = 0
  let current = 1,
    total = 1
  const url = () => source
  async function refresh() {
    const n = ++version
    scale.textContent = Math.round(zoom * 100) + '%'
    try {
      if (!task) task = getDocument({ url: url() })
      const doc = await task.promise
      total = doc.numPages
      const output = box.querySelector('output')
      if (output) output.textContent = current + ' / ' + total
      const pages: HTMLCanvasElement[] = []
      for (let i = current; i <= (output ? current : doc.numPages); i++) {
        if (n !== version || !box.isConnected) return
        const page = await doc.getPage(i),
          canvas = document.createElement('canvas')
        const width = Math.max(260, Math.min(810, pdf.clientWidth - 32)) * zoom
        const viewport = page.getViewport({
          scale: (width * Math.min(devicePixelRatio + 0.5, 2)) / page.getViewport({ scale: 1 }).width,
        })
        canvas.width = viewport.width
        canvas.height = viewport.height
        canvas.style.width = width + 'px'
        canvas.setAttribute('aria-label', (output ? 'Research' : 'CV') + ' page ' + i)
        await page.render({ canvas, viewport }).promise
        pages.push(canvas)
      }
      if (n === version) pdf.replaceChildren(...pages)
    } catch {
      if (n === version) pdf.innerHTML = '<a href="' + url() + '">Open PDF directly ↗</a>'
    }
  }
  box.onclick = async (e) => {
    const a = (e.target as Element).closest('button')?.dataset.action
    if (a === 'prev' || a === 'next') {
      current = Math.max(1, Math.min(total, current + (a === 'next' ? 1 : -1)))
      pdf.scrollTo(0, 0)
      void refresh()
    } else if (a === 'print') {
      const frame = document.createElement('iframe')
      if (!pdf.querySelector('canvas')) {
        window.open(url(), '_blank', 'noopener')
        return
      }
      frame.title = 'Print preview'
      frame.style.cssText = 'position:fixed;left:-200vw;width:8.5in;height:11in;border:0'
      box.append(frame)
      const doc = frame.contentDocument!,
        win = frame.contentWindow!
      doc.title = 'CV' + ' · Rachit Bhusal'
      doc.head.innerHTML =
        '<style>@page{size:letter;margin:0}body{margin:0}canvas{width:8.5in;height:11in;display:block;break-after:page}canvas:last-child{break-after:auto}</style>'
      for (const source of pdf.querySelectorAll('canvas')) {
        const copy = doc.createElement('canvas')
        copy.width = source.width
        copy.height = source.height
        copy.getContext('2d')!.drawImage(source, 0, 0)
        doc.body.append(copy)
      }
      win.onafterprint = () => frame.remove()
      win.focus()
      win.print()
    } else if (a === 'full') {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await box.requestFullscreen()
      else box.classList.toggle('big')
    } else if (a === 'plus' || a === 'minus') {
      zoom = Math.max(0.5, Math.min(2.5, zoom + (a === 'plus' ? 0.25 : -0.25)))
      void refresh()
    }
  }
  const observer = new ResizeObserver(() => {
    if (pdf.clientWidth) void refresh()
  })
  observer.observe(box)
  const cleanup = new MutationObserver(() => {
    if (!box.isConnected || box.closest('dialog:not([open])')) {
      observer.disconnect()
      cleanup.disconnect()
      version++
      void task?.destroy()
    }
  })
  cleanup.observe(document.body, {
    childList: true,
    attributes: true,
    attributeFilter: ['open'],
    subtree: true,
  })
}
