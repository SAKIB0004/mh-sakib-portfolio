import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * `cn` that knows this site's custom type scale (tailwind.config.ts `fontSize`).
 * Without the extension tailwind-merge reads `text-title` / `text-heading` as a
 * *colour* and could drop one of two `text-*` classes when merging.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['display', 'title', 'heading', 'lead', 'body', 'small'] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
