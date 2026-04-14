# Gov Dashboard - Bangladesh Government Data Visualization Platform

A comprehensive government data visualization and management platform for Bangladesh that provides ministry-specific dashboards for tracking KPIs, interactive charts, and dataset management across multiple government departments.

## Features

- **Multi-Ministry Dashboards** - Tabbed views for Information & Broadcasting, Health, Business, Medicine ministries, and Bangladesh Highlights
- **KPI Cards** - Key performance indicators with trend indicators for each ministry
- **Interactive Charts** - Line, bar, area, and heatmap charts powered by Recharts with dual view modes (chart & table)
- **Dataset Management** - Create, update, and manage data entries and chart metadata
- **Global Search** - Full-text search across all ministry categories
- **Export Options** - Download charts as PNG/PDF and tables as Excel/CSV/PDF
- **Bilingual Support** - English and Bengali language switching via Google Translate API
- **Dark/Light Theme** - Toggleable theme with persistent preference
- **Responsive Design** - Mobile-friendly layout with collapsible sidebar
- **Live Data Indicator** - Real-time API connectivity status

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | React Icons, Lucide React |
| Export | jsPDF, html2canvas, XLSX, file-saver |
| Routing | React Router DOM v7 |

## Project Structure

```
src/
├── assets/              # Static images and logos
├── components/
│   ├── dashboard-tabs/  # Ministry-specific dashboard content
│   ├── dataset-tabs/    # Dataset management tabs and tables
│   ├── ChartPanel.tsx   # Main chart container
│   ├── KPICard.tsx      # KPI display cards
│   ├── FilterBar.tsx    # Data filtering interface
│   └── Sidebar.tsx      # Navigation sidebar
├── context/
│   ├── ThemeContext.tsx     # Dark/light mode management
│   └── LanguageContext.tsx  # Bilingual support (EN/BN)
├── data/                # Ministry-specific data and defaults
├── hooks/               # Custom React hooks
├── pages/
│   ├── DashboardPage.tsx        # Main dashboard view
│   ├── DatasetPage.tsx          # Dataset management
│   ├── ChartInfoCreatePage.tsx  # Create chart metadata
│   ├── ChartInfoUpdatePage.tsx  # Update chart metadata
│   ├── DataEntryCreatePage.tsx  # Create data entries
│   └── DataEntryUpdatePage.tsx  # Update data entries
├── types/               # TypeScript type definitions
├── utils/               # Helpers for API, export, search, storage
└── App.tsx              # Root component with routing
```

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd gov-dashboard
npm install
```

### Environment Setup

Create a `.env` file in the project root:

```env
VITE_API_URL=<your-api-base-url>
```

### Development

```bash
npm run dev
```

The app runs at `http://localhost:5173` with hot module replacement.

### Production Build

```bash
npm run build
```

Output is generated in the `dist/` directory with base path `/dashboard`.

### Preview Build

```bash
npm run preview
```

## API Endpoints

The app connects to a backend API with the following endpoints:

- `/information_broadcasting/chartData`
- `/health_ministry/chartData`
- `/business_ministry/chartData`
- `/medicine_ministry/chartData`
- `/bangladesh_highlights/chartData`

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | TypeScript compile + Vite build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
