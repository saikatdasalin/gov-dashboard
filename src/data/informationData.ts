// Shared data for the Information & Broadcasting dashboard and dataset pages.
// All dashboard arrays are defined here so storage defaults and chart components share the same source.

import {
  FiAlertTriangle,
  FiBell,
  FiClock,
  FiFileText,
  FiFilm,
  FiRadio,
  FiTv,
  FiUsers,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// ---------- Overview KPIs ----------
export interface OverviewMetric {
  label: string;
  value: number;
  change: string;
  icon: IconType;
  isPositive?: boolean;
}

export const overviewList: OverviewMetric[] = [
  {
    label: "News Releases",
    value: 138,
    change: "6.4% vs last month",
    icon: FiFileText,
  },
  {
    label: "Active Notices",
    value: 491,
    change: "3.5% vs last month",
    icon: FiBell,
  },
  {
    label: "Press Events",
    value: 31,
    change: "4.2% vs last month",
    icon: FiTv,
  },
  {
    label: "Active Licenses",
    value: 109,
    change: "2.1% vs last month",
    icon: FiRadio,
  },
  {
    label: "Film Certifications",
    value: 52,
    change: "5.1% vs last month",
    icon: FiFilm,
  },
  {
    label: "Public Inquiries",
    value: 1042,
    change: "7.0% vs last month",
    icon: FiUsers,
  },
  {
    label: "Avg Response (hrs)",
    value: 29,
    change: "4.7% faster",
    icon: FiClock,
  },
  {
    label: "High Alerts",
    value: 18,
    change: "2.8% vs last month",
    icon: FiAlertTriangle,
    isPositive: false,
  },
];

// ---------- Media Regulation ----------
export const licenseByMedia = [
  { mediaType: "TV", active: 43, pending: 6, expired: 4 },
  { mediaType: "IPTV", active: 26, pending: 8, expired: 5 },
  { mediaType: "Radio", active: 40, pending: 9, expired: 7 },
];

export const renewalStatus = [
  { name: "Active", value: 109 },
  { name: "Pending", value: 23 },
  { name: "Expired", value: 16 },
];

// ---------- Geographic / Geo Insights ----------
export const divisionStats = [
  {
    division: "Dhaka",
    requests: 310,
    licenses: 32,
    density: 94,
    incidents: 28,
  },
  {
    division: "Chattogram",
    requests: 242,
    licenses: 24,
    density: 79,
    incidents: 21,
  },
  {
    division: "Rajshahi",
    requests: 138,
    licenses: 12,
    density: 52,
    incidents: 13,
  },
  {
    division: "Khulna",
    requests: 147,
    licenses: 14,
    density: 57,
    incidents: 14,
  },
  { division: "Sylhet", requests: 98, licenses: 9, density: 41, incidents: 9 },
  {
    division: "Barishal",
    requests: 84,
    licenses: 7,
    density: 36,
    incidents: 8,
  },
  { division: "Rangpur", requests: 76, licenses: 6, density: 33, incidents: 7 },
  {
    division: "Mymensingh",
    requests: 72,
    licenses: 5,
    density: 31,
    incidents: 6,
  },
];

export const bangladeshOutlinePath =
  "M104 38 C128 26 162 24 188 34 C214 43 236 64 244 89 C252 113 250 138 258 164 C267 191 270 216 262 243 C254 269 250 294 259 316 C270 343 270 372 254 393 C238 414 224 431 214 452 C197 448 187 430 171 423 C156 416 141 425 124 424 C106 422 94 409 84 392 C73 374 62 356 57 335 C52 314 55 291 49 270 C44 248 44 224 53 203 C62 181 60 160 56 139 C53 118 57 98 67 80 C77 63 89 48 104 38 Z";

export const divisionMapPoints: Record<string, { x: number; y: number }> = {
  Rangpur: { x: 114, y: 101 },
  Rajshahi: { x: 95, y: 168 },
  Mymensingh: { x: 154, y: 136 },
  Dhaka: { x: 150, y: 202 },
  Sylhet: { x: 210, y: 164 },
  Khulna: { x: 104, y: 286 },
  Barishal: { x: 147, y: 307 },
  Chattogram: { x: 209, y: 336 },
};

// ---------- Press & Notices ----------
export const noticeTypes = [
  { name: "Recruitment", value: 22 },
  { name: "Circular", value: 37 },
  { name: "Policy", value: 24 },
  { name: "Public Advisory", value: 31 },
];

export const timelineItems = [
  { date: "2026-02-26", title: "Community Radio Guidelines" },
  { date: "2026-02-24", title: "Public Advisory on Election Coverage" },
  { date: "2026-02-20", title: "Recruitment Circular for Monitoring Cell" },
  { date: "2026-02-17", title: "Broadcast Compliance Circular" },
];

// ---------- Citizen Services ----------
export const complaintTypes = [
  { name: "Media", value: 33 },
  { name: "Broadcast", value: 24 },
  { name: "Info Requests", value: 27 },
  { name: "General", value: 16 },
];

// ---------- Film & Culture ----------
export const genreData = [
  { name: "Drama", value: 39 },
  { name: "Social", value: 27 },
  { name: "Documentary", value: 18 },
  { name: "Action", value: 10 },
  { name: "Comedy", value: 6 },
];

export const filmYearlyData = [
  { year: "2021", count: 124 },
  { year: "2022", count: 138 },
  { year: "2023", count: 146 },
  { year: "2024", count: 159 },
  { year: "2025", count: 171 },
];

// ---------- Engagement (Social / Fake News sources) ----------
export const fakeSource = [
  { name: "Facebook", value: 44 },
  { name: "YouTube", value: 21 },
  { name: "News Sites", value: 18 },
  { name: "Messaging", value: 11 },
  { name: "Other", value: 6 },
];

// ---------- Analytics / Fake News ----------
export const fakeNewsTopic = [
  { topic: "Politics", count: 136 },
  { topic: "Health", count: 92 },
  { topic: "Public Safety", count: 74 },
  { topic: "Economy", count: 63 },
  { topic: "Education", count: 57 },
];

export const riskRadar = [
  { source: "Facebook", risk: 78 },
  { source: "YouTube", risk: 69 },
  { source: "News Sites", risk: 52 },
  { source: "Messaging", risk: 66 },
  { source: "Forums", risk: 48 },
];

// ---------- Alerts ----------
export const alerts = [
  {
    title: "12 broadcast licenses expire within 30 days",
    severity: "High",
    owner: "Licensing Wing",
    eta: "2026-03-20",
  },
  {
    title: "Complaint growth above 15% in Dhaka",
    severity: "High",
    owner: "Grievance Cell",
    eta: "2026-03-07",
  },
  {
    title: "Misinformation spike in public health",
    severity: "Medium",
    owner: "Monitoring Unit",
    eta: "2026-03-10",
  },
];

// ---------- Monthly Trend Series ----------
export function buildMonthlySeries() {
  return MONTHS.map((month, i) => ({
    month,
    notices: 82 + i * 4,
    complaints: Math.max(30, 54 - i * 2 + (i % 3)),
    licenses: 46 + i * 2,
    opinion: 61 + i * 1.4,
    followers: 512 + i * 12,
    engagement: 74 + i * 2,
    approvalDelay: Math.max(13, 21 - i * 0.75),
  }));
}

export const monthlySeries = buildMonthlySeries();

// ---------- Forecast ----------
export const forecastData = [
  { quarter: "Q1-2026", expectedLicenses: 72, expectedComplaints: 46 },
  { quarter: "Q2-2026", expectedLicenses: 78, expectedComplaints: 42 },
  { quarter: "Q3-2026", expectedLicenses: 84, expectedComplaints: 39 },
  { quarter: "Q4-2026", expectedLicenses: 89, expectedComplaints: 37 },
];

// ---------- Digital Access ----------
export const digitalAccessByDivision = [
  {
    division: "Dhaka",
    udcCenters: 528,
    citizensServed: 148000,
    broadbandCoverage: 96,
  },
  {
    division: "Chattogram",
    udcCenters: 402,
    citizensServed: 109000,
    broadbandCoverage: 88,
  },
  {
    division: "Rajshahi",
    udcCenters: 296,
    citizensServed: 76000,
    broadbandCoverage: 78,
  },
  {
    division: "Khulna",
    udcCenters: 284,
    citizensServed: 71200,
    broadbandCoverage: 76,
  },
  {
    division: "Sylhet",
    udcCenters: 214,
    citizensServed: 54800,
    broadbandCoverage: 72,
  },
  {
    division: "Barishal",
    udcCenters: 188,
    citizensServed: 46700,
    broadbandCoverage: 68,
  },
  {
    division: "Rangpur",
    udcCenters: 205,
    citizensServed: 49300,
    broadbandCoverage: 70,
  },
  {
    division: "Mymensingh",
    udcCenters: 197,
    citizensServed: 47800,
    broadbandCoverage: 69,
  },
];

// ---------- Cultural Broadcasting ----------
export const outreachTrend = [
  { month: "Jan", tvAudienceM: 21.4, radioAudienceM: 13.2, socialReachM: 18.6 },
  { month: "Feb", tvAudienceM: 22.1, radioAudienceM: 13.7, socialReachM: 19.8 },
  { month: "Mar", tvAudienceM: 23.2, radioAudienceM: 14.1, socialReachM: 21.3 },
  { month: "Apr", tvAudienceM: 22.8, radioAudienceM: 14.4, socialReachM: 22.5 },
  { month: "May", tvAudienceM: 24.0, radioAudienceM: 14.8, socialReachM: 24.1 },
  { month: "Jun", tvAudienceM: 24.6, radioAudienceM: 15.2, socialReachM: 25.4 },
];

export const culturalProgramMix = [
  { programType: "Heritage Programs", episodes: 64 },
  { programType: "Community Radio Shows", episodes: 112 },
  { programType: "Youth & Skills Content", episodes: 78 },
  { programType: "Public Awareness Campaigns", episodes: 96 },
  { programType: "Children Programming", episodes: 52 },
];

export const communityBroadcastInitiatives = [
  {
    initiative: "District Film Festival Support",
    owner: "Film Wing",
    status: "Active",
    start: "2026-01-20",
  },
  {
    initiative: "Community Radio Content Grant",
    owner: "Broadcast Cell",
    status: "Active",
    start: "2026-02-05",
  },
  {
    initiative: "Digital Literacy Media Pack",
    owner: "ICT Media Unit",
    status: "Planned",
    start: "2026-03-18",
  },
  {
    initiative: "Local Culture Documentary Series",
    owner: "BTV Content Team",
    status: "Active",
    start: "2026-02-12",
  },
];
