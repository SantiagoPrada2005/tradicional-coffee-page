import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { DailyMetricPoint, HourlyMetricPoint } from '../../types/metrics';
import {
  formatCop,
  formatCopCompact,
  formatCountCompact,
  formatHourLabel,
  formatShortDate,
} from '../../utils/format';

export type TrendMetric = 'revenue' | 'orders' | 'sessions';

interface DailyTrendChartProps {
  daily: DailyMetricPoint[];
  hourly: HourlyMetricPoint[];
  isSingleDay: boolean;
}

interface NormalizedPoint {
  key: string;
  label: string;
  fullLabel: string;
  revenue: number;
  orders: number;
  sessions: number;
}

const METRIC_CONFIG: Record<
  TrendMetric,
  {
    label: string;
    color: string;
    fillId: string;
    formatValue: (v: number) => string;
    formatAxis: (v: number) => string;
  }
> = {
  revenue: {
    label: 'Ingresos',
    color: '#C49C64',
    fillId: 'tc-trend-fill-rev',
    formatValue: v => formatCop(v),
    formatAxis: v => formatCopCompact(v),
  },
  orders: {
    label: 'Pedidos',
    color: '#4ADE80',
    fillId: 'tc-trend-fill-ord',
    formatValue: v => `${v.toLocaleString('es-CO')} pedido${v === 1 ? '' : 's'}`,
    formatAxis: v => formatCountCompact(v),
  },
  sessions: {
    label: 'Visitantes',
    color: '#E2C38F',
    fillId: 'tc-trend-fill-ses',
    formatValue: v => `${v.toLocaleString('es-CO')} visitante${v === 1 ? '' : 's'}`,
    formatAxis: v => formatCountCompact(v),
  },
};

