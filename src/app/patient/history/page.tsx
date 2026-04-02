"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getActivePatientId,
  getRecordsByPatient,
  type DailyRecord,
} from "@/lib/storage";
import { BottomNav } from "../dashboard/page";

export default function PatientHistory() {
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = getActivePatientId();
    if (!id) { window.location.href = "/patient"; return; }
    setRecords(getRecordsByPatient(id));
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/patient/dashboard" className="p-1.5 rounded-lg hover:bg-blue-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">سجل الأيام</h1>
        <span className="mr-auto bg-blue-500 px-2 py-0.5 rounded-full text-xs">{records.length} يوم</span>
      </div>

      <div className="p-4 space-y-3">
        {records.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p>لا توجد سجلات بعد</p>
            <Link href="/patient/daily-check" className="mt-4 inline-block text-blue-600 text-sm font-semibold">
              ابدأ سجلك الأول
            </Link>
          </div>
        )}

        {records.map((record) => (
          <RecordCard key={record.id} record={record} />
        ))}
      </div>

      <BottomNav active="history" />
    </main>
  );
}

function RecordCard({ record }: { record: DailyRecord }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(record.date);
  const dateLabel = date.toLocaleDateString("ar-SA", {
    weekday: "short", month: "short", day: "numeric"
  });

  const symptomsCount = Object.values(record.symptoms).filter(Boolean).length;

  return (
    <div
      className={`bg-white rounded-xl border shadow-sm overflow-hidden ${record.relapse ? "border-red-200" : "border-gray-100"}`}
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full p-4 flex items-center gap-3 text-right"
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${record.relapse ? "bg-red-100" : "bg-green-100"}`}>
          <span className="text-lg">{record.relapse ? "⚠️" : "✅"}</span>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">{dateLabel}</span>
            {record.relapse && (
              <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">انتكاسة</span>
            )}
          </div>
          <div className="flex gap-3 mt-1">
            <ScorePill label="رغبة" value={record.cravingLevel} max={10} danger={record.cravingLevel >= 7} />
            <ScorePill label="مزاج" value={record.moodLevel} max={10} />
            <ScorePill label="نوم" value={record.sleepHours} max={12} suffix="س" />
          </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-3">
          {symptomsCount > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-2 font-medium">الأعراض</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(record.symptoms)
                  .filter(([, v]) => v)
                  .map(([k]) => {
                    const labels: Record<string, string> = {
                      anxiety: "قلق", insomnia: "أرق", irritability: "تهيج",
                      depression: "اكتئاب", fatigue: "إرهاق", appetite_loss: "فقدان شهية",
                      sweating: "تعرق", headache: "صداع"
                    };
                    return (
                      <span key={k} className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-full">
                        {labels[k]}
                      </span>
                    );
                  })}
              </div>
            </div>
          )}
          {record.note && (
            <div>
              <p className="text-xs text-gray-500 mb-1 font-medium">ملاحظة</p>
              <p className="text-gray-700 text-sm bg-gray-50 rounded-lg p-2">{record.note}</p>
            </div>
          )}
          <p className="text-gray-400 text-xs">
            {new Date(record.timestamp).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      )}
    </div>
  );
}

function ScorePill({ label, value, max, danger, suffix }: {
  label: string; value: number; max: number; danger?: boolean; suffix?: string;
}) {
  return (
    <div className={`text-xs rounded-lg px-2 py-0.5 ${danger ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>
      {label}: <strong>{value}</strong>{suffix ?? `/${max}`}
    </div>
  );
}
