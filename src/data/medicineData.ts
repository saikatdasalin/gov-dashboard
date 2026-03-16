// Shared data for the Medicine Ministry dashboard and dataset pages.

import {
  FiAlertTriangle,
  FiCheckCircle,
  FiPackage,
  FiShield,
  FiTrendingDown,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export interface KPIItem {
  title: string;
  value: string | number;
  change: string;
  icon: IconType;
  isPositive?: boolean;
}

export interface PharmaCompany {
  company: string;
  type: string;
  location: string;
  activeLicenses: number;
  certificationDate: string;
}

// ---------- KPIs ----------
export const medicineKpis: KPIItem[] = [
  {
    title: "Total Registered Medicines",
    value: 8240,
    change: "National registered medicine catalog",
    icon: FiPackage,
    isPositive: true,
  },
  {
    title: "Medicines In Stock (National)",
    value: 4972,
    change: "Current listed stock availability",
    icon: FiCheckCircle,
    isPositive: true,
  },
  {
    title: "Drugs Out of Stock (Critical List)",
    value: 18,
    change: "Critical supply gap needs action",
    icon: FiAlertTriangle,
    isPositive: false,
  },
  {
    title: "Pharma Companies Registered",
    value: 125,
    change: "Active licensed manufacturers",
    icon: FiUsers,
    isPositive: true,
  },
  {
    title: "Vaccine Stocks Available",
    value: 16,
    change: "National vaccine lines in reserve",
    icon: FiShield,
    isPositive: true,
  },
  {
    title: "Medicine Import Value (USD)",
    value: 1.24,
    change: "Import dependency remains high",
    icon: FiTrendingDown,
    isPositive: false,
  },
  {
    title: "Medicine Export Value (USD)",
    value: 480,
    change: "Export channel expanding steadily",
    icon: FiTrendingUp,
    isPositive: true,
  },
  {
    title: "Quality Issues Reported (YTD)",
    value: 312,
    change: "Quality and safety oversight active",
    icon: FiAlertTriangle,
    isPositive: false,
  },
];

// ---------- Supply & Demand ----------
export const supplyDemand = [
  { month: "Jan", supply: 1200000, demand: 1350000, gap: -150000 },
  { month: "Feb", supply: 1350000, demand: 1380000, gap: -30000 },
  { month: "Mar", supply: 1480000, demand: 1520000, gap: -40000 },
  { month: "Apr", supply: 1430000, demand: 1500000, gap: -70000 },
  { month: "May", supply: 1550000, demand: 1620000, gap: -70000 },
  { month: "Jun", supply: 1600000, demand: 1580000, gap: 20000 },
];

// ---------- Top Medicine Demand ----------
export const topMedicineDemand = [
  { medicine: "Paracetamol", demand: 450000 },
  { medicine: "Azithromycin", demand: 390000 },
  { medicine: "Vitamin D", demand: 310000 },
  { medicine: "Amoxicillin", demand: 280000 },
  { medicine: "Aspirin", demand: 260000 },
  { medicine: "Ivermectin", demand: 240000 },
  { medicine: "Omeprazole", demand: 220000 },
  { medicine: "Sildenafil", demand: 180000 },
  { medicine: "Insulin", demand: 150000 },
  { medicine: "Metformin", demand: 130000 },
];

// ---------- Production ----------
export const productionBreakdown = [
  { sector: "Generic", tablets: 850, syrups: 310, injections: 150 },
  { sector: "Branded", tablets: 420, syrups: 180, injections: 90 },
  { sector: "Vaccines", tablets: 150, syrups: 40, injections: 75 },
  { sector: "Biologics", tablets: 60, syrups: 10, injections: 30 },
];

// ---------- Medicine Availability ----------
export const medicineAvailability = [
  {
    region: "Dhaka",
    stockUnits: 1580000,
    criticalStockOut: 0,
    daysOfSupply: 22,
  },
  {
    region: "Chittagong",
    stockUnits: 1120000,
    criticalStockOut: 1,
    daysOfSupply: 15,
  },
  {
    region: "Rajshahi",
    stockUnits: 870000,
    criticalStockOut: 2,
    daysOfSupply: 12,
  },
  {
    region: "Khulna",
    stockUnits: 710000,
    criticalStockOut: 3,
    daysOfSupply: 9,
  },
  {
    region: "Sylhet",
    stockUnits: 560000,
    criticalStockOut: 4,
    daysOfSupply: 8,
  },
  {
    region: "Barishal",
    stockUnits: 480000,
    criticalStockOut: 5,
    daysOfSupply: 7,
  },
];

// ---------- Quality Issues ----------
export const qualityIssues = [
  { category: "Adverse Reactions", reports: 142 },
  { category: "Manufacturing Defects", reports: 78 },
  { category: "Labeling Errors", reports: 49 },
  { category: "Counterfeit Drugs", reports: 43 },
];

// ---------- Import / Export ----------
export const importExport = [
  { year: "2020", imports: 900, exports: 310 },
  { year: "2021", imports: 1020, exports: 332 },
  { year: "2022", imports: 1150, exports: 412 },
  { year: "2023", imports: 1220, exports: 478 },
  { year: "2024", imports: 1240, exports: 497 },
];

// ---------- Price Trends ----------
export const priceTrends = [
  { year: "2020", avgPriceIndex: 100, inflation: 3.2 },
  { year: "2021", avgPriceIndex: 106, inflation: 4.1 },
  { year: "2022", avgPriceIndex: 113, inflation: 4.9 },
  { year: "2023", avgPriceIndex: 121, inflation: 5.6 },
  { year: "2024", avgPriceIndex: 133, inflation: 6.1 },
];

// ---------- Geo Access ----------
export const geoAccess = [
  {
    division: "Dhaka",
    displayName: "Dhaka",
    accessScore: 95,
    supplyCoverage: 92,
  },
  {
    division: "Chattogram",
    displayName: "Chittagong",
    accessScore: 78,
    supplyCoverage: 80,
  },
  {
    division: "Rajshahi",
    displayName: "Rajshahi",
    accessScore: 69,
    supplyCoverage: 72,
  },
  {
    division: "Khulna",
    displayName: "Khulna",
    accessScore: 58,
    supplyCoverage: 63,
  },
  {
    division: "Barishal",
    displayName: "Barishal",
    accessScore: 52,
    supplyCoverage: 56,
  },
  {
    division: "Sylhet",
    displayName: "Sylhet",
    accessScore: 47,
    supplyCoverage: 52,
  },
  {
    division: "Rangpur",
    displayName: "Rangpur",
    accessScore: 43,
    supplyCoverage: 49,
  },
  {
    division: "Mymensingh",
    displayName: "Mymensingh",
    accessScore: 50,
    supplyCoverage: 54,
  },
];

// ---------- Pharma Registry ----------
export const pharmaRegistry: PharmaCompany[] = [
  {
    company: "BD Med Pharma",
    type: "Generic",
    location: "Dhaka",
    activeLicenses: 15,
    certificationDate: "2020-04-12",
  },
  {
    company: "Healthy Life Ltd",
    type: "Branded",
    location: "Chittagong",
    activeLicenses: 10,
    certificationDate: "2019-07-22",
  },
  {
    company: "Vaccitech",
    type: "Vaccines",
    location: "Dhaka",
    activeLicenses: 5,
    certificationDate: "2021-09-30",
  },
  {
    company: "BioMed Solutions",
    type: "Biologics",
    location: "Rajshahi",
    activeLicenses: 3,
    certificationDate: "2022-11-14",
  },
  {
    company: "CareCure Pharmaceuticals",
    type: "Generic",
    location: "Khulna",
    activeLicenses: 12,
    certificationDate: "2018-01-05",
  },
];

// ---------- Inspection Performance ----------
export const inspectionPerformance = [
  { month: "Jan", inspections: 320, violations: 26, recalls: 8 },
  { month: "Feb", inspections: 338, violations: 22, recalls: 7 },
  { month: "Mar", inspections: 354, violations: 28, recalls: 10 },
  { month: "Apr", inspections: 346, violations: 24, recalls: 8 },
  { month: "May", inspections: 362, violations: 21, recalls: 6 },
  { month: "Jun", inspections: 378, violations: 19, recalls: 5 },
];

// ---------- Cold Chain ----------
export const coldChainMonitoring = [
  { division: "Dhaka", utilization: 81, breaches: 2, backupHours: 16 },
  { division: "Chattogram", utilization: 76, breaches: 3, backupHours: 14 },
  { division: "Rajshahi", utilization: 72, breaches: 3, backupHours: 13 },
  { division: "Khulna", utilization: 68, breaches: 4, backupHours: 12 },
  { division: "Sylhet", utilization: 64, breaches: 5, backupHours: 11 },
  { division: "Barishal", utilization: 62, breaches: 6, backupHours: 10 },
  { division: "Rangpur", utilization: 60, breaches: 6, backupHours: 9 },
  { division: "Mymensingh", utilization: 65, breaches: 4, backupHours: 11 },
];