function computeNiceMax(rawMax: number): number {
  if (rawMax <= 0) return 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / magnitude;
  if (normalized <= 1) return 1 * magnitude;
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

export const DailyTrendChart: React.FC<DailyTrendChartProps> = ({
  daily,
  hourly,
  isSingleDay,
}) => {
  const [metric, setMetric] = useState<TrendMetric>('revenue');
  const [selectionState, setSelectionState] = useState<{ key: string; index: number } | null>(
    null
  );
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setContainerWidth(next);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const points: NormalizedPoint[] = useMemo(() => {
    if (isSingleDay) {
      return hourly.map(h => ({
        key: String(h.hour),
        label: `${String(h.hour).padStart(2, '0')}h`,
        fullLabel: `${formatHourLabel(h.hour)} – ${formatHourLabel((h.hour + 1) % 24)}`,
        revenue: h.revenue,
        orders: h.orders,
        sessions: h.sessions,
      }));
    }
    return daily.map(d => ({
      key: d.date,
      label: formatShortDate(d.date),
      fullLabel: formatShortDate(d.date),
      revenue: d.revenue,
      orders: d.orders,
      sessions: d.sessions,
    }));
  }, [daily, hourly, isSingleDay]);

  const seriesKey = `${isSingleDay ? '1' : 'n'}:${points[0]?.key || ''}:${points.length}`;
  const selectedIndex = selectionState?.key === seriesKey ? selectionState.index : null;

  const cfg = METRIC_CONFIG[metric];
  const values = useMemo(() => points.map(p => p[metric]), [points, metric]);
  const totalSum = useMemo(() => values.reduce((acc, v) => acc + v, 0), [values]);
  const rawMax = useMemo(() => Math.max(...values, 0), [values]);
  const yMax = useMemo(() => computeNiceMax(rawMax), [rawMax]);

  const isCompact = containerWidth < 460;
  const chartHeight = isCompact ? 200 : 240;
  const padLeft = isCompact ? 46 : 56;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 30;
  const innerWidth = Math.max(120, containerWidth - padLeft - padRight);
  const innerHeight = chartHeight - padTop - padBottom;

  const getX = (idx: number) => {
    if (points.length <= 1) return padLeft + innerWidth / 2;
    return padLeft + (idx / (points.length - 1)) * innerWidth;
  };

  const getY = (val: number) => {
    if (yMax <= 0) return padTop + innerHeight;
    return padTop + innerHeight - (val / yMax) * innerHeight;
  };

  const linePath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map((_, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(values[i]).toFixed(1)}`)
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, values, innerWidth, innerHeight, yMax]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const baseY = (padTop + innerHeight).toFixed(1);
    const firstX = getX(0).toFixed(1);
    const lastX = getX(points.length - 1).toFixed(1);
    return `${linePath} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linePath, points.length, innerWidth, innerHeight]);

  // Thin X-axis labels cleanly based on measured width
  const xTickIndices = useMemo(() => {
    const n = points.length;
    if (n <= 1) return n === 1 ? [0] : [];
    const maxLabels = Math.max(3, Math.floor(innerWidth / (isCompact ? 56 : 72)));
    if (n <= maxLabels) return points.map((_, i) => i);
    const step = Math.ceil((n - 1) / (maxLabels - 1));
    const indices: number[] = [];
    for (let i = 0; i < n; i += step) indices.push(i);
    if (indices[indices.length - 1] !== n - 1) {
      // Avoid crowding last label with penultimate
      if (n - 1 - indices[indices.length - 1] < step * 0.5) {
        indices[indices.length - 1] = n - 1;
      } else {
        indices.push(n - 1);
      }
    }
    return indices;
  }, [points, innerWidth, isCompact]);

  const yTicks = [0, yMax / 2, yMax];

  // Default readout shows the latest non-zero point or the last point
  const activeIndex = useMemo(() => {
    if (selectedIndex !== null && selectedIndex >= 0 && selectedIndex < points.length) {
      return selectedIndex;
    }
    if (points.length === 0) return null;
    for (let i = points.length - 1; i >= 0; i--) {
      if (values[i] > 0) return i;
    }
    return points.length - 1;
  }, [selectedIndex, points.length, values]);

  const activePoint = activeIndex !== null ? points[activeIndex] : null;

  const handlePointer = (clientX: number, target: SVGSVGElement) => {
    if (points.length === 0) return;
    const rect = target.getBoundingClientRect();
    const relX = clientX - rect.left - padLeft;
    const clamped = Math.max(0, Math.min(innerWidth, relX));
    const ratio = points.length > 1 ? clamped / innerWidth : 0;
    const idx = Math.round(ratio * (points.length - 1));
    setSelectionState({ key: seriesKey, index: idx });
  };

  return (
    <section
      className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
      aria-label="Tendencia principal"
    >
      {/* Header + metric toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF]">
            {isSingleDay ? 'Evolución por hora (hoy)' : 'Evolución por día'}
          </h2>
          <p className="text-xs text-[#A89886] mt-0.5">
            {isSingleDay
              ? 'Distribución horaria en tiempo real (hora Colombia)'
              : 'Toca o desliza sobre el gráfico para revisar cada día'}
          </p>
        </div>

        <div
          className="grid grid-cols-3 sm:inline-flex bg-[#1B1009] p-1 rounded-xl border border-[#3D291D] w-full sm:w-auto"
          role="tablist"
          aria-label="Métrica del gráfico principal"
        >
          {(['revenue', 'orders', 'sessions'] as TrendMetric[]).map(key => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={metric === key}
              onClick={() => setMetric(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
                metric === key
                  ? 'bg-[#C49C64] text-[#1C110C]'
                  : 'text-[#A89886] hover:text-[#F4EDDF]'
              }`}
            >
              {METRIC_CONFIG[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Pinned Mobile-Friendly Readout Strip */}
      {activePoint && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3.5 py-2.5 rounded-xl bg-[#1B1009] border border-[#3D291D]/80 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: cfg.color }}
            />
            <span className="font-semibold text-[#F4EDDF]">{activePoint.fullLabel}</span>
            {selectedIndex === null && (
              <span className="text-[11px] text-[#7A6854]">
                {totalSum > 0 ? '(último con datos)' : '(sin actividad)'}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums font-mono text-[11px]">
            <span className={metric === 'revenue' ? 'text-[#E2C38F] font-bold' : 'text-[#A89886]'}>
              {formatCop(activePoint.revenue)}
            </span>
            <span className={metric === 'orders' ? 'text-[#4ADE80] font-bold' : 'text-[#A89886]'}>
              {activePoint.orders} ped.
            </span>
            <span className={metric === 'sessions' ? 'text-[#F4EDDF] font-bold' : 'text-[#A89886]'}>
              {activePoint.sessions} vis.
            </span>
          </div>
        </div>
      )}

      {/* Responsive SVG Canvas */}
      <div ref={wrapperRef} className="w-full select-none touch-pan-y">
        {points.length === 0 ? (
          <div className="h-[180px] flex items-center justify-center text-xs text-[#7A6854]">
            No hay puntos para mostrar en este período.
          </div>
        ) : (
          <svg
            width="100%"
            height={chartHeight}
            viewBox={`0 0 ${containerWidth} ${chartHeight}`}
            role="img"
            aria-label={`${cfg.label} ${isSingleDay ? 'por hora' : 'por día'}`}
            className="overflow-visible cursor-crosshair"
            onPointerMove={e => handlePointer(e.clientX, e.currentTarget)}
            onClick={e => handlePointer(e.clientX, e.currentTarget)}
            onPointerDown={e => handlePointer(e.clientX, e.currentTarget)}
          >
            <defs>
              <linearGradient id={cfg.fillId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={cfg.color} stopOpacity="0.32" />
                <stop offset="100%" stopColor={cfg.color} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Horizontal gridlines + Y labels */}
            {yTicks.map((tick, i) => {
              const y = getY(tick);
              return (
                <g key={i}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={padLeft + innerWidth}
                    y2={y}
                    stroke="#3D291D"
                    strokeDasharray={i === 0 ? undefined : '4 4'}
                    strokeOpacity={i === 0 ? 0.9 : 0.6}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={10}
                    fill="#9C8B78"
                    className="font-mono tabular-nums"
                  >
                    {cfg.formatAxis(tick)}
                  </text>
                </g>
              );
            })}

            {/* Area fill & Line */}
            {areaPath && (
              <path d={areaPath} fill={`url(#${cfg.fillId})`} />
            )}
            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke={cfg.color}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Vertical guide for active point */}
            {activeIndex !== null && (
              <line
                x1={getX(activeIndex)}
                y1={padTop}
                x2={getX(activeIndex)}
                y2={padTop + innerHeight}
                stroke={cfg.color}
                strokeWidth={1}
                strokeDasharray="3 3"
                strokeOpacity={0.55}
              />
            )}

            {/* Dots (only render all dots when series is short, otherwise just active dot + non-zero peaks) */}
            {points.map((pt, i) => {
              const isSelected = i === activeIndex;
              const showDot = isSelected || (points.length <= 16 && values[i] > 0);
              if (!showDot) return null;
              return (
                <circle
                  key={pt.key}
                  cx={getX(i)}
                  cy={getY(values[i])}
                  r={isSelected ? 5 : 3}
                  fill={isSelected ? '#170E08' : cfg.color}
                  stroke={cfg.color}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
              );
            })}

            {/* X-axis labels */}
            {xTickIndices.map(i => (
              <text
                key={points[i].key}
                x={getX(i)}
                y={chartHeight - 8}
                textAnchor={
                  i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'
                }
                fontSize={10}
                fill={i === activeIndex ? '#F4EDDF' : '#9C8B78'}
                className="font-mono"
              >
                {points[i].label}
              </text>
            ))}
          </svg>
        )}
      </div>

      {totalSum === 0 && (
        <p className="text-xs text-center text-[#8F7D6A]">
          No se registraron {cfg.label.toLowerCase()} en este rango.
        </p>
      )}
    </section>
  );
};
