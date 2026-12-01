import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Loading } from "./components/ui";
import Landing, { type CaseId } from "./Landing";
import { useActiveSection } from "./lib/useReveal";

const CaseFashion = lazy(() => import("./cases/CaseFashion"));
const CaseLayoffs = lazy(() => import("./cases/CaseLayoffs"));
const CaseAttrition = lazy(() => import("./cases/CaseAttrition"));
const CaseBike = lazy(() => import("./cases/CaseBike"));
const CaseSuperstore = lazy(() => import("./cases/CaseSuperstore"));

type CaseMeta = {
  id: CaseId;
  title: string;
  tag: string;
  question: string;
  stack: { name: string; role: string }[];
  repo?: string;
  dashboard?: string;
  dashboardNote?: string;
};

const CASE_META: Record<CaseId, CaseMeta> = {
  fashion: {
    id: "fashion",
    title: "E-Commerce Revenue Loss",
    tag: "E-commerce",
    question: "Where is revenue leaking, and which part of it is actually controllable?",
    stack: [
      {
        name: "Google Sheets",
        role: "Cleaned 3,000 orders and 4,986 line items, joined order_items.order_id to products.category, and derived the 15.3% loss ratio.",
      },
      {
        name: "Looker Studio",
        role: "Interactive dashboard with province, payment method, and year filters recomputed from the cleaned sheet.",
      },
    ],
    repo: "https://github.com/Farshal/Gayanara-Online-Fashion-Store-Analysis-Assignment",
    dashboard: "/dashboard/fashion.png",
    dashboardNote:
      "Built in Google Sheets and Looker Studio. Its figures reconcile with the case study: Rp1,494,503,946 revenue, Rp229,163,567 lost, 15.33% loss rate, 3,000 orders.",
  },
  layoffs: {
    id: "layoffs",
    title: "The Global Tech Layoff Wave",
    tag: "Labour Market",
    question: "Which sectors were hit hardest, and where does media stand?",
    stack: [
      {
        name: "MySQL",
        role: "Cleaned 2,361 layoff records and aggregated total_laid_off by month, industry, country, and company.",
      },
      {
        name: "Looker Studio",
        role: "Dashboard for the industry and country breakdown, with a year filter that follows the data.",
      },
    ],
    repo: "https://github.com/Farshal/World-Layoffs-Project",
    dashboard: "/dashboard/layoffs.png",
    dashboardNote:
      "Built in Looker Studio. The KPI cards report 193,367 laid off, but this dashboard's own yearly bars sum to 383,159 — the full 2,361-record dataset. The KPI row was fed from an earlier 1,000-row extract, so it does not reconcile with the rest of the page. The case study below uses the full dataset.",
  },
  attrition: {
    id: "attrition",
    title: "Employee Attrition Drivers",
    tag: "People Analytics",
    question: "Which retention factor is most within a manager's control?",
    stack: [
      {
        name: "Excel",
        role: "Cleaned 1,470 rows across 34 columns and derived AttritionFlag from Attrition = Yes.",
      },
      {
        name: "Power BI (DAX)",
        role: "Measures for attrition rate per segment, each paired with its sample size so small groups are not over-read.",
      },
    ],
    repo: "https://github.com/Farshal/hr-attrition-analysis",
  },
  bike: {
    id: "bike",
    title: "Customer Segmentation",
    tag: "Marketing",
    question: "Who actually buys, and what distinguishes them?",
    stack: [
      {
        name: "Excel",
        role: "Cleaned 1,000 respondents across 14 attributes and coded the Purchase field for grouping.",
      },
      {
        name: "Pivot Table",
        role: "Cross-tabbed purchase rate per segment and compared each against the 48.1% baseline to get lift.",
      },
    ],
    repo: "https://github.com/Farshal/bike-buyer-segmentation",
    dashboard: "/dashboard/bike.png",
    dashboardNote:
      "Built in Excel with slicers for marital status, region, education, and occupation. Consistent with the findings below.",
  },
  superstore: {
    id: "superstore",
    title: "Retail Profitability",
    tag: "Retail",
    question: "Why doesn't high sales volume translate into high profit?",
    stack: [
      {
        name: "SQL (SQLite)",
        role: "Loaded 9,994 transactions from a cp1252-encoded file, then aggregated profit by category, sub-category, region, and month.",
      },
      {
        name: "SQL (SQLite)",
        role: "Bucketed Discount into six bands and compared margin across them to isolate the loss driver.",
      },
    ],
    repo: "https://github.com/Farshal/superstore-profitability-analysis",
  },
};

