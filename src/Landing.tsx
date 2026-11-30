import { useState } from "react";
import { Reveal, Section, SERIES_COLORS } from "./components/ui";
import { useCountUp, useReveal } from "./lib/useReveal";

export type CaseId =
  | "fashion"
  | "layoffs"
  | "attrition"
  | "bike"
  | "superstore";

type Project = {
  id: CaseId;
  no: string;
  tag: string;
  title: string;
  question: string;
  headline: string;
  headlineSub: string;
  tools: string[];
  rows: string;
  accent: string;
};

const PROJECTS: Project[] = [
  {
    id: "fashion",
    no: "01",
    tag: "E-commerce",
    title: "E-Commerce Revenue Loss",
    question: "Where is revenue leaking, and which part of it is actually controllable?",
    headline: "Rp229.2M",
    headlineSub: "15.3% of order value lost to cancellations and returns",
    tools: ["Google Sheets", "Looker Studio"],
    rows: "3,000 orders · 4,986 line items",
    accent: SERIES_COLORS[3],
  },
  {
    id: "layoffs",
    no: "02",
    tag: "Labour Market",
    title: "The Global Tech Layoff Wave",
    question: "Which sectors were hit hardest, and where does media stand?",
    headline: "386,379",
    headlineSub: "layoffs recorded across 2,361 entries in 60 countries",
    tools: ["MySQL", "Looker Studio"],
    rows: "2,361 records · 32 industries",
    accent: SERIES_COLORS[0],
  },
  {
    id: "attrition",
    no: "03",
    tag: "People Analytics",
    title: "Employee Attrition Drivers",
    question: "Which retention factor is most within a manager's control?",
    headline: "3.0×",
    headlineSub: "higher exit risk among employees who work overtime",
    tools: ["Excel", "Power BI (DAX)"],
    rows: "1,470 employees · 34 attributes",
    accent: SERIES_COLORS[2],
  },
  {
    id: "bike",
    no: "04",
    tag: "Marketing",
    title: "Customer Segmentation",
    question: "Who actually buys, and what distinguishes them?",
    headline: "75.0%",
    headlineSub: "best segment purchase rate vs 48.1% baseline (n=28)",
    tools: ["Excel", "Pivot Table"],
    rows: "1,000 respondents · 14 attributes",
    accent: SERIES_COLORS[1],
  },
  {
    id: "superstore",
    no: "05",
    tag: "Retail",
    title: "Retail Profitability",
    question: "Why doesn't high sales volume translate into high profit?",
    headline: "18.7%",
    headlineSub: "of transactions lose money; deep discounting is the driver",
    tools: ["SQL (SQLite)"],
    rows: "9,994 transactions · 2014–2017",
    accent: SERIES_COLORS[4],
  },
];

const SKILL_GROUPS = [
  {
    title: "Languages & Query",
    items: ["SQL (MySQL, SQLite)", "Python", "PHP (Laravel)"],
  },
  {
    title: "Analytics & Visualisation",
    items: ["Microsoft Excel", "Power BI (DAX)", "Looker Studio", "Tableau"],
  },
  {
    title: "Methods",
    items: [
      "Data cleaning & modelling",
      "Exploratory data analysis",
      "Segmentation",
      "Source reliability grading",
      "Structured analytic techniques",
    ],
  },
];

const STATS = [
  { value: 5, suffix: "", label: "Interactive case studies" },
  { value: 17825, suffix: "", label: "Rows of data analysed" },
  { value: 3, suffix: "", label: "Certifications" },
  { value: 4, suffix: "", label: "Tool families" },
];

const MARQUEE = [
  "SQL",
  "Excel",
  "Power BI",
  "Looker Studio",
  "Python",
  "Tableau",
  "Data Cleaning",
  "EDA",
  "Data Storytelling",
  "Policy Research",
];

export default function Landing({ onOpen }: { onOpen: (id: CaseId) => void }) {
  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <Skills />
      <Background />
      <Projects onOpen={onOpen} />
      <Contact />
    </>
  );
}

