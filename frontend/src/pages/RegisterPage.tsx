import { useState, type FormEvent } from 'react';
import { Compass } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../types/api';

export function RegisterPage() {
  const { isAuthenticated, registerMutation } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [year, setYear] = useState('3');
  const [gpa, setGpa] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    if (password.length < 6) {
      setValidationError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    const parsedYear = year ? Number(year) : undefined;
    if (parsedYear !== undefined && (parsedYear < 1 || parsedYear > 4)) {
      setValidationError('กรุณาเลือกชั้นปีระหว่าง 1 ถึง 4');
      return;
    }

    const parsedGpa = gpa.trim() !== '' ? Number(gpa) : undefined;
    if (parsedGpa !== undefined && (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4)) {
      setValidationError('เกรดเฉลี่ยสะสม (GPA) ต้องอยู่ระหว่าง 0.00 ถึง 4.00');
      return;
    }

    try {
      await registerMutation.mutateAsync({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        studentId: studentId.trim() || undefined,
        year: parsedYear,
        gpa: parsedGpa,
      });
      navigate('/skills', { replace: true });
    } catch {
      // Handled by registerMutation.error
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            สร้างบัญชีนักศึกษาใหม่
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            ลงทะเบียนเพื่อเริ่มต้นประเมินทักษะและค้นหาสายอาชีพที่เหมาะกับคุณ
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {(validationError || registerMutation.isError) && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {validationError ?? getApiErrorMessage(registerMutation.error)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-fullname"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                ชื่อ-นามสกุล <span className="text-rose-500">*</span>
              </label>
              <input
                id="reg-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="สมชาย ใจดี"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  อีเมล <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="somchai@university.ac.th"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  รหัสผ่าน (อย่างน้อย 6 ตัว) <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="reg-student-id"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  รหัสนักศึกษา
                </label>
                <input
                  id="reg-student-id"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="65010001"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-year"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  ชั้นปี (1-4)
                </label>
                <select
                  id="reg-year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="1">ปี 1</option>
                  <option value="2">ปี 2</option>
                  <option value="3">ปี 3</option>
                  <option value="4">ปี 4</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="reg-gpa"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  เกรดเฉลี่ยสะสม (GPA)
                </label>
                <input
                  id="reg-gpa"
                  type="number"
                  min={0}
                  max={4}
                  step="0.01"
                  value={gpa}
                  onChange={(e) => setGpa(e.target.value)}
                  placeholder="3.50"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="mt-2 w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {registerMutation.isPending ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิกและเริ่มต้นประเมินทักษะ'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            มีบัญชีอยู่แล้ว?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
