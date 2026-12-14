import { useEffect, useState, type FormEvent } from 'react';
import { Check, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  useCourses,
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
} from '../../hooks/useAdminResources';
import { useSkills } from '../../hooks/useSkills';
import { getApiErrorMessage, type Course } from '../../types/api';

export function CoursesManager() {
  const { data: courses, isLoading } = useCourses();
  const { data: skills } = useSkills();

  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [url, setUrl] = useState('');
  const [targetLevel, setTargetLevel] = useState('4');
  const [skillId, setSkillId] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editProvider, setEditProvider] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editTargetLevel, setEditTargetLevel] = useState('4');

  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (!skillId && skills && skills.length > 0) {
      setSkillId(skills[0].id);
    }
  }, [skills, skillId]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!skillId) {
      return;
    }
    setFeedbackError(null);
    try {
      await createCourse.mutateAsync({
        title: title.trim(),
        provider: provider.trim(),
        url: url.trim(),
        targetLevel: Number(targetLevel),
        skillId,
      });
      setTitle('');
      setProvider('');
      setUrl('');
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const startEditing = (course: Course) => {
    setEditingId(course.id);
    setEditTitle(course.title);
    setEditProvider(course.provider);
    setEditUrl(course.url);
    setEditTargetLevel(String(course.targetLevel));
    setFeedbackError(null);
  };

  const handleSaveEdit = async (id: string) => {
    setFeedbackError(null);
    try {
      await updateCourse.mutateAsync({
        id,
        payload: {
          title: editTitle.trim(),
          provider: editProvider.trim(),
          url: editUrl.trim(),
          targetLevel: Number(editTargetLevel),
        },
      });
      setEditingId(null);
    } catch (err) {
      setFeedbackError(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (course: Course) => {
    if (!window.confirm(`ยืนยันการลบคอร์ส "${course.title}"?`)) {
      return;
    }
    setFeedbackError(null);
    try {
      await deleteCourse.mutateAsync(course.id);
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
        <h2 className="text-base font-bold text-slate-900">เพิ่มคอร์สเรียนแนะนำใหม่</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="ชื่อคอร์สเรียน"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 lg:col-span-2"
          />

          <input
            type="text"
            required
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            placeholder="ผู้สอน / แพลตฟอร์ม"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          />

          <select
            value={skillId}
            onChange={(e) => setSkillId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          >
            {skills?.map((skill) => (
              <option key={skill.id} value={skill.id}>
                {skill.name}
              </option>
            ))}
          </select>

          <select
            value={targetLevel}
            onChange={(e) => setTargetLevel(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
          >
            {[1, 2, 3, 4, 5].map((lvl) => (
              <option key={lvl} value={lvl}>
                Target Level: {lvl}
              </option>
            ))}
          </select>

          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/course"
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 lg:col-span-4"
          />

          <button
            type="submit"
            disabled={createCourse.isPending || !skillId}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{createCourse.isPending ? 'กำลังเพิ่ม...' : 'เพิ่มคอร์ส'}</span>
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
                <th className="px-5 py-3">ชื่อคอร์สเรียน</th>
                <th className="px-5 py-3">ทักษะ</th>
                <th className="px-5 py-3">ผู้สอน</th>
                <th className="px-5 py-3 text-center">Target Lv</th>
                <th className="px-5 py-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    กำลังโหลดข้อมูลคอร์สเรียน...
                  </td>
                </tr>
              ) : (
                courses?.map((course) => {
                  const isEditing = editingId === course.id;
                  return (
                    <tr key={course.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="w-full rounded-lg border border-indigo-300 px-2.5 py-1 text-sm"
                            />
                            <input
                              type="url"
                              value={editUrl}
                              onChange={(e) => setEditUrl(e.target.value)}
                              className="w-full rounded-lg border border-indigo-300 px-2.5 py-1 text-xs"
                            />
                          </div>
                        ) : (
                          <div>
                            <div className="font-semibold text-slate-900">
                              {course.title}
                            </div>
                            <a
                              href={course.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                            >
                              <span className="max-w-xs truncate">{course.url}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {course.skillName ?? '-'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editProvider}
                            onChange={(e) => setEditProvider(e.target.value)}
                            className="w-full rounded-lg border border-indigo-300 px-2.5 py-1 text-sm"
                          />
                        ) : (
                          course.provider
                        )}
                      </td>
                      <td className="px-5 py-3 text-center">
                        {isEditing ? (
                          <select
                            value={editTargetLevel}
                            onChange={(e) => setEditTargetLevel(e.target.value)}
                            className="rounded-lg border border-indigo-300 bg-white px-2 py-1 text-sm"
                          >
                            {[1, 2, 3, 4, 5].map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                            Lv {course.targetLevel}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveEdit(course.id)}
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
                                onClick={() => startEditing(course)}
                                className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                                title="แก้ไข"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(course)}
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
