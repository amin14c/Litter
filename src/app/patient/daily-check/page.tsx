"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getActivePatientId,
  getTodayRecord,
  saveDailyRecord,
  type DailyRecord,
} from "@/lib/storage";

type Symptoms = DailyRecord["symptoms"];

const SYMPTOMS_LABELS: { key: keyof Symptoms; label: string; emoji: string }[] = [
  { key: "anxiety", label: "قلق", emoji: "😰" },
  { key: "insomnia", label: "أرق", emoji: "😴" },
  { key: "irritability", label: "تهيج", emoji: "😠" },
  { key: "depression", label: "اكتئاب", emoji: "😢" },
  { key: "fatigue", label: "إرهاق", emoji: "😩" },
  { key: "appetite_loss", label: "فقدان شهية", emoji: "🍽️" },
  { key: "sweating", label: "تعرق", emoji: "💧" },
  { key: "headache", label: "صداع", emoji: "🤕" },
];

export default function DailyCheck() {
  const [step, setStep] = useState(0); // 0=craving, 1=mood, 2=sleep, 3=symptoms, 4=relapse, 5=note, 6=done
  const [cravingLevel, setCravingLevel] = useState(5);
  const [moodLevel, setMoodLevel] = useState(5);
  const [sleepHours, setSleepHours] = useState(7);
  const [symptoms, setSymptoms] = useState<Symptoms>({
    anxiety: false,
    insomnia: false,
    irritability: false,
    depression: false,
    fatigue: false,
    appetite_loss: false,
    sweating: false,
    headache: false,
  });
  const [relapse, setRelapse] = useState(false);
  const [note, setNote] = useState("");
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [patientId, setPatientId] = useState<string | null>(null);

  useEffect(() => {
    const id = getActivePatientId();
    if (!id) {
      window.location.href = "/patient";
      return;
    }
    setPatientId(id);
    // Pre-fill from today's record if exists
    const existing = getTodayRecord(id);
    if (existing) {
      setCravingLevel(existing.cravingLevel);
      setMoodLevel(existing.moodLevel);
      setSleepHours(existing.sleepHours);
      setSymptoms(existing.symptoms);
      setRelapse(existing.relapse);
      setNote(existing.note);
    }
    setMounted(true);
  }, []);

  function toggleSymptom(key: keyof Symptoms) {
    setSymptoms((s) => ({ ...s, [key]: !s[key] }));
  }

  function handleSave() {
    if (!patientId) return;
    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);
    saveDailyRecord({
      patientId,
      date: today,
      cravingLevel,
      moodLevel,
      sleepHours,
      symptoms,
      relapse,
      note,
      emergencyPressed: false,
    });
    setTimeout(() => {
      setStep(6);
      setSaving(false);
    }, 400);
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/patient/dashboard" className="p-1.5 rounded-lg hover:bg-blue-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div className="flex-1">
          <h1 className="text-lg font-bold">التقييم اليومي</h1>
          <p className="text-blue-200 text-xs">
            {new Date().toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        {/* Step Indicator */}
        {step < 6 && (
          <div className="text-blue-200 text-xs">
            {step + 1}/6
          </div>
        )}
      </div>

      {/* Progress */}
      {step < 6 && (
        <div className="h-1 bg-blue-100">
          <div
            className="h-full bg-blue-500 transition-all"
            style={{ width: `${((step + 1) / 6) * 100}%` }}
          />
        </div>
      )}

      <div className="flex-1 p-4 fade-in">
        {/* Step 0: Craving */}
        {step === 0 && (
          <StepCard
            title="مستوى الرغبة في التعاطي"
            subtitle="كيف هو مستوى الرغبة الشديدة لديك الآن؟"
            icon="🔥"
          >
            <div className="mt-6">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>لا توجد رغبة</span>
                <span>رغبة شديدة جداً</span>
              </div>
              <input
                type="range" min={0} max={10} value={cravingLevel}
                onChange={(e) => setCravingLevel(Number(e.target.value))}
                className="w-full"
                style={{ background: `linear-gradient(to left, #ef4444 0%, #f59e0b 50%, #22c55e 100%)` }}
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                  <span key={n} className={cravingLevel === n ? "font-bold text-blue-600" : ""}>{n}</span>
                ))}
              </div>
              <div className="text-center mt-4">
                <span className={`text-5xl font-bold ${cravingLevel >= 7 ? "text-red-500" : cravingLevel >= 4 ? "text-yellow-500" : "text-green-500"}`}>
                  {cravingLevel}
                </span>
                <span className="text-gray-400 text-lg">/10</span>
              </div>
              <p className="text-center text-gray-500 text-sm mt-2">
                {cravingLevel >= 8 ? "مرتفع جداً - تواصل مع طبيبك"
                  : cravingLevel >= 5 ? "متوسط - راقب نفسك"
                  : "منخفض - ممتاز!"}
              </p>
            </div>
          </StepCard>
        )}

        {/* Step 1: Mood */}
        {step === 1 && (
          <StepCard title="حالتك المزاجية" subtitle="كيف تشعر اليوم عموماً؟" icon="😊">
            <div className="mt-6">
              <div className="flex justify-between text-xs text-gray-500 mb-2">
                <span>سيء جداً</span>
                <span>ممتاز</span>
              </div>
              <input
                type="range" min={0} max={10} value={moodLevel}
                onChange={(e) => setMoodLevel(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-center gap-3 mt-6 text-4xl">
                {["😢","😕","😐","🙂","😄"].map((emoji, i) => {
                  const range = i * 2.5;
                  const active = moodLevel >= range && moodLevel < range + 2.5;
                  return (
                    <span key={i} className={`transition-all ${active ? "scale-150" : "opacity-40"}`}>
                      {emoji}
                    </span>
                  );
                })}
              </div>
              <div className="text-center mt-4">
                <span className="text-5xl font-bold text-blue-600">{moodLevel}</span>
                <span className="text-gray-400 text-lg">/10</span>
              </div>
            </div>
          </StepCard>
        )}

        {/* Step 2: Sleep */}
        {step === 2 && (
          <StepCard title="ساعات النوم" subtitle="كم ساعة نمت الليلة الماضية؟" icon="🌙">
            <div className="mt-6">
              <input
                type="range" min={0} max={12} step={0.5} value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-center mt-6">
                <span className="text-6xl font-bold text-blue-600">{sleepHours}</span>
                <span className="text-gray-400 text-2xl"> ساعة</span>
              </div>
              <p className="text-center text-gray-500 text-sm mt-2">
                {sleepHours < 4 ? "نوم قليل جداً - يؤثر على التعافي"
                  : sleepHours < 6 ? "أقل من المثالي"
                  : sleepHours <= 9 ? "جيد!"
                  : "نوم طويل جداً"}
              </p>
            </div>
          </StepCard>
        )}

        {/* Step 3: Symptoms */}
        {step === 3 && (
          <StepCard title="الأعراض" subtitle="أي من هذه الأعراض تشعر بها اليوم؟" icon="🩺">
            <div className="grid grid-cols-2 gap-2 mt-4">
              {SYMPTOMS_LABELS.map(({ key, label, emoji }) => (
                <button
                  key={key}
                  onClick={() => toggleSymptom(key)}
                  className={`p-3 rounded-xl border-2 text-right flex items-center gap-2 transition-all active:scale-95 ${
                    symptoms[key]
                      ? "border-orange-400 bg-orange-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <span className="text-xl">{emoji}</span>
                  <span className={`text-sm font-medium ${symptoms[key] ? "text-orange-700" : "text-gray-600"}`}>
                    {label}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-gray-400 text-xs text-center mt-3">
              {Object.values(symptoms).filter(Boolean).length} أعراض محددة
            </p>
          </StepCard>
        )}

        {/* Step 4: Relapse */}
        {step === 4 && (
          <StepCard
            title="هل تعاطيت اليوم؟"
            subtitle="الصدق ضروري للعلاج. لن يتم معاقبتك."
            icon="🔑"
          >
            <div className="flex flex-col gap-4 mt-8">
              <button
                onClick={() => setRelapse(false)}
                className={`p-5 rounded-2xl border-2 flex items-center gap-4 transition-all active:scale-95 ${
                  !relapse ? "border-green-500 bg-green-50" : "border-gray-200 bg-white"
                }`}
              >
                <span className="text-4xl">✅</span>
                <div className="text-right">
                  <p className="font-bold text-lg text-green-700">لا، لم أتعاطَ</p>
                  <p className="text-gray-500 text-sm">يوم نظيف - أنا فخور بنفسي</p>
                </div>
              </button>
              <button
                onClick={() => setRelapse(true)}
                className={`p-5 rounded-2xl border-2 flex items-center gap-4 transition-all active:scale-95 ${
                  relapse ? "border-red-400 bg-red-50" : "border-gray-200 bg-white"
                }`}
              >
                <span className="text-4xl">⚠️</span>
                <div className="text-right">
                  <p className="font-bold text-lg text-red-600">نعم، انتكست</p>
                  <p className="text-gray-500 text-sm">الاعتراف خطوة للأمام</p>
                </div>
              </button>
            </div>
            {relapse && (
              <div className="mt-4 p-3 bg-red-50 rounded-xl border border-red-200">
                <p className="text-red-600 text-sm text-center">
                  لا تيأس. الانتكاسة جزء من رحلة التعافي. تواصل مع طبيبك اليوم.
                </p>
              </div>
            )}
          </StepCard>
        )}

        {/* Step 5: Note */}
        {step === 5 && (
          <StepCard
            title="ملاحظاتك"
            subtitle="أي شيء تريد مشاركته مع طبيبك؟ (اختياري)"
            icon="📝"
          >
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="اكتب ما تشعر به، ما واجهته اليوم، أسئلة لطبيبك..."
              rows={6}
              className="w-full mt-4 p-3 border border-gray-200 rounded-xl text-gray-800 text-sm resize-none focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
              dir="rtl"
            />
            <p className="text-gray-400 text-xs mt-1">{note.length}/500</p>
          </StepCard>
        )}

        {/* Step 6: Done */}
        {step === 6 && (
          <div className="flex flex-col items-center justify-center min-h-64 text-center fade-in">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">تم الحفظ!</h2>
            <p className="text-gray-500 mb-6">سجلت حالتك ليوم اليوم بنجاح. طبيبك سيراجعها.</p>
            {relapse && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 text-right w-full">
                <p className="text-orange-700 font-bold mb-1">تذكير مهم</p>
                <p className="text-orange-600 text-sm">
                  يُنصح بالتواصل مع طبيبك اليوم لأنك مررت بانتكاسة.
                </p>
              </div>
            )}
            <Link href="/patient/dashboard" className="w-full">
              <button className="w-full bg-blue-600 text-white rounded-xl py-4 font-bold text-lg active:bg-blue-700">
                العودة للرئيسية
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      {step < 6 && (
        <div className="px-4 pb-6 flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-700 font-medium active:bg-gray-100"
            >
              السابق
            </button>
          )}
          {step < 5 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              className="flex-1 py-3 bg-blue-600 rounded-xl text-white font-bold active:bg-blue-700"
            >
              التالي
            </button>
          ) : (
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3 bg-green-600 rounded-xl text-white font-bold active:bg-green-700 disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  حفظ...
                </>
              ) : "حفظ السجل"}
            </button>
          )}
        </div>
      )}
    </main>
  );
}

function StepCard({ title, subtitle, icon, children }: {
  title: string; subtitle: string; icon: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 fade-in">
      <div className="flex items-center gap-3 mb-1">
        <span className="text-3xl">{icon}</span>
        <div>
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <p className="text-gray-500 text-sm">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
