import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { RadarSkillPoint } from '../../types/api';

interface SkillRadarChartProps {
  data: RadarSkillPoint[];
  careerTitle: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: RadarSkillPoint;
  }>;
}

function CustomRadarTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
      <div className="font-bold text-slate-900">{point.skillName}</div>
      <div className="text-slate-500">{point.category}</div>
      <div className="mt-2 space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-indigo-700">ระดับของคุณ:</span>
          <span className="font-bold text-indigo-700">{point.userLevel} / 5</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-700">เกณฑ์อาชีพ:</span>
          <span className="font-bold text-slate-900">{point.requiredLevel} / 5</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-slate-100 pt-1">
          <span className="text-slate-500">ช่องว่าง (Gap):</span>
          <span
            className={`font-bold ${
              point.gap > 0 ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            {point.gap > 0 ? `-${point.gap}` : 'ผ่านเกณฑ์'}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-slate-500">ค่าน้ำหนัก (Weight):</span>
          <span className="font-semibold text-slate-700">{point.weight}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Comparative Recharts RadarChart plotting userLevel against requiredLevel
 * with a fixed 0..5 PolarRadiusAxis scale.
 */
export function SkillRadarChart({ data, careerTitle }: SkillRadarChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
        ยังไม่มีข้อมูลเกณฑ์ทักษะสำหรับสายอาชีพ {careerTitle}
      </div>
    );
  }

  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="skillName"
            tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 5]}
            tickCount={6}
            tick={{ fill: '#64748b', fontSize: 11 }}
          />
          <Radar
            name="เกณฑ์มาตรฐานอาชีพ (Required)"
            dataKey="requiredLevel"
            stroke="#64748b"
            fill="#94a3b8"
            fillOpacity={0.22}
            strokeWidth={2}
          />
          <Radar
            name="ระดับทักษะของคุณ (Your Level)"
            dataKey="userLevel"
            stroke="#4f46e5"
            fill="#4f46e5"
            fillOpacity={0.38}
            strokeWidth={2.5}
          />
          <Tooltip content={<CustomRadarTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