/* ============================== HERO ============================== */

function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100svh-4rem)] items-center overflow-hidden scroll-mt-24"
    >
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-faint bg-grid opacity-[0.55]" />
        <div className="absolute left-1/2 top-0 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-gold/[0.07] blur-[120px]" />
        <div className="absolute -bottom-40 right-0 h-[420px] w-[420px] rounded-full bg-accent/[0.06] blur-[110px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night-950 to-transparent" />
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        {/* Copy */}
        <div>
          <Reveal>
            <span className="badge">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Data Analyst Portfolio
            </span>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="display mt-6 text-[2.6rem] text-white sm:text-6xl lg:text-[4.6rem]">
              <span className="block">Farshal</span>
              <span className="block text-gold">Rauzani</span>
              <span className="block">Yuzka</span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-mist-300 sm:text-xl">
              I turn <span className="font-semibold text-gold">raw data</span> into
              decisions that <span className="font-semibold text-gold">hold up</span>{" "}
              under scrutiny.
            </p>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn btn-gold">
                View Projects
                <Arrow />
              </a>
              <a
                href="/cv-farshal-rauzani-yuzka.pdf"
                download="CV_Farshal_Rauzani_Yuzka.pdf"
                className="btn btn-ghost"
              >
                <Download />
                Download CV
              </a>
              <a
                href="https://github.com/Farshal"
                target="_blank"
                rel="noreferrer noopener"
                className="btn"
              >
                GitHub
              </a>
            </div>
          </Reveal>

          <Reveal delay={340}>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3">
              {["SQL", "Power BI", "Looker Studio", "Excel"].map((s) => (
                <span
                  key={s}
                  className="font-mono text-[11px] uppercase tracking-[0.14em] text-mist-600"
                >
                  {s}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Portrait medallion */}
        <Reveal delay={200} className="hidden justify-center lg:flex">
          <PortraitMedallion />
        </Reveal>
      </div>

      {/* Scroll hint */}
      <div className="absolute inset-x-0 bottom-6 flex justify-center">
        <a
          href="#about"
          aria-label="Scroll to the about section"
          className="group flex flex-col items-center gap-2"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-mist-600 group-hover:text-gold">
            Scroll
          </span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-night-600 transition-colors group-hover:border-gold/60">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              className="animate-float-slow text-gold"
              aria-hidden
            >
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </a>
      </div>
    </section>
  );
}

/* ============================== PORTRAIT ============================== */

/**
 * Circular portrait with a gold ring and a soft halo.
 * Falls back to the FRY monogram if the photo is missing or fails to load.
 */
function PortraitMedallion() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative">
      <div className="absolute inset-0 animate-pulse-ring rounded-full border border-gold/40" />
      <div className="absolute -inset-3 rounded-full bg-gold/[0.07] blur-2xl" aria-hidden />

      <div className="relative h-64 w-64 overflow-hidden rounded-full border-2 border-gold/40 bg-gradient-to-br from-night-800 via-night-850 to-night-900 shadow-glow xl:h-72 xl:w-72">
        {failed ? (
          <div className="grid h-full w-full place-items-center">
            <span className="display text-5xl text-gold/90 xl:text-6xl">FRY</span>
          </div>
        ) : (
          <img
            src="/portrait.png"
            alt="Farshal Rauzani Yuzka"
            width={640}
            height={640}
            loading="eager"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full scale-[1.04] object-cover object-[50%_18%]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/5" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 rounded-b-full bg-gradient-to-t from-night-950/60 to-transparent" />
      </div>

      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/40 bg-night-950/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-gold backdrop-blur">
        Data · Policy · Research
      </span>
    </div>
  );
}

/* ============================== MARQUEE ============================== */

