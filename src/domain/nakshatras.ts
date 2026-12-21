/** The 27 birth stars (nakshatras), in traditional order, with their Malayalam names. */
export const NAKSHATRAS = [
  'Ashwathi',
  'Bharani',
  'Karthika',
  'Rohini',
  'Makayiram',
  'Thiruvathira',
  'Punartham',
  'Pooyam',
  'Ayilyam',
  'Makam',
  'Pooram',
  'Uthram',
  'Atham',
  'Chithira',
  'Chothi',
  'Vishakham',
  'Anizham',
  'Thrikketta',
  'Moolam',
  'Pooradam',
  'Uthradam',
  'Thiruvonam',
  'Avittam',
  'Chathayam',
  'Pooruruttathi',
  'Uthrattathi',
  'Revathi',
] as const

export type Nakshatra = (typeof NAKSHATRAS)[number]

export function isNakshatra(value: string): value is Nakshatra {
  return (NAKSHATRAS as readonly string[]).includes(value)
}
