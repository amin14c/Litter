"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getPatients,
  getRecords,
  getPatientStats,
  type Patient,
} from "@/lib/storage";
import { DoctorBottomNav } from "../dashboard/page";

interface AggregatedStats {
  totalPatients: number;
  totalRecords: number;
  avgCleanRate: number;
  totalRelapseDays: number;
  highCravingPatients: number;
  avgCraving: number;
  avgMood: number;
  avgSleep: number;
  emergencyTotal: number;
}

export default function DoctorStats() {
  const [stats, setStats] = useState<AggregatedStats | null>(null);
  const [patientStatsRows, setPatientStatsRows] = useState<{patient: Patient; cleanRate: number; streak: number}[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("doctor_auth") !== "true") {
      window.location.href = "/doctor";
      return;
    }
    const patients = getPatients();
    const allRecords = getRecords();

    let totalRelapse = 0;
    let totalCleanRate = 0;
    let totalCraving = 0;
    let totalMood = 0;
    let totalSleep = 0;
    let highCravingCount = 0;
    const emergencyTotal = allRecords.filter(r => r.emergencyPressed).length;

    const rows = patients.map((p) => {
      const s = getPatientStats(p.id);
      const cleanRate = s.totalDays > 0 ? Math.round((s.cleanDays / s.totalDays) * 100) : 0;
      totalRelapse += s.relapseDays;
      totalCleanRate += cleanRate;
      totalCraving += s.avgCraving;
      totalMood += s.avgMood;
      totalSleep += s.avgSleep;
      if (s.avgCraving >= 7) highCravingCount++;
      return { patient: p, cleanRate, streak: s.streakDays };
    });

    rows.sort((a, b) => b.cleanRate - a.cleanRate);

    setStats({
      totalPatients: patients.length,
      totalRecords: allRecords.length,
      avgCleanRate: patients.length > 0 ? Math.round(totalCleanRate / patients.length) : 0,
      totalRelapseDays: totalRelapse,
      highCravingPatients: highCravingCount,
      avgCraving: patients.length > 0 ? Math.round(totalCraving / patients.length * 10) / 10 : 0,
      avgMood: patients.length > 0 ? Math.round(totalMood / patients.length * 10) / 10 : 0,
      avgSleep: patients.length > 0 ? Math.round(totalSleep / patients.length * 10) / 10 : 0,
      emergencyTotal,
    });
    setPatientStatsRows(rows);
    setMounted(true);
  }, []);

  if (!mounted || !stats) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      <div className="bg-green-700 text-white px-4 py-4">
        <h1 className="text-lg font-bold">إحصائيات العيادة</h1>
        <p className="text-green-200 text-xs mt-0.5">
          {new Date().toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* Overview */}
        <div className="grid grid-cols-2 gap-3">
          <BigStatCard value={stats.totalPatients} label="إجمالي المرضى" icon="👥" color="blue" />
          <BigStatCard value={stats.totalRecords} label="إجمالي السجلات" icon="📋" color="purple" />
          <BigStatCard value={`${stats.avgCleanRate}%`} label="متوسط معدل النظافة" icon="✅" color="green" />
          <BigStatCard value={stats.totalRelapseDays} label="إجمالي الانتكاسات" icon="⚠️" color={stats.totalRelapseDays > 0 ? "red" : "green"} />
        </div>

        {/* Averages */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3">متوسطات عامة</h3>
          <div className="space-y-3">
            <BarStat label="متوسط الرغبة" value={stats.avgCraving} max={10} color={stats.avgCraving >= 7 ? "red" : stats.avgCraving >= 4 ? "yellow" : "green"} />
            <BarStat label="متوسط المزاج" value={stats.avgMood} max={10} color="blue" />
            <BarStat label="متوسط النوم" value={stats.avgSleep} max={12} color="purple" />
          </div>
        </div>

        {/* Alerts */}
        {(stats.highCravingPatients > 0 || stats.emergencyTotal > 0) && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2">
            <h3 className="font-bold text-red-700 mb-2">تنبيهات</h3>
            {stats.highCravingPatients > 0 && (
              <p className="text-red-600 text-sm">🔥 {stats.highCravingPatients} مريض بمتوسط رغبة عالٍ (7+)</p>
            )}
            {stats.emergencyTotal > 0 && (
              <p className="text-red-600 text-sm">🆘 {stats.emergencyTotal} حالة طوارئ مسجلة</p>
            )}
          </div>
        )}

        {/* Patient Rankings */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3">ترتيب المرضى حسب معدل النظافة</h3>
          {patientStatsRows.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">لا يوجد مرضى</p>
          ) : (
            <div className="space-y-2">
              {patientStatsRows.map((row, i) => (
                <Link key={row.patient.id} href={`/doctor/patient/${row.patient.id}`}>
                  <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 active:bg-gray-100">
                    <span className="text-gray-400 text-sm w-5 text-center">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-gray-500 text-xs">{row.streak} يوم سلسلة</span>
                        <span className="font-medium text-gray-800 text-sm">{row.patient.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${row.cleanRate >= 80 ? "bg-green-500" : row.cleanRate >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                            style={{ width: `${row.cleanRate}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${row.cleanRate >= 80 ? "text-green-600" : row.cleanRate >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                          {row.cleanRate}%
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <DoctorBottomNav active="stats" />
    </main>
  );
}

function BigStatCard({ value, label, icon, color }: { value: number | string; label: string; icon: string; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 border-blue-200",
    green: "bg-green-50 border-green-200",
    purple: "bg-purple-50 border-purple-200",
    red: "bg-red-50 border-red-200",
    yellow: "bg-yellow-50 border-yellow-200",
  };
  return (
    <div className={`rounded-xl p-3 border ${colors[color] ?? colors.blue}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-gray-500 text-xs mt-0.5">{label}</p>
    </div>
  );
}

function BarStat({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.round((value / max) * 100);
  const colorMap: Record<string, string> = {
    green: "bg-green-500", blue: "bg-blue-500", red: "bg-red-500",
    yellow: "bg-yellow-500", purple: "bg-purple-500"
  };
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-bold text-gray-700">{value}/{max}</span>
        <span className="text-gray-500">{label}</span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${colorMap[color]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
