import React from 'react'
import type { TemplateId } from './types'

export type ThumbnailId = TemplateId | 'ca-bicolonne' | 'eu-classique' | 'eu-moderne'

const Line = ({ w, c = '#d1d5db', h = 3, className = '' }: { w: string; c?: string; h?: number; className?: string }) => (
  <div className={`rounded-full ${className}`} style={{ width: w, height: h, background: c }} />
)

const Lines = ({ n = 3, c }: { n?: number; c?: string }) => (
  <div className="space-y-1">
    {Array.from({ length: n }).map((_, i) => (
      <Line key={i} w={i === n - 1 ? '70%' : '100%'} c={c ?? '#e5e7eb'} h={2} />
    ))}
  </div>
)

/** Vignette schématique d’un modèle, colorée avec l’accent choisi. */
export default function TemplateThumbnail({ id, accent }: { id: ThumbnailId; accent: string }) {
  const soft = `${accent}1a`
  const body = (
    <div className="space-y-2.5">
      <Line w="40%" c={accent} />
      <Lines n={3} />
      <Lines n={2} />
      <Line w="35%" c={accent} />
      <Lines n={3} />
    </div>
  )

  let content: React.ReactNode
  switch (id) {
    case 'moderne':
      content = (
        <div className="flex h-full">
          <div className="w-[34%] space-y-2 p-2" style={{ background: soft }}>
            <div className="mx-auto h-7 w-7 rounded-full" style={{ background: accent, opacity: 0.5 }} />
            <Lines n={3} c="#cbd5e1" />
            <Line w="50%" c={accent} />
            <Lines n={2} c="#cbd5e1" />
          </div>
          <div className="flex-1 space-y-2 p-2.5">
            <Line w="65%" c="#374151" h={5} />
            <Line w="45%" c={accent} />
            {body}
          </div>
        </div>
      )
      break
    case 'classique':
      content = (
        <div className="space-y-2 p-3">
          <div className="flex flex-col items-center gap-1">
            <Line w="55%" c="#374151" h={5} />
            <Line w="35%" c={accent} />
            <Line w="70%" c="#d1d5db" h={2} />
          </div>
          <div className="h-px" style={{ background: accent }} />
          {body}
        </div>
      )
      break
    case 'elegant':
      content = (
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 p-2.5" style={{ background: accent }}>
            <div className="h-6 w-6 rounded-full bg-white/60" />
            <div className="flex-1 space-y-1">
              <Line w="70%" c="#ffffff" h={4} />
              <Line w="45%" c="rgba(255,255,255,0.6)" h={2} />
            </div>
          </div>
          <div className="flex flex-1">
            <div className="flex-1 p-2.5">{body}</div>
            <div className="w-[32%] space-y-2 border-l border-gray-100 p-2">
              <Line w="60%" c={accent} />
              <Lines n={3} />
            </div>
          </div>
        </div>
      )
      break
    case 'ca-bicolonne':
      content = (
        <div className="flex h-full flex-col">
          <div className="space-y-1 p-2.5" style={{ background: accent }}>
            <Line w="55%" c="#ffffff" h={4} />
            <Line w="35%" c="rgba(255,255,255,0.6)" h={2} />
            <Line w="75%" c="rgba(255,255,255,0.45)" h={2} />
          </div>
          <div className="flex flex-1">
            <div className="flex-1 p-2.5">{body}</div>
            <div className="w-[30%] space-y-2 p-2" style={{ background: soft }}>
              <Line w="70%" c={accent} />
              <Lines n={3} c="#cbd5e1" />
              <Line w="60%" c={accent} />
              <Lines n={2} c="#cbd5e1" />
            </div>
          </div>
        </div>
      )
      break
    case 'eu-classique':
      content = (
        <div className="p-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex">
              <div className="flex w-[30%] flex-col items-end gap-1 border-r pr-1.5 pt-1.5" style={{ borderColor: soft }}>
                {i === 0 ? (
                  <div className="h-7 w-7 rounded-full" style={{ background: accent, opacity: 0.35 }} />
                ) : (
                  <Line w="80%" c={accent} h={2} />
                )}
              </div>
              <div className="flex-1 space-y-1 pb-2 pl-1.5 pt-1.5">
                {i === 0 ? <Line w="70%" c="#374151" h={5} /> : <Line w="55%" c="#4b5563" h={3} />}
                <Lines n={i === 0 ? 2 : 3} />
                {i === 2 && (
                  <div className="grid grid-cols-6 gap-px pt-0.5">
                    {Array.from({ length: 12 }).map((_, j) => (
                      <div key={j} className="h-1.5" style={{ background: soft }} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )
      break
    case 'eu-moderne':
      content = (
        <div className="space-y-2 p-3">
          <div className="flex items-start justify-between border-b-2 pb-2" style={{ borderColor: accent }}>
            <div className="w-2/3 space-y-1">
              <Line w="80%" c="#374151" h={5} />
              <Line w="50%" c={accent} h={2} />
              <Line w="90%" c="#d1d5db" h={2} />
            </div>
            <div className="h-7 w-7 rounded-full" style={{ background: accent, opacity: 0.35 }} />
          </div>
          {body}
          <div className="grid grid-cols-6 gap-px">
            {Array.from({ length: 12 }).map((_, j) => (
              <div key={j} className="h-1.5" style={{ background: soft }} />
            ))}
          </div>
        </div>
      )
      break
    case 'minimal':
      content = (
        <div className="space-y-3 p-3.5">
          <Line w="60%" c="#9ca3af" h={6} />
          <Line w="35%" c={accent} h={2} />
          <div className="h-px bg-gray-200" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-2">
              <Line w="22%" c={accent} h={2} />
              <div className="flex-1">
                <Lines n={2} />
              </div>
            </div>
          ))}
        </div>
      )
      break
    case 'executif':
      content = (
        <div className="flex h-full">
          <div className="w-[33%] space-y-2 p-2" style={{ background: accent, filter: 'brightness(0.65)' }}>
            <div className="h-7 w-7 rounded bg-white/40" />
            <Lines n={3} c="rgba(255,255,255,0.4)" />
            <Lines n={2} c="rgba(255,255,255,0.4)" />
          </div>
          <div className="flex-1 space-y-2 p-2.5">
            <Line w="75%" c="#111827" h={6} />
            <Line w="40%" c={accent} />
            {body}
          </div>
        </div>
      )
      break
    case 'compact':
      content = (
        <div className="flex h-full flex-col">
          <div className="flex justify-between border-b-2 p-2.5" style={{ borderColor: accent }}>
            <div className="w-1/2 space-y-1">
              <Line w="90%" c="#374151" h={4} />
              <Line w="60%" c={accent} h={2} />
            </div>
            <div className="w-1/3 space-y-1">
              <Line w="100%" c="#d1d5db" h={2} />
              <Line w="80%" c="#d1d5db" h={2} />
            </div>
          </div>
          <div className="flex flex-1 gap-2 p-2.5">
            <div className="flex-1 space-y-1.5">
              <Lines n={4} />
              <Line w="35%" c={accent} />
              <Lines n={4} />
            </div>
            <div className="w-[30%] space-y-1.5">
              <Line w="70%" c={accent} />
              <Lines n={3} />
            </div>
          </div>
        </div>
      )
      break
  }

  return <div className="aspect-[210/297] w-full overflow-hidden bg-white">{content}</div>
}
