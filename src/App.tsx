import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  FileBarChart,
  Gauge,
  Info,
  LineChart,
  MapPinned,
  Menu,
  MoveRight,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Market = {
  city: string;
  state: string;
  score: number;
  demand: number;
  scarcity: number;
  economics: number;
  readiness: number;
  capex: number;
  utilization: number;
  electricity: number;
  growth: number;
  incentive: number;
  recommendation: "Prioritize" | "Watchlist" | "Defer";
};

const markets: Market[] = [
  { city: "Dallas", state: "TX", score: 82, demand: 88, scarcity: 73, economics: 84, readiness: 79, capex: 2.4, utilization: 34, electricity: 0.09, growth: 16, incentive: 7, recommendation: "Prioritize" },
  { city: "Phoenix", state: "AZ", score: 79, demand: 82, scarcity: 86, economics: 77, readiness: 71, capex: 2.55, utilization: 31, electricity: 0.11, growth: 15, incentive: 6, recommendation: "Prioritize" },
  { city: "Atlanta", state: "GA", score: 74, demand: 79, scarcity: 68, economics: 76, readiness: 75, capex: 2.65, utilization: 29, electricity: 0.1, growth: 13, incentive: 7, recommendation: "Watchlist" },
  { city: "Chicago", state: "IL", score: 70, demand: 76, scarcity: 61, economics: 66, readiness: 79, capex: 2.85, utilization: 27, electricity: 0.13, growth: 12, incentive: 8, recommendation: "Watchlist" },
  { city: "Charlotte", state: "NC", score: 67, demand: 69, scarcity: 72, economics: 71, readiness: 61, capex: 2.5, utilization: 25, electricity: 0.1, growth: 11, incentive: 5, recommendation: "Watchlist" },
  { city: "Seattle", state: "WA", score: 63, demand: 72, scarcity: 54, economics: 57, readiness: 80, capex: 3.1, utilization: 23, electricity: 0.16, growth: 10, incentive: 9, recommendation: "Defer" },
];

const ramp = [
  { year: "Y1", base: -1.02, upside: -0.78, downside: -1.25 },
  { year: "Y2", base: -0.34, upside: -0.03, downside: -0.69 },
  { year: "Y3", base: 0.47, upside: 0.93, downside: -0.02 },
  { year: "Y4", base: 1.42, upside: 2.16, downside: 0.62 },
  { year: "Y5", base: 2.58, upside: 3.66, downside: 1.42 },
];

const nav = [
  { label: "Executive decision", target: "executive-decision", icon: Target },
  { label: "Market screen", target: "market-screen", icon: MapPinned },
  { label: "Unit economics", target: "unit-economics", icon: CircleDollarSign },
  { label: "Scenario builder", target: "scenario-builder", icon: SlidersHorizontal },
  { label: "Methodology", target: "methodology", icon: BookOpen },
];

function money(value: number) {
  return `$${value.toFixed(2)}M`;
}

