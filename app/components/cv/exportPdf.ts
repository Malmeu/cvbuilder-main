/**
 * Exporte les pages taille réelle (rendues par PaginatedCV dans .cv-export-root)
 * en un PDF A4, une image haute définition par page.
 */
export async function exportCvToPdf(fileName: string) {
  const pages = Array.from(document.querySelectorAll<HTMLElement>('.cv-export-root .cv-page'))
  if (pages.length === 0) throw new Error('Aucune page à exporter')

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ])

  await document.fonts?.ready
  await Promise.all(
    pages.flatMap((page) =>
      Array.from(page.querySelectorAll('img')).map((img) =>
        img.complete ? Promise.resolve() : new Promise((resolve) => {
          img.onload = img.onerror = () => resolve(null)
        })
      )
    )
  )

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
  const width = pdf.internal.pageSize.getWidth()
  const height = pdf.internal.pageSize.getHeight()

  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], {
      scale: 2.5,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    })
    if (i > 0) pdf.addPage()
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, width, height, undefined, 'FAST')
  }

  pdf.save(fileName)
}

export function slugifyFileName(name: string) {
  const base = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return `CV_${base || 'Diali'}.pdf`
}
