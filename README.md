# Mahmudul Haque Sakib — Portfolio

Personal portfolio for Mahmudul Haque Sakib showcasing AI/ML projects, research publications, engineering experience, certifications, and contact channels.

**Live:** [mhsakib.vercel.app](https://mhsakib.vercel.app/)

## Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript (strict)
- **Styling:** Tailwind CSS 3.4 with semantic RGB design tokens (`app/globals.css`)
- **Motion:** Framer Motion 11 (`MotionConfig reducedMotion="user"`)
- **Icons:** Lucide React
- **Fonts:** Self-hosted variable fonts via `@fontsource-variable` + `next/font/local` (`Bricolage Grotesque`, `Source Serif 4`)
- **Contact Form:** Web3Forms (client-side submission with validation)
- **Deployment:** Vercel via GitHub Actions (`.github/workflows/`)

## Theme

Off-white **Pine Ink + Emerald + Copper** palette defined as RGB CSS variables in `app/globals.css`:

| Token | Hex | Role |
| --- | --- | --- |
| `--ink` | `#F5F6F3` | Page ground (mineral off-white) |
| `--ink-raised` | `#FFFFFF` | Raised surfaces |
| `--line` | `#DCE0D8` | Hairlines and borders |
| `--bone` | `#1E2D26` | Primary text (pine ink) |
| `--dim` | `#56665E` | Secondary text |
| `--signal` | `#0F766E` | Interactive accent (emerald) |
| `--tertiary` | `#B45309` | Supporting accent (copper) |
| `--spidey` | `#BE123C` | Errors and transition anchor |

## Project Structure

```text
.
├── .github/workflows/       # Vercel preview & production deployments
├── app/
│   ├── certifications/      # Full certifications listing page
│   ├── projects/[id]/       # Static project case study pages
│   ├── error.tsx            # Route error boundary
│   ├── global-error.tsx     # Root error boundary
│   ├── globals.css          # Design tokens & base styles
│   ├── icon.tsx             # Dynamic 32x32 PNG favicon
│   ├── layout.tsx           # Root layout, metadata, JSON-LD, providers
│   ├── manifest.ts          # Web app manifest
│   ├── not-found.tsx        # 404 page
│   ├── opengraph-image.tsx  # Dynamic 1200x630 OG/Twitter card
│   ├── page.tsx             # Home page composing all sections
│   ├── robots.ts
│   ├── sitemap.ts
│   └── template.tsx         # Route settle fade
├── components/
│   ├── hero/                # Hero, SaliencyName, ExploreProjectsButton
│   ├── layout/              # Navbar, Footer, FooterUtilities
│   ├── motion/              # Magnetic, MaskReveal, Providers, ScrollProgress
│   ├── projects/            # ProjectLinks
│   ├── sections/            # About, Achievements, Certifications, Contact, Education, Experience, Inspiration, Opportunities, Projects, Research, Skills
│   ├── spider/              # WebTransitionProvider (/projects/* transitions)
│   ├── terminal/            # TerminalProvider, TerminalToggle (` shortcut)
│   └── ui/                  # Button, CertificateCard, HeatField, Section, TextLink, TubelightNavbar, WebShotButton, 3D card gallery
├── data/index.ts            # Single source of truth for portfolio content
├── lib/                     # Fonts, motion tokens, project helpers, terminal parser, scroll-spy hook, cn()
├── public/                  # Certificates, inspiration posters, CV PDF
└── types/index.ts           # TypeScript interfaces
```

## Local Development

```bash
npm install
npm run dev
```

Create `.env.local` (see `.env.example`):

```env
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_access_key_here

# Admin Panel (/admin) — PIN login
ADMIN_PIN=your_pin_here
ADMIN_SESSION_SECRET=long_random_secret

# GitHub CMS (required on Vercel for persistent saves; optional locally)
GITHUB_TOKEN=github_pat_with_contents_read_write
GITHUB_REPO=SAKIB0004/mh-sakib-portfolio
GITHUB_BRANCH=main
```

## Admin Panel (`/admin`)

- Visit `/admin` and unlock with `ADMIN_PIN` (verified server-side with `timingSafeEqual`, rate-limited to 5 attempts per 15 minutes, stored in an `HttpOnly` HMAC-signed cookie).
- Edit all 11 sections (`Site & Hero`, `About`, `Skills`, `Experience`, `Projects`, `Research`, `Education`, `Achievements`, `Certifications`, `Inspiration`, `Opportunities`) plus JSON Export/Import and `Ctrl+S` save.
- **Local dev:** writes directly to `data/content.json`.
- **Production (Vercel):** commits `data/content.json` directly to your GitHub repo and immediately revalidates all pages via `revalidateTag` / `revalidatePath`.

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm start        # Serve production build
npm run lint     # ESLint (next/core-web-vitals)
npx tsc --noEmit # Type-check
```

## License

See [LICENSE](./LICENSE).
