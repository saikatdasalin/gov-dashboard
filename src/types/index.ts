export type MinistryTab = 'information' | 'health' | 'business' | 'medicine';

export type DatasetFilter = string;

export type TimestampFilter = 'yearly' | 'monthly' | 'half-yearly';

export type FilterType = 'dataset' | 'timestamp';

export type ViewMode = 'chart' | 'table';

export interface ChartDataPoint {
  name: string;
  value: number;
  value2?: number;
  value3?: number;
  value4?: number;
}

export interface HeatMapCell {
  x: string;
  y: string;
  value: number;
}

export interface DatasetEntry {
  id: string;
  category: DatasetFilter;
  label: string;
  value: number;
  value2?: number;
  value3?: number;
  value4?: number;
  date: string;
  region?: string;
}

export interface MinistryDataset {
  entries: DatasetEntry[];
}

export interface AllDatasets {
  information: MinistryDataset;
  health: MinistryDataset;
  business: MinistryDataset;
  medicine: MinistryDataset;
}

export interface ChartBoxMeta {
  title: string;
  subtitle: string;
  note: string;
  dataSource: string;
  entryUpdatedAt: string;
}

export type ChartBoxMetaByPanel = Record<string, ChartBoxMeta>;

export type AllChartBoxMeta = Partial<Record<MinistryTab, ChartBoxMetaByPanel>>;
