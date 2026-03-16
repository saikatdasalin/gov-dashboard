// Shared data for the Business & Commerce dashboard and dataset pages.

import {
  FiArrowDownRight,
  FiArrowUpRight,
  FiBarChart2,
  FiBriefcase,
  FiDollarSign,
  FiGlobe,
  FiTrendingUp,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export interface KPIItem {
  title: string;
  value: string | number;
  change: string;
  icon: IconType;
  isPositive?: boolean;
}

// ---------- KPIs ----------
export const kpiData: KPIItem[] = [
  {
    title: "Total Registered Businesses",
    value: 622400,
    change: "National registration footprint",
    icon: FiBriefcase,
    isPositive: true,
  },
  {
    title: "New Businesses (YTD)",
    value: 18250,
    change: "Steady formalization pace",
    icon: FiTrendingUp,
    isPositive: true,
  },
  {
    title: "Export Value (USD)",
    value: "$42.3B",
    change: "Strong global demand",
    icon: FiArrowUpRight,
    isPositive: true,
  },
  {
    title: "Import Value (USD)",
    value: 65,
    change: "High input dependency",
    icon: FiArrowDownRight,
    isPositive: false,
  },
  {
    title: "Trade Balance (USD)",
    value: -60.5,
    change: "Deficit monitoring required",
    icon: FiBarChart2,
    isPositive: false,
  },
  {
    title: "FDI Inflows (USD)",
    value: 5.2,
    change: "Regional competitiveness stable",
    icon: FiDollarSign,
    isPositive: true,
  },
  {
    title: "SME Share",
    value: 78,
    change: "SME-dominant business structure",
    icon: FiGlobe,
    isPositive: true,
  },
];

// ---------- Trade ----------
export const tradeVolume = [
  { quarter: "Q1", exports: 9.8, imports: 14.2 },
  { quarter: "Q2", exports: 10.5, imports: 16.0 },
  { quarter: "Q3", exports: 11.7, imports: 17.8 },
  { quarter: "Q4", exports: 10.3, imports: 17.8 },
];

export const exportComposition = [
  { sector: "Ready-Made Garments", value: 31.2 },
  { sector: "Leather & Leather Goods", value: 2.5 },
  { sector: "Jute & Jute Products", value: 1.9 },
  { sector: "Frozen Foods", value: 2.3 },
  { sector: "Pharmaceuticals", value: 1.2 },
  { sector: "Others", value: 3.2 },
];

export const exportDestinations = [
  { country: "USA", exports: 13.8 },
  { country: "Germany", exports: 5.4 },
  { country: "UK", exports: 4.7 },
  { country: "Spain", exports: 3.5 },
  { country: "China", exports: 2.9 },
  { country: "India", exports: 2.6 },
];

export const tradeBalanceRows = [
  { country: "USA", exports: 13.8, imports: 11.2, balance: 2.6 },
  { country: "China", exports: 2.9, imports: 10.1, balance: -7.2 },
  { country: "India", exports: 2.6, imports: 8.9, balance: -6.3 },
  { country: "Germany", exports: 5.4, imports: 3.2, balance: 2.2 },
  { country: "UK", exports: 4.7, imports: 3.5, balance: 1.2 },
  { country: "Japan", exports: 1.8, imports: 3.9, balance: -2.1 },
];

// ---------- Registrations & Geography ----------
export const registrationsBySector = [
  { sector: "Manufacturing", y2022: 8500, y2023: 9200, y2024: 9600 },
  { sector: "Services", y2022: 11700, y2023: 12400, y2024: 13900 },
  { sector: "Trading", y2022: 15200, y2023: 16300, y2024: 17000 },
  { sector: "IT & Tech", y2022: 3400, y2023: 4100, y2024: 4900 },
  { sector: "Construction", y2022: 4600, y2023: 5100, y2024: 5250 },
];

export const businessDensity = [
  { division: "Dhaka", displayName: "Dhaka", registeredBusinesses: 153200 },
  {
    division: "Chattogram",
    displayName: "Chittagong",
    registeredBusinesses: 89500,
  },
  {
    division: "Rajshahi",
    displayName: "Rajshahi",
    registeredBusinesses: 45800,
  },
  { division: "Khulna", displayName: "Khulna", registeredBusinesses: 32400 },
  { division: "Sylhet", displayName: "Sylhet", registeredBusinesses: 25700 },
  {
    division: "Barishal",
    displayName: "Barishal",
    registeredBusinesses: 18200,
  },
  { division: "Rangpur", displayName: "Rangpur", registeredBusinesses: 21900 },
  {
    division: "Mymensingh",
    displayName: "Mymensingh",
    registeredBusinesses: 20400,
  },
];

// ---------- FDI & Enterprise ----------
export const fdiTrend = [
  { year: "2019", fdi: 4.1 },
  { year: "2020", fdi: 4.8 },
  { year: "2021", fdi: 5.0 },
  { year: "2022", fdi: 5.4 },
  { year: "2023", fdi: 5.2 },
  { year: "2024", fdi: 5.6 },
  { year: "2025", fdi: 5.9 },
];

export const enterpriseShare = [
  { type: "SME", percent: 78 },
  { type: "Large Enterprise", percent: 22 },
];

export const monthlyExportGrowth = [
  { month: "Jan", growth: 3.1 },
  { month: "Feb", growth: 2.8 },
  { month: "Mar", growth: 4.5 },
  { month: "Apr", growth: 3.7 },
  { month: "May", growth: 2.0 },
  { month: "Jun", growth: 5.2 },
  { month: "Jul", growth: 4.8 },
  { month: "Aug", growth: 3.4 },
  { month: "Sep", growth: 4.1 },
  { month: "Oct", growth: 5.0 },
  { month: "Nov", growth: 4.6 },
  { month: "Dec", growth: 5.4 },
];

// ---------- Imports & Commodity ----------
export const importComposition = [
  { category: "Capital Machinery", value: 12.8 },
  { category: "Fuel & Energy", value: 16.4 },
  { category: "Cotton & Yarn", value: 10.7 },
  { category: "Food Grains", value: 5.9 },
  { category: "Chemicals", value: 8.1 },
  { category: "Others", value: 11.9 },
];

export const commodityPriceTrend = [
  { month: "Jan", rice: 56, wheat: 42, edibleOil: 154 },
  { month: "Feb", rice: 57, wheat: 43, edibleOil: 156 },
  { month: "Mar", rice: 58, wheat: 43, edibleOil: 159 },
  { month: "Apr", rice: 60, wheat: 44, edibleOil: 163 },
  { month: "May", rice: 61, wheat: 45, edibleOil: 166 },
  { month: "Jun", rice: 59, wheat: 44, edibleOil: 161 },
  { month: "Jul", rice: 58, wheat: 43, edibleOil: 158 },
  { month: "Aug", rice: 57, wheat: 42, edibleOil: 155 },
  { month: "Sep", rice: 58, wheat: 43, edibleOil: 157 },
  { month: "Oct", rice: 59, wheat: 44, edibleOil: 160 },
  { month: "Nov", rice: 60, wheat: 45, edibleOil: 162 },
  { month: "Dec", rice: 61, wheat: 45, edibleOil: 165 },
];

export const logisticsPerformance = [
  { port: "Chattogram", containerKteu: 290, clearanceHours: 38 },
  { port: "Mongla", containerKteu: 58, clearanceHours: 44 },
  { port: "Benapole", containerKteu: 72, clearanceHours: 32 },
  { port: "Dhaka ICD", containerKteu: 84, clearanceHours: 29 },
  { port: "Payra", containerKteu: 35, clearanceHours: 47 },
];
