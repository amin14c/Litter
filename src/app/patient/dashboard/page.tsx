"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getActivePatientId,
  getPatients,
  getPatientStats,
  getTodayRecord,
  clearActivePatient,
  type Patient,
  type PatientStats,
} from "@/lib/storage";

export default function PatientDashboard() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [stats, setStats] = useState<PatientStats | null>(null);
  const [hasTodayRecord, setHasTodayRecord] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = getActivePatientId();
    if (!id) {
      window.location.href = "/patient";
      return;
    }
    const patients = getPatients();
    const p = patients.find((x) => x.id === id);
    if (!p) {
      window.location.href = "/patient";
      return;
    }
    setPatient(p);
    setStats(getPatientStats(id));
    setHasTodayRecord(getTodayRecord(id) !== null);
    setMounted(true);
  }, []);

  function handleLogout() {
    clearActivePatient();
    window.location.href = "/patient";
  }

  if (!mounted || !patient || !stats) return <LoadingScreen />;

  const daysInTreatment = Math.floor(
    (Date.now() - new Date(patient.startDate).getTime()) / 86400000
  );
  const progressPct = Math.min(100, Math.round((daysInTreatment / patient.targetDays) * 100));

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 pt-4 pb-6">
        <div className="flex items-center justify-between mb-4">
          <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-blue-500 active:bg-blue-700 text-sm flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            خروج
          </button>
          <div className="text-right">
            <p className="text-blue-200 text-xs">مرحباً</p>
            <h1 className="text-lg font-bold">{patient.name}</h1>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-blue-500/50 rounded-xl p-3">
          <div className="flex justify-between text-xs text-blue-100 mb-1">
            <span>يوم {daysInTreatment} من {patient.targetDays}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 bg-blue-400/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-blue-100 text-xs mt-1 text-center">
            {stats.streakDays > 0
              ? `${stats.streakDays} يوم متتالي نظيف`
              : "ابدأ رحلة التعافي اليوم"}
          </p>
        </div>
      </div>

      {/* Today's Action */}
      <div className="px-4 -mt-4 mb-4">
        <Link href="/patient/daily-check">
          <div className={`rounded-2xl p-4 shadow-lg flex items-center gap-4 ${hasTodayRecord ? "bg-green-50 border-2 border-green-200" : "bg-white border-2 border-blue-200"}`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${hasTodayRecord ? "bg-green-100" : "bg-blue-100"}`}>
              {hasTodayRecord ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <h3 className={`font-bold ${hasTodayRecord ? "text-green-700" : "text-blue-700"}`}>
                {hasTodayRecord ? "تم تسجيل حالة اليوم" : "سجّل حالتك اليومية"}
              </h3>
              <p className="text-gray-500 text-xs mt-0.5">
                {hasTodayRecord ? "يمكنك تعديل السجل اليومي" : "أخبرنا كيف تشعر اليوم"}
              </p>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-400 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="px-4 grid grid-cols-2 gap-3 mb-4">
        <StatCard
          label="أيام نظيفة"
          value={stats.cleanDays.toString()}
          icon="✅"
          color="green"
        />
        <StatCard
          label="متوسط الرغبة"
          value={`${stats.avgCraving}/10`}
          icon="📊"
          color={stats.avgCraving > 6 ? "red" : stats.avgCraving > 3 ? "yellow" : "green"}
        />
        <StatCard
          label="متوسط المزاج"
          value={`${stats.avgMood}/10`}
          icon="😊"
          color={stats.avgMood < 4 ? "red" : stats.avgMood < 7 ? "yellow" : "green"}
        />
        <StatCard
          label="متوسط النوم"
          value={`${stats.avgSleep}س`}
          icon="🌙"
          color={stats.avgSleep < 5 ? "red" : stats.avgSleep < 7 ? "yellow" : "green"}
        />
      </div>

      {/* Quick Tips */}
      <div className="px-4 mb-4">
        <h2 className="text-gray-700 font-bold mb-3 text-sm uppercase tracking-wide">نصائح اليوم</h2>
        <div className="space-y-2">
          <TipCard
            icon="💧"
            text="اشرب ما لا يقل عن 8 أكواب ماء يومياً لمساعدة الجسم على التعافي"
          />
          <TipCard
            icon="🚶"
            text="المشي لمدة 20 دقيقة يومياً يقلل الرغبة الشديدة في التعاطي"
          />
          <TipCard
            icon="📞"
            text="في حالة الأزمة، اتصل بطبيبك فوراً. لا تتردد"
          />
        </div>
      </div>

      {/* Request Help Button */}
      <div className="px-4 mb-3">
        <Link href="/patient/request-help">
          <button className="w-full bg-orange-500 text-white rounded-xl py-4 flex items-center justify-center gap-3 font-bold text-lg shadow-lg active:bg-orange-600 active:scale-95 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            أطلب مساعدة
          </button>
        </Link>
      </div>

      {/* Emergency Button */}
      <div className="px-4">
        <Link href="/patient/emergency">
          <button className="w-full bg-red-500 text-white rounded-xl py-4 flex items-center justify-center gap-3 font-bold text-lg shadow-lg active:bg-red-600 active:scale-95 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            اتصال طارئ بالطبيب
          </button>
        </Link>
      </div>

      {/* Bottom Nav */}
      <BottomNav active="home" />
    </main>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  const colorMap: Record<string, string> = {
    green: "bg-green-50 border-green-200",
    yellow: "bg-yellow-50 border-yellow-200",
    red: "bg-red-50 border-red-200",
    blue: "bg-blue-50 border-blue-200",
  };
  return (
    <div className={`rounded-xl p-3 border ${colorMap[color] ?? colorMap.blue}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-gray-500 text-xs mt-0.5">{label}</p>
    </div>
  );
}

function TipCard({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="bg-white rounded-xl p-3 flex gap-3 items-start shadow-sm border border-gray-100">
      <span className="text-xl">{icon}</span>
      <p className="text-gray-600 text-sm leading-relaxed">{text}</p>
    </div>
  );
}

export function BottomNav({ active }: { active: "home" | "history" | "resources" }) {
  const items = [
    { id: "home", label: "الرئيسية", href: "/patient/dashboard", icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )},
    { id: "history", label: "السجل", href: "/patient/history", icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    )},
    { id: "resources", label: "الموارد", href: "/patient/resources", icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )},
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex safe-bottom z-50">
      {items.map((item) => (
        <Link key={item.id} href={item.href} className="flex-1 py-3 flex flex-col items-center gap-0.5">
          <div className={active === item.id ? "text-blue-600" : "text-gray-400"}>
            {item.icon}
          </div>
          <span className={`text-xs ${active === item.id ? "text-blue-600 font-semibold" : "text-gray-400"}`}>
            {item.label}
          </span>
        </Link>
      ))}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
