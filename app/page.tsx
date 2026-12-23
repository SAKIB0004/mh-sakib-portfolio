import { getContent } from '@/lib/content'
import Hero from '@/components/hero/Hero'
import About from '@/components/sections/About'
import Inspiration from '@/components/sections/Inspiration'
import Skills from '@/components/sections/Skills'
import Projects from '@/components/sections/Projects'
import Research from '@/components/sections/Research'
import Experience from '@/components/sections/Experience'
import Education from '@/components/sections/Education'
import Achievements from '@/components/sections/Achievements'
import Certifications from '@/components/sections/Certifications'
import Opportunities from '@/components/sections/Opportunities'
import Contact from '@/components/sections/Contact'

export default async function Home() {
  const content = await getContent()

  return (
    <main id="main">
      <Hero site={content.site} hero={content.hero} />
      <About about={content.about} />
      <Skills groups={content.skillGroups} />
      <Experience items={content.experience} />
      <Projects items={content.projects} />
      <Research items={content.publications} />
      <Education items={content.education} />
      <Achievements items={content.achievements} />
      <Certifications items={content.certifications} />
      <Inspiration items={content.inspirations} />
      <Opportunities opportunities={content.opportunities} />
      <Contact site={content.site} />
    </main>
  )
}
