import { useState, useEffect, useMemo } from "react";
import { getMinistryDataset } from "../utils/storage";
import type { DatasetEntry } from "../types";
import { FiBarChart2 } from "react-icons/fi";

import * as infoData from "../data/informationData";
import * as bizData from "../data/businessData";
import * as healthData from "../data/healthData";
import * as medData from "../data/medicineData";

// Generalized hydration helper
function hydrate<T>(
  staticData: T[],
  category: string,
  entries: DatasetEntry[],
  labelCreator: (item: T) => string,
  updater: (item: T, entry: DatasetEntry) => T,
  creator?: (entry: DatasetEntry) => T | null,
): T[] {
  const result = staticData.map((item) => {
    const label = labelCreator(item);
    const entry = entries.find(
      (e) => e.category === category && e.label === label,
    );
    return entry ? updater(item, entry) : item;
  });

  if (creator) {
    const existingLabels = new Set(staticData.map(labelCreator));
    const additions = entries.filter(
      (e) => e.category === category && !existingLabels.has(e.label),
    );
    additions.forEach((e) => {
      const newItem = creator(e);
      if (newItem) result.push(newItem);
    });
  }
  return result;
}

const safeNum = (val: string | number | undefined, fallback = 0) => {
  const n = Number(val);
  return isNaN(n) ? fallback : n;
};

// Information Dashboard
export function useInformationData() {
  const [entries, setEntries] = useState<DatasetEntry[]>([]);

  useEffect(() => {
    setEntries(getMinistryDataset("information").entries);
  }, []);

  return useMemo(() => {
    return {
      ...infoData, // fallback for unmapped arrays
      overviewList: hydrate(
        infoData.overviewList,
        "Overview KPIs",
        entries,
        (i) => i.label,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          label: e.label,
          value: safeNum(e.value),
          change: "Imported from dataset",
          icon: infoData.overviewList[0]?.icon ?? FiBarChart2,
          isPositive: true,
        }),
      ),
      licenseByMedia: hydrate(
        infoData.licenseByMedia,
        "Media Regulation",
        entries,
        (i) => `${i.mediaType} Licenses`,
        (i, e) => ({
          ...i,
          active: safeNum(e.value),
          pending: safeNum(e.value2),
          expired: safeNum(e.value3),
        }),
        (e) => ({
          mediaType: e.label.replace(" Licenses", ""),
          active: safeNum(e.value),
          pending: safeNum(e.value2),
          expired: safeNum(e.value3),
        }),
      ),
      renewalStatus: hydrate(
        infoData.renewalStatus,
        "Media Regulation",
        entries,
        (i) => `Renewal - ${i.name}`,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          name: e.label.replace("Renewal - ", ""),
          value: safeNum(e.value),
        }),
      ),
      divisionStats: hydrate(
        infoData.divisionStats,
        "Geo Insights",
        entries,
        (i) => `${i.division} - Media Requests`,
        (i, e) => ({
          ...i,
          requests: safeNum(e.value),
          licenses: safeNum(e.value2),
          violationIncidents: safeNum(e.value3),
        }),
      ),
      noticeTypes: hydrate(
        infoData.noticeTypes,
        "Press & Notices",
        entries,
        (i) => `Notice - ${i.name}`,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          name: e.label.replace("Notice - ", ""),
          value: safeNum(e.value),
        }),
      ),
      filmYearlyData: hydrate(
        infoData.filmYearlyData,
        "Film & Culture",
        entries,
        (i) => `Films Certified ${i.year}`,
        (i, e) => ({ ...i, count: safeNum(e.value) }),
        (e) => ({
          year: e.label.replace("Films Certified ", ""),
          count: safeNum(e.value),
        }),
      ),
      genreData: hydrate(
        infoData.genreData,
        "Film & Culture",
        entries,
        (i) => `Genre - ${i.name}`,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          name: e.label.replace("Genre - ", ""),
          value: safeNum(e.value),
        }),
      ),
      complaintTypes: hydrate(
        infoData.complaintTypes,
        "Citizen Services",
        entries,
        (i) => `Complaints - ${i.name}`,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          name: e.label.replace("Complaints - ", ""),
          value: safeNum(e.value),
        }),
      ),
      fakeSource: hydrate(
        infoData.fakeSource,
        "Engagement",
        entries,
        (i) => `Social Source - ${i.name}`,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          name: e.label.replace("Social Source - ", ""),
          value: safeNum(e.value),
        }),
      ),
      alerts: hydrate(
        infoData.alerts,
        "Alerts",
        entries,
        (i) => i.title,
        (i, e) => ({ ...i, severity: e.value as any }),
        (e) => ({
          title: e.label,
          severity: e.value as any,
          owner: "System",
          eta: "N/A",
        }),
      ),
      digitalAccessByDivision: hydrate(
        infoData.digitalAccessByDivision,
        "Digital Access",
        entries,
        (i) => `Digital Access - ${i.division}`,
        (i, e) => ({
          ...i,
          udcCenters: safeNum(e.value),
          citizensServed: safeNum(e.value2),
          broadbandCoverage: safeNum(e.value3),
        }),
        (e) => ({
          division: e.label.replace("Digital Access - ", "") as any,
          udcCenters: safeNum(e.value),
          citizensServed: safeNum(e.value2),
          broadbandCoverage: safeNum(e.value3),
        }),
      ),
      culturalProgramMix: hydrate(
        infoData.culturalProgramMix,
        "Film & Culture",
        entries,
        (i) => i.programType,
        (i, e) => ({ ...i, episodes: safeNum(e.value) }),
        (e) => ({ programType: e.label, episodes: safeNum(e.value) }),
      ),
      outreachTrend: hydrate(
        infoData.outreachTrend,
        "Cultural Broadcasting",
        entries,
        (i) => `Outreach - ${i.month}`,
        (i, e) => ({
          ...i,
          tvAudienceM: safeNum(e.value) / 1000000,
          radioAudienceM: safeNum(e.value2) / 1000000,
          socialReachM: safeNum(e.value3) / 1000000,
        }),
      ),
    };
  }, [entries]);
}

