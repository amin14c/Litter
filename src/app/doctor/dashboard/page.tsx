"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getPatients,
  getPatientStats,
  getTodayRecord,
  type Patient,
  type PatientStats,
} from "@/lib/storage";

interface PatientRow {
  patient: Patient;
  stats: PatientStats;
  hasTodayRecord: boolean;
  hasEmergency: boolean;
}

export default function DoctorDashboard() {
  const [rows, setRows] = useState<PatientRow[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("doctor_auth") !== "true") {
      window.location.href = "/doctor";
      return;
    }
    loadData();
    setMounted(true);
  }, []);

  function loadData() {
    const patients = getPatients();
    const data: PatientRow[] = patients.map((p) => {
      const stats = getPatientStats(p.id);
      const todayRec = getTodayRecord(p.id);
      return {
        patient: p,
        stats,
        hasTodayRecord: todayRec !== null,
        hasEmergency: todayRec?.emergencyPressed ?? false,
      };
    });
    // Sort: emergency first, then by name
    data.sort((a, b) => {
      if (a.hasEmergency && !b.hasEmergency) return -1;
      if (!a.hasEmergency && b.hasEmergency) return 1;
      return a.patient.name.localeCompare(b.patient.name);
    });
    setRows(data);
  }

  function handleLogout() {
    sessionStorage.removeItem("doctor_auth");
    window.location.href = "/doctor";
  }

  if (!mounted) return <LoadingScreen />;

  const emergencyCount = rows.filter((r) => r.hasEmergency).length;
  const relapseToday = rows.filter((r) => r.stats.lastRecord?.relapse && r.stats.lastRecord.date === new Date().toISOString().slice(0, 10)).length;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      {/* Header */}
      <div className="bg-green-700 text-white px-4 pt-4 pb-6">
        <div className="flex items-center justify-between mb-3">
          <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-green-600 text-sm flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            خروج
          </button>
          <div className="text-right">
            <p className="text-green-200 text-xs">لوحة التحكم</p>
            <h1 className="text-lg font-bold">الطبيب المعالج</h1>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-2">
          <SummaryCard value={rows.length} label="المرضى" icon="👥" color="bg-green-600/50" />
          <SummaryCard value={emergencyCount} label="طوارئ" icon="🆘" color={emergencyCount > 0 ? "bg-red-500/80" : "bg-green-600/50"} />
          <SummaryCard value={relapseToday} label="انتكاسة اليوم" icon="⚠️" color={relapseToday > 0 ? "bg-orange-500/70" : "bg-green-600/50"} />
        </div>
      </div>

      {/* Patient List */}
      <div className="px-4 mt-4">
        <div className="flex items-center justify-between mb-3">
          <Link href="/doctor/add-patient">
            <button className="flex items-center gap-1.5 bg-green-700 text-white px-3 py-2 rounded-xl text-sm font-medium active:bg-green-800">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              مريض جديد
            </button>
          </Link>
          <h2 className="text-gray-700 font-bold text-sm">قائمة المرضى</h2>
        </div>

        {rows.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">👥</p>
            <p>لا يوجد مرضى بعد</p>
            <Link href="/doctor/add-patient" className="mt-4 inline-block text-green-700 text-sm font-semibold">
              أضف أول مريض
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <PatientCard key={row.patient.id} row={row} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <DoctorBottomNav active="patients" />
    </main>
  );
}

function PatientCard({ row }: { row: PatientRow }) {
  const { patient, stats, hasTodayRecord, hasEmergency } = row;
  const daysInTreatment = Math.floor(
    (Date.now() - new Date(patient.startDate).getTime()) / 86400000
  );
  const progressPct = Math.min(100, Math.round((daysInTreatment / patient.targetDays) * 100));

  return (
    <Link href={`/doctor/patient/${patient.id}`}>
      <div className={`bg-white rounded-xl p-4 shadow-sm border active:scale-95 transition-all ${
        hasEmergency ? "border-red-300 bg-red-50" : "border-gray-100"
      }`}>
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-lg font-bold ${
            hasEmergency ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"
          }`}>
            {patient.name.charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex gap-1.5">
                {hasEmergency && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">طوارئ</span>
                )}
                {!hasTodayRecord && (
                  <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">لم يسجل اليوم</span>
                )}
              </div>
              <span className="font-bold text-gray-800 truncate">{patient.name}</span>
            </div>

            <div className="flex gap-2 flex-wrap justify-end mb-2">
              <span className="text-xs text-gray-500">يوم {daysInTreatment}</span>
              <span className={`text-xs ${stats.streakDays > 0 ? "text-green-600" : "text-red-500"}`}>
                {stats.streakDays} يوم نظيف
              </span>
            </div>

            {/* Mini stats */}
            <div className="flex gap-2 justify-end">
              <MiniStat label="رغبة" value={stats.avgCraving} danger={stats.avgCraving >= 7} />
              <MiniStat label="مزاج" value={stats.avgMood} />
              <MiniStat label="انتكاسات" value={stats.relapseDays} danger={stats.relapseDays > 0} />
            </div>

            {/* Progress */}
            <div className="mt-2">
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function MiniStat({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded ${danger ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-500"}`}>
      {label}: {value}
    </span>
  );
}

function SummaryCard({ value, label, icon, color }: { value: number; label: string; icon: string; color: string }) {
  return (
    <div className={`${color} rounded-xl p-2 text-center`}>
      <p className="text-2xl mb-0.5">{icon}</p>
      <p className="text-white text-xl font-bold leading-none">{value}</p>
      <p className="text-green-100 text-xs mt-0.5">{label}</p>
    </div>
  );
}

export function DoctorBottomNav({ active }: { active: "patients" | "stats" | "settings" }) {
  const items = [
    {
      id: "patients", label: "المرضى", href: "/doctor/dashboard",
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
    },
    {
      id: "stats", label: "الإحصائيات", href: "/doctor/stats",
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
    },
    {
      id: "settings", label: "الإعدادات", href: "/doctor/settings",
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex safe-bottom z-50">
      {items.map((item) => (
        <Link key={item.id} href={item.href} className="flex-1 py-3 flex flex-col items-center gap-0.5">
          <div className={active === item.id ? "text-green-700" : "text-gray-400"}>{item.icon}</div>
          <span className={`text-xs ${active === item.id ? "text-green-700 font-semibold" : "text-gray-400"}`}>{item.label}</span>
        </Link>
      ))}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
