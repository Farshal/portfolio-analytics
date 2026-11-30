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
  tools: string[];
};

const CASE_META: Record<CaseId, CaseMeta> = {
  fashion: {
    id: "fashion",
    title: "E-Commerce Revenue Loss",
    tag: "E-commerce",
    question: "Where is revenue leaking, and which part of it is actually controllable?",
    tools: ["Google Sheets", "Looker Studio"],
  },
  layoffs: {
    id: "layoffs",
    title: "The Global Tech Layoff Wave",
    tag: "Labour Market",
    question: "Which sectors were hit hardest, and where does media stand?",
    tools: ["MySQL", "Looker Studio"],
  },
  attrition: {
    id: "attrition",
    title: "Employee Attrition Drivers",
    tag: "People Analytics",
    question: "Which retention factor is most within a manager's control?",
    tools: ["Excel", "Power BI (DAX)"],
  },
  bike: {
    id: "bike",
    title: "Customer Segmentation",
    tag: "Marketing",
    question: "Who actually buys, and what distinguishes them?",
    tools: ["Excel", "Pivot Table"],
  },
  superstore: {
    id: "superstore",
    title: "Retail Profitability",
    tag: "Retail",
    question: "Why doesn't high sales volume translate into high profit?",
    tools: ["SQL (SQLite)"],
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
        scrolled={scrolled}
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
            <div className="flex flex-wrap gap-1.5">
              {meta.tools.map((t) => (
                <span key={t} className="badge-sm font-mono text-[10px]">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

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
