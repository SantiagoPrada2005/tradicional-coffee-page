import React, { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import type { HourlyMetricPoint } from '../../types/metrics';
import { formatCop, formatHourLabel } from '../../utils/format';

type HourlyMetric = 'sessions' | 'orders';

interface HourlyBarChartProps {
  hourly: HourlyMetricPoint[];
}

export const HourlyBarChart: React.FC<HourlyBarChartProps> = ({ hourly }) => {
  const [metric, setMetric] = useState<HourlyMetric>('sessions');
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const values = useMemo(() => hourly.map(h => h[metric]), [hourly, metric]);
  const maxVal = useMemo(() => Math.max(...values, 0), [values]);
  const peakHour = useMemo(() => {
    if (maxVal === 0) return null;
    return hourly.reduce(
      (best, curr) => (curr[metric] > best[metric] ? curr : best),
      hourly[0]
    );
  }, [hourly, metric, maxVal]);

  const activeHour = useMemo(() => {
    if (selectedHour !== null) return hourly.find(h => h.hour === selectedHour) || null;
    return peakHour;
  }, [selectedHour, hourly, peakHour]);

  const barColor = metric === 'orders' ? '#4ADE80' : '#C49C64';
  const axisTicks = [0, 6, 12, 18, 23];

  return (
    <section
      className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
      aria-label="Horas pico"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#C49C64]" />
            Horas pico
          </h2>
          <p className="text-xs text-[#A89886] mt-0.5">
            {peakHour
              ? `Mayor actividad de ${metric === 'orders' ? 'pedidos' : 'visitas'}: ${formatHourLabel(peakHour.hour)} – ${formatHourLabel((peakHour.hour + 1) % 24)}`
              : 'Distribución por hora del día (Colombia)'}
          </p>
        </div>

        <div
          className="grid grid-cols-2 sm:inline-flex bg-[#1B1009] p-1 rounded-xl border border-[#3D291D] w-full sm:w-auto"
          role="tablist"
          aria-label="Métrica de horas pico"
        >
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'sessions'}
            onClick={() => setMetric('sessions')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
              metric === 'sessions'
                ? 'bg-[#C49C64] text-[#1C110C]'
                : 'text-[#A89886] hover:text-[#F4EDDF]'
            }`}
          >
            Visitas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'orders'}
            onClick={() => setMetric('orders')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[34px] ${
              metric === 'orders'
                ? 'bg-[#4ADE80] text-[#142619]'
                : 'text-[#A89886] hover:text-[#F4EDDF]'
            }`}
          >
            Pedidos
          </button>
        </div>
      </div>

      {/* 24-bar SVG chart */}
      <div className="w-full select-none">
        <svg
          width="100%"
          height={148}
          viewBox="0 0 480 148"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Actividad por hora en ${metric === 'orders' ? 'pedidos' : 'visitas'}`}
          className="overflow-visible"
        >
          <line x1="0" y1="122" x2="480" y2="122" stroke="#3D291D" />
          {hourly.map(h => {
            const val = h[metric];
            const ratio = maxVal > 0 ? val / maxVal : 0;
            const barH = val > 0 ? Math.max(8, ratio * 106) : 3;
            const x = h.hour * 20 + 3;
            const y = 122 - barH;
            const isPeak = peakHour !== null && h.hour === peakHour.hour;
            const isSelected = activeHour !== null && h.hour === activeHour.hour;

            return (
              <g
                key={h.hour}
                className="cursor-pointer"
                onClick={() => setSelectedHour(h.hour)}
                onPointerEnter={() => setSelectedHour(h.hour)}
              >
                {/* Larger invisible tap target */}
                <rect x={h.hour * 20} y={0} width={20} height={130} fill="transparent" />
                <rect
                  x={x}
                  y={y}
                  width={14}
                  height={barH}
                  rx={4}
                  fill={val > 0 ? barColor : '#3D291D'}
                  fillOpacity={isSelected ? 1 : isPeak ? 0.92 : val > 0 ? 0.45 : 0.4}
                  stroke={isSelected ? '#F4EDDF' : 'none'}
                  strokeWidth={isSelected ? 1.2 : 0}
                />
              </g>
            );
          })}
        </svg>

        {/* HTML labels stay crisp regardless of SVG aspect scaling */}
        <div className="flex justify-between text-[10px] font-mono text-[#9C8B78] px-0.5 mt-1">
          {axisTicks.map(t => (
            <span key={t}>{String(t).padStart(2, '0')}h</span>
          ))}
        </div>
      </div>

      {/* Selected Hour Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#1B1009] border border-[#3D291D]/80 text-xs">
        {activeHour ? (
          <>
            <span className="font-semibold text-[#F4EDDF]">
              {formatHourLabel(activeHour.hour)} – {formatHourLabel((activeHour.hour + 1) % 24)}
              {selectedHour === null && peakHour && ' · Hora pico'}
            </span>
            <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
              <span className="text-[#E2C38F]">{activeHour.sessions} vis.</span>
              <span className="text-[#4ADE80]">{activeHour.orders} ped.</span>
              {activeHour.revenue > 0 && (
                <span className="text-[#F4EDDF]">{formatCop(activeHour.revenue)}</span>
              )}
            </div>
          </>
        ) : (
          <span className="text-[#8F7D6A]">Sin actividad horaria registrada en este período.</span>
        )}
      </div>
    </section>
  );
};
