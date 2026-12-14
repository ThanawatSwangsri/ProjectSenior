import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, GraduationCap, Save, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUserSkills } from '../hooks/useSkills';
import { useUpdateUserProfile, useUserProfile } from '../hooks/useUserProfile';
import { getApiErrorMessage } from '../types/api';

export function ProfilePage() {
  const { data: profile, isLoading, isError, error } = useUserProfile();
  const { data: userSkills } = useUserSkills();
  const updateProfileMutation = useUpdateUserProfile();

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [year, setYear] = useState<string>('');
  const [gpa, setGpa] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setStudentId(profile.studentId ?? '');
      setYear(profile.year ? String(profile.year) : '');
      setGpa(profile.gpa !== null && profile.gpa !== undefined ? String(profile.gpa) : '');
    }
  }, [profile]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedBanner(false);

    try {
      await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        studentId: studentId.trim(),
        year: year ? Number(year) : undefined,
        gpa: gpa.trim() !== '' ? Number(gpa) : undefined,
      });
      setSavedBanner(true);
    } catch {
      // Displayed via updateProfileMutation.error
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        กำลังโหลดข้อมูลโปรไฟล์...
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        ไม่สามารถโหลดข้อมูลโปรไฟล์ได้: {getApiErrorMessage(error)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          ข้อมูลส่วนตัวนักศึกษา
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          จัดการข้อมูลการศึกษาและตรวจสอบภาพรวมทักษะที่บันทึกไว้ในระบบ
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <UserCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-slate-900">
                  {profile.fullName}
                </h2>
                <p className="truncate text-sm text-slate-500">{profile.email}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">บทบาท</dt>
                <dd className="font-semibold text-indigo-700">{profile.role}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">รหัสนักศึกษา</dt>
                <dd className="font-medium text-slate-800">{profile.studentId || '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">ชั้นปี</dt>
                <dd className="font-medium text-slate-800">
                  {profile.year ? `ปี ${profile.year}` : '-'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">GPA</dt>
                <dd className="font-medium text-slate-800">
                  {profile.gpa !== null && profile.gpa !== undefined
                    ? profile.gpa.toFixed(2)
                    : '-'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">ทักษะที่ประเมินแล้ว</dt>
                <dd className="font-semibold text-emerald-700">
                  {userSkills?.length ?? 0} ทักษะ
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
            <div className="flex items-start gap-3">
              <GraduationCap className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div className="space-y-2 text-sm">
                <p className="font-semibold text-slate-900">ขั้นตอนถัดไปที่แนะนำ</p>
                <p className="text-slate-600">
                  อัปเดตระดับความเชี่ยวชาญทักษะของคุณให้เป็นปัจจุบัน เพื่อดูผลวิเคราะห์อาชีพและคอร์สเรียนที่แนะนำ
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    to="/skills"
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <span>ประเมินทักษะ</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <span>ดูแดชบอร์ด</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">แก้ไขข้อมูลโปรไฟล์</h2>
          <p className="mt-1 text-sm text-slate-500">
            ข้อมูลนี้ใช้ประกอบการระบุตัวตนและรายงานผลการวิเคราะห์ของนักศึกษา
          </p>

          {savedBanner && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>บันทึกการแก้ไขโปรไฟล์เรียบร้อยแล้ว</span>
            </div>
          )}

          {updateProfileMutation.isError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {getApiErrorMessage(updateProfileMutation.error)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-fullname"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                ชื่อ-นามสกุล
              </label>
              <input
                id="profile-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="profile-student-id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  รหัสนักศึกษา
                </label>
                <input
                  id="profile-student-id"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="65010001"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-year"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  ชั้นปี (1-4)
                </label>
                <select
                  id="profile-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">ไม่ระบุ</option>
                  <option value="1">ปี 1</option>
                  <option value="2">ปี 2</option>
                  <option value="3">ปี 3</option>
                  <option value="4">ปี 4</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-gpa"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  เกรดเฉลี่ยสะสม (GPA)
                </label>
                <input
                  id="profile-gpa"
                  type="number"
                  min={0}
                  max={4}
                  step="0.01"
                  value={gpa}
                  onChange={(e) => setGpa(e.target.value)}
                  placeholder="3.45"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {updateProfileMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
