import type { JSX } from "react"
import Layout from "@theme/Layout"
import Heading from "@theme/Heading"
import Link from "@docusaurus/Link"
import { HtmlClassNameProvider } from "@docusaurus/theme-common"
import { CaveCrop } from "@site/src/components/Cave"
import Banner from "@site/src/components/MapCrop/Banner"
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

const RESULTS = [
  { what: "Processing one claim", before: "2–3 minutes", after: "seconds" },
  { what: "A full run", before: "2 hours", after: "10 minutes" },
  { what: "Error rate", before: "20%", after: "1.5%" },
]

const PROJECTS = [
  {
    name: "Glisten AI",
    to: "https://glisten-ai-dark.vercel.app/",
    code: `${GITHUB}/Glisten-AI`,
    note: "Reviews a design from a screenshot or link, then writes the React code to fix it. The AI tools are still limited to approved accounts.",
    stack: "Next.js, TypeScript, Postgres, Stripe, Claude, OpenAI and Gemini",
  },
  {
    name: "Opal Labs",
    to: "https://opal-labs.vercel.app/",
    code: `${GITHUB}/Opal-Labs`,
    note: "A Notion-style notes app, built in a team of 7. Press Demo to try it without an account.",
    stack: "Next.js, TypeScript, Go, PostgreSQL, Playwright",
  },
  {
    name: "Cosmic Atlas",
    to: "https://the-cosmic-atlas.vercel.app",
    code: `${GITHUB}/Cosmic-Atlas`,
    note: "Fly through the universe in 3D, from the cosmic web down to a black hole.",
    stack: "Next.js, React Three Fiber, WebGL shaders",
  },
  {
    name: "Claude Code Second Brain",
    to: "https://abduldevhub.github.io/Claude-Code-Second-Brain/",
    code: `${GITHUB}/Claude-Code-Second-Brain`,
    note: "See everything Claude Code remembers about you as a 3D map, drawn without a graph library.",
    stack: "JavaScript, Canvas, Node.js",
  },
  {
    name: "Chess Whisperer",
    to: `${GITHUB}/Archive-Mountain/tree/main/AI/Chess%20Whisperer`,
    note: "Predicts the move a human would play, trained on 44,626 games. A university project in a team of 4.",
    stack: "Python, PyTorch",
  },
  {
    name: "Archive Mountain",
    to: "https://archive-mountain.netlify.app/",
    code: `${GITHUB}/Archive-Mountain`,
    note: "A 3D island where every older project is an object you can click.",
    stack: "TypeScript, Three.js",
  },
]

const SKILLS = [
  { name: "Languages", list: "TypeScript, JavaScript, Python, SQL, Go, Java, C" },
  { name: "Front End", list: "React, Next.js, Tailwind CSS, Material UI, Three.js" },
  { name: "Back End", list: "Node.js, PostgreSQL, Redis, Prisma, Hono" },
  { name: "Cloud", list: "AWS (Lambda, Fargate, S3, IAM, CloudWatch), Docker, GitHub Actions" },
  { name: "Testing", list: "Vitest, Playwright" },
  { name: "AI", list: "Claude Code, agent skills, tool calling, RAG, MCP" },
]

export default function AboutMe(): JSX.Element {
  return (
    <HtmlClassNameProvider className="cave-page">
      <Layout
        title="About Me"
        description="Abdul Hadi Khan, full-stack software engineer: TypeScript, Node.js, React and AWS. Work, projects, skills and how to reach me."
      >
        <main className={cave.passage}>
          <div className={`markdown ${cave.page}`}>
            <Banner map={<CaveCrop door="left" />}>
              <Heading as="h1">Abdul Hadi Khan</Heading>
              <p>Full-stack software engineer. TypeScript, Node.js, React and AWS.</p>
            </Banner>

            <div className="lead">
              I&apos;m finishing Computer Science at the University of Toronto and graduating in April 2027. I&apos;m
              looking for a full-time role: full-stack, back end or AI, remote or hybrid in Canada.
            </div>
            <ul className={styles.contact}>
              {CONTACT.map(({ label, to }, i) => (
                <li key={label}>
                  <Link className={i ? styles.quiet : cave.button} to={to}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            <Heading as="h2" id="work">
              Work
            </Heading>
            <Heading as="h3" id="insidedesk">
              InsideDesk, Junior Software Engineer
            </Heading>
            <p className={styles.when}>May 2024 – April 2025</p>
            <div className="lead">
              I automated how insurance claims are collected, on a platform that handles more than 220,000 of them
              a day.
            </div>
            <dl className={styles.results}>
              {RESULTS.map(({ what, before, after }) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>
                    <span className={styles.before}>{before}</span>
                    <span className={styles.to}> to </span>
                    <span className={styles.after}>{after}</span>
                  </dd>
                </div>
              ))}
            </dl>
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
            <ul className={styles.projects}>
              {PROJECTS.map(({ name, to, code, note, stack }) => (
                <li key={name}>
                  <div className={styles.names}>
                    <Link className={styles.name} to={to}>
                      {name}
                    </Link>
                    {code && (
                      <Link className={styles.code} to={code} aria-label={`Code for ${name}`}>
                        Code
                      </Link>
                    )}
                  </div>
                  <p>{note}</p>
                  <p className={styles.stack}>{stack}</p>
                </li>
              ))}
            </ul>
            <p>
              This handbook is one of mine too. <Link to="/about">See how it&apos;s built</Link>, or find the rest{" "}
              <Link to={`${GITHUB}?tab=repositories`}>on GitHub</Link>.
            </p>

            <Heading as="h2" id="skills">
              Skills
            </Heading>
            <dl className={styles.skills}>
              {SKILLS.map(({ name, list }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{list}</dd>
                </div>
              ))}
            </dl>

            <Heading as="h2" id="education">
              Education and Certifications
            </Heading>
            <ul>
              <li>
                <strong>University of Toronto</strong>, HBSc Computer Science, 2021 – 2027
              </li>
              <li>
                <strong>AWS Certified Cloud Practitioner</strong>, May 2025
              </li>
              <li>
                <strong>Scrimba</strong>, The AI Engineer Path and The Frontend Developer Career Path
              </li>
            </ul>
          </div>
        </main>
      </Layout>
    </HtmlClassNameProvider>
  )
}
