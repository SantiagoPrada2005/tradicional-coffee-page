export type MetricsRangePreset = 'today' | '7d' | '30d' | '90d' | 'custom';

export interface MetricsPeriod {
  range: MetricsRangePreset;
  from: string; // YYYY-MM-DD (America/Bogota)
  to: string; // YYYY-MM-DD (America/Bogota)
  days: number;
  prevFrom: string;
  prevTo: string;
  timezone: 'America/Bogota';
}

export interface MetricsSummary {
  revenue: number;
  orders: number;
  avgOrderValue: number;
  conversionRate: number;
  uniqueSessions: number;
  pageViews: number;
  productViews: number;
  addToCartCount: number;
  addToCartSessions: number;
  checkoutCount: number;
  checkoutSessions: number;
  purchaseSessions: number;
  linkClicks: number;
  linkClicksClean: number;
  linkClicksLegacy: number;
  cartAbandonmentRate: number;
}

export interface PreviousMetricsSummary {
  revenue: number;
  orders: number;
  avgOrderValue: number;
  conversionRate: number;
  uniqueSessions: number;
  productViews: number;
  linkClicks: number;
  linkClicksClean: number;
  linkClicksLegacy: number;
}

export interface DailyMetricPoint {
  date: string; // YYYY-MM-DD (America/Bogota)
  revenue: number;
  orders: number;
  sessions: number;
  pageViews: number;
  productViews: number;
}

export interface HourlyMetricPoint {
  hour: number; // 0..23 (America/Bogota)
  sessions: number;
  orders: number;
  revenue: number;
}

export type FunnelStageId =
  | 'visit'
  | 'view_content'
  | 'add_to_cart'
  | 'initiate_checkout'
  | 'purchase';

export interface FunnelStage {
  id: FunnelStageId;
  stage: string;
  sessions: number;
  events: number;
  stepRate: number | null;
  overallRate: number;
}

export interface ProductMetricItem {
  id: string;
  name: string;
  category: string | null;
  views: number;
  viewSessions: number;
  cartAdds: number;
  cartSessions: number;
  unitsSold: number;
  orders: number;
  orderSessions: number;
  revenue: number;
  viewToCartRate: number;
  cartToOrderRate: number;
  conversionRate: number;
}

export interface CampaignMetricItem {
  campaign: string;
  sessions: number;
  orders: number;
  revenue: number;
  conversionRate: number;
  linkClicks: number;
  linkClicksClean: number;
  linkClicksLegacy: number;
}

export interface SourceMetricItem {
  source: string;
  sessions: number;
  orders: number;
  revenue: number;
  conversionRate: number;
}

export interface TagMetricItem {
  tag: string;
  sessions: number;
  orders: number;
  revenue: number;
  conversionRate: number;
}

export interface DeviceMetricItem {
  device: 'mobile' | 'desktop' | 'tablet';
  sessions: number;
  orders: number;
  revenue: number;
  percentage: number;
}

export interface LocationMetricItem {
  label: string;
  city: string | null;
  country: string;
  sessions: number;
  orders: number;
}

export interface RecentEventItem {
  id: number;
  eventType: string; // includes 'link_click_legacy' for historical link_* rows
  path: string;
  utmSource: string | null;
  utmCampaign: string | null;
  tag: string | null;
  deviceType: string | null;
  city: string | null;
  country: string | null;
  value: number;
  productSummary: string | null;
  createdAt: string;
}

export interface MetricsResponse {
  period: MetricsPeriod;
  truncated: boolean;
  summary: MetricsSummary;
  previousSummary: PreviousMetricsSummary;
  daily: DailyMetricPoint[];
  hourly: HourlyMetricPoint[];
  funnel: FunnelStage[];
  topProducts: ProductMetricItem[];
  campaigns: CampaignMetricItem[];
  sources: SourceMetricItem[];
  tags: TagMetricItem[];
  devices: DeviceMetricItem[];
  locations: LocationMetricItem[];
  recentEvents: RecentEventItem[];
}
