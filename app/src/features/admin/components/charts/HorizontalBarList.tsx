import React from 'react';

export interface HorizontalBarItem {
  id: string;
  label: string;
  badge?: string;
  value: number;
  valueDisplay: string;
  subtitle: string;
  secondaryValue?: string;
}

interface HorizontalBarListProps {
  items: HorizontalBarItem[];
  emptyMessage: string;
  barColor?: 'gold' | 'green';
  showRank?: boolean;
}

export const HorizontalBarList: React.FC<HorizontalBarListProps> = ({
  items,
  emptyMessage,
  barColor = 'gold',
  showRank = true,
}) => {
  const maxVal = Math.max(...items.map(i => i.value), 1);

  if (items.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-[#8F7D6A] italic">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const widthPct = item.value > 0 ? Math.max(4, Math.round((item.value / maxVal) * 100)) : 0;
        return (
          <div
            key={item.id}
            className="p-3 rounded-xl bg-[#1B1009] border border-[#3D291D]/70 space-y-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                {showRank && (
                  <span className="w-5 h-5 rounded-md bg-[#2B1B12] border border-[#3D291D] text-[10px] font-mono text-[#C49C64] flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#F4EDDF] break-words">
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#2B1B12] text-[#C49C64] border border-[#3D291D]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#9C8B78] mt-0.5 leading-snug tabular-nums">
                    {item.subtitle}
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0 tabular-nums">
                <div className="font-mono text-xs font-bold text-[#F4EDDF]">
                  {item.valueDisplay}
                </div>
                {item.secondaryValue && (
                  <div className="font-mono text-[10px] text-[#4ADE80] mt-0.5">
                    {item.secondaryValue}
                  </div>
                )}
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-[#140B06] overflow-hidden">
              {widthPct > 0 && (
                <div
                  className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    barColor === 'green'
                      ? 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]'
                      : 'bg-gradient-to-r from-[#8B5E34] to-[#E2C38F]'
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
