import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  useCareers,
  useCreateCareer,
  useDeleteCareer,
  useRemoveCareerSkill,
  useUpdateCareer,
  useUpsertCareerSkills,
} from '../../hooks/useAdminResources';
import { useSkills } from '../../hooks/useSkills';
import { getApiErrorMessage, type Career } from '../../types/api';

export function CareersManager() {
  const { data: careers, isLoading } = useCareers();
  const { data: skills } = useSkills();

  const createCareer = useCreateCareer();
  const updateCareer = useUpdateCareer();
  const deleteCareer = useDeleteCareer();
  const upsertCareerSkills = useUpsertCareerSkills();
  const removeCareerSkill = useRemoveCareerSkill();

  const [title, setTitle] = useState('');
  const [avgSalary, setAvgSalary] = useState('55000');
  const [description, setDescription] = useState('');

  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSalary, setEditSalary] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const [reqSkillByCareer, setReqSkillByCareer] = useState<
    Record<string, { skillId: string; requiredLevel: number; weight: number }>
  >({});

  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const handleCreateCareer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedbackError(null);
    try {
      await createCareer.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        avgSalary: Number(avgSalary),
      });
      setTitle('');
      setDescription('');
      setAvgSalary('55000');
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const startEditCareer = (career: Career) => {
    setEditingCareerId(career.id);
    setEditTitle(career.title);
    setEditSalary(String(career.avgSalary));
    setEditDescription(career.description);
    setFeedbackError(null);
  };

  const handleSaveCareerEdit = async (id: string) => {
    setFeedbackError(null);
    try {
      await updateCareer.mutateAsync({
        id,
        payload: {
          title: editTitle.trim(),
          description: editDescription.trim(),
          avgSalary: Number(editSalary),
        },
      });
      setEditingCareerId(null);
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const handleDeleteCareer = async (career: Career) => {
    if (!window.confirm(`ยืนยันการลบสายอาชีพ "${career.title}"?`)) {
      return;
    }
    setFeedbackError(null);
    try {
      await deleteCareer.mutateAsync(career.id);
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const getDraftReq = (careerId: string) =>
    reqSkillByCareer[careerId] ?? {
      skillId: skills?.[0]?.id ?? '',
      requiredLevel: 3,
      weight: 2.0,
    };

  const updateDraftReq = (
    careerId: string,
    patch: Partial<{ skillId: string; requiredLevel: number; weight: number }>,
  ) => {
    setReqSkillByCareer((prev) => ({
      ...prev,
      [careerId]: {
        ...getDraftReq(careerId),
        ...patch,
      },
    }));
  };

  const handleUpsertSkillReq = async (careerId: string) => {
    const draft = getDraftReq(careerId);
    if (!draft.skillId) {
      return;
    }
    setFeedbackError(null);
    try {
      await upsertCareerSkills.mutateAsync({
        careerId,
        skills: [
          {
            skillId: draft.skillId,
            requiredLevel: Number(draft.requiredLevel),
            weight: Number(draft.weight),
          },
        ],
      });
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const handleRemoveSkillReq = async (careerId: string, skillId: string) => {
    setFeedbackError(null);
    try {
      await removeCareerSkill.mutateAsync({ careerId, skillId });
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreateCareer}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h2 className="text-base font-bold text-slate-900">เพิ่มสายอาชีพใหม่</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ชื่อสายอาชีพ เช่น AI / ML Engineer"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:col-span-2"
          />

          <input
            type="number"
            required
            min={0}
            value={avgSalary}
            onChange={(e) => setAvgSalary(e.target.value)}
            placeholder="เงินเดือนเฉลี่ย (บาท)"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="คำอธิบายบทบาทหน้าที่ของสายอาชีพ"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:col-span-2"
          />

          <button
            type="submit"
            disabled={createCareer.isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{createCareer.isPending ? 'กำลังเพิ่ม...' : 'เพิ่มสายอาชีพ'}</span>
          </button>
        </div>
      </form>

      {feedbackError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {feedbackError}
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          กำลังโหลดข้อมูลสายอาชีพ...
        </div>
      ) : (
        <div className="space-y-4">
          {careers?.map((career) => {
            const isEditing = editingCareerId === career.id;
            const draft = getDraftReq(career.id);

            return (
              <div
                key={career.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex-1 space-y-2">
                    {isEditing ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-semibold sm:col-span-2"
                        />
                        <input
                          type="number"
                          min={0}
                          value={editSalary}
                          onChange={(e) => setEditSalary(e.target.value)}
                          className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm"
                        />
                        <input
                          type="text"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm sm:col-span-3"
                        />
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-bold text-slate-900">
                            {career.title}
                          </h3>
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                            ฿{new Intl.NumberFormat('th-TH').format(career.avgSalary)}/เดือน
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{career.description}</p>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleSaveCareerEdit(career.id)}
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                          title="บันทึก"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCareerId(null)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="ยกเลิก"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEditCareer(career)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                          title="แก้ไขอาชีพ"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCareer(career)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:text-rose-600"
                          title="ลบอาชีพ"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Career Skill Criteria */}
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    เกณฑ์ทักษะที่จำเป็น ({career.careerSkills.length} รายการ)
                  </h4>

                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {career.careerSkills.map((cs) => (
                      <div
                        key={cs.skillId}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                      >
                        <span className="font-semibold text-slate-800">{cs.skillName}</span>
                        <span className="text-indigo-700">Lv {cs.requiredLevel}</span>
                        <span className="text-slate-500">w={cs.weight}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkillReq(career.id, cs.skillId)}
                          className="text-slate-400 hover:text-rose-600"
                          title="นำทักษะนี้ออกจากอาชีพ"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
                    <select
                      value={draft.skillId}
                      onChange={(e) =>
                        updateDraftReq(career.id, { skillId: e.target.value })
                      }
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    >
                      {skills?.map((skill) => (
                        <option key={skill.id} value={skill.id}>
                          {skill.name} ({skill.category})
                        </option>
                      ))}
                    </select>

                    <select
                      value={draft.requiredLevel}
                      onChange={(e) =>
                        updateDraftReq(career.id, {
                          requiredLevel: Number(e.target.value),
                        })
                      }
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    >
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <option key={lvl} value={lvl}>
                          Required Level: {lvl}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min={0.1}
                      max={10}
                      step="0.1"
                      value={draft.weight}
                      onChange={(e) =>
                        updateDraftReq(career.id, { weight: Number(e.target.value) })
                      }
                      placeholder="Weight (เช่น 2.5)"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                    />

                    <button
                      type="button"
                      onClick={() => handleUpsertSkillReq(career.id)}
                      disabled={upsertCareerSkills.isPending}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>เพิ่ม / อัปเดตเกณฑ์</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
