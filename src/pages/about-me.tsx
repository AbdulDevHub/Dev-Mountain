import type { ComponentProps, JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"
import { HtmlClassNameProvider } from "@docusaurus/theme-common"
import { Certificates, Changes, Projects, Room } from "@site/src/components/AboutMe"
import cave from "./about.module.css"
import styles from "./about-me.module.css"

/** The short, public version. The full one is private, so keep job-search notes and weak spots out of here. */

const GITHUB = "https://github.com/AbdulDevHub"

const CONTACT = [
  { label: "Email Me", to: "mailto:ahkn63@gmail.com" },
  { label: "LinkedIn", to: "https://www.linkedin.com/in/abdul-hadi-khan" },
  { label: "GitHub", to: GITHUB },
  { label: "Portfolio", to: "https://abdulhadikhan.vercel.app/" },
]

/** `left` is how much of the time or errors is left, out of 100. "Seconds" has no exact figure, so it gets a sliver. */
const CHANGES = [
  { what: "Time to Process One Claim", before: "2–3 minutes", after: "Seconds", left: 4 },
  { what: "Time for a Full Run", before: "2 hours", after: "10 minutes", left: 8.3 },
  { what: "Error Rate", before: "20%", after: "1.5%", left: 7.5 },
]

const PROJECTS: ComponentProps<typeof Projects>["projects"] = [
  {
    name: "Glisten AI",
    art: "critic",
    to: "https://glisten-ai-dark.vercel.app/",
    code: `${GITHUB}/Glisten-AI`,
    note: "Finds the flaws in a web design, then writes the code to fix them. The AI tools are open to approved accounts only for now.",
    stack: "Next.js, TypeScript, Postgres, Stripe",
  },
  {
    name: "Opal Labs",
    art: "opal",
    to: "https://opal-labs.vercel.app/",
    code: `${GITHUB}/Opal-Labs`,
    note: "A notes app like Notion, built in a team of 7. Press Demo to try it without an account.",
    stack: "Next.js, TypeScript, Go, PostgreSQL",
  },
  {
    name: "Cosmic Atlas",
    art: "planet",
    to: "https://the-cosmic-atlas.vercel.app",
    code: `${GITHUB}/Cosmic-Atlas`,
    note: "Fly through the universe in 3D, down to the edge of a black hole.",
    stack: "Next.js, React Three Fiber, WebGL",
  },
  {
    name: "Second Brain",
    art: "brain",
    to: "https://abduldevhub.github.io/Claude-Code-Second-Brain/",
    code: `${GITHUB}/Claude-Code-Second-Brain`,
    note: "Everything Claude Code remembers about you, as a 3D map you can explore.",
    stack: "JavaScript, Canvas, Node.js",
  },
  {
    name: "Chess Whisperer",
    art: "chess",
    to: "https://archive-mountain.netlify.app/AI/Chess%20Whisperer/demo/",
    code: `${GITHUB}/Archive-Mountain/tree/main/AI/Chess%20Whisperer`,
    note: "Play a neural network that guesses the move a human would make. University project, team of 4.",
    stack: "Python, PyTorch, Three.js",
  },
  {
    name: "Archive Mountain",
    art: "island",
    to: "https://archive-mountain.netlify.app/",
    code: `${GITHUB}/Archive-Mountain`,
    note: "A 3D island where every older project is something you can click.",
    stack: "TypeScript, Three.js",
  },
]

const CERTIFICATES: ComponentProps<typeof Certificates>["items"] = [
  {
    title: "Honours Bachelor of Science, Computer Science",
    from: "University of Toronto",
    when: "Expected April 2027",
    seal: "degree",
    pending: true,
  },
  { title: "AWS Certified Cloud Practitioner", from: "Amazon Web Services", when: "May 24, 2025", seal: "cloud" },
  { title: "The AI Engineer Path", from: "Scrimba", seal: "spark" },
  { title: "The Frontend Developer Career Path", from: "Scrimba", seal: "code" },
]

/** `work` is what I used at InsideDesk */
const SKILLS = [
  { name: "Languages", work: "TypeScript, Python", rest: "JavaScript, SQL, Go, Java, C" },
  { name: "Front End", work: "React, Material UI", rest: "Next.js, Tailwind CSS, Three.js" },
  { name: "Back End", work: "Node.js, Redis", rest: "PostgreSQL, Prisma, Hono" },
  { name: "Cloud", work: "AWS (Lambda, Fargate, S3, IAM, CloudWatch)", rest: "Docker, GitHub Actions" },
  { name: "AI", rest: "Claude Code, agent skills, tool calling, RAG, MCP" },
  { name: "Testing", rest: "Vitest, Playwright" },
]

export default function AboutMe(): JSX.Element {
  return (
    <HtmlClassNameProvider className="cave-page">
      <Layout
        title="About Me"
        description="Abdul Hadi Khan, full-stack software engineer: TypeScript, Node.js, React and AWS. Work, projects, skills and how to reach me."
      >
        <main className={cave.passage}>
          <Room>
            <Heading as="h1">Abdul Hadi Khan</Heading>
            <p>
              I&apos;m a full-stack software engineer. I graduate from the University of Toronto in April 2027, and
              I&apos;m looking for a full-time role: full-stack, back end or AI, remote or hybrid in Canada.
            </p>
            <ul className={styles.contact}>
              {CONTACT.map(({ label, to }, i) => (
                <li key={label}>
                  <Link className={i ? styles.quiet : cave.button} to={to}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </Room>

          <div className={`markdown ${cave.page}`}>
            <Heading as="h2" id="work">
              Work
            </Heading>
            <div className={styles.job}>
              <img src={useBaseUrl("/img/insidedesk.png")} width={64} height={64} alt="" />
              <div>
                <Heading as="h3" id="insidedesk">
                  InsideDesk, Junior Software Engineer
                </Heading>
                <p className={styles.when}>May 2024 – April 2025</p>
              </div>
            </div>
            <div className="lead">
              I automated how insurance claims are collected, on a platform that handles more than 220,000 of them
              a day.
            </div>
            <Changes changes={CHANGES} />
            <ul>
              <li>Built 7 scrapers that bring in more than 42,500 claims a day, about a fifth of the total.</li>
              <li>Designed cloud infrastructure on AWS with Lambda, Fargate, S3 and CloudWatch.</li>
              <li>Reviewed over 80% of the team&apos;s pull requests.</li>
            </ul>
            <blockquote className={styles.quote}>
              <p>“He&apos;s a proactive, dependable, and innovative engineer, and it was a privilege to mentor him.”</p>
              <footer>Stewart McKinlay, team lead at InsideDesk</footer>
            </blockquote>
            <p>
              <strong>Before that:</strong> robotics programmer at Studica, building and testing robots (February –
              March 2020).
            </p>

            <Heading as="h2" id="projects">
              Projects
            </Heading>
            <Projects projects={PROJECTS} />
            <p>
              This handbook is one of mine too. <Link to="/about">See how it&apos;s built</Link>, or find the rest{" "}
              <Link to={`${GITHUB}?tab=repositories`}>on GitHub</Link>.
            </p>

            <Heading as="h2" id="skills">
              Skills
            </Heading>
            <p>
              The ones in <strong className={styles.work}>amber</strong> I used at InsideDesk.
            </p>
            <dl className={styles.skills}>
              {SKILLS.map(({ name, work, rest }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>
                    {work && (
                      <>
                        <span className={styles.spoken}>Used at InsideDesk: </span>
                        <strong>{work}</strong>,<span className={styles.spoken}> Also: </span>{" "}
                      </>
                    )}
                    {rest}
                  </dd>
                </div>
              ))}
            </dl>

            <Heading as="h2" id="education">
              Education and Certifications
            </Heading>
            <Certificates items={CERTIFICATES} />
          </div>
        </main>
      </Layout>
    </HtmlClassNameProvider>
  )
}
