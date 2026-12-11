'use client'

/**
 * Analyseur de CV : import PDF / Word ou texte collé, analyse locale,
 * score détaillé, recommandations et comparaison avec une offre d'emploi.
 */
import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ClipboardPaste, FileUp, Loader2, RefreshCcw, Search, Target, X } from 'lucide-react'
import { useTr } from '@/lib/i18n/useTr'
import { analyzeCv, type CvReport } from './cvAnalyzer'
import { ScoreRing, ui } from '../shared'

const ease = [0.22, 1, 0.36, 1] as const

export default function CvAnalyzerTool() {
  const tr = useTr()
  const [source, setSource] = useState<'file' | 'text'>('file')
  const [cvText, setCvText] = useState('')
  const [fileName, setFileName] = useState('')
  const [offer, setOffer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState<CvReport | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const readFile = useCallback(
    async (file: File) => {
      setError('')
      setLoading(true)
      setFileName(file.name)
      try {
        const body = new FormData()
        body.append('file', file)
        const res = await fetch('/api/extract-cv', { method: 'POST', body })
        const data = await res.json()
        if (!res.ok) {
          setError(
            data.error === 'unsupported'
              ? tr('Format non pris en charge : utilisez un PDF, un fichier Word (.docx) ou collez le texte.')
              : data.error === 'too-large'
                ? tr('Fichier trop volumineux (8 Mo maximum).')
                : data.error === 'empty'
                  ? tr('Aucun texte trouvé : votre CV est peut-être une image scannée, illisible par les logiciels de recrutement.')
                  : tr('Impossible de lire ce fichier. Essayez de coller le texte de votre CV.'),
          )
          setCvText('')
        } else setCvText(data.text)
      } catch {
        setError(tr('Impossible de lire ce fichier. Essayez de coller le texte de votre CV.'))
      } finally {
        setLoading(false)
      }
    },
    [tr],
  )

  const run = () => {
    setReport(analyzeCv(cvText, offer))
    setTimeout(() => document.getElementById('cv-rapport')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }
  const reset = () => {
    setReport(null)
    setCvText('')
    setFileName('')
    setOffer('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mb-10 text-center text-lg text-base-content/65">
        {tr('Importez votre CV : il est analysé comme le ferait un recruteur et un logiciel de recrutement (ATS). Ajoutez une offre d’emploi pour vérifier les mots-clés.')}
      </p>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className={ui.card}>
        <div className="mb-5 inline-flex rounded-lg bg-base-200 p-1 text-sm">
          {(['file', 'text'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSource(s)}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-1.5 transition-colors ${source === s ? 'bg-base-100 shadow-sm' : 'text-base-content/60'}`}
            >
              {s === 'file' ? <FileUp className="h-4 w-4" /> : <ClipboardPaste className="h-4 w-4" />}
              {s === 'file' ? tr('Importer un fichier') : tr('Coller le texte')}
            </button>
          ))}
        </div>

        {source === 'file' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              const f = e.dataTransfer.files[0]
              if (f) readFile(f)
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragging ? 'border-primary bg-primary/5' : 'border-base-300 hover:border-primary/50'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) readFile(f)
                e.target.value = ''
              }}
            />
            {loading ? <Loader2 className="h-10 w-10 animate-spin text-primary" /> : <FileUp className="h-10 w-10 text-primary/60" />}
            <p className="mt-3 font-medium">{loading ? tr('Lecture du fichier…') : fileName && cvText ? fileName : tr('Glissez votre CV ici ou cliquez pour le choisir')}</p>
            <p className="mt-1 text-sm text-base-content/55">
              {cvText ? `${cvText.split(/\s+/).filter(Boolean).length} ${tr('mots extraits')}` : 'PDF, Word (.docx) · 8 Mo max'}
            </p>
          </div>
        ) : (
          <textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            rows={10}
            placeholder={tr('Collez ici le texte complet de votre CV…')}
            className={`${ui.input} leading-relaxed`}
          />
        )}

        {error && <p className="mt-3 rounded-lg bg-error/10 px-4 py-2.5 text-sm text-error">{error}</p>}

        <label className="mt-6 block">
          <span className={`${ui.label} flex items-center gap-1.5`}>
            <Target className="h-4 w-4 text-primary" /> {tr('Offre d’emploi visée (facultatif)')}
          </span>
          <textarea
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            rows={4}
            placeholder={tr('Collez l’annonce pour comparer ses mots-clés avec votre CV.')}
            className={`${ui.input} leading-relaxed`}
          />
        </label>

        <button className={`${ui.primaryBtn} mt-6 w-full`} disabled={cvText.trim().length < 30 || loading} onClick={run}>
          <Search className="h-4 w-4" /> {tr('Analyser mon CV')}
        </button>
        <p className="mt-3 text-center text-xs text-base-content/50">{tr('Votre CV n’est ni conservé ni partagé.')}</p>
      </motion.div>

      <AnimatePresence>{report && <ReportView key={report.score + report.stats.words} report={report} onReset={reset} />}</AnimatePresence>
    </div>
  )
}

function ReportView({ report, onReset }: { report: CvReport; onReset: () => void }) {
  const tr = useTr()
  const issues = report.findings.filter((f) => !f.ok)
  const good = report.findings.filter((f) => f.ok)

  return (
    <motion.div id="cv-rapport" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }} className="mt-10 scroll-mt-24 space-y-6">
      <div className={ui.card}>
        <div className="flex flex-col items-center gap-8 sm:flex-row">
          <ScoreRing value={report.score} max={100} />
          <div className="w-full flex-1">
            <p className="text-lg font-semibold">{tr(report.verdict)}</p>
            <div className="mt-4 space-y-3">
              {report.categories.map((c, i) => (
                <div key={c.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{tr(c.label)}</span>
                    <span className="tabular-nums text-base-content/60">{c.score} / 100</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-base-300">
                    <motion.div
                      className={`h-full ${c.score >= 70 ? 'bg-success' : c.score >= 45 ? 'bg-warning' : 'bg-error'}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${c.score}%` }}
                      transition={{ delay: 0.15 * i, duration: 0.9, ease }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            [report.stats.words, tr('mots')],
            [report.stats.actionVerbs, tr('verbes d’action')],
            [report.stats.figures, tr('résultats chiffrés')],
            [report.stats.years, tr('dates')],
          ].map(([v, l]) => (
            <div key={String(l)} className="rounded-xl bg-base-200/70 p-3 text-center">
              <p className="text-2xl font-semibold tabular-nums">{v}</p>
              <p className="text-xs text-base-content/60">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {issues.length > 0 && (
        <div className={ui.card}>
          <h3 className="text-lg font-semibold">{tr('Recommandations prioritaires')}</h3>
          <ol className="mt-4 space-y-4">
            {issues.map((f, i) => (
              <motion.li
                key={f.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i }}
                className="flex gap-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-error/10 text-xs font-semibold text-error">{i + 1}</span>
                <div>
                  <p className="font-medium">{tr(f.title)}</p>
                  <p className="mt-0.5 text-sm text-base-content/65">{tr(f.detail)}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      )}

      {report.keywords && (
        <div className={ui.card}>
          <h3 className="text-lg font-semibold">
            {tr('Mots-clés de l’offre')} · {report.keywords.rate} %
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {report.keywords.matched.map((k) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full bg-success/15 px-3 py-1 text-sm text-success">
                <Check className="h-3.5 w-3.5" /> {k}
              </span>
            ))}
            {report.keywords.missing.map((k) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full bg-base-200 px-3 py-1 text-sm text-base-content/60">
                <X className="h-3.5 w-3.5" /> {k}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-base-content/60">{tr('Ajoutez les mots-clés manquants seulement s’ils correspondent vraiment à votre expérience.')}</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className={ui.card}>
          <h3 className="font-semibold">{tr('Rubriques détectées')}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {report.sections.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                {s.found ? <Check className="h-4 w-4 text-success" /> : <X className="h-4 w-4 text-base-content/30" />}
                <span className={s.found ? '' : 'text-base-content/50'}>{tr(s.label)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={ui.card}>
          <h3 className="font-semibold">{tr('Points forts')}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {good.length === 0 && <li className="text-base-content/50">—</li>}
            {good.map((f) => (
              <li key={f.title} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {tr(f.title)}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="text-center">
        <button className={ui.ghostBtn} onClick={onReset}>
          <RefreshCcw className="h-4 w-4" /> {tr('Analyser un autre CV')}
        </button>
      </div>
    </motion.div>
  )
}
