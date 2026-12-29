export interface Example { typed: string; stored: string; why: string }
export interface Language { code: string; language: string; native: string; reviewedBy: string[]; same: Example[]; different: Example[] }
export interface Report {
  /** Languages with every example right. */ passed: number
  total: number
  /** Words that should have been found. */ missed: number
  /** Different words that were taken for each other. */ confused: number
  examples: number
  languages: { code: string; language: string; native: string; passed: boolean; failed: (Example & { expected: 'same' | 'different'; error?: string })[] }[]
}
export const languages: Language[]
/** Run every example through `matcher(text, typed)`, which says whether `typed` is found in `text`. */
export function check(matcher: (text: string, typed: string) => unknown, options?: { only?: string[] }): Promise<Report>
