"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getActivePatientId,
  getPatients,
  saveDailyRecord,
  getTodayRecord,
  type Patient,
} from "@/lib/storage";

export default function Emergency() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [pressed, setPressed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = getActivePatientId();
    if (!id) { window.location.href = "/patient"; return; }
    const p = getPatients().find((x) => x.id === id);
    if (!p) { window.location.href = "/patient"; return; }
    setPatient(p);
    setMounted(true);
  }, []);

  function handleEmergencyCall() {
    if (!patient) return;
    setPressed(true);
    // Mark emergency in today's record
    const today = new Date().toISOString().slice(0, 10);
    const existing = getTodayRecord(patient.id);
    saveDailyRecord({
      patientId: patient.id,
      date: today,
      cravingLevel: existing?.cravingLevel ?? 9,
      moodLevel: existing?.moodLevel ?? 2,
      sleepHours: existing?.sleepHours ?? 5,
      symptoms: existing?.symptoms ?? {
        anxiety: true, insomnia: false, irritability: false,
        depression: false, fatigue: false, appetite_loss: false,
        sweating: false, headache: false,
      },
      relapse: existing?.relapse ?? false,
      note: existing?.note ?? "",
      emergencyPressed: true,
    });
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-red-50 flex flex-col">
      <div className="bg-red-600 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/patient/dashboard" className="p-1.5 rounded-lg hover:bg-red-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">اتصال طارئ</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        {!pressed ? (
          <>
            <div className="w-32 h-32 bg-red-100 rounded-full flex items-center justify-center mb-6 border-4 border-red-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">هل تحتاج مساعدة الآن؟</h2>
            <p className="text-gray-500 mb-8">
              إذا كنت في أزمة أو على وشك الانتكاسة، اضغط الزر لإعلام طبيبك فوراً.
            </p>

            <button
              onClick={handleEmergencyCall}
              className="w-40 h-40 bg-red-500 text-white rounded-full flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-all border-8 border-red-300"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="font-bold text-lg">اتصل الآن</span>
            </button>

            <div className="mt-10 w-full space-y-3">
              <h3 className="font-bold text-gray-700 text-right">في انتظار الرد، جرب:</h3>
              <CopingTip text="خذ نفساً عميقاً ببطء 5 مرات" />
              <CopingTip text="اتصل بشخص تثق به الآن" />
              <CopingTip text="غادر المكان الذي أنت فيه فوراً" />
              <CopingTip text="اشرب كوب ماء بارد ببطء" />
            </div>
          </>
        ) : (
          <div className="fade-in">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">تم الإرسال</h2>
            <p className="text-gray-500 mb-2">
              تم إعلام طبيبك بطلب المساعدة.
            </p>
            <p className="text-gray-500 mb-8">
              طبيبك: <strong>{patient?.phone}</strong>
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-right mb-6">
              <h3 className="font-bold text-blue-700 mb-2">ريثما تتلقى الرد:</h3>
              <CopingTip text="تنفس ببطء وتمهل" />
              <CopingTip text="تذكر لماذا بدأت رحلة التعافي" />
              <CopingTip text="لا تكن وحدك - ابق مع شخص تثق به" />
            </div>

            <Link href="/patient/dashboard">
              <button className="w-full bg-blue-600 text-white rounded-xl py-4 font-bold active:bg-blue-700">
                العودة للرئيسية
              </button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

function CopingTip({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 bg-white rounded-lg p-3 text-right shadow-sm mb-2">
      <span className="text-green-500">•</span>
      <span className="text-gray-600 text-sm">{text}</span>
    </div>
  );
}