function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="border-y border-night-800 bg-night-900/40 py-3">
      <div className="mask-fade-x overflow-hidden">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {items.map((t, i) => (
            <span
              key={i}
              className="flex items-center gap-10 font-mono text-[11px] uppercase tracking-[0.22em] text-mist-600"
            >
              {t}
              <span className="h-1 w-1 rounded-full bg-gold/60" aria-hidden />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================== ABOUT ============================== */

function About() {
  return (
    <Section id="about" badge="About Me">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <Reveal>
          <h3 className="display text-4xl text-white sm:text-5xl">
            Hello,
            <br />
            I&apos;m <span className="text-gold">Farshal!</span>
          </h3>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {STATS.map((s, i) => (
              <Stat key={s.label} {...s} delay={i * 90} />
            ))}
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="space-y-4 text-[15px] leading-relaxed text-mist-300">
            <p>
              An <strong className="text-white">Intelligence Analysis</strong> graduate
              from STIN, working at the intersection of{" "}
              <strong className="text-gold">policy research</strong> and{" "}
              <strong className="text-gold">data analytics</strong>. Day to day I collect,
              verify, and classify information to produce evidence-based recommendations.
            </p>
            <p>
              An intelligence background leaves one habit that few analysts have: separating{" "}
              <em className="text-white">what is known</em> from{" "}
              <em className="text-white">what is inferred</em>, and naming the limits of the
              data before someone else finds them.
            </p>
            <p>
              On the technical side, I build end-to-end analytical pipelines — from data
              cleaning in SQL and Excel through to interactive dashboards in Power BI and
              Looker Studio.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {[
                "Evidence-based",
                "Structured thinking",
                "Attention to detail",
                "Cross-functional",
              ].map((t) => (
                <span key={t} className="badge-sm">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

function Stat({
  value,
  suffix,
  label,
  delay,
}: {
  value: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const { ref, shown } = useReveal<HTMLDivElement>({ threshold: 0.4 });
  const n = useCountUp(value, shown);
  return (
    <div
      ref={ref}
      className="rounded-xl border border-night-700/70 bg-night-900/60 px-4 py-3"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <p className="font-display text-2xl font-bold tabular-nums text-gold">
        {Math.round(n).toLocaleString("en-US")}
        {suffix}
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-mist-500">{label}</p>
    </div>
  );
}

/* ============================== SKILLS ============================== */

function Skills() {
  return (
    <Section id="skills" badge="Skills" title={<>Tools &amp; Methods</>}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILL_GROUPS.map((g, gi) => (
          <Reveal key={g.title} delay={gi * 100}>
            <div className="card h-full p-5">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gold/15 text-[11px] font-bold text-gold">
                  {String(gi + 1).padStart(2, "0")}
                </span>
                <h3 className="text-sm font-semibold text-white">{g.title}</h3>
              </div>
              <ul className="space-y-2">
                {g.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-sm text-mist-300">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold/70" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============================== BACKGROUND ============================== */

const TIMELINE = [
  {
    kind: "Education",
    org: "Sekolah Tinggi Intelijen Negara (STIN)",
    role: "BSc Intelligence Analysis",
    period: "2022 – 2026",
    detail: "GPA 3.48 / 4.00",
  },
  {
    kind: "Experience",
    org: "Ministry of Communication and Digital Affairs",
    role: "Data analytics & policy research",
    period: "2026 – present",
    detail: "Directorate of Media Ecosystem",
  },
  {
    kind: "Experience",
    org: "PT Jagad Kreatif Nusantara",
    role: "Junior Backend Developer (Internship)",
    period: "2021",
    detail: "PHP Laravel · MySQL · REST API",
  },
  {
    kind: "Certification",
    org: "Deloitte (via Forage)",
    role: "Data Analytics Job Simulation",
    period: "2026",
    detail: "Data analysis & forensic technology",
  },
  {
    kind: "Certification",
    org: "HackerRank",
    role: "SQL (Intermediate)",
    period: "2026",
    detail: "Certificate of Accomplishment",
  },
];

function Background() {
  return (
    <Section
      id="background"
      badge="Education &amp; Experience"
      title={
        <>
          My <span className="text-gold">Background</span>
        </>
      }
    >
      <div className="relative">
        <div className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-gold/50 via-night-600 to-transparent sm:left-[9px]" />
        <ul className="space-y-4">
          {TIMELINE.map((t, i) => (
            <Reveal as="li" key={`${t.org}-${t.role}`} delay={i * 80}>
              <div className="relative pl-8 sm:pl-10">
                <span className="absolute left-0 top-2 grid h-4 w-4 place-items-center rounded-full border border-gold/50 bg-night-950">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                </span>
                <div className="card p-4 transition-colors hover:border-night-600">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-sm">{t.kind}</span>
                    <span className="font-mono text-[11px] text-mist-600">{t.period}</span>
                  </div>
                  <h4 className="mt-2 text-sm font-semibold text-white">{t.org}</h4>
                  <p className="mt-0.5 text-sm text-mist-300">{t.role}</p>
                  <p className="mt-1 text-xs text-mist-500">{t.detail}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ============================== PROJECTS ============================== */

function Projects({ onOpen }: { onOpen: (id: CaseId) => void }) {
  return (
    <Section
      id="projects"
      badge="Notable Projects"
      title={
        <>
          Five <span className="text-gold">Case Studies</span>
        </>
      }
    >
      <Reveal>
        <p className="mb-8 max-w-2xl text-sm leading-relaxed text-mist-300">
          Every project below can be opened and explored — filters, aggregations, and charts
          are recomputed in your browser from the raw data. No figure on this site is typed
          by hand.
        </p>
      </Reveal>

      <div className="space-y-3">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.id} delay={i * 70}>
            <button
              onClick={() => onOpen(p.id)}
              className="group relative w-full overflow-hidden rounded-2xl border border-night-700/70 bg-night-900/50 p-5 text-left transition-all duration-300 hover:border-gold/40 hover:bg-night-850/70 sm:p-6"
            >
              {/* accent bar */}
              <span
                className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 transition-transform duration-300 group-hover:scale-y-100"
                style={{ backgroundColor: p.accent }}
                aria-hidden
              />

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <span className="display shrink-0 text-4xl text-night-600 transition-colors group-hover:text-gold sm:text-5xl">
                  {p.no}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="badge-sm">{p.tag}</span>
                    <span className="font-mono text-[10px] text-mist-600">{p.rows}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-white transition-colors group-hover:text-gold sm:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-mist-500 sm:text-sm">
                    {p.question}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {p.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-night-700 bg-night-950/70 px-1.5 py-0.5 font-mono text-[10px] text-mist-600"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="shrink-0 text-left sm:text-right">
                  <p
                    className="font-display text-2xl font-bold tabular-nums"
                    style={{ color: p.accent }}
                  >
                    {p.headline}
                  </p>
                  <p className="mt-0.5 max-w-[200px] text-[11px] leading-snug text-mist-500">
                    {p.headlineSub}
                  </p>
                </div>

                <span className="hidden shrink-0 text-gold opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 sm:block">
                  <Arrow />
                </span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ============================== CONTACT ============================== */

function Contact() {
  return (
    <Section id="contact" badge="Contact">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-br from-night-850 via-night-900 to-night-950 p-8 sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/[0.08] blur-[80px]" />
          <h3 className="display max-w-xl text-3xl text-white sm:text-4xl">
            Let&apos;s talk <span className="text-gold">data</span> and{" "}
            <span className="text-gold">policy</span>.
          </h3>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-mist-300">
            Open to conversations about methodology, research collaboration, or simply
            trading notes on analytics in the public sector.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="mailto:fyuzka@gmail.com" className="btn btn-gold">
              <Mail />
              fyuzka@gmail.com
            </a>
            <a
              href="https://github.com/Farshal"
              target="_blank"
              rel="noreferrer noopener"
              className="btn"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/farshalrauzaniyuzka/"
              target="_blank"
              rel="noreferrer noopener"
              className="btn"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

/* ============================== ICONS ============================== */

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12h14M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Mail() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M3 7l9 6 9-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Download() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3v12M7 11l5 5 5-5M5 21h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