function App() {
  const [activeTab, setActiveTab] = useState("Executive decision");
  const [selectedCity, setSelectedCity] = useState("Dallas");
  const [utilizationDelta, setUtilizationDelta] = useState(0);
  const [capexDelta, setCapexDelta] = useState(0);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const selected = markets.find((market) => market.city === selectedCity) ?? markets[0];

  const scrollToSection = (label: string) => {
    const target = nav.find((item) => item.label === label)?.target;
    if (!target) return;
    setActiveTab(label);
    setShowMobileNav(false);
    const section = document.getElementById(target);
    if (!section) return;
    const headerOffset = window.innerWidth <= 760 ? 66 : 78;
    const top = section.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({
      top,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    const sections = nav
      .map((item) => ({ ...item, element: document.getElementById(item.target) }))
      .filter((item): item is (typeof nav)[number] & { element: HTMLElement } => item.element !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const match = sections.find((section) => section.element === visible?.target);
        if (match) setActiveTab(match.label);
      },
      { rootMargin: "-18% 0px -62%", threshold: [0.05, 0.2, 0.5] },
    );
    sections.forEach(({ element }) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const model = useMemo(() => {
    const utilization = selected.utilization + utilizationDelta;
    const capex = selected.capex * (1 + capexDelta / 100);
    const annualRevenue = utilization * 0.115 * 24 * 365 * 0.000001 * 52;
    const ebitda = annualRevenue * 0.44;
    const fiveYearNpv = ebitda * 3.62 - capex;
    const payback = capex / Math.max(ebitda, 0.01);
    return { utilization, capex, annualRevenue, ebitda, fiveYearNpv, payback };
  }, [selected, utilizationDelta, capexDelta]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${showMobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Sparkles size={18} strokeWidth={2.4} /></div>
          <div>
            <div className="brand-name">ATLAS</div>
            <div className="brand-subtitle">MARKET ENTRY LAB</div>
          </div>
          <button className="icon-button close-nav" onClick={() => setShowMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="sidebar-label">PROJECT WORKSPACE</div>
        <nav>
          {nav.map(({ label, icon: Icon }) => (
            <button className={`nav-item ${activeTab === label ? "nav-active" : ""}`} key={label} onClick={() => scrollToSection(label)} aria-current={activeTab === label ? "page" : undefined}>
              <Icon size={17} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="source-chip"><span className="source-dot" />Public-source-informed model</div>
          <p>Illustrative decision model.<br />Not investment advice.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <button className="icon-button" onClick={() => setShowMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <span>ATLAS</span>
          </div>
          <div className="breadcrumb"><span>Strategy Lab</span><MoveRight size={14} /><strong>Commercial EV Charging</strong></div>
          <div className="topbar-actions">
            <button className="top-icon" aria-label="Search"><Search size={18} /></button>
            <button className="top-icon" aria-label="Settings"><Settings2 size={18} /></button>
            <div className="avatar">VT</div>
          </div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">MARKET ENTRY DECISION</div>
            <h1>Commercial EV charging expansion</h1>
            <p>Where should a growth-stage charging operator deploy its next $10M of capital?</p>
          </div>
          <div className="decision-status"><span className="pulse" />Decision ready</div>
        </section>

        <section id="executive-decision" className="decision-band">
          <div className="decision-copy">
            <div className="section-kicker"><BriefcaseBusiness size={15} /> Recommendation</div>
            <h2>Prioritize Dallas now.<br /><span>Stage Phoenix behind it.</span></h2>
            <p>Dallas combines the strongest fleet-demand signal with favorable unit economics and a viable 18-month path to a scalable first cluster.</p>
            <div className="decision-tags"><span>Demand-led</span><span>Capex disciplined</span><span>Execution feasible</span></div>
          </div>
          <div className="decision-metrics">
            <div><span>5-year base NPV</span><strong>{money(model.fiveYearNpv)}</strong><small><ArrowUpRight size={13} /> Dallas selected</small></div>
            <div><span>First-cluster payback</span><strong>{model.payback.toFixed(1)} yrs</strong><small><Clock3 size={13} /> At {model.utilization}% utilization</small></div>
            <div><span>Decision confidence</span><strong>High</strong><small><Check size={13} /> 4 of 5 gates pass</small></div>
          </div>
        </section>

        <section className="kpi-row">
          <Kpi label="Top market score" value={`${markets[0].score}/100`} detail="Dallas-Fort Worth" trend="up" />
          <Kpi label="Unserved demand gap" value="1.8x" detail="Phoenix vs. current public supply" trend="up" />
          <Kpi label="Capital at risk" value="$2.4M" detail="Per launch cluster" trend="flat" />
          <Kpi label="Critical decision gate" value="34%" detail="Target Year 2 utilization" trend="up" />
        </section>

        <section className="dashboard-grid">
          <article id="market-screen" className="panel market-panel">
            <div className="panel-head">
              <div><div className="section-kicker"><BarChart3 size={15} /> Market screen</div><h3>Attractiveness versus execution readiness</h3></div>
              <button className="text-button" onClick={() => scrollToSection("Market screen")}>View framework <MoveRight size={14} /></button>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={278}>
                <BarChart data={markets} layout="vertical" margin={{ top: 6, right: 28, left: 2, bottom: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#d7dde0" />
                  <XAxis type="number" domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#748086", fontSize: 11 }} />
                  <YAxis dataKey="city" type="category" width={72} axisLine={false} tickLine={false} tick={{ fill: "#344247", fontSize: 12, fontWeight: 600 }} />
                  <Tooltip content={<ScoreTooltip />} cursor={{ fill: "#f1f4f4" }} />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={16} onClick={(item) => setSelectedCity(item.city)}>
                    {markets.map((entry) => <Cell key={entry.city} fill={entry.city === selectedCity ? "#0d7b73" : "#9dbab6"} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="market-legend"><span><i className="legend-dot legend-prioritize" />Prioritize</span><span><i className="legend-dot legend-watch" />Watchlist</span><span><i className="legend-dot legend-defer" />Defer</span></div>
          </article>

          <article className="panel gate-panel">
            <div className="panel-head"><div><div className="section-kicker"><Gauge size={15} /> Decision gates</div><h3>Dallas clears four of five gates</h3></div><span className="rank-badge">#1</span></div>
            <div className="gate-list">
              <Gate label="Fleet and corridor demand" value={88} state="Pass" />
              <Gate label="Public charging scarcity" value={73} state="Pass" />
              <Gate label="Cluster unit economics" value={84} state="Pass" />
              <Gate label="Permitting and grid readiness" value={79} state="Pass" />
              <Gate label="Incentive certainty" value={selected.incentive * 10} state="Monitor" />
            </div>
            <div className="panel-callout"><Info size={16} /><span>Next diligence: secure two utility-ready sites before committing the first $2.4M cluster.</span></div>
          </article>

          <article id="unit-economics" className="panel economics-panel">
            <div className="panel-head"><div><div className="section-kicker"><CircleDollarSign size={15} /> Unit economics</div><h3>{selected.city} cluster economics</h3></div>
              <div className="market-picker"><MapPinned size={14} /><select value={selectedCity} onChange={(event) => setSelectedCity(event.target.value)}>{markets.map((market) => <option key={market.city}>{market.city}</option>)}</select><ChevronDown size={14} /></div>
            </div>
            <div className="economics-grid">
              <Metric label="Launch CAPEX" value={money(model.capex)} note="12-port cluster" />
              <Metric label="Annual revenue" value={money(model.annualRevenue)} note="Stabilized run rate" />
              <Metric label="EBITDA margin" value="44%" note="Base case" />
              <Metric label="5-year NPV" value={money(model.fiveYearNpv)} note="8% discount rate" emphasis />
            </div>
            <div className="economics-footer"><span>Input: ${selected.electricity.toFixed(2)}/kWh electricity</span><span>Demand growth: {selected.growth}% CAGR</span></div>
          </article>

          <article id="scenario-builder" className="panel sensitivity-panel">
            <div className="panel-head"><div><div className="section-kicker"><LineChart size={15} /> Scenario builder</div><h3>Value moves with utilization</h3></div><span className="scenario-label">Live model</span></div>
            <div className="slider-group"><div><span>Year 2 utilization</span><strong>{model.utilization}%</strong></div><input type="range" min="20" max="46" value={model.utilization} onChange={(event) => setUtilizationDelta(Number(event.target.value) - selected.utilization)} /></div>
            <div className="slider-group"><div><span>Launch CAPEX variance</span><strong>{capexDelta >= 0 ? "+" : ""}{capexDelta}%</strong></div><input type="range" min="-20" max="20" value={capexDelta} onChange={(event) => setCapexDelta(Number(event.target.value))} /></div>
            <div className="sensitivity-result"><span>Modeled 5-year NPV</span><strong className={model.fiveYearNpv > 0 ? "positive" : "negative"}>{money(model.fiveYearNpv)}</strong><small>{model.fiveYearNpv > 0 ? "Investment clears the base-case hurdle." : "Hold until assumptions improve."}</small></div>
          </article>

          <article className="panel ramp-panel">
            <div className="panel-head"><div><div className="section-kicker"><LineChart size={15} /> Investment ramp</div><h3>Cash generation under three cases</h3></div><span className="mini-note">$M cumulative</span></div>
            <div className="chart-wrap line-chart">
              <ResponsiveContainer width="100%" height={210}>
                <RechartsLineChart data={ramp} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d7dde0" />
                  <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: "#748086", fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#748086", fontSize: 11 }} />
                  <Tooltip content={<RampTooltip />} />
                  <Line type="monotone" dataKey="downside" stroke="#d06c47" strokeWidth={2} strokeDasharray="5 4" dot={false} />
                  <Line type="monotone" dataKey="base" stroke="#0d7b73" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="upside" stroke="#1a9cc8" strokeWidth={2} strokeDasharray="5 4" dot={false} />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
            <div className="line-legend"><span><i className="line base" />Base</span><span><i className="line upside" />Upside</span><span><i className="line downside" />Downside</span></div>
          </article>

          <article className="panel plan-panel">
            <div className="panel-head"><div><div className="section-kicker"><FileBarChart size={15} /> Action plan</div><h3>90-day launch sequence</h3></div><button className="icon-button" aria-label="Open plan"><ArrowUpRight size={17} /></button></div>
            <ol className="action-plan">
              <li><span>01</span><div><strong>Validate site pipeline</strong><p>Secure 20 candidate sites, then prioritize 2 utility-ready anchors.</p></div></li>
              <li><span>02</span><div><strong>Pressure-test economics</strong><p>Run tariff, demand-charge, and utilization sensitivity with utility partners.</p></div></li>
              <li><span>03</span><div><strong>Commit first cluster</strong><p>Release CAPEX only after demand, grid, and site-control gates pass.</p></div></li>
            </ol>
          </article>
        </section>

        <section id="methodology" className="methodology-strip">
          <div><BookOpen size={18} /><span><strong>Methodology:</strong> weighted scorecard across demand, scarcity, economics, and execution readiness.</span></div>
          <div><Info size={18} /><span><strong>Data note:</strong> illustrative model calibrated to public-source categories including DOE AFDC, EIA, BLS, and Census.</span></div>
        </section>
      </main>
    </div>
  );
}

function Kpi({ label, value, detail, trend }: { label: string; value: string; detail: string; trend: "up" | "flat" }) {
  return <article className="kpi-card"><div className="kpi-label">{label}</div><div className="kpi-value">{value}</div><div className={`kpi-detail ${trend}`}><span>{trend === "up" ? <ArrowUpRight size={14} /> : <MoveRight size={14} />}</span>{detail}</div></article>;
}

function Gate({ label, value, state }: { label: string; value: number; state: "Pass" | "Monitor" }) {
  return <div className="gate"><div className="gate-top"><span>{label}</span><strong className={state === "Pass" ? "pass" : "monitor"}>{state}</strong></div><div className="meter"><span style={{ width: `${value}%` }} /></div></div>;
}

function Metric({ label, value, note, emphasis = false }: { label: string; value: string; note: string; emphasis?: boolean }) {
  return <div className={`metric ${emphasis ? "metric-emphasis" : ""}`}><span>{label}</span><strong>{value}</strong><small>{note}</small></div>;
}

function ScoreTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Market }> }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return <div className="chart-tooltip"><strong>{item.city}, {item.state}</strong><span>Attractiveness score <b>{item.score}/100</b></span><span>Demand signal <b>{item.demand}</b></span><span>Execution readiness <b>{item.readiness}</b></span></div>;
}

function RampTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ dataKey: string; value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((item) => <span key={item.dataKey}>{item.dataKey} <b>${item.value.toFixed(2)}M</b></span>)}</div>;
}

export default App;
