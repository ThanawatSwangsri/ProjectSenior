import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  PROFICIENCY_LEVELS,
  ProficiencyRubricTooltip,
} from '../components/skills/ProficiencyRubricTooltip';
import {
  useSkills,
  useUpdateUserSkills,
  useUserSkills,
} from '../hooks/useSkills';
import { getApiErrorMessage, type Skill } from '../types/api';

export function SkillsAssessmentPage() {
  const {
    data: allSkills,
    isLoading: isLoadingSkills,
    isError: isSkillsError,
    error: skillsError,
  } = useSkills();
  const { data: userSkills, isLoading: isLoadingUserSkills } = useUserSkills();
  const updateUserSkillsMutation = useUpdateUserSkills();

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [initialRatings, setInitialRatings] = useState<Record<string, number>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync local rating state from the server's saved user skills
  useEffect(() => {
    if (!userSkills) {
      return;
    }
    const nextMap: Record<string, number> = {};
    for (const item of userSkills) {
      nextMap[item.skillId] = item.proficiency;
    }
    setRatings(nextMap);
    setInitialRatings(nextMap);
  }, [userSkills]);

  const categories = useMemo(() => {
    if (!allSkills) {
      return [];
    }
    return Array.from(new Set(allSkills.map((skill) => skill.category))).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [allSkills]);

  const groupedSkills = useMemo(() => {
    if (!allSkills) {
      return [] as Array<{ category: string; items: Skill[] }>;
    }

    const query = searchQuery.trim().toLowerCase();
    const filtered = allSkills.filter((skill) => {
      const matchesCategory =
        selectedCategory === 'ALL' || skill.category === selectedCategory;
      const matchesSearch =
        query === '' ||
        skill.name.toLowerCase().includes(query) ||
        skill.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    const groups = new Map<string, Skill[]>();
    for (const skill of filtered) {
      const existing = groups.get(skill.category) ?? [];
      existing.push(skill);
      groups.set(skill.category, existing);
    }

    return Array.from(groups.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [allSkills, selectedCategory, searchQuery]);

  const assessedCount = Object.keys(ratings).length;
  const hasUnsavedChanges = useMemo(() => {
    const keysA = Object.keys(ratings);
    const keysB = Object.keys(initialRatings);
    if (keysA.length !== keysB.length) {
      return true;
    }
    return keysA.some((key) => ratings[key] !== initialRatings[key]);
  }, [ratings, initialRatings]);

  const handleSetRating = (skillId: string, proficiency: number) => {
    setSavedSuccess(false);
    setRatings((prev) => ({
      ...prev,
      [skillId]: proficiency,
    }));
  };

  const handleResetChanges = () => {
    setRatings(initialRatings);
    setSavedSuccess(false);
  };

  const handleSave = async () => {
    const payload = {
      skills: Object.entries(ratings).map(([skillId, proficiency]) => ({
        skillId,
        proficiency,
      })),
    };

    if (payload.skills.length === 0) {
      return;
    }

    try {
      await updateUserSkillsMutation.mutateAsync(payload);
      setInitialRatings(ratings);
      setSavedSuccess(true);
    } catch {
      // Displayed via updateUserSkillsMutation.error
    }
  };

  if (isLoadingSkills || isLoadingUserSkills) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        กำลังโหลดรายการทักษะและระดับความเชี่ยวชาญของคุณ...
      </div>
    );
  }

  if (isSkillsError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        ไม่สามารถโหลดรายการทักษะได้: {getApiErrorMessage(skillsError)}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 sm:pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            แบบประเมินระดับทักษะตนเอง (Skill Self-Assessment)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            ให้คะแนนความสามารถของคุณในแต่ละทักษะตั้งแต่ระดับ 1 ถึง 5 เพื่อคำนวณความสอดคล้องกับสายอาชีพ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm">
            <span className="text-slate-500">ประเมินแล้ว </span>
            <span className="font-bold text-indigo-600">{assessedCount}</span>
            <span className="text-slate-500"> / {allSkills?.length ?? 0} ทักษะ</span>
          </div>

          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleResetChanges}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-4 w-4" />
              <span>คืนค่าเดิม</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={assessedCount === 0 || updateUserSkillsMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>
              {updateUserSkillsMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกทักษะ'}
            </span>
          </button>
        </div>
      </div>

      <ProficiencyRubricTooltip />

      {savedSuccess && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              บันทึกทักษะเรียบร้อยแล้ว และอัปเดตผลการวิเคราะห์อาชีพล่าสุดอัตโนมัติ
            </span>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 sm:self-auto"
          >
            <span>ดูผลวิเคราะห์อาชีพ</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {updateUserSkillsMutation.isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {getApiErrorMessage(updateUserSkillsMutation.error)}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>หมวดหมู่:</span>
          </span>
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === 'ALL'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ทั้งหมด ({allSkills?.length ?? 0})
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === category
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อทักษะ..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>

      {groupedSkills.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          ไม่พบทักษะที่ตรงกับเงื่อนไขการค้นหา
        </div>
      ) : (
        <div className="space-y-6">
          {groupedSkills.map((group) => (
            <section key={group.category} className="space-y-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-800">{group.category}</h2>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map((skill) => {
                  const currentValue = ratings[skill.id];
                  const activeRubric = PROFICIENCY_LEVELS.find(
                    (item) => item.level === currentValue,
                  );

                  return (
                    <div
                      key={skill.id}
                      className={`rounded-2xl border bg-white p-5 shadow-2xs transition ${
                        currentValue
                          ? 'border-indigo-200 ring-1 ring-indigo-50'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-slate-900">
                            {skill.name}
                          </h3>
                          <span className="mt-0.5 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                            {skill.category}
                          </span>
                        </div>

                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            currentValue
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {currentValue ? `ระดับ ${currentValue} / 5` : 'ยังไม่ได้ประเมิน'}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3">
                        <div className="grid grid-cols-5 gap-1.5">
                          {PROFICIENCY_LEVELS.map((rubric) => {
                            const isSelected = currentValue === rubric.level;
                            return (
                              <div key={rubric.level} className="group relative">
                                <button
                                  type="button"
                                  onClick={() => handleSetRating(skill.id, rubric.level)}
                                  className={`w-full rounded-xl border py-2 text-center text-sm font-semibold transition ${
                                    isSelected
                                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                                  }`}
                                >
                                  {rubric.level}
                                </button>
                                <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-56 -translate-x-1/2 rounded-xl bg-slate-900 p-2.5 text-xs text-white shadow-lg group-hover:block">
                                  <div className="font-semibold text-indigo-300">
                                    {rubric.label}
                                  </div>
                                  <div className="mt-1 leading-relaxed text-slate-200">
                                    {rubric.description}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-medium text-slate-400">1</span>
                          <input
                            type="range"
                            min={1}
                            max={5}
                            step={1}
                            value={currentValue ?? 1}
                            aria-label={`${skill.name} proficiency slider`}
                            onChange={(e) =>
                              handleSetRating(skill.id, Number(e.target.value))
                            }
                            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600"
                          />
                          <span className="text-xs font-medium text-slate-400">5</span>
                        </div>

                        <p className="min-h-[2.25rem] text-xs leading-relaxed text-slate-500">
                          {activeRubric
                            ? `${activeRubric.label}: ${activeRubric.description}`
                            : 'เลือกปุ่มระดับ 1–5 หรือเลื่อนสไลเดอร์เพื่อประเมินทักษะนี้'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Mobile sticky save bar */}
      <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden">
        <button
          type="button"
          onClick={handleSave}
          disabled={assessedCount === 0 || updateUserSkillsMutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>
            {updateUserSkillsMutation.isPending
              ? 'กำลังบันทึก...'
              : `บันทึกทักษะ (${assessedCount} รายการ)`}
          </span>
        </button>
      </div>
    </div>
  );
}
