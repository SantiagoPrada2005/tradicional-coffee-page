import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  DollarSign,
  Eye,
  Flame,
  Info,
  Link2,
  MapPin,
  Receipt,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { MetricsResponse } from '../types/metrics';
import {
  computeDelta,
  formatColombiaDateTime,
  formatCop,
  formatCountCompact,
  formatPct,
  getDeviceLabel,
  getEventMeta,
  type DeltaInfo,
} from '../utils/format';
import { DateRangeFilter, type DateRangeSelection } from './DateRangeFilter';
import { DailyTrendChart } from './charts/DailyTrendChart';
import { HourlyBarChart } from './charts/HourlyBarChart';
import { DonutChart } from './charts/DonutChart';
import { FunnelChart } from './charts/FunnelChart';
import { HorizontalBarList, type HorizontalBarItem } from './charts/HorizontalBarList';

type ProductTab = 'unitsSold' | 'revenue' | 'cartAdds' | 'views';
type AttributionTab = 'campaigns' | 'sources' | 'tags';
type EventFilter = 'all' | 'purchase' | 'initiate_checkout' | 'add_to_cart' | 'view_content' | 'links';

export interface MetricsViewProps {
  data: MetricsResponse | null;
  selection: DateRangeSelection;
  onSelectionChange: (next: DateRangeSelection) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const DeltaBadge: React.FC<{ delta: DeltaInfo }> = ({ delta }) => {
  const cls =
    delta.tone === 'positive'
      ? 'bg-[#22C55E]/15 text-[#4ADE80] border-[#22C55E]/30'
      : delta.tone === 'negative'
      ? 'bg-[#EF4444]/15 text-[#FCA5A5] border-[#EF4444]/30'
      : 'bg-[#2B1B12] text-[#A89886] border-[#3D291D]';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border whitespace-nowrap ${cls}`}
    >
      {delta.label}
    </span>
  );
};

const MetricsSkeleton: React.FC = () => (
  <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Cargando métricas">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="h-[118px] rounded-2xl bg-[#23150D] border border-[#3D291D]" />
      ))}
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="h-[72px] rounded-xl bg-[#23150D] border border-[#3D291D]" />
      ))}
    </div>
    <div className="h-[310px] rounded-3xl bg-[#23150D] border border-[#3D291D]" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="h-[340px] rounded-3xl bg-[#23150D] border border-[#3D291D]" />
      <div className="h-[340px] rounded-3xl bg-[#23150D] border border-[#3D291D]" />
    </div>
  </div>
);

export const MetricsView: React.FC<MetricsViewProps> = ({
  data,
  selection,
  onSelectionChange,
  isLoading,
  error,
  onRetry,
}) => {
  const [productTab, setProductTab] = useState<ProductTab>('unitsSold');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [attributionTab, setAttributionTab] = useState<AttributionTab>('campaigns');
  const [eventFilter, setEventFilter] = useState<EventFilter>('all');

  const productItems: HorizontalBarItem[] = useMemo(() => {
    if (!data) return [];
    const sorted = [...data.topProducts].sort((a, b) => {
      if (productTab === 'revenue') return b.revenue - a.revenue;
      if (productTab === 'cartAdds') return b.cartAdds - a.cartAdds;
      if (productTab === 'views') return b.views - a.views;
      return b.unitsSold - a.unitsSold || b.revenue - a.revenue;
    });

    const filtered = sorted.filter(p => p[productTab] > 0);
    const list = showAllProducts ? filtered : filtered.slice(0, 8);

    return list.map(p => {
      if (productTab === 'revenue') {
        return {
          id: p.id,
          label: p.name,
          value: p.revenue,
          valueDisplay: formatCop(p.revenue),
          subtitle: `${p.unitsSold} uds · ${p.orders} ped. · ${p.views} vistas`,
          secondaryValue: p.viewSessions > 0 ? `${formatPct(p.conversionRate)} conv.` : undefined,
        };
      }
      if (productTab === 'cartAdds') {
        return {
          id: p.id,
          label: p.name,
          value: p.cartAdds,
          valueDisplay: `${p.cartAdds} uds`,
          subtitle: `${p.cartSessions} ses. carrito → ${p.orderSessions} ses. compra`,
          secondaryValue: p.cartSessions > 0 ? `${formatPct(p.cartToOrderRate)} cierra` : undefined,
        };
      }
      if (productTab === 'views') {
        return {
          id: p.id,
          label: p.name,
          value: p.views,
          valueDisplay: `${p.views} vistas`,
          subtitle: `${p.viewSessions} ses. → ${p.cartSessions} carrito → ${p.orderSessions} compra`,
          secondaryValue: p.viewSessions > 0 ? `${formatPct(p.conversionRate)} conv.` : undefined,
        };
      }
      return {
        id: p.id,
        label: p.name,
        value: p.unitsSold,
        valueDisplay: `${p.unitsSold} uds`,
        subtitle: `${p.orders} ped. · ${formatCop(p.revenue)}${p.views > 0 ? ` · ${p.views} vistas` : ''}`,
        secondaryValue: p.viewSessions > 0 ? `${formatPct(p.conversionRate)} conv.` : undefined,
      };
    });
  }, [data, productTab, showAllProducts]);

  const totalProductsForTab = useMemo(() => {
    if (!data) return 0;
    return data.topProducts.filter(p => p[productTab] > 0).length;
  }, [data, productTab]);

  const filteredEvents = useMemo(() => {
    if (!data) return [];
    if (eventFilter === 'all') return data.recentEvents.slice(0, 20);
    if (eventFilter === 'links') {
      return data.recentEvents
        .filter(e => e.eventType === 'link_click' || e.eventType === 'link_click_legacy')
        .slice(0, 20);
    }
    return data.recentEvents.filter(e => e.eventType === eventFilter).slice(0, 20);
  }, [data, eventFilter]);

  const hasActivity = Boolean(
    data &&
      (data.summary.uniqueSessions > 0 ||
        data.summary.orders > 0 ||
        data.summary.linkClicks > 0)
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Date Range Filter Bar */}
      <DateRangeFilter
        selection={selection}
        period={data?.period || null}
        isFetching={isLoading}
        onChange={onSelectionChange}
      />

      {/* Hard Error Banner (Strict D1 Mode — no fake fallback) */}
      {error && (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-2xl bg-[#EF4444]/10 border border-[#EF4444]/35 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#FCA5A5] flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-sm font-['Syne'] font-bold text-[#FECACA]">
                No se pudieron cargar las métricas desde D1
              </h2>
              <p className="text-xs text-[#FCA5A5]/90 leading-relaxed">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#2B1B12] border border-[#EF4444]/40 text-xs font-semibold text-[#FECACA] hover:bg-[#3D291D] transition-colors cursor-pointer min-h-[38px] flex-shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton */}
      {!data && isLoading && !error && <MetricsSkeleton />}

      {/* Main Content */}
      {data && (
        <div className={`space-y-5 sm:space-y-6 transition-opacity ${isLoading ? 'opacity-70' : 'opacity-100'}`}>
          {data.truncated && (
            <div className="p-3 rounded-2xl bg-[#EAB308]/10 border border-[#EAB308]/30 flex items-center gap-2.5 text-xs text-[#FDE047]">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>
                Este rango alcanzó el tope de lectura (25.000 eventos). Acorta el filtro de fechas para resultados exactos.
              </span>
            </div>
          )}

          {/* Empty state notice when no activity at all */}
          {!hasActivity && (
            <div className="p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] text-center space-y-3">
              <p className="font-['Syne'] text-sm font-bold text-[#F4EDDF]">
                Sin registros en este período
              </p>
              <p className="text-xs text-[#A89886] max-w-md mx-auto">
                No hay visitas, pedidos ni clics guardados en D1 entre {data.period.from} y {data.period.to}.
              </p>
              {selection.range !== '90d' && (
                <button
                  type="button"
                  onClick={() => onSelectionChange({ range: '90d', from: '', to: '' })}
                  className="inline-flex items-center px-4 py-2 rounded-xl bg-[#C49C64] text-[#1C110C] text-xs font-['Syne'] font-bold cursor-pointer hover:bg-[#D6A354] transition-colors"
                >
                  Ver últimos 90 días
                </button>
              )}
            </div>
          )}

          {/* 4 Hero KPIs (2x2 mobile, 4x1 desktop) */}
          <section
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            aria-label="Indicadores principales"
          >
            {/* Revenue */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#23150D] border border-[#3D291D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#A89886]">
                  Ingresos
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#C49C64]/15 flex items-center justify-center text-[#C49C64] flex-shrink-0">
                  <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-bold text-[#F4EDDF] leading-none tabular-nums break-words">
                {formatCop(data.summary.revenue)}
              </div>
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <DeltaBadge delta={computeDelta(data.summary.revenue, data.previousSummary.revenue)} />
                <span className="text-[10px] text-[#8F7D6A]">vs anterior</span>
              </div>
            </div>

            {/* Orders */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#23150D] border border-[#3D291D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#A89886]">
                  Pedidos
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#22C55E]/15 flex items-center justify-center text-[#4ADE80] flex-shrink-0">
                  <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="font-['Syne'] text-2xl sm:text-3xl font-bold text-[#4ADE80] leading-none tabular-nums">
                {data.summary.orders.toLocaleString('es-CO')}
              </div>
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <DeltaBadge delta={computeDelta(data.summary.orders, data.previousSummary.orders)} />
                <span className="text-[10px] text-[#8F7D6A]">WhatsApp</span>
              </div>
            </div>

            {/* Conversion Rate */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#23150D] border border-[#3D291D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#A89886]">
                  Conversión
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#C49C64]/15 flex items-center justify-center text-[#E2C38F] flex-shrink-0">
                  <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="font-['Syne'] text-2xl sm:text-3xl font-bold text-[#E2C38F] leading-none tabular-nums">
                {formatPct(data.summary.conversionRate)}
              </div>
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <DeltaBadge
                  delta={computeDelta(
                    data.summary.conversionRate,
                    data.previousSummary.conversionRate,
                    'pp'
                  )}
                />
                <span className="text-[10px] text-[#8F7D6A]">compra/visita</span>
              </div>
            </div>

            {/* Average Order Value */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#23150D] border border-[#3D291D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#A89886]">
                  Ticket prom.
                </span>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#C49C64]/15 flex items-center justify-center text-[#C49C64] flex-shrink-0">
                  <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="font-['Cormorant_Garamond'] text-2xl sm:text-3xl font-bold text-[#F4EDDF] leading-none tabular-nums break-words">
                {formatCop(data.summary.avgOrderValue)}
              </div>
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <DeltaBadge
                  delta={computeDelta(
                    data.summary.avgOrderValue,
                    data.previousSummary.avgOrderValue
                  )}
                />
                <span className="text-[10px] text-[#8F7D6A]">por pedido</span>
              </div>
            </div>
          </section>

          {/* Secondary Compact KPI Strip */}
          <section
            className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
            aria-label="Indicadores operativos"
          >
            <div className="p-3.5 rounded-xl bg-[#23150D] border border-[#3D291D]/80 flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[#C49C64] flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-sm font-bold text-[#F4EDDF] tabular-nums">
                  {formatCountCompact(data.summary.uniqueSessions)}
                </div>
                <div className="text-[10px] text-[#9C8B78] truncate">
                  Visitantes ({data.summary.pageViews} pág.)
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#23150D] border border-[#3D291D]/80 flex items-center gap-2.5">
              <Eye className="w-4 h-4 text-[#E2C38F] flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-sm font-bold text-[#F4EDDF] tabular-nums">
                  {formatCountCompact(data.summary.productViews)}
                </div>
                <div className="text-[10px] text-[#9C8B78] truncate">Vistas producto</div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#23150D] border border-[#3D291D]/80 flex items-center gap-2.5">
              <ShoppingCart className="w-4 h-4 text-[#93C5FD] flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-sm font-bold text-[#F4EDDF] tabular-nums">
                  {formatPct(data.summary.cartAbandonmentRate)}
                </div>
                <div className="text-[10px] text-[#9C8B78] truncate">
                  Abandono ({data.summary.addToCartSessions} carritos)
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#23150D] border border-[#3D291D]/80 flex items-center gap-2.5">
              <Link2 className="w-4 h-4 text-[#5EEAD4] flex-shrink-0" />
              <div className="min-w-0">
                <div className="font-mono text-sm font-bold text-[#F4EDDF] tabular-nums">
                  {formatCountCompact(data.summary.linkClicks)}
                </div>
                <div className="text-[10px] text-[#9C8B78] truncate">
                  {data.summary.linkClicksLegacy > 0
                    ? `${data.summary.linkClicksClean} nuevos · ${data.summary.linkClicksLegacy} hist.`
                    : 'Clics enlaces'}
                </div>
              </div>
            </div>
          </section>

          {/* Hero Trend Chart (switches to hourly automatically on single day) */}
          <DailyTrendChart
            daily={data.daily}
            hourly={data.hourly}
            isSingleDay={data.period.days === 1}
          />

          {/* Top Products Ranking */}
          <section
            className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
            aria-label="Productos más rendidores"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF] flex items-center gap-2">
                  <Flame className="w-4 h-4 text-[#C49C64]" />
                  Productos destacados
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  Rendimiento real extraído de vistas, carrito y pedidos WhatsApp
                </p>
              </div>

              <div
                className="flex items-center gap-1 overflow-x-auto no-scrollbar bg-[#1B1009] p-1 rounded-xl border border-[#3D291D] w-full sm:w-auto"
                role="tablist"
                aria-label="Ordenar productos por"
              >
                {(
                  [
                    { id: 'unitsSold', label: 'Vendidos' },
                    { id: 'revenue', label: 'Ingresos' },
                    { id: 'cartAdds', label: 'Carrito' },
                    { id: 'views', label: 'Vistos' },
                  ] as Array<{ id: ProductTab; label: string }>
                ).map(t => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={productTab === t.id}
                    onClick={() => {
                      setProductTab(t.id);
                      setShowAllProducts(false);
                    }}
                    className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[34px] ${
                      productTab === t.id
                        ? 'bg-[#C49C64] text-[#1C110C]'
                        : 'text-[#A89886] hover:text-[#F4EDDF]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {productTab === 'views' && (
              <div className="px-3 py-2 rounded-xl bg-[#1B1009] border border-[#3D291D]/80 flex items-center gap-2 text-[11px] text-[#A89886]">
                <Info className="w-3.5 h-3.5 text-[#C49C64] flex-shrink-0" />
                <span>
                  El primer producto del carrusel recibe vista automática al permanecer ≥0,6 s en <code className="text-[#E2C38F]">/order</code>.
                </span>
              </div>
            )}

            <HorizontalBarList
              items={productItems}
              barColor={productTab === 'unitsSold' || productTab === 'revenue' ? 'green' : 'gold'}
              emptyMessage="Aún no hay eventos de productos en este período."
            />

            {totalProductsForTab > 8 && (
              <button
                type="button"
                onClick={() => setShowAllProducts(prev => !prev)}
                className="w-full py-2.5 rounded-xl bg-[#1B1009] border border-[#3D291D] text-xs font-semibold text-[#E2C38F] hover:border-[#C49C64]/60 transition-colors cursor-pointer"
              >
                {showAllProducts ? 'Ver solo Top 8' : `Ver todos (${totalProductsForTab})`}
              </button>
            )}
          </section>

          {/* Funnel + Hourly Peaks */}
          <div className={`grid grid-cols-1 ${data.period.days > 1 ? 'lg:grid-cols-2' : ''} gap-5`}>
            <FunnelChart funnel={data.funnel} />
            {data.period.days > 1 && <HourlyBarChart hourly={data.hourly} />}
          </div>

          {/* Campaigns / Sources / Tags */}
          <section
            className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
            aria-label="Atribución de canales y campañas"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF] flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#C49C64]" />
                  Origen de clientes
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  Qué campañas, canales y etiquetas generan ventas reales
                </p>
              </div>

              <div
                className="grid grid-cols-3 sm:inline-flex bg-[#1B1009] p-1 rounded-xl border border-[#3D291D] w-full sm:w-auto"
                role="tablist"
                aria-label="Agrupar origen por"
              >
                {(
                  [
                    { id: 'campaigns', label: 'Campañas' },
                    { id: 'sources', label: 'Fuentes' },
                    { id: 'tags', label: 'Etiquetas' },
                  ] as Array<{ id: AttributionTab; label: string }>
                ).map(t => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={attributionTab === t.id}
                    onClick={() => setAttributionTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                      attributionTab === t.id
                        ? 'bg-[#C49C64] text-[#1C110C]'
                        : 'text-[#A89886] hover:text-[#F4EDDF]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {attributionTab === 'campaigns' && data.summary.linkClicksLegacy > 0 && (
              <div className="px-3 py-2 rounded-xl bg-[#F97316]/10 border border-[#F97316]/30 flex items-start gap-2 text-[11px] text-[#FDBA74]">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>
                  Clics de enlaces segmentados: <strong>{data.summary.linkClicksClean} nuevos</strong> (filtrados de bots) ·{' '}
                  <strong>{data.summary.linkClicksLegacy} históricos</strong> (pueden incluir bots de vista previa; excluidos de visitantes y embudo).
                </span>
              </div>
            )}

            {/* Mobile card views + Desktop tables */}
            {attributionTab === 'campaigns' && (
              <>
                <div className="md:hidden">
                  <HorizontalBarList
                    showRank={false}
                    emptyMessage="No hay campañas registradas en este período."
                    items={data.campaigns.map(c => ({
                      id: c.campaign,
                      label: c.campaign,
                      value: c.revenue || c.sessions || c.linkClicks,
                      valueDisplay: c.revenue > 0 ? formatCop(c.revenue) : `${c.sessions} vis.`,
                      secondaryValue: `${formatPct(c.conversionRate)} conv.`,
                      subtitle: `${c.sessions} vis. · ${c.orders} ped.${
                        c.linkClicks > 0
                          ? ` · ${c.linkClicksClean} clics${c.linkClicksLegacy > 0 ? ` (+${c.linkClicksLegacy} hist.)` : ''}`
                          : ''
                      }`,
                    }))}
                  />
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#3D291D] text-[#A89886] font-mono text-[11px]">
                        <th className="py-2.5 px-3">Campaña</th>
                        <th className="py-2.5 px-3 text-right">Clics link</th>
                        <th className="py-2.5 px-3 text-right">Visitas</th>
                        <th className="py-2.5 px-3 text-right">Pedidos</th>
                        <th className="py-2.5 px-3 text-right">Conv.</th>
                        <th className="py-2.5 px-3 text-right">Ingresos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3D291D]/50 tabular-nums">
                      {data.campaigns.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-[#8F7D6A] italic">
                            No hay campañas registradas en este período.
                          </td>
                        </tr>
                      ) : (
                        data.campaigns.map(c => (
                          <tr key={c.campaign} className="hover:bg-[#2B1B12]/50">
                            <td className="py-3 px-3 font-medium text-[#F4EDDF] max-w-[260px] truncate" title={c.campaign}>
                              {c.campaign}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-[#5EEAD4]">
                              {c.linkClicks === 0 ? (
                                <span className="text-[#7A6854]">—</span>
                              ) : (
                                <>
                                  {c.linkClicksClean}
                                  {c.linkClicksLegacy > 0 && (
                                    <span className="text-[#FDBA74] text-[10px] ml-1">
                                      (+{c.linkClicksLegacy} hist.)
                                    </span>
                                  )}
                                </>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-[#D4C4B5]">{c.sessions}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-[#4ADE80]">{c.orders}</td>
                            <td className="py-3 px-3 text-right font-mono text-[#E2C38F]">{formatPct(c.conversionRate)}</td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-[#F4EDDF]">
                              {formatCop(c.revenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {attributionTab === 'sources' && (
              <>
                <div className="md:hidden">
                  <HorizontalBarList
                    showRank={false}
                    emptyMessage="No hay fuentes registradas en este período."
                    items={data.sources.map(s => ({
                      id: s.source,
                      label: s.source,
                      value: s.revenue || s.sessions,
                      valueDisplay: s.revenue > 0 ? formatCop(s.revenue) : `${s.sessions} vis.`,
                      secondaryValue: `${formatPct(s.conversionRate)} conv.`,
                      subtitle: `${s.sessions} visitantes · ${s.orders} pedidos`,
                    }))}
                  />
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#3D291D] text-[#A89886] font-mono text-[11px]">
                        <th className="py-2.5 px-3">Fuente</th>
                        <th className="py-2.5 px-3 text-right">Visitas</th>
                        <th className="py-2.5 px-3 text-right">Pedidos</th>
                        <th className="py-2.5 px-3 text-right">Conv.</th>
                        <th className="py-2.5 px-3 text-right">Ingresos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3D291D]/50 tabular-nums">
                      {data.sources.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-[#8F7D6A] italic">
                            No hay fuentes registradas en este período.
                          </td>
                        </tr>
                      ) : (
                        data.sources.map(s => (
                          <tr key={s.source} className="hover:bg-[#2B1B12]/50">
                            <td className="py-3 px-3 font-medium text-[#F4EDDF]">{s.source}</td>
                            <td className="py-3 px-3 text-right font-mono text-[#D4C4B5]">{s.sessions}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-[#4ADE80]">{s.orders}</td>
                            <td className="py-3 px-3 text-right font-mono text-[#E2C38F]">{formatPct(s.conversionRate)}</td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-[#F4EDDF]">
                              {formatCop(s.revenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {attributionTab === 'tags' && (
              <>
                <div className="md:hidden">
                  <HorizontalBarList
                    showRank={false}
                    emptyMessage="Aún no hay etiquetas (?tag=...) en este período."
                    items={data.tags.map(t => ({
                      id: t.tag,
                      label: `#${t.tag}`,
                      value: t.revenue || t.sessions,
                      valueDisplay: t.revenue > 0 ? formatCop(t.revenue) : `${t.sessions} vis.`,
                      secondaryValue: `${formatPct(t.conversionRate)} conv.`,
                      subtitle: `${t.sessions} visitantes · ${t.orders} pedidos`,
                    }))}
                  />
                </div>
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#3D291D] text-[#A89886] font-mono text-[11px]">
                        <th className="py-2.5 px-3">Etiqueta</th>
                        <th className="py-2.5 px-3 text-right">Visitas</th>
                        <th className="py-2.5 px-3 text-right">Pedidos</th>
                        <th className="py-2.5 px-3 text-right">Conv.</th>
                        <th className="py-2.5 px-3 text-right">Ingresos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3D291D]/50 tabular-nums">
                      {data.tags.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-[#8F7D6A] italic">
                            Aún no hay etiquetas (?tag=...) en este período.
                          </td>
                        </tr>
                      ) : (
                        data.tags.map(t => (
                          <tr key={t.tag} className="hover:bg-[#2B1B12]/50">
                            <td className="py-3 px-3 font-mono font-bold text-[#E2C38F]">#{t.tag}</td>
                            <td className="py-3 px-3 text-right font-mono text-[#D4C4B5]">{t.sessions}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-[#4ADE80]">{t.orders}</td>
                            <td className="py-3 px-3 text-right font-mono text-[#E2C38F]">{formatPct(t.conversionRate)}</td>
                            <td className="py-3 px-3 text-right font-mono font-semibold text-[#F4EDDF]">
                              {formatCop(t.revenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          {/* Devices Donut + Locations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section
              className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
              aria-label="Dispositivos por sesión única"
            >
              <div>
                <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF]">
                  Dispositivos
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  Contados por sesión única real (no por evento)
                </p>
              </div>
              <DonutChart devices={data.devices} />
            </section>

            <section
              className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
              aria-label="Ubicación de visitantes"
            >
              <div>
                <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#C49C64]" />
                  Ciudades y países
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  Ubicación estimada desde Cloudflare Edge
                </p>
              </div>
              <HorizontalBarList
                items={data.locations.slice(0, 6).map(l => ({
                  id: l.label,
                  label: l.label,
                  value: l.sessions,
                  valueDisplay: `${l.sessions} ses.`,
                  subtitle: `${l.orders} pedido${l.orders === 1 ? '' : 's'}`,
                }))}
                emptyMessage="Sin datos de ubicación en este período."
              />
            </section>
          </div>

          {/* Recent Activity Stream */}
          <section
            className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
            aria-label="Actividad reciente"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF]">
                  Actividad reciente
                </h2>
                <p className="text-xs text-[#A89886] mt-0.5">
                  Últimos registros del período (hora Colombia)
                </p>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'purchase', label: 'Pedidos' },
                    { id: 'initiate_checkout', label: 'Checkout' },
                    { id: 'add_to_cart', label: 'Carrito' },
                    { id: 'view_content', label: 'Productos' },
                    { id: 'links', label: 'Clics' },
                  ] as Array<{ id: EventFilter; label: string }>
                ).map(f => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={eventFilter === f.id}
                    onClick={() => setEventFilter(f.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                      eventFilter === f.id
                        ? 'bg-[#C49C64] text-[#1C110C] border-[#C49C64]'
                        : 'bg-[#1B1009] text-[#A89886] border-[#3D291D] hover:text-[#F4EDDF]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#8F7D6A] italic">
                No hay eventos de este tipo en el período seleccionado.
              </p>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="md:hidden space-y-2.5">
                  {filteredEvents.map(ev => {
                    const meta = getEventMeta(ev.eventType);
                    return (
                      <div
                        key={ev.id}
                        className="p-3 rounded-xl bg-[#1B1009] border border-[#3D291D]/70 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="font-mono text-[10px] text-[#9C8B78] tabular-nums">
                            {formatColombiaDateTime(ev.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-[#F4EDDF] truncate">
                            {ev.productSummary || ev.path}
                          </span>
                          {ev.value > 0 && (
                            <span className="font-mono text-xs font-bold text-[#4ADE80] flex-shrink-0 tabular-nums">
                              {formatCop(ev.value)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#8F7D6A] flex-wrap">
                          <span>{getDeviceLabel(ev.deviceType)}</span>
                          {ev.utmCampaign && (
                            <>
                              <span>·</span>
                              <span className="text-[#E2C38F] font-mono">{ev.utmCampaign}</span>
                            </>
                          )}
                          {ev.tag && <span className="text-[#C49C64] font-mono">#{ev.tag}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#3D291D] text-[#A89886] font-mono text-[11px]">
                        <th className="py-2.5 px-3">Evento</th>
                        <th className="py-2.5 px-3">Detalle</th>
                        <th className="py-2.5 px-3">Campaña / Etiqueta</th>
                        <th className="py-2.5 px-3">Dispositivo</th>
                        <th className="py-2.5 px-3 text-right">Valor</th>
                        <th className="py-2.5 px-3 text-right">Fecha (CO)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3D291D]/50 tabular-nums">
                      {filteredEvents.map(ev => {
                        const meta = getEventMeta(ev.eventType);
                        return (
                          <tr key={ev.id} className="hover:bg-[#2B1B12]/40">
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-[#F4EDDF] max-w-[220px] truncate" title={ev.productSummary || ev.path}>
                              {ev.productSummary || (
                                <span className="font-mono text-[#D4C4B5]">{ev.path}</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-[#A89886]">
                              {ev.utmCampaign ? (
                                <span className="text-[#E2C38F] font-mono text-[11px]">
                                  {ev.utmCampaign}
                                  {ev.tag ? ` (#${ev.tag})` : ''}
                                </span>
                              ) : ev.utmSource ? (
                                <span className="font-mono text-[11px]">{ev.utmSource}</span>
                              ) : (
                                <span className="text-[#7A6854]">Directo</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-[#A89886]">
                              {getDeviceLabel(ev.deviceType)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#F4EDDF]">
                              {ev.value > 0 ? formatCop(ev.value) : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right text-[11px] font-mono text-[#9C8B78] whitespace-nowrap">
                              {formatColombiaDateTime(ev.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
