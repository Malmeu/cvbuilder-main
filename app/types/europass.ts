// Structure du CV au format Europass (Commission européenne).
// Les niveaux de langue suivent le Cadre européen commun de référence (CECRL),
// les niveaux de diplôme le Cadre européen des certifications (CEC / EQF).

export type CefrLevel = '' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export const cefrLevels: Exclude<CefrLevel, ''>[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export type EuropassPersonal = {
  firstName: string
  lastName: string
  /** Intitulé facultatif sous le nom (poste visé). */
  headline: string
  email: string
  phone: string
  address: string
  website: string
  nationality: string
  dateOfBirth: string
  photoUrl: string
  frameShape?: 'circle' | 'square' | 'rounded'
}

export type EuropassWork = {
  id?: string
  occupation: string
  employer: string
  city: string
  country: string
  sector: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

export type EuropassEducation = {
  id?: string
  qualification: string
  organisation: string
  city: string
  country: string
  fieldOfStudy: string
  /** Niveau CEC de 1 à 8, vide si inconnu. */
  eqfLevel: string
  finalGrade: string
  startDate: string
  endDate: string
  current: boolean
  description: string
}

export type EuropassLanguage = {
  id?: string
  language: string
  listening: CefrLevel
  reading: CefrLevel
  spokenProduction: CefrLevel
  spokenInteraction: CefrLevel
  writing: CefrLevel
  certificates: string
}

export type EuropassCustomSection = {
  id?: string
  title: string
  content: string
}

export type EuropassCV = {
  language: 'fr' | 'en'
  personal: EuropassPersonal
  aboutMe: string
  work: EuropassWork[]
  education: EuropassEducation[]
  motherTongues: string[]
  languages: EuropassLanguage[]
  digitalSkills: string[]
  communicationSkills: string
  organisationalSkills: string
  jobRelatedSkills: string
  drivingLicence: string[]
  hobbies: string
  customSections: EuropassCustomSection[]
}

/** Catégories du permis de conduire européen. */
export const drivingLicenceCategories = [
  'AM', 'A1', 'A2', 'A', 'B1', 'B', 'BE', 'C1', 'C1E', 'C', 'CE', 'D1', 'D1E', 'D', 'DE',
]
