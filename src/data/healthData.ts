// Shared data for the Health dashboard and dataset pages.

import {
  FiClock,
  FiHome,
  FiPhoneCall,
  FiShield,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export interface KPIItem {
  title: string;
  value: number | string;
  change: string;
  icon: IconType;
  isPositive?: boolean;
}

// ---------- KPIs ----------
export const kpiData: KPIItem[] = [
  {
    title: "Total Hospitals Registered",
    value: 1250,
    change: "National registry stable",
    icon: FiHome,
    isPositive: true,
  },
  {
    title: "Active Doctors",
    value: 35000,
    change: "Workforce availability strong",
    icon: FiUserCheck,
    isPositive: true,
  },
  {
    title: "Total Patients Treated Today",
    value: 48000,
    change: "High service throughput",
    icon: FiUsers,
    isPositive: true,
  },
  {
    title: "Ambulance Calls Today",
    value: 850,
    change: "Medium pressure in urban zones",
    icon: FiPhoneCall,
    isPositive: true,
  },
  {
    title: "Active Health Campaigns",
    value: 12,
    change: "Preventive drives active",
    icon: FiShield,
    isPositive: true,
  },
  {
    title: "Average Hospital Occupancy (%)",
    value: 78.4,
    change: "Capacity alert threshold",
    icon: FiClock,
    isPositive: false,
  },
];

// ---------- Daily Patients ----------
export const dailyPatients = [
  { day: "Mon", patients: 45000 },
  { day: "Tue", patients: 47500 },
  { day: "Wed", patients: 48200 },
  { day: "Thu", patients: 49000 },
  { day: "Fri", patients: 50300 },
  { day: "Sat", patients: 46800 },
  { day: "Sun", patients: 45600 },
];

// ---------- Hospital Capacity ----------
export const hospitalCapacity = [
  {
    type: "Government",
    occupiedBeds: 25000,
    freeBeds: 5000,
    totalBeds: 30000,
    utilizationPercent: 83,
  },
  {
    type: "Private",
    occupiedBeds: 17000,
    freeBeds: 3000,
    totalBeds: 20000,
    utilizationPercent: 85,
  },
  {
    type: "NGO",
    occupiedBeds: 4000,
    freeBeds: 1000,
    totalBeds: 5000,
    utilizationPercent: 80,
  },
];

// ---------- Disease Surveillance ----------
export const diseaseCases = [
  { disease: "Dengue", cases: 12450 },
  { disease: "Malaria", cases: 5800 },
  { disease: "Typhoid", cases: 7260 },
  { disease: "Flu", cases: 18550 },
  { disease: "COVID-19", cases: 2030 },
];

// ---------- Vaccination ----------
export const vaccinationProgress = [
  {
    vaccine: "COVID-19 Dose 1",
    targetPopulation: 120000000,
    vaccinated: 95000000,
    percent: 79,
  },
  {
    vaccine: "COVID-19 Dose 2",
    targetPopulation: 120000000,
    vaccinated: 87000000,
    percent: 73,
  },
  {
    vaccine: "Polio",
    targetPopulation: 60000000,
    vaccinated: 54000000,
    percent: 90,
  },
  {
    vaccine: "Measles",
    targetPopulation: 70000000,
    vaccinated: 62000000,
    percent: 89,
  },
];

// ---------- Lab Tests ----------
export const labTests = [
  { testType: "Blood Test", testsToday: 18000 },
  { testType: "X-Ray", testsToday: 4200 },
  { testType: "MRI", testsToday: 1100 },
  { testType: "Ultrasound", testsToday: 3600 },
  { testType: "COVID-19 PCR", testsToday: 9300 },
];

// ---------- Geo Health Data ----------
export const geoHealthData = [
  {
    division: "Dhaka",
    patientVolume: 14600,
    diseaseHotspots: 6,
    clinicDensity: 92,
  },
  {
    division: "Chattogram",
    patientVolume: 10100,
    diseaseHotspots: 4,
    clinicDensity: 79,
  },
  {
    division: "Rajshahi",
    patientVolume: 6100,
    diseaseHotspots: 2,
    clinicDensity: 57,
  },
  {
    division: "Khulna",
    patientVolume: 6800,
    diseaseHotspots: 3,
    clinicDensity: 61,
  },
  {
    division: "Sylhet",
    patientVolume: 5200,
    diseaseHotspots: 2,
    clinicDensity: 48,
  },
  {
    division: "Barishal",
    patientVolume: 4700,
    diseaseHotspots: 2,
    clinicDensity: 43,
  },
  {
    division: "Rangpur",
    patientVolume: 4400,
    diseaseHotspots: 1,
    clinicDensity: 40,
  },
  {
    division: "Mymensingh",
    patientVolume: 4800,
    diseaseHotspots: 2,
    clinicDensity: 45,
  },
];

// ---------- Monthly Trends ----------
export const monthlyTrends = [
  { month: "Jan", patients: 120000, vaccinationsAdministered: 2500000 },
  { month: "Feb", patients: 135000, vaccinationsAdministered: 3100000 },
  { month: "Mar", patients: 145000, vaccinationsAdministered: 3400000 },
  { month: "Apr", patients: 160000, vaccinationsAdministered: 3800000 },
  { month: "May", patients: 180000, vaccinationsAdministered: 4200000 },
];

// ---------- Staff ----------
export const staffDistribution = [
  { category: "Doctors", count: 35000 },
  { category: "Nurses", count: 60000 },
  { category: "Technicians", count: 15000 },
  { category: "Pharmacists", count: 8000 },
  { category: "Admin", count: 12000 },
];

// ---------- Alerts ----------
export const healthAlerts = [
  {
    district: "Dhaka",
    issue: "Dengue spike",
    status: "High" as const,
    reports: 38,
  },
  {
    district: "Chattogram",
    issue: "Ambulance overload",
    status: "Medium" as const,
    reports: 19,
  },
  {
    district: "Sylhet",
    issue: "Clinic staffing low",
    status: "Low" as const,
    reports: 10,
  },
];

// ---------- Maternal & Child ----------
export const maternalIndicators = [
  { month: "Jan", ancCoverage: 76, institutionalDelivery: 69, pncCoverage: 61 },
  { month: "Feb", ancCoverage: 78, institutionalDelivery: 71, pncCoverage: 63 },
  { month: "Mar", ancCoverage: 80, institutionalDelivery: 73, pncCoverage: 65 },
  { month: "Apr", ancCoverage: 82, institutionalDelivery: 75, pncCoverage: 67 },
  { month: "May", ancCoverage: 84, institutionalDelivery: 77, pncCoverage: 69 },
];

// ---------- Emergency Response ----------
export const responseTrends = [
  { month: "Jan", avgResponseMinutes: 26, targetMinutes: 20 },
  { month: "Feb", avgResponseMinutes: 24, targetMinutes: 20 },
  { month: "Mar", avgResponseMinutes: 23, targetMinutes: 20 },
  { month: "Apr", avgResponseMinutes: 21, targetMinutes: 20 },
  { month: "May", avgResponseMinutes: 20, targetMinutes: 20 },
];
