'use client';

import Link from 'next/link';
import { Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/i18n/LanguageProvider';

const socialLinks = [
  { name: 'LinkedIn', url: 'https://linkedin.com/company/cvdiali', icon: Linkedin },
  { name: 'Facebook', url: 'https://facebook.com/cvdiali', icon: Facebook },
  { name: 'Instagram', url: 'https://instagram.com/cvdiali', icon: Instagram },
  { name: 'Twitter', url: 'https://twitter.com/cvdiali', icon: Twitter },
];

export const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  const f = t.footer;

  const columns = [
    {
      title: f.product,
      links: [
        { name: f.classic, href: '/builder' },
        { name: f.canadian, href: '/canadian-builder' },
        { name: f.european, href: '/cv-europeen' },
        { name: f.visa, href: '/visa-interview' },
        { name: f.letter, href: '/outils/lettre-motivation' },
        { name: f.analyzer, href: '/outils/analyseur-cv' },
        { name: f.tcf, href: '/outils/tcf' },
        { name: f.jobInterview, href: '/outils/entretien' },
      ],
    },
    {
      title: f.guides,
      links: [
        { name: f.guideCv, href: '/guides/cv-canadien' },
        { name: f.guideVisa, href: '/guides/visa-etudiant' },
        { name: f.immigration, href: '/immigration' },
      ],
    },
    {
      title: f.about,
      links: [
        { name: f.contact, href: '/contact' },
        { name: f.ideas, href: '/boite-a-idees' },
        { name: f.donate, href: '/donate' },
      ],
    },
  ];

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
              {f.tagline}
            </p>
          </div>

          {columns.map((column, i) => (
            <motion.div
              key={column.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block text-sm text-base-content/70 transition-[color,transform] hover:text-base-content hover:translate-x-0.5 rtl:hover:-translate-x-0.5"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-base-300/70 pt-6 text-sm text-base-content/50 md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} CV Diali. {f.rights}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/confidentialite" className="hover:text-base-content">
              {f.privacy}
            </Link>
            <Link href="/conditions" className="hover:text-base-content">
              {f.terms}
            </Link>
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-base-content"
                  aria-label={`${f.on} ${social.name}`}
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
