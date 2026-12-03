export interface CanadianPersonalDetails {
  firstName: string;
  lastName: string;
  currentPosition: string;
  email: string;
  phone: string;
  address: string;
  linkedIn?: string;
  summary: string;
}

export interface CanadianExperience {
  id?: string;
  position: string;
  company: string;
  address: string;
  startDate: string;
  endDate: string;
  current: boolean;
  achievements: string[];
}

export interface CanadianEducation {
  id?: string;
  diploma: string;
  institution: string;
  address: string;
  startYear: string;
  endYear: string;
  equivalence?: string; // Pour les diplômes étrangers
}

export interface CanadianSkill {
  id?: string;
  category: string; // ex: "Langues", "Compétences techniques", etc.
  skills: string[];
}

export interface CanadianInterest {
  id?: string;
  name: string;
  description?: string;
}

export interface CanadianReference {
  available: boolean;
  text?: string; // "Références disponibles sur demande" ou personnalisé
}

// Modèle complet du CV
export interface CanadianCV {
  personalDetails: CanadianPersonalDetails;
  experiences: CanadianExperience[];
  education: CanadianEducation[];
  skills: CanadianSkill[];
  interests: CanadianInterest[];
  references: CanadianReference;
  language: 'fr' | 'en'; // Support bilingue
}