// Business Dashboard
export function useBusinessData() {
  const [entries, setEntries] = useState<DatasetEntry[]>([]);
  useEffect(() => {
    setEntries(getMinistryDataset("business").entries);
  }, []);

  return useMemo(() => {
    return {
      ...bizData,
      kpiData: hydrate(
        bizData.kpiData,
        "Overview KPIs",
        entries,
        (i) => i.title,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          title: e.label,
          value: safeNum(e.value),
          change: "Imported from dataset",
          icon: bizData.kpiData[0]?.icon ?? FiBarChart2,
          isPositive: true,
        }),
      ),
      tradeVolume: hydrate(
        bizData.tradeVolume,
        "Trade Volume",
        entries,
        (i) => `${i.quarter} - Exports`,
        (i, e) => ({
          ...i,
          exports: safeNum(e.value),
          imports: safeNum(e.value2),
        }),
        (e) => ({
          quarter: e.label.split(" - ")[0],
          exports: safeNum(e.value),
          imports: safeNum(e.value2),
        }),
      ),
      exportComposition: hydrate(
        bizData.exportComposition,
        "Export Composition",
        entries,
        (i) => i.sector,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({ sector: e.label, value: safeNum(e.value) }),
      ),
      exportDestinations: hydrate(
        bizData.exportDestinations,
        "Export Destinations",
        entries,
        (i) => i.country,
        (i, e) => ({ ...i, exports: safeNum(e.value) }),
        (e) => ({ country: e.label, exports: safeNum(e.value) }),
      ),
      tradeBalanceRows: hydrate(
        bizData.tradeBalanceRows,
        "Trade Balance",
        entries,
        (i) => i.country,
        (i, e) => ({
          ...i,
          exports: safeNum(e.value),
          imports: safeNum(e.value2),
          balance: safeNum(e.value3),
        }),
        (e) => ({
          country: e.label,
          exports: safeNum(e.value),
          imports: safeNum(e.value2),
          balance: safeNum(e.value3),
        }),
      ),
      registrationsBySector: hydrate(
        bizData.registrationsBySector,
        "Registrations",
        entries,
        (i) => i.sector,
        (i, e) => ({
          ...i,
          y2024: safeNum(e.value),
          y2023: safeNum(e.value2),
          y2022: safeNum(e.value3),
        }),
        (e) => ({
          sector: e.label,
          y2024: safeNum(e.value),
          y2023: safeNum(e.value2),
          y2022: safeNum(e.value3),
        }),
      ),
      businessDensity: hydrate(
        bizData.businessDensity,
        "Geo Insights",
        entries,
        (i) => i.displayName,
        (i, e) => ({ ...i, registeredBusinesses: safeNum(e.value) }),
        (e) => ({
          division: e.label as any,
          displayName: e.label,
          registeredBusinesses: safeNum(e.value),
          activeLicenses: 0,
        }),
      ),
      fdiTrend: hydrate(
        bizData.fdiTrend,
        "FDI & Investment",
        entries,
        (i) => `${i.year} FDI`,
        (i, e) => ({
          ...i,
          fdi: safeNum(e.value),
          domesticInvestment: safeNum(e.value2),
        }),
        (e) => ({
          year: e.label.replace(" FDI", ""),
          fdi: safeNum(e.value),
          domesticInvestment: safeNum(e.value2),
        }),
      ),
      enterpriseShare: hydrate(
        bizData.enterpriseShare,
        "FDI & Investment",
        entries,
        (i) => `Enterprise - ${i.type}`,
        (i, e) => ({ ...i, percent: safeNum(e.value) }),
        (e) => ({
          type: e.label.replace("Enterprise - ", ""),
          percent: safeNum(e.value),
        }),
      ),
      monthlyExportGrowth: hydrate(
        bizData.monthlyExportGrowth,
        "Monthly Growth",
        entries,
        (i) => `${i.month} - Export Growth`,
        (i, e) => ({ ...i, growth: safeNum(e.value) }),
        (e) => ({ month: e.label.split(" - ")[0], growth: safeNum(e.value) }),
      ),
      importComposition: hydrate(
        bizData.importComposition,
        "Import Details",
        entries,
        (i) => i.category,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({ category: e.label, value: safeNum(e.value) }),
      ),
      logisticsPerformance: hydrate(
        bizData.logisticsPerformance,
        "Logistics",
        entries,
        (i) => i.port,
        (i, e) => ({
          ...i,
          clearanceHours: safeNum(e.value),
          containerKteu: safeNum(e.value2),
        }),
        (e) => ({
          port: e.label,
          clearanceHours: safeNum(e.value),
          containerKteu: safeNum(e.value2),
        }),
      ),
    };
  }, [entries]);
}

