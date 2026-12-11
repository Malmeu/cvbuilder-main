import { NextResponse } from 'next/server'
import mammoth from 'mammoth'

/**
 * Extraction du texte d'un CV (PDF ou Word) pour l'analyseur de CV.
 * Tout se fait sur le serveur du site, sans service externe payant.
 * Le fichier n'est ni stocké ni transmis.
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_FILE_SIZE = 8 * 1024 * 1024

async function extractPdf(buffer: Buffer): Promise<string> {
  // Import direct du module : l'entrée principale de pdf-parse lit un fichier de test au chargement.
  const pdfParse = require('pdf-parse/lib/pdf-parse.js') as (b: Buffer, o?: object) => Promise<{ text: string }>
  const data = await pdfParse(buffer, { max: 10 })
  return data.text
}

export async function POST(request: Request) {
  try {
    const form = await request.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'missing-file' }, { status: 400 })
    if (file.size > MAX_FILE_SIZE) return NextResponse.json({ error: 'too-large' }, { status: 413 })

    const name = file.name.toLowerCase()
    const buffer = Buffer.from(await file.arrayBuffer())
    let text = ''
    if (file.type === 'application/pdf' || name.endsWith('.pdf')) text = await extractPdf(buffer)
    else if (name.endsWith('.docx')) text = (await mammoth.extractRawText({ buffer })).value
    else if (name.endsWith('.txt')) text = buffer.toString('utf8')
    else return NextResponse.json({ error: 'unsupported' }, { status: 415 })

    text = text.replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 422 })
    return NextResponse.json({ text })
  } catch (error) {
    console.error('extract-cv', error)
    return NextResponse.json({ error: 'failed' }, { status: 500 })
  }
}
