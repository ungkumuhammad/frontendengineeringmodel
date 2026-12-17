// Central registry of engineering modules migrated from the legacy standalone
// HTML calculators. Each entry maps a URL slug to the embedded asset and its
// presentation metadata. This is the single source of truth for the sidebar,
// the /modules index, and the /modules/[slug] dynamic route.
//
// To add a native React module later, add an entry with `component: true` and
// render it directly instead of via <ModuleFrame>.

export interface ModuleDefinition {
  slug: string;
  title: string;
  description: string;
  category: "Techno-Economics" | "Pipeline Sizing" | "Commercial Assessment" | "Engineering Design";
  // Path (under /public) to the self-contained legacy HTML calculator.
  htmlPath: string;
  icon: string;
}

export const MODULES: ModuleDefinition[] = [
  {
    slug: "gas-power-lcoe",
    title: "G2P Modeling Tool",
    description:
      "Gas-to-power LCOE modeling for reciprocating engines and CCGT on H₂/NH₃-natural gas blends — required fuel KTPA, CapEx/OpEx breakdown, N+1 redundancy, Excel export.",
    category: "Techno-Economics",
    htmlPath: "/modules/gas-power-lcoe.html",
    icon: "bolt",
  },
  {
    slug: "multigas-converter",
    title: "Multi-Fuel Energy Equivalency",
    description:
      "Energy and mass balance converter across multiple fuels — normalize between mass, volume, and energy units.",
    category: "Techno-Economics",
    htmlPath: "/modules/multigas-converter.html",
    icon: "swap",
  },
  {
    slug: "pipeline-sizing",
    title: "H2 & NH3 Pipeline Sizing Calculator",
    description:
      "General-purpose pipeline hydraulic sizing — pressure drop, velocity, and diameter selection for hydrogen and ammonia.",
    category: "Pipeline Sizing",
    htmlPath: "/modules/pipeline-sizing.html",
    icon: "pipe",
  },
  {
    slug: "hydrogen-blend-calculator",
    title: "H₂/NH₃ Blend Calculator",
    description:
      "Blends Grey, Blue, and Green hydrogen (or ammonia) by carbon intensity target or price target — resultant blended price/CI, sensitivity analysis, and Excel export.",
    category: "Commercial Assessment",
    htmlPath: "/modules/hydrogen-blend-calculator.html",
    icon: "coin",
  },
  {
    slug: "nh3-cracker-design",
    title: "NH₃ Cracker Design",
    description:
      "Ammonia cracker sizing from required H₂ capacity on KBR H2ACT, Duiker AHC or custom fuel pathways (clean fuel, natural gas, maximum NG with double PSA) — NH₃, fuel, power and CO₂, a Total Cost view (KBR ISBL + OSBL curves, full project CAPEX build-up, price-driven OPEX and LCOH), KBR ISBL and OSBL equipment lists, and a block flow diagram. Link the NH₃ demand straight into the NH₃ Storage Design module.",
    category: "Engineering Design",
    htmlPath: "/modules/nh3-cracker-design.html",
    icon: "flame",
  },
  {
    slug: "nh3-storage-design",
    title: "NH₃ Storage Design",
    description:
      "Refrigerated ammonia tank sizing from throughput, ship class and buffer rules — PGS 12 liquid levels and compliance check, a storage level & capacity due-diligence check of a given tank (TEPSA T-101), tank dimensions, CAPEX, break-even storage tariff, optimum ship/tank size, and a register of terminal operator offers. Excel and project-file export.",
    category: "Engineering Design",
    htmlPath: "/modules/nh3-storage-design.html",
    icon: "tank",
  },
  {
    slug: "lca-carbon-intensity",
    title: "H₂/NH₃ Value-Chain LCA",
    description:
      "Life-cycle carbon intensity from production, shipping, terminal storage and cracking to end use — compliance against EU RFNBO, Japan, Korea and the Singapore-Asia Taxonomy in g CO₂e/MJ, kg CO₂e/kg H₂ or kg CO₂e/kg NH₃, a dual-fuel NH₃/diesel blend slider with voyage fuel cost, NH₃ vs natural-gas cost by cracker ratio, grid emission factors by country, per-node breakdown and CSV export.",
    category: "Commercial Assessment",
    htmlPath: "/modules/lca-carbon-intensity.html",
    icon: "leaf",
  },
];

export function getModule(slug: string): ModuleDefinition | undefined {
  return MODULES.find((m) => m.slug === slug);
}
