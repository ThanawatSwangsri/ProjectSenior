import { useState } from 'react';
import { BookOpen, Briefcase, Cpu, ShieldCheck } from 'lucide-react';
import { CareersManager } from '../components/admin/CareersManager';
import { CoursesManager } from '../components/admin/CoursesManager';
import { SkillsManager } from '../components/admin/SkillsManager';

type AdminTab = 'skills' | 'careers' | 'courses';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof Cpu }> = [
  { id: 'skills', label: 'จัดการทักษะ (Skills)', icon: Cpu },
  { id: 'careers', label: 'จัดการสายอาชีพ & เกณฑ์ (Careers)', icon: Briefcase },
  { id: 'courses', label: 'จัดการคอร์สเรียน (Courses)', icon: BookOpen },
];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('skills');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Console</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            จัดการฐานข้อมูลทักษะ สายอาชีพ และคอร์สเรียน
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            เพิ่ม แก้ไข หรือลบข้อมูลมาตรฐานสำหรับการคำนวณผลวิเคราะห์ (เฉพาะผู้ดูแลระบบ)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'skills' && <SkillsManager />}
      {activeTab === 'careers' && <CareersManager />}
      {activeTab === 'courses' && <CoursesManager />}
    </div>
  );
}
