import type {
  AllDatasets,
  AllChartBoxMeta,
  ChartBoxMeta,
  ChartBoxMetaByPanel,
  MinistryDataset,
  MinistryTab,
  DatasetEntry,
} from "../types";
import {
  overviewList,
  licenseByMedia,
  renewalStatus,
  divisionStats,
  noticeTypes,
  timelineItems,
  complaintTypes,
  genreData,
  filmYearlyData,
  fakeSource,
  fakeNewsTopic,
  riskRadar,
  alerts,
  digitalAccessByDivision,
  outreachTrend,
  culturalProgramMix,
  communityBroadcastInitiatives,
} from "../data/informationData";
import {
  kpiData as bizKpis,
  tradeVolume,
  exportComposition,
  exportDestinations,
  tradeBalanceRows,
  registrationsBySector,
  businessDensity,
  fdiTrend,
  enterpriseShare,
  monthlyExportGrowth,
  importComposition,
  logisticsPerformance,
} from "../data/businessData";
import {
  kpiData as healthKpis,
  dailyPatients,
  hospitalCapacity,
  diseaseCases,
  vaccinationProgress,
  labTests,
  geoHealthData,
  monthlyTrends,
  staffDistribution,
  healthAlerts,
  maternalIndicators,
  responseTrends,
} from "../data/healthData";
import {
  medicineKpis,
  supplyDemand,
  topMedicineDemand,
  productionBreakdown,
  medicineAvailability,
  qualityIssues,
  importExport,
  priceTrends,
  geoAccess,
  pharmaRegistry,
  inspectionPerformance,
  coldChainMonitoring,
} from "../data/medicineData";

const STORAGE_KEY = "gov_dashboard_datasets";
const CHART_META_KEY = "gov_dashboard_chart_box_meta";

export function getAllDatasets(): AllDatasets {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as AllDatasets;
    } catch {
      // fall through to defaults
    }
  }
  return getDefaultDatasets();
}

export function getMinistryDataset(tab: MinistryTab): MinistryDataset {
  const all = getAllDatasets();
  return all[tab];
}

export function saveMinistryDataset(
  tab: MinistryTab,
  dataset: MinistryDataset,
): void {
  const all = getAllDatasets();
  all[tab] = dataset;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function addEntry(tab: MinistryTab, entry: DatasetEntry): void {
  const dataset = getMinistryDataset(tab);
  dataset.entries.push(entry);
  saveMinistryDataset(tab, dataset);
}

export function deleteEntry(tab: MinistryTab, entryId: string): void {
  const dataset = getMinistryDataset(tab);
  dataset.entries = dataset.entries.filter((e) => e.id !== entryId);
  saveMinistryDataset(tab, dataset);
}

export function updateEntry(
  tab: MinistryTab,
  entryId: string,
  updated: Partial<DatasetEntry>,
): void {
  const dataset = getMinistryDataset(tab);
  dataset.entries = dataset.entries.map((e) =>
    e.id === entryId ? { ...e, ...updated } : e,
  );
  saveMinistryDataset(tab, dataset);
}

const normalizePanelId = (panelId: string) => panelId.trim().toLowerCase();

function getAllChartBoxMeta(): AllChartBoxMeta {
  const raw = sessionStorage.getItem(CHART_META_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as AllChartBoxMeta;
    } catch {
      // fall through to empty chart metadata
    }
  }
  return {};
}

function saveAllChartBoxMeta(allMeta: AllChartBoxMeta): void {
  sessionStorage.setItem(CHART_META_KEY, JSON.stringify(allMeta));
}

export function getChartBoxMeta(
  tab: MinistryTab,
  panelId: string,
): ChartBoxMeta | null {
  const allMeta = getAllChartBoxMeta();
  const tabMeta = allMeta[tab];
  if (!tabMeta) return null;
  return tabMeta[normalizePanelId(panelId)] ?? null;
}

export function getChartBoxMetaByTab(tab: MinistryTab): ChartBoxMetaByPanel {
  const allMeta = getAllChartBoxMeta();
  return allMeta[tab] ?? {};
}