const SECTIONS = ["home", "about", "skills", "background", "projects", "contact"];
const NAV = [
  { id: "home", label: "Home" },
  { id: "about", label: "About Me" },
  { id: "skills", label: "Skills" },
  { id: "background", label: "Background" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

export default function App() {
  const [openCase, setOpenCase] = useState<CaseId | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(SECTIONS);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while a case is open
  useEffect(() => {
    document.body.style.overflow = openCase ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [openCase]);

  // Escape closes the case
  useEffect(() => {
    if (!openCase) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenCase(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openCase]);

  const handleOpen = useCallback((id: CaseId) => {
    setOpenCase(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, []);

  const meta = useMemo(() => (openCase ? CASE_META[openCase] : null), [openCase]);

  return (
    <div className="min-h-full bg-night-950">
      <Header
        scrolled={scrolled || !!openCase}
        active={openCase ? "" : active}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onHome={() => {
          setOpenCase(null);
          setMenuOpen(false);
        }}
      />

      <main>
        {openCase && meta ? (
          <CaseView meta={meta} onBack={() => setOpenCase(null)} />
        ) : (
          <Landing onOpen={handleOpen} />
        )}
      </main>

      <Footer onHome={() => setOpenCase(null)} />
    </div>
  );
}

/* ============================== HEADER ============================== */

function Header({
  scrolled,
  active,
  menuOpen,
  onToggleMenu,
  onHome,
}: {
  scrolled: boolean;
  active: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onHome: () => void;
}) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen
          ? "border-b border-night-800/80 bg-night-950/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <button
          onClick={onHome}
          className="group flex items-center gap-2.5"
          aria-label="Back to home"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-gold/40 bg-gold/10 font-display text-[11px] font-bold text-gold transition-colors group-hover:bg-gold/20">
            FRY
          </span>
          <span className="hidden text-sm font-semibold tracking-tight text-white sm:block">
            Farshal<span className="text-gold">.</span>
          </span>
        </button>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="nav-link"
              data-active={active === n.id}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#contact" className="btn btn-gold !px-3 !py-1.5 !text-xs sm:!px-4">
            Get in Touch
          </a>
          <button
            onClick={onToggleMenu}
            className="btn !px-2.5 !py-1.5 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              {menuOpen ? (
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-night-800 transition-[max-height] duration-300 lg:hidden ${
          menuOpen ? "max-h-96" : "max-h-0 border-transparent"
        }`}
      >
        <nav className="flex flex-col gap-1 px-5 py-3" aria-label="Mobile navigation">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={onToggleMenu}
              className="rounded-lg px-3 py-2 text-sm text-mist-300 hover:bg-night-900 hover:text-white"
            >
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

/* ============================== CASE VIEW ============================== */

function CaseView({ meta, onBack }: { meta: CaseMeta; onBack: () => void }) {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-night-950 pt-16">
      {/* Case header */}
      <div className="border-b border-night-800 bg-night-900/50">
        <div className="mx-auto max-w-[1400px] px-5 py-5 sm:px-8">
          <button onClick={onBack} className="btn mb-4 !px-3 !py-1.5 !text-xs">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M19 12H5M11 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            All projects
          </button>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="badge-sm">{meta.tag}</span>
              <h1 className="display mt-3 text-2xl text-white sm:text-3xl">{meta.title}</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-mist-300">
                <span className="text-mist-500">Question: </span>
                {meta.question}
              </p>
            </div>
            <div className="w-full max-w-md shrink-0">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wide text-mist-500">
                Built with
              </p>
              <dl className="space-y-1.5">
                {meta.stack.map((t, k) => (
                  <div key={k} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                    <dt className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-gold/80 sm:w-[104px] sm:pt-px">
                      {t.name}
                    </dt>
                    <dd className="text-[11px] leading-relaxed text-mist-400">{t.role}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {meta.repo ? (
                  <a
                    href={meta.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-mist-400 transition-colors hover:text-gold"
                  >
                    <RepoIcon />
                    View repository
                  </a>
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-wide text-mist-600">
                    Repository not published
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {meta.dashboard && (
        <div className="border-b border-night-800 bg-night-900/30">
          <div className="mx-auto max-w-[1400px] px-5 py-5 sm:px-8">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-mono text-[10px] uppercase tracking-wide text-mist-500">
                Dashboard
              </h2>
              <a
                href={meta.dashboard}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[10px] uppercase tracking-wide text-mist-400 transition-colors hover:text-gold"
              >
                Open full size →
              </a>
            </div>
            <a
              href={meta.dashboard}
              target="_blank"
              rel="noopener noreferrer"
              className="block overflow-hidden rounded-xl border border-night-700/70 bg-night-900/60 transition-colors hover:border-gold/40"
            >
              <img
                src={meta.dashboard}
                alt={`${meta.title} dashboard`}
                loading="lazy"
                className="block w-full"
              />
            </a>
            {meta.dashboardNote && (
              <p className="mt-2.5 max-w-3xl text-[11px] leading-relaxed text-mist-500">
                {meta.dashboardNote}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1400px] px-5 py-5 sm:px-8">
        <Suspense fallback={<Loading />}>
          {meta.id === "fashion" && <CaseFashion />}
          {meta.id === "layoffs" && <CaseLayoffs />}
          {meta.id === "attrition" && <CaseAttrition />}
          {meta.id === "bike" && <CaseBike />}
          {meta.id === "superstore" && <CaseSuperstore />}
        </Suspense>

        <div className="mt-8 border-t border-night-800 pt-6">
          <button onClick={onBack} className="btn btn-ghost">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M19 12H5M11 18l-6-6 6-6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to all projects
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================== FOOTER ============================== */

function RepoIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="border-t border-night-800 bg-night-950">
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <button onClick={onHome} className="flex items-center gap-2.5 text-left">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-gold/40 bg-gold/10 font-display text-[11px] font-bold text-gold">
              FRY
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Farshal Rauzani Yuzka</p>
              <p className="text-[11px] text-mist-600">
                Data Analyst &amp; Policy Research
              </p>
            </div>
          </button>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-mist-500">
            <a href="#about" className="hover:text-gold">About</a>
            <a href="#skills" className="hover:text-gold">Skills</a>
            <a href="#projects" className="hover:text-gold">Projects</a>
            <a href="#contact" className="hover:text-gold">Contact</a>
            <a
              href="https://github.com/Farshal"
              target="_blank"
              rel="noreferrer noopener"
              className="hover:text-gold"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-night-800/70 pt-6 text-[11px] text-mist-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            All data comes from public datasets and personal portfolio work. It contains no
            internal or personal data.
          </p>
          <p className="font-mono">React · TypeScript · Tailwind · Recharts</p>
        </div>
      </div>
    </footer>
  );
}
