import { useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  useCreateSkill,
  useDeleteSkill,
  useUpdateSkill,
} from '../../hooks/useAdminResources';
import { useSkills } from '../../hooks/useSkills';
import { getApiErrorMessage, type Skill } from '../../types/api';

const CATEGORY_SUGGESTIONS = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'DevOps',
  'Core CS',
  'Data Engineering',
  'Tools',
];

export function SkillsManager() {
  const { data: skills, isLoading } = useSkills();
  const createSkill = useCreateSkill();
  const updateSkill = useUpdateSkill();
  const deleteSkill = useDeleteSkill();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedbackError(null);
    try {
      await createSkill.mutateAsync({ name: name.trim(), category: category.trim() });
      setName('');
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const startEditing = (skill: Skill) => {
    setEditingId(skill.id);
    setEditName(skill.name);
    setEditCategory(skill.category);
    setFeedbackError(null);
  };

  const handleSaveEdit = async (id: string) => {
    setFeedbackError(null);
    try {
      await updateSkill.mutateAsync({
        id,
        payload: { name: editName.trim(), category: editCategory.trim() },
      });
      setEditingId(null);
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (skill: Skill) => {
    if (!window.confirm(`ยืนยันการลบทักษะ "${skill.name}"? ข้อมูลเกณฑ์ที่ผูกไว้จะถูกลบด้วย`)) {
      return;
    }
    setFeedbackError(null);
    try {
      await deleteSkill.mutateAsync(skill.id);
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
      >
        <h2 className="text-base font-bold text-slate-900">เพิ่มทักษะใหม่</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ชื่อทักษะ เช่น Kubernetes, Go"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <input
            type="text"
            required
            list="skill-category-options"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="หมวดหมู่ เช่น DevOps"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
          <datalist id="skill-category-options">
            {CATEGORY_SUGGESTIONS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>

          <button
            type="submit"
            disabled={createSkill.isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{createSkill.isPending ? 'กำลังเพิ่ม...' : 'เพิ่มทักษะ'}</span>
          </button>
        </div>
      </form>

      {feedbackError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {feedbackError}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3">ชื่อทักษะ</th>
                <th className="px-5 py-3">หมวดหมู่</th>
                <th className="px-5 py-3 text-center">คอร์สที่ผูกไว้</th>
                <th className="px-5 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    กำลังโหลดข้อมูลทักษะ...
                  </td>
                </tr>
              ) : (
                skills?.map((skill) => {
                  const isEditing = editingId === skill.id;
                  return (
                    <tr key={skill.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-medium text-slate-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full rounded-lg border border-indigo-300 px-2.5 py-1 text-sm"
                          />
                        ) : (
                          skill.name
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="w-full rounded-lg border border-indigo-300 px-2.5 py-1 text-sm"
                          />
                        ) : (
                          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            {skill.category}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-center text-slate-600">
                        {skill.courses?.length ?? 0}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(skill.id)}
                                className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                                title="บันทึก"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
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
                                onClick={() => startEditing(skill)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                                title="แก้ไข"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(skill)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:text-rose-600"
                                title="ลบ"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