export function saveChartBoxMeta(
  tab: MinistryTab,
  panelId: string,
  meta: ChartBoxMeta,
): void {
  const allMeta = getAllChartBoxMeta();
  allMeta[tab] = {
    ...(allMeta[tab] ?? {}),
    [normalizePanelId(panelId)]: meta,
  };
  saveAllChartBoxMeta(allMeta);
}

export function deleteChartBoxMeta(tab: MinistryTab, panelId: string): void {
  const allMeta = getAllChartBoxMeta();
  const tabMeta = { ...(allMeta[tab] ?? {}) };
  delete tabMeta[normalizePanelId(panelId)];
  allMeta[tab] = tabMeta;
  saveAllChartBoxMeta(allMeta);
}

function getDefaultDatasets(): AllDatasets {
  return {
    information: { entries: generateInfoBroadcastingData() },
    health: { entries: generateHealthData() },
    business: { entries: generateBusinessData() },
    medicine: { entries: generateMedicineData() },
  };
}

function generateInfoBroadcastingData(): DatasetEntry[] {
  const entries: DatasetEntry[] = [];
  let id = 1;

  // --- Overview KPIs ---
  for (const kpi of overviewList) {
    entries.push({
      id: `info-${id++}`,
      category: "Overview KPIs",
      label: kpi.label,
      value: kpi.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Media Regulation (License by Media Type) ---
  for (const m of licenseByMedia) {
    entries.push({
      id: `info-${id++}`,
      category: "Media Regulation",
      label: `${m.mediaType} Licenses`,
      value: m.active,
      value2: m.pending,
      value3: m.expired,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // Renewal status totals
  for (const r of renewalStatus) {
    entries.push({
      id: `info-${id++}`,
      category: "Media Regulation",
      label: `Renewal - ${r.name}`,
      value: r.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Press & Notices (Timeline items) ---
  for (const t of timelineItems) {
    entries.push({
      id: `info-${id++}`,
      category: "Press & Notices",
      label: t.title,
      value: 1,
      date: t.date,
      region: "Dhaka",
    });
  }

  // Notice type mix
  for (const n of noticeTypes) {
    entries.push({
      id: `info-${id++}`,
      category: "Press & Notices",
      label: `Notice - ${n.name}`,
      value: n.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Film & Culture ---
  for (const f of filmYearlyData) {
    entries.push({
      id: `info-${id++}`,
      category: "Film & Culture",
      label: `Films Certified ${f.year}`,
      value: f.count,
      date: `${f.year}-12-31`,
      region: "Dhaka",
    });
  }

  for (const g of genreData) {
    entries.push({
      id: `info-${id++}`,
      category: "Film & Culture",
      label: `Genre - ${g.name}`,
      value: g.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // Cultural programs
  for (const cp of culturalProgramMix) {
    entries.push({
      id: `info-${id++}`,
      category: "Film & Culture",
      label: cp.programType,
      value: cp.episodes,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Citizen Services ---
  for (const c of complaintTypes) {
    entries.push({
      id: `info-${id++}`,
      category: "Citizen Services",
      label: `Complaints - ${c.name}`,
      value: c.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Engagement (Social Media / Fake News sources) ---
  for (const s of fakeSource) {
    entries.push({
      id: `info-${id++}`,
      category: "Engagement",
      label: `Social Source - ${s.name}`,
      value: s.value,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Analytics (Fake News by topic + Risk Radar) ---
  for (const fn of fakeNewsTopic) {
    entries.push({
      id: `info-${id++}`,
      category: "Analytics",
      label: `Fake News - ${fn.topic}`,
      value: fn.count,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  for (const rr of riskRadar) {
    entries.push({
      id: `info-${id++}`,
      category: "Analytics",
      label: `Risk - ${rr.source}`,
      value: rr.risk,
      date: "2026-02-01",
      region: "Dhaka",
    });
  }

  // --- Geo Insights ---
  for (const d of divisionStats) {
    entries.push({
      id: `info-${id++}`,
      category: "Geo Insights",
      label: d.division,
      value: d.requests,
      value2: d.licenses,
      value3: d.density,
      date: "2026-02-01",
      region: d.division,
    });
  }

  // --- Alerts ---
  for (const a of alerts) {
    entries.push({
      id: `info-${id++}`,
      category: "Alerts",
      label: a.title,
      value: a.severity === "High" ? 2 : 1,
      date: a.eta,
      region: "Dhaka",
    });
  }

  // --- Digital Access ---
  for (const da of digitalAccessByDivision) {
    entries.push({
      id: `info-${id++}`,
      category: "Digital Access",
      label: `Digital Access - ${da.division}`,
      value: da.udcCenters,
      value2: da.citizensServed,
      value3: da.broadbandCoverage,
      date: "2026-02-01",
      region: da.division,
    });
  }

  // --- Cultural Broadcasting ---
  for (const ot of outreachTrend) {
    entries.push({
      id: `info-${id++}`,
      category: "Cultural Broadcasting",
      label: `Outreach - ${ot.month}`,
      value: Math.round(ot.tvAudienceM * 1_000_000),
      value2: Math.round(ot.radioAudienceM * 1_000_000),
      value3: Math.round(ot.socialReachM * 1_000_000),
      date: `2026-${String(["Jan", "Feb", "Mar", "Apr", "May", "Jun"].indexOf(ot.month) + 1).padStart(2, "0")}-01`,
      region: "Dhaka",
    });
  }

  for (const cb of communityBroadcastInitiatives) {
    entries.push({
      id: `info-${id++}`,
      category: "Cultural Broadcasting",
      label: cb.initiative,
      value: cb.status === "Active" ? 1 : 0,
      date: cb.start,
      region: "Dhaka",
    });
  }

  return entries;
}

function generateHealthData(): DatasetEntry[] {
  const date = "2026-03-03";
  const entries: DatasetEntry[] = [];
  let id = 1;

  // Overview KPIs
  for (const kpi of healthKpis) {
    entries.push({
      id: `health-${id++}`,
      category: "Overview KPIs",
      label: kpi.title,
      value: typeof kpi.value === "number" ? kpi.value : 0,
      date,
      region: "National",
    });
  }

  // Daily Patients
  for (const row of dailyPatients) {
    entries.push({
      id: `health-${id++}`,
      category: "Daily Patients",
      label: `Patients - ${row.day}`,
      value: row.patients,
      date,
      region: "National",
    });
  }

  // Hospital Capacity
  for (const row of hospitalCapacity) {
    entries.push({
      id: `health-${id++}`,
      category: "Hospital Capacity",
      label: `${row.type} - Occupied Beds`,
      value: row.occupiedBeds,
      value2: row.freeBeds,
      value3: row.utilizationPercent,
      date,
      region: "National",
    });
  }

  // Disease Surveillance
  for (const row of diseaseCases) {
    entries.push({
      id: `health-${id++}`,
      category: "Disease Surveillance",
      label: row.disease,
      value: row.cases,
      date,
      region: "National",
    });
  }

  // Vaccination
  for (const row of vaccinationProgress) {
    entries.push({
      id: `health-${id++}`,
      category: "Vaccination",
      label: row.vaccine,
      value: row.vaccinated,
      value2: row.targetPopulation,
      value3: row.percent,
      date,
      region: "National",
    });
  }

  // Lab Tests
  for (const row of labTests) {
    entries.push({
      id: `health-${id++}`,
      category: "Lab Tests",
      label: row.testType,
      value: row.testsToday,
      date,
      region: "National",
    });
  }

  // Geo Health Data
  for (const row of geoHealthData) {
    entries.push({
      id: `health-${id++}`,
      category: "Geo Insights",
      label: `${row.division} - Patients`,
      value: row.patientVolume,
      value2: row.diseaseHotspots,
      value3: row.clinicDensity,
      date,
      region: row.division,
    });
  }

  // Monthly Trends
  for (const row of monthlyTrends) {
    entries.push({
      id: `health-${id++}`,
      category: "Monthly Trends",
      label: `${row.month} - Patients`,
      value: row.patients,
      value2: row.vaccinationsAdministered,
      date,
      region: "National",
    });
  }

  // Staff Distribution
  for (const row of staffDistribution) {
    entries.push({
      id: `health-${id++}`,
      category: "Staff",
      label: row.category,
      value: row.count,
      date,
      region: "National",
    });
  }

  // Alerts
  for (const row of healthAlerts) {
    entries.push({
      id: `health-${id++}`,
      category: "Alerts",
      label: `${row.district} - ${row.issue}`,
      value: row.reports,
      date,
      region: row.district,
    });
  }

  // Maternal Indicators
  for (const row of maternalIndicators) {
    entries.push({
      id: `health-${id++}`,
      category: "Maternal & Child",
      label: `${row.month} - ANC Coverage`,
      value: row.ancCoverage,
      value2: row.institutionalDelivery,
      value3: row.pncCoverage,
      date,
      region: "National",
    });
  }

  // Emergency Response
  for (const row of responseTrends) {
    entries.push({
      id: `health-${id++}`,
      category: "Emergency Response",
      label: `${row.month} - Avg Response (min)`,
      value: row.avgResponseMinutes,
      value2: row.targetMinutes,
      date,
      region: "National",
    });
  }

  return entries;
}

function generateBusinessData(): DatasetEntry[] {
  const date = "2026-03-03";
  const entries: DatasetEntry[] = [];
  let id = 1;

  // KPIs
  for (const kpi of bizKpis) {
    const numVal = typeof kpi.value === "number" ? kpi.value : 0;
    entries.push({
      id: `biz-${id++}`,
      category: "Overview KPIs",
      label: kpi.title,
      value: numVal,
      date,
      region: "National",
    });
  }

  // Trade Volume (quarterly)
  for (const row of tradeVolume) {
    entries.push({
      id: `biz-${id++}`,
      category: "Trade Volume",
      label: `${row.quarter} - Exports`,
      value: row.exports,
      value2: row.imports,
      date,
      region: "National",
    });
  }

  // Export Composition
  for (const row of exportComposition) {
    entries.push({
      id: `biz-${id++}`,
      category: "Export Composition",
      label: row.sector,
      value: row.value,
      date,
      region: "National",
    });
  }

  // Export Destinations
  for (const row of exportDestinations) {
    entries.push({
      id: `biz-${id++}`,
      category: "Export Destinations",
      label: row.country,
      value: row.exports,
      date,
      region: row.country,
    });
  }

  // Trade Balance
  for (const row of tradeBalanceRows) {
    entries.push({
      id: `biz-${id++}`,
      category: "Trade Balance",
      label: row.country,
      value: row.exports,
      value2: row.imports,
      value3: row.balance,
      date,
      region: row.country,
    });
  }

  // Business Registrations by Sector
  for (const row of registrationsBySector) {
    entries.push({
      id: `biz-${id++}`,
      category: "Registrations",
      label: row.sector,
      value: row.y2024,
      value2: row.y2023,
      value3: row.y2022,
      date,
      region: "National",
    });
  }

  // Business Density by Division
  for (const row of businessDensity) {
    entries.push({
      id: `biz-${id++}`,
      category: "Geo Insights",
      label: row.displayName,
      value: row.registeredBusinesses,
      date,
      region: row.division,
    });
  }

  // FDI Trend
  for (const row of fdiTrend) {
    entries.push({
      id: `biz-${id++}`,
      category: "FDI",
      label: `FDI ${row.year}`,
      value: row.fdi,
      date,
      region: "National",
    });
  }

  // Enterprise Share
  for (const row of enterpriseShare) {
    entries.push({
      id: `biz-${id++}`,
      category: "Enterprise Share",
      label: row.type,
      value: row.percent,
      date,
      region: "National",
    });
  }

  // Monthly Export Growth
  for (const row of monthlyExportGrowth) {
    entries.push({
      id: `biz-${id++}`,
      category: "Export Growth",
      label: `${row.month} - Growth%`,
      value: row.growth,
      date,
      region: "National",
    });
  }

  // Import Composition
  for (const row of importComposition) {
    entries.push({
      id: `biz-${id++}`,
      category: "Import Composition",
      label: row.category,
      value: row.value,
      date,
      region: "National",
    });
  }

  // Logistics Performance
  for (const row of logisticsPerformance) {
    entries.push({
      id: `biz-${id++}`,
      category: "Logistics",
      label: row.port,
      value: row.containerKteu,
      value2: row.clearanceHours,
      date,
      region: row.port,
    });
  }

  return entries;
}

function generateMedicineData(): DatasetEntry[] {
  const date = "2026-03-03";
  const entries: DatasetEntry[] = [];
  let id = 1;

  // Overview KPIs
  for (const kpi of medicineKpis) {
    const numVal = typeof kpi.value === "number" ? kpi.value : 0;
    entries.push({
      id: `med-${id++}`,
      category: "Overview KPIs",
      label: kpi.title,
      value: numVal,
      date,
      region: "National",
    });
  }

  // Supply & Demand
  for (const row of supplyDemand) {
    entries.push({
      id: `med-${id++}`,
      category: "Supply & Demand",
      label: `${row.month} - Supply`,
      value: row.supply,
      value2: row.demand,
      value3: row.gap,
      date,
      region: "National",
    });
  }

  // Top Medicine Demand
  for (const row of topMedicineDemand) {
    entries.push({
      id: `med-${id++}`,
      category: "Top Demand",
      label: row.medicine,
      value: row.demand,
      date,
      region: "National",
    });
  }

  // Production Breakdown
  for (const row of productionBreakdown) {
    entries.push({
      id: `med-${id++}`,
      category: "Production",
      label: `${row.sector} - Tablets`,
      value: row.tablets,
      value2: row.syrups,
      value3: row.injections,
      date,
      region: "National",
    });
  }

  // Medicine Availability
  for (const row of medicineAvailability) {
    entries.push({
      id: `med-${id++}`,
      category: "Medicine Availability",
      label: row.region,
      value: row.stockUnits,
      value2: row.criticalStockOut,
      value3: row.daysOfSupply,
      date,
      region: row.region,
    });
  }

  // Quality Issues
  for (const row of qualityIssues) {
    entries.push({
      id: `med-${id++}`,
      category: "Quality Issues",
      label: row.category,
      value: row.reports,
      date,
      region: "National",
    });
  }

  // Import / Export
  for (const row of importExport) {
    entries.push({
      id: `med-${id++}`,
      category: "Trade",
      label: `${row.year} - Imports`,
      value: row.imports,
      value2: row.exports,
      date,
      region: "National",
    });
  }

  // Price Trends
  for (const row of priceTrends) {
    entries.push({
      id: `med-${id++}`,
      category: "Price Trends",
      label: `${row.year} - Price Index`,
      value: row.avgPriceIndex,
      value2: row.inflation,
      date,
      region: "National",
    });
  }

  // Geo Access
  for (const row of geoAccess) {
    entries.push({
      id: `med-${id++}`,
      category: "Geo Access",
      label: row.displayName,
      value: row.accessScore,
      value2: row.supplyCoverage,
      date,
      region: row.division,
    });
  }

  // Pharma Registry
  for (const row of pharmaRegistry) {
    entries.push({
      id: `med-${id++}`,
      category: "Pharma Registry",
      label: row.company,
      value: row.activeLicenses,
      date,
      region: row.location,
    });
  }

  // Inspection Performance
  for (const row of inspectionPerformance) {
    entries.push({
      id: `med-${id++}`,
      category: "Inspections",
      label: `${row.month} - Inspections`,
      value: row.inspections,
      value2: row.violations,
      value3: row.recalls,
      date,
      region: "National",
    });
  }

  // Cold Chain
  for (const row of coldChainMonitoring) {
    entries.push({
      id: `med-${id++}`,
      category: "Cold Chain",
      label: row.division,
      value: row.utilization,
      value2: row.breaches,
      value3: row.backupHours,
      date,
      region: row.division,
    });
  }

  return entries;
}
