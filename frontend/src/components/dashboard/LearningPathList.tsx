import { BookOpen, CheckCircle2, ExternalLink, Layers, Sparkles } from 'lucide-react';
import type { LearningPathStep } from '../../types/api';

interface LearningPathListProps {
  steps: LearningPathStep[];
  careerTitle: string;
}

/**
 * Displays prioritized skill-gap remediation steps ordered by priorityScore (gap * weight)
 * along with recommended courses meeting course.targetLevel >= requiredLevel.
 */
export function LearningPathList({ steps, careerTitle }: LearningPathListProps) {
  if (steps.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-base font-bold text-emerald-950">
          ทักษะของคุณผ่านเกณฑ์ทั้งหมดของ {careerTitle} แล้ว!
        </h3>
        <p className="mt-1 text-sm text-emerald-800">
          ไม่มีช่องว่างทักษะ (Skill Gap = 0) ในขณะนี้ คุณพร้อมสำหรับการสมัครงานหรือฝึกฝนโปรเจกต์ขั้นสูงได้เลย
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {steps.map((step) => (
        <div
          key={step.skillId}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                {step.priorityRank}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {step.skillName}
                  </h3>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {step.category}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  ระดับปัจจุบัน{' '}
                  <span className="font-semibold text-slate-900">
                    Lv {step.currentLevel}
                  </span>{' '}
                  → เกณฑ์เป้าหมาย{' '}
                  <span className="font-semibold text-indigo-700">
                    Lv {step.targetLevel}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
                Gap: +{step.gap} ระดับ
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
                Weight: {step.weight}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Priority: {step.priorityScore}</span>
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
              <span>
                คอร์สเรียนแนะนำเพื่อปิดช่องว่าง (Target Level ≥ {step.targetLevel})
              </span>
            </div>

            {step.recommendedCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                ยังไม่มีคอร์สในระบบที่มี Target Level ≥ {step.targetLevel} สำหรับทักษะนี้
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {step.recommendedCourses.map((course) => (
                  <a
                    key={course.id}
                    href={course.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                        {course.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{course.provider}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-medium text-indigo-700">
                          <Layers className="h-3 w-3" />
                          <span>Target Lv {course.targetLevel}</span>
                        </span>
                      </div>
                    </div>
                    <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
