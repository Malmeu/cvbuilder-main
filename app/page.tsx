import Link from 'next/link'
import {
  ArrowRight,
  Check,
  FileText,
  MapPin,
  PenLine,
  Palette,
  Download,
  MessageSquare,
  Languages,
} from 'lucide-react'

const formats = [
  {
    title: 'CV Classique',
    description: 'Une mise en page sobre, adaptée à la plupart des secteurs et des marchés.',
    href: '/builder',
    icon: FileText,
    points: ['Photo de profil facultative', 'Plusieurs palettes de couleurs', 'Export PDF'],
  },
  {
    title: 'CV Canadien',
    description: 'Un format conforme aux attentes des recruteurs au Canada.',
    href: '/canadian-builder',
    icon: MapPin,
    points: ['Sans photo, selon les usages canadiens', 'Version française ou anglaise', 'Export PDF'],
  },
  {
    title: 'CV Européen',
    description: 'Les rubriques du format Europass, attendues dans l’Union européenne.',
    href: '/cv-europeen',
    icon: Languages,
    points: ['Grille des langues A1 à C2 (CECRL)', 'Niveau de diplôme CEC et permis de conduire', 'Version française ou anglaise'],
  },
]

const steps = [
  {
    icon: PenLine,
    title: 'Renseignez votre parcours',
    text: 'Expériences, formations, compétences : un formulaire guidé, section par section.',
  },
  {
    icon: Palette,
    title: 'Choisissez la présentation',
    text: 'Choisissez vos couleurs. L’aperçu se met à jour au fil de la saisie.',
  },
  {
    icon: Download,
    title: 'Téléchargez en PDF',
    text: 'Un fichier propre, prêt à être joint à vos candidatures.',
  },
]

const tips = [
  {
    title: 'Restez concis',
    text: 'Une à deux pages suffisent. Gardez uniquement ce qui sert le poste visé.',
  },
  {
    title: 'Adaptez chaque envoi',
    text: 'Mettez en avant les compétences et les résultats qui correspondent à l’offre.',
  },
  {
    title: 'Reprenez les mots-clés',
    text: 'Utilisez le vocabulaire de l’annonce pour passer les filtres automatiques.',
  },
]

