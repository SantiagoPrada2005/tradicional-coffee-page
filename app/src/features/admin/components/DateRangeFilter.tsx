import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import type { MetricsPeriod, MetricsRangePreset } from '../types/metrics';
import { formatDateRangeLabel, getTodayColombiaDate } from '../utils/format';

export interface DateRangeSelection {
  range: MetricsRangePreset;
  from: string;
  to: string;
}

interface DateRangeFilterProps {
  selection: DateRangeSelection;
  period: MetricsPeriod | null;
  isFetching: boolean;
  onChange: (next: DateRangeSelection) => void;
}

const PRESETS: Array<{ id: MetricsRangePreset; label: string }> = [
  { id: 'today', label: 'Hoy' },
  { id: '7d', label: '7 días' },
  { id: '30d', label: '30 días' },
  { id: '90d', label: '90 días' },
  { id: 'custom', label: 'Personalizado' },
];

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  selection,
  period,
  isFetching,
  onChange,
}) => {
  const todayCol = getTodayColombiaDate();
  const [customOpen, setCustomOpen] = useState(selection.range === 'custom');
  const [draftFrom, setDraftFrom] = useState(selection.from || todayCol);
  const [draftTo, setDraftTo] = useState(selection.to || todayCol);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handlePresetClick = (preset: MetricsRangePreset) => {
    setValidationError(null);
    if (preset === 'custom') {
      if (period && selection.range !== 'custom') {
        setDraftFrom(period.from);
        setDraftTo(period.to);
      }
      setCustomOpen(prev => (selection.range === 'custom' ? !prev : true));
      return;
    }
    setCustomOpen(false);
    onChange({ range: preset, from: '', to: '' });
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftFrom || !draftTo) {
      setValidationError('Selecciona fecha inicial y final.');
      return;
    }
    if (draftFrom > draftTo) {
      setValidationError('La fecha inicial no puede ser mayor que la final.');
      return;
    }
    setValidationError(null);
    setCustomOpen(false);
    onChange({ range: 'custom', from: draftFrom, to: draftTo });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        {/* Scrollable preset chips on narrow mobile */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 -mx-0.5 px-0.5"
          role="group"
          aria-label="Filtrar métricas por fecha"
        >
          {PRESETS.map(p => {
            const isActive = selection.range === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handlePresetClick(p.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer min-h-[38px] flex-shrink-0 ${
                  isActive
                    ? 'bg-[#C49C64] text-[#1C110C] border-[#C49C64]'
                    : 'bg-[#23150D] text-[#D4C4B5] border-[#3D291D] hover:border-[#C49C64]/50'
                }`}
              >
                {p.id === 'custom' && <Calendar className="w-3.5 h-3.5" />}
                <span>{p.label}</span>
                {p.id === 'custom' && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${customOpen ? 'rotate-180' : ''}`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Active period summary */}
        {period && (
          <div className="flex items-center gap-2 text-[11px] text-[#A89886] tabular-nums">
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                isFetching ? 'bg-[#C49C64] animate-pulse' : 'bg-[#4ADE80]'
              }`}
            />
            <span>
              <strong className="text-[#F4EDDF]">
                {formatDateRangeLabel(period.from, period.to)}
              </strong>{' '}
              · vs {formatDateRangeLabel(period.prevFrom, period.prevTo)} (Colombia)
            </span>
          </div>
        )}
      </div>

      {/* Expandable custom date range form */}
      {customOpen && (
        <form
          onSubmit={handleApplyCustom}
          className="p-3.5 rounded-2xl bg-[#23150D] border border-[#3D291D] flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="grid grid-cols-2 gap-3 flex-1">
            <label className="space-y-1 text-[11px] text-[#A89886]">
              <span>Desde</span>
              <input
                type="date"
                max={todayCol}
                value={draftFrom}
                onChange={e => setDraftFrom(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1009] border border-[#3D291D] text-xs text-[#F4EDDF] focus:outline-none focus:border-[#C49C64] [color-scheme:dark]"
              />
            </label>
            <label className="space-y-1 text-[11px] text-[#A89886]">
              <span>Hasta</span>
              <input
                type="date"
                max={todayCol}
                value={draftTo}
                onChange={e => setDraftTo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#1B1009] border border-[#3D291D] text-xs text-[#F4EDDF] focus:outline-none focus:border-[#C49C64] [color-scheme:dark]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#C49C64] hover:bg-[#D6A354] text-[#1C110C] text-xs font-['Syne'] font-bold cursor-pointer transition-colors min-h-[38px]"
          >
            Aplicar rango
          </button>

          {validationError && (
            <p className="text-[11px] text-[#FCA5A5] sm:w-full">{validationError}</p>
          )}
        </form>
      )}
    </div>
  );
};
