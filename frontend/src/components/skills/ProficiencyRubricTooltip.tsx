import { Info } from 'lucide-react';

export interface ProficiencyRubricItem {
  level: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const PROFICIENCY_LEVELS: ProficiencyRubricItem[] = [
  {
    level: 1,
    label: 'ระดับ 1 — พื้นฐานเบื้องต้น (Beginner)',
    shortLabel: 'เริ่มต้น',
    description: 'เข้าใจแนวคิดหลักและคำศัพท์พื้นฐาน สามารถทำตามตัวอย่างหรือบทเรียนได้',
  },
  {
    level: 2,
    label: 'ระดับ 2 — พอใช้งานได้ (Elementary)',
    shortLabel: 'พอใช้',
    description: 'ใช้งานฟีเจอร์พื้นฐานในงานหรือโปรเจกต์ขนาดเล็กได้โดยมีคู่มือประกอบ',
  },
  {
    level: 3,
    label: 'ระดับ 3 — ใช้งานได้คล่อง (Intermediate)',
    shortLabel: 'ปานกลาง',
    description: 'พัฒนาฟีเจอร์และแก้ปัญหาทั่วไปได้ด้วยตนเอง สามารถนำไปใช้ทำโปรเจกต์จริงได้',
  },
  {
    level: 4,
    label: 'ระดับ 4 — ชำนาญ (Advanced)',
    shortLabel: 'ชำนาญ',
    description: 'ออกแบบโครงสร้าง ปรับปรุงประสิทธิภาพ และแก้ไขปัญหาซับซ้อนในระบบจริงได้',
  },
  {
    level: 5,
    label: 'ระดับ 5 — เชี่ยวชาญเชิงลึก (Expert)',
    shortLabel: 'เชี่ยวชาญ',
    description: 'เข้าใจกลไกเชิงลึก วางมาตรฐาน Best Practices และแนะนำผู้อื่นในทีมได้',
  },
];

/**
 * Interactive rubric bar and hover tooltip explaining proficiency levels 1 through 5.
 */
export function ProficiencyRubricTooltip() {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            เกณฑ์การประเมินระดับความสามารถ (Proficiency Rubric 1–5)
          </h2>
        </div>
        <span className="text-xs font-medium text-indigo-700">
          ชี้ที่ตัวเลข 1–5 บนการ์ดทักษะเพื่อดูคำอธิบายแบบย่อได้ทันที
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {PROFICIENCY_LEVELS.map((item) => (
          <div
            key={item.level}
            className="rounded-xl border border-indigo-100/80 bg-white p-3 shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                {item.level}
              </span>
              <span className="text-xs font-semibold text-slate-900">
                {item.shortLabel}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
