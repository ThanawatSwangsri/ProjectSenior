import { useState, type FormEvent } from 'react';
import { Compass, Lock, Mail, Sparkles } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../types/api';

export function LoginPage() {
  const { isAuthenticated, user, loginMutation } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const response = await loginMutation.mutateAsync({ email, password });
      const target =
        fromPath ?? (response.user.role === 'ADMIN' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    } catch {
      // Error state is handled and rendered via loginMutation.error
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            CS CareerCompass
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            ระบบวิเคราะห์ทักษะและแนะนำสายอาชีพสำหรับนักศึกษาวิทยาการคอมพิวเตอร์
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">เข้าสู่ระบบ</h2>
          <p className="mt-1 text-sm text-slate-500">
            กรอกอีเมลและรหัสผ่านเพื่อดูผลวิเคราะห์ทักษะและเส้นทางการเรียนรู้
          </p>

          {loginMutation.isError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {getApiErrorMessage(loginMutation.error)}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                อีเมล
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@cs-career.edu"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                รหัสผ่าน
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loginMutation.isPending ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>บัญชีทดสอบระบบ (คลิกเพื่อกรอกอัตโนมัติ)</span>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('student@cs-career.edu', 'Student@1234')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="font-semibold text-slate-800">นักศึกษา (STUDENT)</div>
                <div className="truncate text-slate-500">student@cs-career.edu</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@cs-career.edu', 'Admin@1234')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs transition hover:border-indigo-300 hover:bg-indigo-50/50"
              >
                <div className="font-semibold text-slate-800">ผู้ดูแลระบบ (ADMIN)</div>
                <div className="truncate text-slate-500">admin@cs-career.edu</div>
              </button>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-slate-600">
            ยังไม่มีบัญชีนักศึกษา?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              สมัครสมาชิกที่นี่
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
