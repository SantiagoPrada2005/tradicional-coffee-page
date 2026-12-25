import React, { useMemo } from 'react';
import { AlertCircle } from 'lucide-react';
import type { FunnelStage } from '../../types/metrics';
import { formatPct } from '../../utils/format';

interface FunnelChartProps {
  funnel: FunnelStage[];
}

export const FunnelChart: React.FC<FunnelChartProps> = ({ funnel }) => {
  const maxSessions = Math.max(...funnel.map(s => s.sessions), 1);

  const biggestDrop = useMemo(() => {
    let worst: { fromStage: string; toStage: string; lossPct: number; lost: number } | null = null;
    for (let i = 1; i < funnel.length; i++) {
      const prev = funnel[i - 1];
      const curr = funnel[i];
      if (prev.sessions <= 0) continue;
      const lost = Math.max(0, prev.sessions - curr.sessions);
      const lossPct = Math.round((lost / prev.sessions) * 100);
      if (lost > 0 && (!worst || lossPct > worst.lossPct)) {
        worst = { fromStage: prev.stage, toStage: curr.stage, lossPct, lost };
      }
    }
    return worst;
  }, [funnel]);

  return (
    <section
      className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-[#23150D] border border-[#3D291D] space-y-4"
      aria-label="Embudo de conversión"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
        <div>
          <h2 className="font-['Syne'] text-base font-bold text-[#F4EDDF]">
            Embudo de conversión
          </h2>
          <p className="text-xs text-[#A89886] mt-0.5">
            Sesiones únicas acumulativas que avanzan en cada etapa
          </p>
        </div>

        {biggestDrop && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#F97316]/10 border border-[#F97316]/30 text-[11px] text-[#FDBA74] self-start">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              Mayor caída: <strong>{biggestDrop.fromStage}</strong> →{' '}
              <strong>{biggestDrop.toStage}</strong> (-{biggestDrop.lossPct}%)
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3 pt-1">
        {funnel.map((step, idx) => {
          const widthPct =
            step.sessions > 0 ? Math.max(5, Math.round((step.sessions / maxSessions) * 100)) : 0;
          const isFinal = step.id === 'purchase';

          return (
            <div key={step.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-mono flex-shrink-0 ${
                      isFinal
                        ? 'bg-[#22C55E]/15 border-[#22C55E]/40 text-[#4ADE80]'
                        : 'bg-[#1B1009] border-[#C49C64]/35 text-[#C49C64]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="font-medium text-[#F4EDDF] truncate">{step.stage}</span>
                </div>

                <div className="flex items-baseline gap-2.5 flex-shrink-0 tabular-nums">
                  {step.stepRate !== null && (
                    <span className="text-[11px] text-[#A89886] font-mono">
                      {formatPct(step.stepRate)} paso
                    </span>
                  )}
                  <span className="font-mono font-bold text-[#F4EDDF] min-w-[2.2rem] text-right">
                    {step.sessions.toLocaleString('es-CO')}
                  </span>
                </div>
              </div>

              <div className="w-full h-3 rounded-full bg-[#1B1009] border border-[#3D291D]/60 overflow-hidden p-0.5">
                {widthPct > 0 && (
                  <div
                    className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isFinal
                        ? 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]'
                        : 'bg-gradient-to-r from-[#8B5E34] to-[#E2C38F]'
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                )}
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#8F7D6A] pl-7 tabular-nums">
                <span>{step.events.toLocaleString('es-CO')} eventos registrados</span>
                <span>{formatPct(step.overallRate)} del total</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
