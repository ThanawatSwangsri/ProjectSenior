import { Award, Briefcase, CheckCircle2, TrendingUp } from 'lucide-react';
import type { CareerMatchItem } from '../../types/api';

interface CareerRankCardProps {
  career: CareerMatchItem;
  rank: number;
  isSelected: boolean;
  onSelect: () => void;
}

/**
 * Clickable summary card showing a career's weighted match percentage,
 * salary benchmark, and skill gap count.
 */
export function CareerRankCard({
  career,
  rank,
  isSelected,
  onSelect,
}: CareerRankCardProps) {
  const formattedSalary = new Intl.NumberFormat('th-TH').format(career.avgSalary);

  const scoreColorClass =
    career.matchPercentage >= 75
      ? 'text-emerald-600'
      : career.matchPercentage >= 50
        ? 'text-indigo-600'
        : 'text-amber-600';

  const barColorClass =
    career.matchPercentage >= 75
      ? 'bg-emerald-500'
      : career.matchPercentage >= 50
        ? 'bg-indigo-600'
        : 'bg-amber-500';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-2xl border bg-white p-5 text-left transition-all ${
        isSelected
          ? 'border-indigo-500 shadow-md ring-2 ring-indigo-100'
          : 'border-slate-200 shadow-2xs hover:border-indigo-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
              rank === 1
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            #{rank}
          </span>
          {rank === 1 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              <Award className="h-3.5 w-3.5" />
              <span>แนะนำสูงสุด</span>
            </span>
          )}
        </div>

        <span className={`text-2xl font-bold tabular-nums ${scoreColorClass}`}>
          {career.matchPercentage}%
        </span>
      </div>

      <h3 className="mt-3 flex items-center gap-2 text-base font-bold text-slate-900">
        <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
        <span>{career.title}</span>
      </h3>

      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
        {career.description}
      </p>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColorClass}`}
          style={{ width: `${Math.min(100, Math.max(0, career.matchPercentage))}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
          <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
          <span>เฉลี่ย ฿{formattedSalary}/เดือน</span>
        </span>

        {career.skillGaps.length === 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>ครบทุกเกณฑ์</span>
          </span>
        ) : (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-700">
            ขาดอีก {career.skillGaps.length} ทักษะ
          </span>
        )}
      </div>
    </button>
  );
}