function CvMockup() {
  return (
    <div className="relative isolate mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-brand-50" aria-hidden />
      <div className="rounded-xl border border-base-300 bg-base-100 p-8 shadow-soft" aria-hidden>
        <div className="flex items-start justify-between gap-6 border-b border-base-300 pb-6">
          <div className="space-y-2">
            <div className="h-4 w-40 rounded bg-base-content/80" />
            <div className="h-2.5 w-28 rounded bg-primary/70" />
          </div>
          <div className="space-y-1.5 text-right">
            <div className="ml-auto h-2 w-24 rounded bg-base-300" />
            <div className="ml-auto h-2 w-20 rounded bg-base-300" />
            <div className="ml-auto h-2 w-16 rounded bg-base-300" />
          </div>
        </div>

        {['Expérience', 'Formation'].map((section, s) => (
          <div key={section} className="mt-6">
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
              {section}
            </div>
            {[0, 1].slice(0, s === 0 ? 2 : 1).map((i) => (
              <div key={i} className="mb-4 space-y-2">
                <div className="flex justify-between">
                  <div className="h-2.5 w-36 rounded bg-base-content/70" />
                  <div className="h-2 w-14 rounded bg-base-300" />
                </div>
                <div className="h-2 w-full rounded bg-base-200" />
                <div className="h-2 w-11/12 rounded bg-base-200" />
                <div className="h-2 w-3/4 rounded bg-base-200" />
              </div>
            ))}
          </div>
        ))}

        <div className="mt-6">
          <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            Compétences
          </div>
          <div className="flex flex-wrap gap-2">
            {[14, 20, 12, 16, 10].map((w, i) => (
              <div key={i} className="h-5 rounded-full bg-brand-50" style={{ width: `${w * 4}px` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="bg-base-100">
      {/* Hero */}
      <section className="border-b border-base-300/70">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:py-28">
          <div>
            <p className="text-sm font-medium text-primary">Créateur de CV gratuit</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-base-content sm:text-5xl lg:text-[3.4rem]">
              Un CV clair et professionnel, prêt à être envoyé.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-base-content/65">
              Remplissez votre parcours, choisissez une mise en page soignée
              et téléchargez votre CV en PDF, au format classique ou canadien.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/builder"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-content transition-colors hover:bg-brand-800"
              >
                Créer mon CV
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/canadian-builder"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-base-300 px-6 py-3 text-sm font-medium text-base-content transition-colors hover:border-base-content/30 hover:bg-base-200"
              >
                Format canadien
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-base-content/60">
              {['Gratuit', 'Export PDF', 'Aperçu en temps réel'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden sm:block">
            <CvMockup />
          </div>
        </div>
      </section>

      {/* Formats */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Trois formats, selon votre marché</h2>
            <p className="mt-4 text-base-content/65">
              Les attentes ne sont pas les mêmes partout. Choisissez le format qui correspond
              aux recruteurs que vous visez.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {formats.map((format) => (
              <Link
                key={format.href}
                href={format.href}
                className="group flex flex-col rounded-xl border border-base-300 bg-base-100 p-8 transition-all hover:border-primary/40 hover:shadow-soft"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-primary">
                  <format.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-xl font-semibold">{format.title}</h3>
                <p className="mt-2 text-base-content/65">{format.description}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-base-content/75">
                  {format.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {point}
                    </li>
                  ))}
                </ul>
                <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                  Commencer
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Étapes */}
      <section className="border-y border-base-300/70 bg-base-200/60 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight">Trois étapes, quelques minutes</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step.title}>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-primary">0{index + 1}</span>
                  <span className="h-px flex-1 bg-base-300" />
                  <step.icon className="h-5 w-5 text-base-content/40" />
                </div>
                <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-base-content/65">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visa */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 rounded-2xl bg-secondary px-8 py-12 text-secondary-content md:grid-cols-[1.4fr_1fr] md:px-14 md:py-16">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10">
                <MessageSquare className="h-5 w-5" />
              </div>
              <h2 className="mt-6 text-3xl font-semibold tracking-tight">
                Préparez votre entretien de visa étudiant
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-white/70">
                Entraînez-vous avec un simulateur qui pose les questions d’un agent consulaire
                et vous aide à formuler des réponses claires et cohérentes.
              </p>
            </div>
            <div className="md:text-right">
              <Link
                href="/visa-interview"
                className="group inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-medium text-secondary transition-colors hover:bg-white/90"
              >
                Lancer une simulation
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Conseils */}
      <section className="pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="text-3xl font-semibold tracking-tight">Conseils pour un bon CV</h2>
            <Link href="/guides/cv-canadien" className="text-sm font-medium text-primary hover:underline">
              Lire le guide du CV canadien
            </Link>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-base-300 bg-base-300 md:grid-cols-3">
            {tips.map((tip) => (
              <div key={tip.title} className="bg-base-100 p-8">
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/65">{tip.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appel final */}
      <section className="border-t border-base-300/70 py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Prêt à commencer ?</h2>
          <p className="mt-4 text-base-content/65">
            Votre CV est prêt en quelques minutes. Gratuitement.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/builder"
              className="group inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-content transition-colors hover:bg-brand-800"
            >
              Créer mon CV
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <p className="mt-10 text-sm text-base-content/50">
            CV Diali est un projet indépendant et gratuit.{' '}
            <Link href="/boite-a-idees" className="underline underline-offset-4 hover:text-base-content">
              Proposer une idée
            </Link>{' '}
            ·{' '}
            <Link href="/donate" className="underline underline-offset-4 hover:text-base-content">
              Soutenir le projet
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
