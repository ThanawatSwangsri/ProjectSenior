import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Gauge,
  ListOrdered,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CareerRankCard } from '../components/dashboard/CareerRankCard';
import { LearningPathList } from '../components/dashboard/LearningPathList';
import { SkillRadarChart } from '../components/dashboard/SkillRadarChart';
import { useCareerAnalysis } from '../hooks/useCareerAnalysis';
import { getApiErrorMessage } from '../types/api';

export function DashboardPage() {
  const { data: analysis, isLoading, isError, error } = useCareerAnalysis();
  const [selectedCareerId, setSelectedCareerId] = useState<string | null>(null);

  useEffect(() => {
    if (!analysis || analysis.careers.length === 0) {
      return;
    }
    const stillExists = analysis.careers.some(
      (career) => career.careerId === selectedCareerId,
    );
    if (!stillExists) {
      setSelectedCareerId(analysis.careers[0].careerId);
    }
  }, [analysis, selectedCareerId]);

  const activeCareer = useMemo(() => {
    if (!analysis || analysis.careers.length === 0) {
      return null;
    }
    return (
      analysis.careers.find((career) => career.careerId === selectedCareerId) ??
      analysis.careers[0]
    );
  }, [analysis, selectedCareerId]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        กำลังคำนวณความสอดคล้องของทักษะและเส้นทางการเรียนรู้...
      </div>
    );
  }

  if (isError || !analysis) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        ไม่สามารถโหลดผลวิเคราะห์อาชีพได้: {getApiErrorMessage(error)}
      </div>
    );
  }

  const topCareer = analysis.careers[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            แดชบอร์ดวิเคราะห์ทักษะและสายอาชีพแนะนำ
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            เปรียบเทียบระดับทักษะปัจจุบันของคุณกับเกณฑ์มาตรฐานสายอาชีพ พร้อมจัดลำดับเส้นทางการเรียนรู้
          </p>
        </div>

        <Link
          to="/skills"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:self-auto"
        >
          <span>อัปเดตระดับทักษะ</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {analysis.totalUserSkills === 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">คุณยังไม่ได้ประเมินระดับทักษะของตนเอง</p>
              <p className="mt-0.5 text-amber-800">
                คะแนนความสอดคล้องปัจจุบันจึงเป็น 0% กรุณาไปที่หน้าประเมินทักษะเพื่อให้ระบบคำนวณผลที่แม่นยำ
              </p>
            </div>
          </div>
          <Link
            to="/skills"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            <span>ไปประเมินทักษะ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Top KPI overview cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Compass className="h-4 w-4 text-indigo-600" />
            <span>อาชีพที่สอดคล้องที่สุด</span>
          </div>
          <div className="mt-2 truncate text-lg font-bold text-slate-900">
            {topCareer ? topCareer.title : '-'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Gauge className="h-4 w-4 text-emerald-600" />
            <span>คะแนนความสอดคล้องสูงสุด</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-indigo-600">
            {topCareer ? `${topCareer.matchPercentage}%` : '0%'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Target className="h-4 w-4 text-indigo-600" />
            <span>ทักษะที่ประเมินแล้ว</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {analysis.totalUserSkills} ทักษะ
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ListOrdered className="h-4 w-4 text-amber-600" />
            <span>ทักษะเร่งด่วนลำดับแรก ({activeCareer?.title ?? ''})</span>
          </div>
          <div className="mt-2 truncate text-lg font-bold text-slate-900">
            {activeCareer?.learningPath[0]?.skillName ?? 'ครบทุกเกณฑ์แล้ว'}
          </div>
        </div>
      </div>

      {/* Career ranking selector */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            อันดับสายอาชีพแนะนำ (คลิกเพื่อดูรายละเอียดเชิงลึก)
          </h2>
          <span className="text-xs text-slate-500">
            เรียงตาม Weighted Matching Score (%)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {analysis.careers.map((career, index) => (
            <CareerRankCard
              key={career.careerId}
              career={career}
              rank={index + 1}
              isSelected={activeCareer?.careerId === career.careerId}
              onSelect={() => setSelectedCareerId(career.careerId)}
            />
          ))}
        </div>
      </section>

      {activeCareer && (
        <>
          {/* Radar Chart + Skill Breakdown Table */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-6">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    แผนภูมิเรดาร์เปรียบเทียบทักษะ: {activeCareer.title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    สเกลมาตรฐานคงที่ 0 ถึง 5 (userLevel เทียบกับ requiredLevel)
                  </p>
                </div>
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                  Match {activeCareer.matchPercentage}%
                </span>
              </div>

              <SkillRadarChart
                data={activeCareer.radarData}
                careerTitle={activeCareer.title}
              />
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-6">
              <h2 className="text-base font-bold text-slate-900">
                ตารางเปรียบเทียบรายทักษะ ({activeCareer.title})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                แสดงระดับปัจจุบัน เกณฑ์มาตรฐาน ค่าน้ำหนัก และช่องว่างทักษะ (Skill Gap)
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-3">ทักษะ</th>
                      <th className="px-2 py-2.5 text-center">ของคุณ</th>
                      <th className="px-2 py-2.5 text-center">เกณฑ์</th>
                      <th className="px-2 py-2.5 text-center">Weight</th>
                      <th className="py-2.5 pl-2 text-right">Gap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeCareer.radarData.map((row) => (
                      <tr key={row.skillId} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-slate-900">
                            {row.skillName}
                          </div>
                          <div className="text-xs text-slate-500">{row.category}</div>
                        </td>
                        <td className="px-2 py-3 text-center font-semibold text-indigo-700">
                          {row.userLevel}
                        </td>
                        <td className="px-2 py-3 text-center font-medium text-slate-700">
                          {row.requiredLevel}
                        </td>
                        <td className="px-2 py-3 text-center text-slate-600">
                          {row.weight}
                        </td>
                        <td className="py-3 pl-2 text-right">
                          {row.gap > 0 ? (
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                              ขาด {row.gap}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              ผ่านเกณฑ์
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Learning Path Section */}
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                เส้นทางการพัฒนาทักษะที่แนะนำ (Learning Path — {activeCareer.title})
              </h2>
              <p className="text-sm text-slate-600">
                เรียงลำดับตามค่าความสำคัญเร่งด่วน (Priority Score = Gap × Weight) พร้อมคอร์สเรียนที่ช่วยยกระดับทักษะถึงเกณฑ์
              </p>
            </div>

            <LearningPathList
              steps={activeCareer.learningPath}
              careerTitle={activeCareer.title}
            />
          </section>
        </>
      )}
    </div>
  );
}