// Health Dashboard
export function useHealthData() {
  const [entries, setEntries] = useState<DatasetEntry[]>([]);
  useEffect(() => {
    setEntries(getMinistryDataset("health").entries);
  }, []);

  return useMemo(() => {
    return {
      ...healthData,
      kpiData: hydrate(
        healthData.kpiData,
        "Overview KPIs",
        entries,
        (i) => i.title,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          title: e.label,
          value: safeNum(e.value),
          change: "Imported from dataset",
          icon: healthData.kpiData[0]?.icon ?? FiBarChart2,
          isPositive: true,
        }),
      ),
      dailyPatients: hydrate(
        healthData.dailyPatients,
        "Daily Patients",
        entries,
        (i) => `Patients - ${i.day}`,
        (i, e) => ({ ...i, patients: safeNum(e.value) }),
        (e) => ({
          day: e.label.replace("Patients - ", ""),
          patients: safeNum(e.value),
        }),
      ),
      hospitalCapacity: hydrate(
        healthData.hospitalCapacity,
        "Hospital Capacity",
        entries,
        (i) => `${i.type} - Occupied Beds`,
        (i, e) => ({
          ...i,
          occupiedBeds: safeNum(e.value),
          freeBeds: safeNum(e.value2),
          utilizationPercent: safeNum(e.value3),
        }),
        (e) => ({
          type: e.label.replace(" - Occupied Beds", ""),
          occupiedBeds: safeNum(e.value),
          freeBeds: safeNum(e.value2),
          totalBeds: safeNum(e.value) + safeNum(e.value2),
          utilizationPercent: safeNum(e.value3),
        }),
      ),
      diseaseCases: hydrate(
        healthData.diseaseCases,
        "Disease Surveillance",
        entries,
        (i) => i.disease,
        (i, e) => ({ ...i, cases: safeNum(e.value) }),
        (e) => ({ disease: e.label, cases: safeNum(e.value) }),
      ),
      vaccinationProgress: hydrate(
        healthData.vaccinationProgress,
        "Vaccination",
        entries,
        (i) => i.vaccine,
        (i, e) => ({
          ...i,
          vaccinated: safeNum(e.value),
          targetPopulation: safeNum(e.value2),
          percent: safeNum(e.value3),
        }),
        (e) => ({
          vaccine: e.label,
          vaccinated: safeNum(e.value),
          targetPopulation: safeNum(e.value2),
          percent: safeNum(e.value3),
        }),
      ),
      labTests: hydrate(
        healthData.labTests,
        "Lab Tests",
        entries,
        (i) => i.testType,
        (i, e) => ({ ...i, testsToday: safeNum(e.value) }),
        (e) => ({ testType: e.label, testsToday: safeNum(e.value) }),
      ),
      geoHealthData: hydrate(
        healthData.geoHealthData,
        "Geo Insights",
        entries,
        (i) => `${i.division} - Patients`,
        (i, e) => ({
          ...i,
          patientVolume: safeNum(e.value),
          diseaseHotspots: safeNum(e.value2),
          clinicDensity: safeNum(e.value3),
        }),
        (e) => ({
          division: e.label.split(" - ")[0],
          patientVolume: safeNum(e.value),
          diseaseHotspots: safeNum(e.value2),
          clinicDensity: safeNum(e.value3),
        }),
      ),
      monthlyTrends: hydrate(
        healthData.monthlyTrends,
        "Monthly Trends",
        entries,
        (i) => `${i.month} - Patients`,
        (i, e) => ({
          ...i,
          patients: safeNum(e.value),
          vaccinationsAdministered: safeNum(e.value2),
        }),
        (e) => ({
          month: e.label.replace(" - Patients", ""),
          patients: safeNum(e.value),
          vaccinationsAdministered: safeNum(e.value2),
        }),
      ),
      staffDistribution: hydrate(
        healthData.staffDistribution,
        "Staff",
        entries,
        (i) => i.category,
        (i, e) => ({ ...i, count: safeNum(e.value) }),
        (e) => ({ category: e.label, count: safeNum(e.value) }),
      ),
      healthAlerts: hydrate(
        healthData.healthAlerts,
        "Alerts",
        entries,
        (i) => `${i.district} - ${i.issue}`,
        (i, e) => ({ ...i, reports: safeNum(e.value) }),
        (e) => ({
          district: e.label.split(" - ")[0],
          issue: e.label.split(" - ")[1] || "Issue",
          reports: safeNum(e.value),
          status: "Medium" as const,
        }),
      ),
      maternalIndicators: hydrate(
        healthData.maternalIndicators,
        "Maternal & Child",
        entries,
        (i) => `${i.month} - ANC Coverage`,
        (i, e) => ({
          ...i,
          ancCoverage: safeNum(e.value),
          institutionalDelivery: safeNum(e.value2),
          pncCoverage: safeNum(e.value3),
        }),
        (e) => ({
          month: e.label.split(" - ")[0],
          ancCoverage: safeNum(e.value),
          institutionalDelivery: safeNum(e.value2),
          pncCoverage: safeNum(e.value3),
        }),
      ),
      responseTrends: hydrate(
        healthData.responseTrends,
        "Emergency Response",
        entries,
        (i) => `${i.month} - Avg Response (min)`,
        (i, e) => ({
          ...i,
          avgResponseMinutes: safeNum(e.value),
          targetMinutes: safeNum(e.value2),
        }),
        (e) => ({
          month: e.label.split(" - ")[0],
          avgResponseMinutes: safeNum(e.value),
          targetMinutes: safeNum(e.value2),
        }),
      ),
    };
  }, [entries]);
}

