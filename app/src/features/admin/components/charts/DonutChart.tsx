import React from 'react';
import { Smartphone, Monitor, Tablet } from 'lucide-react';
import type { DeviceMetricItem } from '../../types/metrics';
import { formatCop, formatPct, getDeviceLabel } from '../../utils/format';

interface DonutChartProps {
  devices: DeviceMetricItem[];
}

const DEVICE_COLORS: Record<DeviceMetricItem['device'], string> = {
  mobile: '#C49C64',
  desktop: '#4ADE80',
  tablet: '#60A5FA',
};

const DEVICE_ICONS: Record<DeviceMetricItem['device'], React.ElementType> = {
  mobile: Smartphone,
  desktop: Monitor,
  tablet: Tablet,
};

export const DonutChart: React.FC<DonutChartProps> = ({ devices }) => {
  const totalSessions = devices.reduce((acc, d) => acc + d.sessions, 0);
  const size = 148;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = devices
    .filter(d => d.sessions > 0)
    .reduce<Array<DeviceMetricItem & { dash: number; offset: number; color: string }>>(
      (acc, d) => {
        const fraction = totalSessions > 0 ? d.sessions / totalSessions : 0;
        const dash = fraction * circumference;
        const prev = acc[acc.length - 1];
        const offset = prev ? prev.offset + prev.dash : 0;
        acc.push({ ...d, dash, offset, color: DEVICE_COLORS[d.device] });
        return acc;
      },
      []
    );

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Distribución de sesiones por dispositivo"
          className="-rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1B1009"
            strokeWidth={strokeWidth}
          />
          {segments.map(seg => (
            <circle
              key={seg.device}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={-seg.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-['Syne'] text-xl font-bold text-[#F4EDDF] tabular-nums leading-none">
            {totalSessions.toLocaleString('es-CO')}
          </span>
          <span className="text-[10px] text-[#A89886] mt-1">sesiones</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {devices.map(d => {
          const Icon = DEVICE_ICONS[d.device];
          const color = DEVICE_COLORS[d.device];
          return (
            <div
              key={d.device}
              className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#1B1009] border border-[#3D291D]/70"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <Icon className="w-4 h-4 text-[#A89886] flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#F4EDDF]">
                    {getDeviceLabel(d.device)}
                  </div>
                  <div className="text-[11px] text-[#8F7D6A] tabular-nums">
                    {d.sessions.toLocaleString('es-CO')} sesiones · {d.orders} ped.
                  </div>
                </div>
              </div>

              <div className="text-right flex-shrink-0 tabular-nums">
                <div className="font-mono text-xs font-bold text-[#F4EDDF]">
                  {formatPct(d.percentage)}
                </div>
                {d.revenue > 0 && (
                  <div className="font-mono text-[10px] text-[#C49C64]">
                    {formatCop(d.revenue)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
