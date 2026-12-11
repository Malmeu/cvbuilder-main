import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://cvdiali.com'
  
  const routes = [
    '',
    '/builder',
    '/canadian-builder',
    '/cv-europeen',
    '/visa-interview',
    '/outils',
    '/outils/tcf',
    '/outils/lettre-motivation',
    '/outils/analyseur-cv',
    '/outils/entretien',
    '/guides/cv-canadien',
    '/guides/visa-etudiant',
    '/immigration',
    '/contact',
    '/confidentialite',
    '/conditions',
  ]

  return routes.map(route => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }))
}
