'use client'

import { motion, useReducedMotion } from 'framer-motion'
import {
  Binary,
  BookOpen,
  Bot,
  Boxes,
  BrainCircuit,
  Code2,
  Container,
  Cpu,
  Database,
  Eye,
  FileJson,
  Flame,
  GitBranch,
  KeyRound,
  Layers,
  Layout,
  Network,
  Search,
  Server,
  ShieldCheck,
  Table2,
  Webhook,
  Workflow,
  type LucideIcon,
} from 'lucide-react'
import { skillGroups as defaultSkillGroups } from '@/data'
import { duration, ease } from '@/lib/motion'
import type { SkillGroup } from '@/types/content'

const categoryIcons: Record<string, LucideIcon> = {
  Languages: Code2,
  'Backend & APIs': Server,
  'Databases & Messaging': Database,
  Frontend: Layout,
  'Applied AI & LLMs': BrainCircuit,
  'Vector DB / RAG': Layers,
  'DevOps & Deployment': Container,
}

/** Real SVG brand logos exported from Figma (public/icons/). */
const figmaLogos: Record<string, string> = {
  Python: '/icons/python.svg',
  JavaScript: '/icons/javascript.svg',
  'C++': '/icons/cpp.svg',
  Java: '/icons/java.svg',
  Django: '/icons/django.svg',
  'Django REST Framework': '/icons/django.svg',
  Postman: '/icons/postman.svg',
  PostgreSQL: '/icons/postgresql.svg',
  'Redis Pub/Sub': '/icons/redis.svg',
  React: '/icons/react.svg',
  'Next.js': '/icons/nextjs.svg',
  'Tailwind CSS': '/icons/tailwind.svg',
  Git: '/icons/git.svg',
  Docker: '/icons/docker.svg',
  'Docker Compose': '/icons/docker.svg',
  'GitHub Actions': '/icons/github.svg',
  'AWS ECR': '/icons/aws.svg',
}

/** Fallback Lucide outline icons for items not included in the Figma pack. */
const fallbackIcons: Record<string, LucideIcon> = {
  C: Binary,
  SQL: Table2,
  FastAPI: Webhook,
  Flask: Server,
  'REST APIs': Network,
  Pydantic: FileJson,
  JWT: KeyRound,
  RBAC: ShieldCheck,
  'Swagger/OpenAPI': BookOpen,
  SQLAlchemy: Table2,
  Alembic: GitBranch,
  PyTorch: Flame,
  TensorFlow: Cpu,
  'scikit-learn': Binary,
  'Hugging Face Transformers': Bot,
  LangChain: Workflow,
  LangGraph: Workflow,
  Groq: Cpu,
  YOLOv10: Eye,
  Pinecone: Database,
  ChromaDB: Database,
  FAISS: Search,
  RAG: Search,
  'LLM Fine-tuning': BrainCircuit,
  Vercel: Boxes,
  Streamlit: Layout,
  Gradio: Layout,
}

export default function SkillsList({
  groups = defaultSkillGroups,
}: {
  groups?: SkillGroup[]
}) {
  const reduce = useReducedMotion()

  return (
    <dl>
      {groups.map((group, groupIndex) => {
        const CategoryIcon = categoryIcons[group.category] ?? Code2
        return (
          <motion.div
            key={group.category}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{
              duration: duration.base,
              ease: ease.out,
              delay: reduce ? 0 : groupIndex * 0.05,
            }}
            className="group grid gap-4 border-t border-line py-7 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[12.5rem_minmax(0,1fr)] md:gap-8"
          >
            <dt className="flex items-center gap-2.5 text-small font-medium text-bone md:items-start md:pt-2">
              <CategoryIcon
                size={16}
                aria-hidden="true"
                className="shrink-0 text-tertiary transition-colors duration-200 group-hover:text-signal md:mt-0.5"
              />
              <span>{group.category}</span>
            </dt>

            <dd>
              <ul className="flex flex-wrap gap-2.5">
                {group.items.map((name) => {
                  const logoSrc = figmaLogos[name]
                  const FallbackIcon = fallbackIcons[name] ?? Code2
                  return (
                    <motion.li
                      key={name}
                      whileHover={reduce ? undefined : { y: -2 }}
                      transition={{ duration: duration.fast, ease: ease.out }}
                      className="inline-flex items-center gap-2 rounded-[4px] border border-line bg-ink-raised px-3 py-1.5 font-display text-small font-medium text-bone transition-colors duration-200 hover:border-signal/60 hover:text-signal"
                    >
                      {logoSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={logoSrc}
                          alt=""
                          aria-hidden="true"
                          height={16}
                          loading="lazy"
                          className="h-4 w-auto max-w-[1.25rem] shrink-0 object-contain"
                        />
                      ) : (
                        <FallbackIcon
                          size={15}
                          aria-hidden="true"
                          className="shrink-0 text-dim transition-colors duration-200"
                        />
                      )}
                      <span>{name}</span>
                    </motion.li>
                  )
                })}
              </ul>
            </dd>
          </motion.div>
        )
      })}
    </dl>
  )
}