// Medicine Dashboard
export function useMedicineData() {
  const [entries, setEntries] = useState<DatasetEntry[]>([]);
  useEffect(() => {
    setEntries(getMinistryDataset("medicine").entries);
  }, []);

  return useMemo(() => {
    return {
      ...medData,
      medicineKpis: hydrate(
        medData.medicineKpis,
        "Overview KPIs",
        entries,
        (i) => i.title,
        (i, e) => ({ ...i, value: safeNum(e.value) }),
        (e) => ({
          title: e.label,
          value: safeNum(e.value),
          change: "Imported from dataset",
          icon: medData.medicineKpis[0]?.icon ?? FiBarChart2,
          isPositive: true,
        }),
      ),
      supplyDemand: hydrate(
        medData.supplyDemand,
        "Supply & Demand",
        entries,
        (i) => `${i.month} - Supply`,
        (i, e) => ({
          ...i,
          supply: safeNum(e.value),
          demand: safeNum(e.value2),
          gap: safeNum(e.value) - safeNum(e.value2),
        }),
        (e) => ({
          month: e.label.replace(" - Supply", ""),
          supply: safeNum(e.value),
          demand: safeNum(e.value2),
          gap: safeNum(e.value) - safeNum(e.value2),
        }),
      ),
      topMedicineDemand: hydrate(
        medData.topMedicineDemand,
        "Top Medicine Demand",
        entries,
        (i) => i.medicine,
        (i, e) => ({ ...i, demand: safeNum(e.value) }),
        (e) => ({ medicine: e.label, demand: safeNum(e.value) }),
      ),
      productionBreakdown: hydrate(
        medData.productionBreakdown,
        "Production",
        entries,
        (i) => i.sector,
        (i, e) => ({
          ...i,
          tablets: safeNum(e.value),
          syrups: safeNum(e.value2),
          injections: safeNum(e.value3),
        }),
        (e) => ({
          sector: e.label,
          tablets: safeNum(e.value),
          syrups: safeNum(e.value2),
          injections: safeNum(e.value3),
        }),
      ),
      medicineAvailability: hydrate(
        medData.medicineAvailability,
        "Medicine Availability",
        entries,
        (i) => `${i.region} - Stock`,
        (i, e) => ({
          ...i,
          stockUnits: safeNum(e.value),
          criticalStockOut: safeNum(e.value2),
          daysOfSupply: safeNum(e.value3),
        }),
        (e) => ({
          region: e.label.replace(" - Stock", ""),
          stockUnits: safeNum(e.value),
          criticalStockOut: safeNum(e.value2),
          daysOfSupply: safeNum(e.value3),
        }),
      ),
      qualityIssues: hydrate(
        medData.qualityIssues,
        "Quality Issues",
        entries,
        (i) => i.category,
        (i, e) => ({ ...i, reports: safeNum(e.value) }),
        (e) => ({ category: e.label, reports: safeNum(e.value) }),
      ),
      importExport: hydrate(
        medData.importExport,
        "Import / Export",
        entries,
        (i) => `${i.year} Trade`,
        (i, e) => ({
          ...i,
          imports: safeNum(e.value),
          exports: safeNum(e.value2),
        }),
        (e) => ({
          year: e.label.replace(" Trade", ""),
          imports: safeNum(e.value),
          exports: safeNum(e.value2),
        }),
      ),
      priceTrends: hydrate(
        medData.priceTrends,
        "Price Trends",
        entries,
        (i) => `${i.year} - Price Index`,
        (i, e) => ({
          ...i,
          avgPriceIndex: safeNum(e.value),
          inflation: safeNum(e.value2),
        }),
        (e) => ({
          year: e.label.split(" - ")[0],
          avgPriceIndex: safeNum(e.value),
          inflation: safeNum(e.value2),
        }),
      ),
      geoAccess: hydrate(
        medData.geoAccess,
        "Geo Access",
        entries,
        (i) => `${i.division} - Access Score`,
        (i, e) => ({
          ...i,
          accessScore: safeNum(e.value),
          supplyCoverage: safeNum(e.value2),
        }),
        (e) => ({
          division: e.label.split(" - ")[0] as any,
          displayName: e.label.split(" - ")[0],
          accessScore: safeNum(e.value),
          supplyCoverage: safeNum(e.value2),
        }),
      ),
      pharmaRegistry: hydrate(
        medData.pharmaRegistry,
        "Pharma Registry",
        entries,
        (i) => i.company,
        (i, e) => ({ ...i, activeLicenses: safeNum(e.value) }),
        (e) => ({
          company: e.label,
          type: "Generic",
          location: "Unknown",
          activeLicenses: safeNum(e.value),
          certificationDate: e.date || "2026-01-01",
        }),
      ),
      inspectionPerformance: hydrate(
        medData.inspectionPerformance,
        "Inspection Performance",
        entries,
        (i) => `${i.month} - Inspections`,
        (i, e) => ({
          ...i,
          inspections: safeNum(e.value),
          violations: safeNum(e.value2),
          recalls: safeNum(e.value3),
        }),
        (e) => ({
          month: e.label.split(" - ")[0],
          inspections: safeNum(e.value),
          violations: safeNum(e.value2),
          recalls: safeNum(e.value3),
        }),
      ),
      coldChainMonitoring: hydrate(
        medData.coldChainMonitoring,
        "Cold Chain",
        entries,
        (i) => `${i.division} - Utilization`,
        (i, e) => ({
          ...i,
          utilization: safeNum(e.value),
          breaches: safeNum(e.value2),
          backupHours: safeNum(e.value3),
        }),
        (e) => ({
          division: e.label.split(" - ")[0] as any,
          utilization: safeNum(e.value),
          breaches: safeNum(e.value2),
          backupHours: safeNum(e.value3),
        }),
      ),
    };
  }, [entries]);
}
