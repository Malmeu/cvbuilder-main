'use client';

import Link from 'next/link';
import { Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';

const columns = [
  {
    title: 'Produit',
    links: [
      { name: 'CV Classique', href: '/builder' },
      { name: 'CV Canadien', href: '/canadian-builder' },
      { name: 'CV Européen (Europass)', href: '/cv-europeen' },
      { name: 'Simulateur d’entretien visa', href: '/visa-interview' },
    ],
  },
  {
    title: 'Guides',
    links: [
      { name: 'Rédiger un CV canadien', href: '/guides/cv-canadien' },
      { name: 'Obtenir un visa étudiant', href: '/guides/visa-etudiant' },
      { name: 'Immigration', href: '/immigration' },
    ],
  },
  {
    title: 'CV Diali',
    links: [
      { name: 'Contact', href: '/contact' },
      { name: 'Boîte à idées', href: '/boite-a-idees' },
      { name: 'Soutenir le projet', href: '/donate' },
    ],
  },
];

const socialLinks = [
  { name: 'LinkedIn', url: 'https://linkedin.com/company/cvdiali', icon: Linkedin },
  { name: 'Facebook', url: 'https://facebook.com/cvdiali', icon: Facebook },
  { name: 'Instagram', url: 'https://instagram.com/cvdiali', icon: Instagram },
  { name: 'Twitter', url: 'https://twitter.com/cvdiali', icon: Twitter },
];

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-base-300/70 bg-base-200/60">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-content">
                CV
              </span>
              <span className="text-[15px] font-semibold tracking-tight">Diali</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-base-content/60">
              Des CV clairs et professionnels, et une préparation sérieuse
              à vos entretiens de visa.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-base-content/70 transition-colors hover:text-base-content"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-base-300/70 pt-6 text-sm text-base-content/50 md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} CV Diali. Tous droits réservés.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/confidentialite" className="hover:text-base-content">
              Confidentialité
            </Link>
            <Link href="/conditions" className="hover:text-base-content">
              Conditions d’utilisation
            </Link>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-base-content"
                  aria-label={`CV Diali sur ${social.name}`}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
