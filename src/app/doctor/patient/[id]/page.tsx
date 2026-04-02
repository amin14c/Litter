"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  getPatients,
  getRecordsByPatient,
  getPatientStats,
  getDoctorNotes,
  saveDoctorNote,
  deleteDoctorNote,
  deletePatient,
  type Patient,
  type DailyRecord,
  type DoctorNote,
  type PatientStats,
} from "@/lib/storage";

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [stats, setStats] = useState<PatientStats | null>(null);
  const [notes, setNotes] = useState<DoctorNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "records" | "notes">("overview");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("doctor_auth") !== "true") {
      window.location.href = "/doctor";
      return;
    }
    const patients = getPatients();
    const p = patients.find((x) => x.id === id);
    if (!p) { window.location.href = "/doctor/dashboard"; return; }
    setPatient(p);
    setRecords(getRecordsByPatient(id));
    setStats(getPatientStats(id));
    setNotes(getDoctorNotes(id));
    setMounted(true);
  }, [id]);

  function addNote() {
    if (!newNote.trim() || !patient) return;
    const note = saveDoctorNote({ patientId: patient.id, content: newNote.trim() });
    setNotes((n) => [note, ...n]);
    setNewNote("");
  }

  function removeNote(noteId: string) {
    deleteDoctorNote(noteId);
    setNotes((n) => n.filter((x) => x.id !== noteId));
  }

  function handleDeletePatient() {
    if (!patient) return;
    if (!confirm(`هل تريد حذف المريض "${patient.name}" وجميع بياناته؟`)) return;
    deletePatient(patient.id);
    window.location.href = "/doctor/dashboard";
  }

  if (!mounted || !patient || !stats) return <LoadingScreen />;

  const daysInTreatment = Math.floor(
    (Date.now() - new Date(patient.startDate).getTime()) / 86400000
  );

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-4">
      {/* Header */}
      <div className="bg-green-700 text-white px-4 pt-4 pb-4">
        <div className="flex items-center gap-3 mb-3">
          <Link href="/doctor/dashboard" className="p-1.5 rounded-lg hover:bg-green-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-bold">{patient.name}</h1>
            <p className="text-green-200 text-xs">يوم {daysInTreatment} من {patient.targetDays} • رمز: {patient.code}</p>
          </div>
          <Link href={`/doctor/edit-patient/${patient.id}`}>
            <button className="p-1.5 rounded-lg hover:bg-green-600">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-green-800/40 rounded-xl p-1">
          {(["overview", "records", "notes"] as const).map((tab) => {
            const labels = { overview: "نظرة عامة", records: "السجلات", notes: "الملاحظات" };
            return (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab ? "bg-white text-green-700" : "text-green-100"
                }`}>
                {labels[tab]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 fade-in">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-4">
            {/* Alert */}
            {records[0]?.emergencyPressed && (
              <div className="bg-red-50 border border-red-300 rounded-xl p-3 flex gap-3">
                <span className="text-2xl">🆘</span>
                <div>
                  <p className="font-bold text-red-700">طلب طارئ</p>
                  <p className="text-red-600 text-sm">المريض ضغط زر الطوارئ اليوم. تواصل معه فوراً.</p>
                </div>
              </div>
            )}
            {records[0]?.relapse && records[0].date === new Date().toISOString().slice(0, 10) && (
              <div className="bg-orange-50 border border-orange-300 rounded-xl p-3 flex gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-bold text-orange-700">انتكاسة اليوم</p>
                  <p className="text-orange-600 text-sm">سجّل المريض انتكاسة اليوم.</p>
                </div>
              </div>
            )}

            {/* Patient Info */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-700 mb-3">بيانات المريض</h3>
              <div className="space-y-2">
                <InfoRow label="الاسم" value={patient.name} />
                <InfoRow label="العمر" value={`${patient.age} سنة`} />
                <InfoRow label="الهاتف" value={patient.phone} />
                <InfoRow label="بداية العلاج" value={new Date(patient.startDate).toLocaleDateString("ar-SA")} />
                <InfoRow label="الهدف" value={`${patient.targetDays} يوم`} />
                <InfoRow label="رمز المريض" value={patient.code} />
              </div>
              {patient.notes && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-1">ملاحظات سريرية</p>
                  <p className="text-sm text-gray-700">{patient.notes}</p>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-700 mb-3">إحصائيات التعافي</h3>
              <div className="grid grid-cols-2 gap-3">
                <StatBox label="أيام نظيفة" value={stats.cleanDays} icon="✅" />
                <StatBox label="انتكاسات" value={stats.relapseDays} icon="⚠️" danger={stats.relapseDays > 0} />
                <StatBox label="متوسط الرغبة" value={`${stats.avgCraving}/10`} icon="🔥" danger={stats.avgCraving >= 7} />
                <StatBox label="متوسط المزاج" value={`${stats.avgMood}/10`} icon="😊" />
                <StatBox label="متوسط النوم" value={`${stats.avgSleep}س`} icon="🌙" />
                <StatBox label="سلسلة نظيفة" value={`${stats.streakDays} يوم`} icon="🏆" />
              </div>
            </div>

            {/* Last Record */}
            {stats.lastRecord && (
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-700 mb-3">آخر تقرير يومي</h3>
                <LastRecordView record={stats.lastRecord} />
              </div>
            )}

            {/* Danger Zone */}
            <div className="border border-red-200 rounded-xl p-4">
              <h3 className="font-bold text-red-600 mb-3 text-sm">منطقة الخطر</h3>
              <button onClick={handleDeletePatient}
                className="w-full border border-red-300 text-red-600 rounded-lg py-2.5 text-sm font-medium active:bg-red-50">
                حذف المريض وجميع بياناته
              </button>
            </div>
          </div>
        )}

        {/* Records Tab */}
        {activeTab === "records" && (
          <div>
            {records.length === 0 ? (
              <p className="text-center text-gray-400 py-12">لا توجد سجلات بعد</p>
            ) : (
              <div className="space-y-3">
                {records.map((r) => (
                  <DoctorRecordCard key={r.id} record={r} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === "notes" && (
          <div className="space-y-4">
            {/* Add Note */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-700 mb-3">إضافة ملاحظة سريرية</h3>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="اكتب ملاحظاتك السريرية هنا..."
                rows={4}
                className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 text-sm resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                dir="rtl"
              />
              <button onClick={addNote} disabled={!newNote.trim()}
                className="mt-2 w-full bg-green-700 text-white rounded-xl py-3 font-medium text-sm active:bg-green-800 disabled:opacity-50">
                حفظ الملاحظة
              </button>
            </div>

            {/* Notes List */}
            {notes.length === 0 ? (
              <p className="text-center text-gray-400 py-6">لا توجد ملاحظات بعد</p>
            ) : (
              <div className="space-y-3">
                {notes.map((note) => (
                  <div key={note.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <button onClick={() => removeNote(note.id)} className="text-gray-400 hover:text-red-400 p-1 flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                      <p className="text-gray-700 text-sm leading-relaxed flex-1 text-right">{note.content}</p>
                    </div>
                    <p className="text-gray-400 text-xs mt-2 text-left">
                      {new Date(note.date).toLocaleDateString("ar-SA", {
                        year: "numeric", month: "short", day: "numeric",
                        hour: "2-digit", minute: "2-digit"
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-700 text-sm">{value}</span>
      <span className="text-gray-400 text-xs">{label}</span>
    </div>
  );
}

function StatBox({ label, value, icon, danger }: { label: string; value: string | number; icon: string; danger?: boolean }) {
  return (
    <div className={`rounded-xl p-3 ${danger ? "bg-red-50 border border-red-200" : "bg-gray-50 border border-gray-100"}`}>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{icon}</span>
        <span className={`text-xl font-bold ${danger ? "text-red-600" : "text-gray-800"}`}>{value}</span>
      </div>
      <p className="text-gray-500 text-xs">{label}</p>
    </div>
  );
}

function LastRecordView({ record }: { record: DailyRecord }) {
  const symptomsNames: Record<string, string> = {
    anxiety: "قلق", insomnia: "أرق", irritability: "تهيج",
    depression: "اكتئاب", fatigue: "إرهاق", appetite_loss: "فقدان شهية",
    sweating: "تعرق", headache: "صداع"
  };
  const activeSymptoms = Object.entries(record.symptoms).filter(([, v]) => v).map(([k]) => symptomsNames[k]);

  return (
    <div className="space-y-2">
      <div className="flex gap-2 flex-wrap">
        <span className={`text-xs px-2 py-1 rounded-full ${record.cravingLevel >= 7 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>
          رغبة: {record.cravingLevel}/10
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
          مزاج: {record.moodLevel}/10
        </span>
        <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700">
          نوم: {record.sleepHours}س
        </span>
        {record.relapse && (
          <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-bold">انتكاسة</span>
        )}
      </div>
      {activeSymptoms.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {activeSymptoms.map((s) => (
            <span key={s} className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">{s}</span>
          ))}
        </div>
      )}
      {record.note && (
        <p className="text-gray-600 text-sm bg-gray-50 rounded-lg p-2">{record.note}</p>
      )}
      <p className="text-gray-400 text-xs">
        {new Date(record.date).toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </p>
    </div>
  );
}

function DoctorRecordCard({ record }: { record: DailyRecord }) {
  const [expanded, setExpanded] = useState(false);
  const symptomsNames: Record<string, string> = {
    anxiety: "قلق", insomnia: "أرق", irritability: "تهيج",
    depression: "اكتئاب", fatigue: "إرهاق", appetite_loss: "فقدان شهية",
    sweating: "تعرق", headache: "صداع"
  };
  const activeSymptoms = Object.entries(record.symptoms).filter(([, v]) => v).map(([k]) => symptomsNames[k]);

  return (
    <div className={`bg-white rounded-xl border shadow-sm ${record.relapse ? "border-red-200" : "border-gray-100"}`}>
      <button onClick={() => setExpanded((e) => !e)} className="w-full p-3 flex items-center gap-3 text-right">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${record.relapse ? "bg-red-100" : "bg-green-100"}`}>
          <span>{record.relapse ? "⚠️" : "✅"}</span>
        </div>
        <div className="flex-1">
          <p className="text-gray-700 text-sm font-medium">
            {new Date(record.date).toLocaleDateString("ar-SA", { weekday: "short", month: "short", day: "numeric" })}
            {record.emergencyPressed && <span className="mr-2 text-red-500 text-xs font-bold">🆘 طوارئ</span>}
          </p>
          <div className="flex gap-2 mt-0.5">
            {[
              { l: "رغبة", v: record.cravingLevel, danger: record.cravingLevel >= 7 },
              { l: "مزاج", v: record.moodLevel },
              { l: "نوم", v: `${record.sleepHours}س` },
            ].map((x) => (
              <span key={x.l} className={`text-xs ${x.danger ? "text-red-600" : "text-gray-500"}`}>
                {x.l}: {x.v}
              </span>
            ))}
          </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-3 space-y-2">
          {activeSymptoms.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {activeSymptoms.map((s) => (
                <span key={s} className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {record.note && (
            <p className="text-gray-700 text-sm bg-gray-50 rounded-lg p-2">{record.note}</p>
          )}
        </div>
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-green-700 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
