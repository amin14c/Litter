"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  getActivePatientId,
  getPatients,
  saveDailyRecord,
  getTodayRecord,
  type Patient,
} from "@/lib/storage";

type Step = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  duration: number;
  color: string;
  bgColor: string;
  borderColor: string;
};

const INTERVENTION_STEPS: Step[] = [
  {
    id: "breathe",
    title: "تنفس بعمق",
    subtitle: "تقنية التنفس 4-7-8 لتهدئة الجهاز العصبي",
    icon: "🫁",
    duration: 60,
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-300",
  },
  {
    id: "ground",
    title: "ثبّت نفسك",
    subtitle: "تقنية التأريض 5-4-3-2-1 للعودة للحظة الحالية",
    icon: "🌍",
    duration: 90,
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-300",
  },
  {
    id: "surf",
    title: "ركّب موجة الرغبة",
    subtitle: "الرغبة مثل الموجة... تعلو ثم تنحسر دائماً",
    icon: "🌊",
    duration: 120,
    color: "text-cyan-700",
    bgColor: "bg-cyan-50",
    borderColor: "border-cyan-300",
  },
  {
    id: "reframe",
    title: "غيّر فكرتك",
    subtitle: "تحدَّ الأفكار التي تدفعك للتعاطي",
    icon: "💡",
    duration: 90,
    color: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-300",
  },
  {
    id: "forward",
    title: "شريط المستقبل",
    subtitle: "تخيل ما سيحدث بعد التعاطي وليس قبله",
    icon: "⏩",
    duration: 60,
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-300",
  },
  {
    id: "commit",
    title: "أجل القرار 10 دقائق",
    subtitle: "لا تقل لا... قل سأنتظر 10 دقائق فقط",
    icon: "⏰",
    duration: 600,
    color: "text-rose-700",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-300",
  },
];

export default function RequestHelp() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [breathPhase, setBreathPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [breathCount, setBreathCount] = useState(0);
  const [breathSeconds, setBreathSeconds] = useState(0);
  const [groundStep, setGroundStep] = useState(0);
  const [surfIntensity, setSurfIntensity] = useState(50);
  const [surfPhase, setSurfPhase] = useState<"rising" | "peaking" | "falling">("rising");
  const [reframeIndex, setReframeIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [cravingBefore, setCravingBefore] = useState(8);
  const [cravingAfter, setCravingAfter] = useState<number | null>(null);
  const [showRating, setShowRating] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  useEffect(() => {
    const id = getActivePatientId();
    if (!id) {
      window.location.href = "/patient";
      return;
    }
    const p = getPatients().find((x) => x.id === id);
    if (!p) {
      window.location.href = "/patient";
      return;
    }
    setPatient(p);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (currentStep === 0) {
      const interval = setInterval(() => {
        setBreathSeconds((s) => {
          const cycle = s % 19;
          if (cycle < 4) setBreathPhase("inhale");
          else if (cycle < 11) setBreathPhase("hold");
          else setBreathPhase("exhale");

          if (cycle === 18) setBreathCount((c) => c + 1);
          return s + 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentStep]);

  useEffect(() => {
    if (currentStep === 2) {
      const interval = setInterval(() => {
        setSurfIntensity((prev) => {
          if (surfPhase === "rising") {
            if (prev >= 90) {
              setSurfPhase("peaking");
              return 90;
            }
            return prev + 3;
          }
          if (surfPhase === "peaking") {
            setSurfPhase("falling");
            return prev;
          }
          if (prev <= 10) {
            return 10;
          }
          return prev - 2;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [currentStep, surfPhase]);

  useEffect(() => {
    if (currentStep === 5) {
      const interval = setInterval(() => {
        setTimerSeconds((s) => s + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentStep]);

  const handleNextStep = useCallback(() => {
    const step = INTERVENTION_STEPS[currentStep];
    setCompletedSteps((prev) => [...prev, step.id]);

    if (currentStep < INTERVENTION_STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
      setBreathSeconds(0);
      setBreathCount(0);
      setGroundStep(0);
      setSurfIntensity(50);
      setSurfPhase("rising");
      setReframeIndex(0);
      setTimerSeconds(0);
    } else {
      setShowRating(true);
    }
  }, [currentStep]);

  const handleSaveRecord = useCallback(() => {
    if (!patient) return;
    const today = new Date().toISOString().slice(0, 10);
    const existing = getTodayRecord(patient.id);
    saveDailyRecord({
      patientId: patient.id,
      date: today,
      cravingLevel: cravingAfter ?? existing?.cravingLevel ?? cravingBefore,
      moodLevel: existing?.moodLevel ?? 5,
      sleepHours: existing?.sleepHours ?? 6,
      symptoms: existing?.symptoms ?? {
        anxiety: true,
        insomnia: false,
        irritability: false,
        depression: false,
        fatigue: false,
        appetite_loss: false,
        sweating: false,
        headache: false,
      },
      relapse: existing?.relapse ?? false,
      note: existing?.note ?? "",
      emergencyPressed: existing?.emergencyPressed ?? false,
      helpRequested: true,
      helpStepsCompleted: completedSteps.length,
    });
    window.location.href = "/patient/dashboard";
  }, [patient, cravingAfter, cravingBefore, completedSteps]);

  if (!mounted) return <LoadingScreen />;

  if (showRating) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col">
        <div className="bg-green-600 text-white px-4 py-4 flex items-center gap-3">
          <h1 className="text-lg font-bold flex-1 text-center">تقييم الجلسة</h1>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 mx-auto">
            <span className="text-5xl">✨</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-2">أحسنت! لقد قاومت</h2>
          <p className="text-gray-500 mb-2">
            كل مرة تقاوم فيها الرغبة، تضعف قبضتها عليك
          </p>
          <p className="text-gray-400 text-sm mb-8">
            أكملت {completedSteps.length} من {INTERVENTION_STEPS.length} تمارين
          </p>

          <div className="w-full bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6 text-right">
            <h3 className="font-bold text-gray-700 mb-4">كيف كانت رغبتك قبل التمارين؟</h3>
            <CravingSlider value={cravingBefore} onChange={setCravingBefore} label="قبل" />

            <h3 className="font-bold text-gray-700 mb-4 mt-6">كيف هي رغبتك الآن؟</h3>
            <CravingSlider
              value={cravingAfter ?? cravingBefore}
              onChange={(v) => setCravingAfter(v)}
              label="بعد"
            />

            {cravingAfter !== null && cravingAfter < cravingBefore && (
              <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                <p className="text-green-700 font-bold">
                  انخفضت الرغبة بنسبة {Math.round(((cravingBefore - cravingAfter) / cravingBefore) * 100)}% 🎉
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleSaveRecord}
            className="w-full bg-green-600 text-white rounded-xl py-4 font-bold text-lg active:bg-green-700 active:scale-95 transition-all shadow-lg mb-3"
          >
            حفظ والمتابعة
          </button>

          <button
            onClick={() => setShowRating(false)}
            className="w-full bg-gray-100 text-gray-600 rounded-xl py-3 font-medium active:bg-gray-200 transition-all"
          >
            العودة للتمارين
          </button>
        </div>
      </main>
    );
  }

  const step = INTERVENTION_STEPS[currentStep];

  return (
    <main className={`min-h-screen ${step.bgColor} flex flex-col`}>
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm px-4 py-3 flex items-center gap-3 border-b border-gray-100">
        <Link href="/patient/dashboard" className="p-1.5 rounded-lg hover:bg-gray-100">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold text-gray-800 flex-1 text-center">أطلب مساعدة</h1>
        <div className="w-8" />
      </div>

      {/* Progress Steps */}
      <div className="bg-white px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-1 overflow-x-auto">
          {INTERVENTION_STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-shrink-0">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < currentStep
                    ? "bg-green-500 text-white"
                    : i === currentStep
                    ? `${s.borderColor} border-2 ${s.color} bg-white`
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {i < currentStep ? "✓" : i + 1}
              </div>
              {i < INTERVENTION_STEPS.length - 1 && (
                <div
                  className={`w-4 h-0.5 mx-0.5 ${
                    i < currentStep ? "bg-green-500" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          الخطوة {currentStep + 1} من {INTERVENTION_STEPS.length}
        </p>
      </div>

      {/* Step Content */}
      <div className="flex-1 flex flex-col p-5">
        <div className="text-center mb-6">
          <span className="text-5xl mb-3 block">{step.icon}</span>
          <h2 className={`text-2xl font-bold ${step.color} mb-1`}>{step.title}</h2>
          <p className="text-gray-500 text-sm">{step.subtitle}</p>
        </div>

        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          {currentStep === 0 && <BreathingExercise phase={breathPhase} count={breathCount} seconds={breathSeconds} />}
          {currentStep === 1 && <GroundingExercise step={groundStep} onNext={() => setGroundStep((s) => Math.min(s + 1, 4))} />}
          {currentStep === 2 && <UrgeSurfing intensity={surfIntensity} phase={surfPhase} />}
          {currentStep === 3 && <CognitiveReframe index={reframeIndex} onNext={() => setReframeIndex((i) => Math.min(i + 1, 3))} />}
          {currentStep === 4 && <PlayTapeForward />}
          {currentStep === 5 && <DelayTimer seconds={timerSeconds} />}
        </div>

        <button
          onClick={handleNextStep}
          className={`w-full ${step.color.replace("text-", "bg-")} text-white rounded-xl py-4 font-bold text-lg active:scale-95 transition-all shadow-lg`}
        >
          {currentStep < INTERVENTION_STEPS.length - 1 ? "التالي ✓" : "إنهاء التمارين ✨"}
        </button>
      </div>
    </main>
  );
}

function BreathingExercise({ phase, count, seconds }: { phase: string; count: number; seconds: number }) {
  const cycleSeconds = seconds % 19;
  let countdown = 0;
  if (phase === "inhale") countdown = 4 - cycleSeconds;
  else if (phase === "hold") countdown = 11 - cycleSeconds;
  else countdown = 19 - cycleSeconds;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48 mb-6 flex items-center justify-center">
        <div
          className={`absolute rounded-full border-4 ${
            phase === "inhale"
              ? "border-blue-400 bg-blue-100"
              : phase === "hold"
              ? "border-cyan-400 bg-cyan-100"
              : "border-indigo-400 bg-indigo-100"
          }`}
          style={{
            width: phase === "inhale" ? "100%" : phase === "hold" ? "100%" : "60%",
            height: phase === "inhale" ? "100%" : phase === "hold" ? "100%" : "60%",
            transition: "all 0.3s ease",
          }}
        />
        <div className="relative z-10 text-center">
          <p className="text-3xl font-bold text-gray-700">
            {phase === "inhale" ? "شهيق" : phase === "hold" ? "احبس" : "زفير"}
          </p>
          <p className="text-5xl font-bold text-blue-600 mt-1">{countdown}</p>
        </div>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2 mb-4">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-1000"
          style={{ width: `${((cycleSeconds + 1) / 19) * 100}%` }}
        />
      </div>

      <p className="text-center text-gray-600 text-sm mb-2">
        اشهق 4 ثوانٍ • احبس 7 ثوانٍ • ازفر 8 ثوانٍ
      </p>
      <p className="text-center text-blue-600 font-bold">
        أكملت {count} دورات
      </p>
      <p className="text-center text-gray-400 text-xs mt-2">
        هذه التقنية تنشط الجهاز العصبي اللاودي وتقلل التوتر فوراً
      </p>
    </div>
  );
}

const GROUNDING_PROMPTS = [
  {
    title: "5 أشياء تراها",
    subtitle: "انظر حولك وسمّ 5 أشياء يمكنك رؤتها",
    icon: "👁️",
    examples: ["نافذة", "كرسي", "كتاب", "قلم", "صورة"],
  },
  {
    title: "4 أشياء تلمسها",
    subtitle: "مدّ يدك وسمّ 4 أشياء يمكنك لمسها",
    icon: "✋",
    examples: ["ملابسك", "المكتب", "هاتفك", "شعرك"],
  },
  {
    title: "3 أصوات تسمعها",
    subtitle: "أنصت جيداً وسمّ 3 أصوات يمكنك سماعها",
    icon: "👂",
    examples: ["صوت مروحة", "طيور خارج النافذة", "تنفسك"],
  },
  {
    title: "شيئان تشمّهما",
    subtitle: "ركّز على أنفك وسمّ رائحتين",
    icon: "👃",
    examples: ["رائحة القهوة", "رائحة الصابون"],
  },
  {
    title: "شيء واحد تتذوقه",
    subtitle: "ركّز على فمك، ماذا تتذوق الآن؟",
    icon: "👅",
    examples: ["طعم الماء", "طعم المعجون"],
  },
];

function GroundingExercise({ step, onNext }: { step: number; onNext: () => void }) {
  const prompt = GROUNDING_PROMPTS[step];

  return (
    <div className="text-center">
      <span className="text-5xl mb-4 block">{prompt.icon}</span>
      <h3 className="text-xl font-bold text-gray-800 mb-2">{prompt.title}</h3>
      <p className="text-gray-500 text-sm mb-4">{prompt.subtitle}</p>

      <div className="bg-gray-50 rounded-xl p-4 mb-4 text-right">
        <p className="text-gray-600 text-sm mb-2">أمثلة:</p>
        <div className="flex flex-wrap gap-2">
          {prompt.examples.map((ex, i) => (
            <span key={i} className="bg-white px-3 py-1 rounded-full text-sm text-gray-700 border border-gray-200">
              {ex}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 mb-4">
        {GROUNDING_PROMPTS.map((_, i) => (
          <div
            key={i}
            className={`w-8 h-2 rounded-full ${
              i < step ? "bg-green-500" : i === step ? "bg-emerald-400" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {step < GROUNDING_PROMPTS.length - 1 ? (
        <button
          onClick={onNext}
          className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold active:scale-95 transition-all"
        >
          التالي ←
        </button>
      ) : (
        <p className="text-emerald-600 font-bold">أحسنت! لقد عدت للحظة الحالية 🌟</p>
      )}
    </div>
  );
}

function UrgeSurfing({ intensity, phase }: { intensity: number; phase: string }) {
  const phaseText =
    phase === "rising" ? "الرغبة تعلو..." : phase === "peaking" ? "الرغبة في ذروتها... اصبر!" : "الرغبة تنحسر! 🌊";

  const phaseColor =
    phase === "rising" ? "text-cyan-600" : phase === "peaking" ? "text-red-600" : "text-green-600";

  return (
    <div className="text-center">
      <div className="relative h-40 mb-4 flex items-end justify-center">
        <div className="w-full flex items-end justify-center gap-1">
          {Array.from({ length: 20 }).map((_, i) => {
            const barHeight = Math.max(
              8,
              Math.min(
                100,
                intensity * (0.5 + 0.5 * Math.sin((i / 20) * Math.PI * 2 + Date.now() / 1000))
              )
            );
            return (
              <div
                key={i}
                className="w-3 bg-cyan-400 rounded-t transition-all duration-300"
                style={{ height: `${barHeight}%`, opacity: 0.3 + (barHeight / 100) * 0.7 }}
              />
            );
          })}
        </div>
      </div>

      <div className="mb-4">
        <p className={`text-lg font-bold ${phaseColor}`}>{phaseText}</p>
        <div className="w-full bg-gray-100 rounded-full h-3 mt-2">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              intensity > 70 ? "bg-red-500" : intensity > 40 ? "bg-yellow-500" : "bg-green-500"
            }`}
            style={{ width: `${intensity}%` }}
          />
        </div>
        <p className="text-gray-500 text-xs mt-1">شدة الرغبة: {Math.round(intensity)}%</p>
      </div>

      <div className="bg-cyan-50 border border-cyan-200 rounded-xl p-3 text-right">
        <p className="text-cyan-700 text-sm">
          <strong>تذكر:</strong> الرغبة لا تستمر للأبد. مثل الموجة، ستعلو ثم تنحسر. كل ما عليك فعله هو البقاء على سطحها.
        </p>
      </div>
    </div>
  );
}

const REFRAME_PROMPTS = [
  {
    thought: "أحتاج هذا لأشعر بالتحسن",
    reframe: "التعاطي يعطي راحة مؤقتة ثم يزيد المعاناة. التعافي الحقيقي يأتي بالصبر",
  },
  {
    thought: "هذه المرة فقط",
    reframe: "كل 'مرة واحدة فقط' كانت بداية حلقة جديدة. لا توجد 'مرة واحدة' مع الإدمان",
  },
  {
    thought: "لا أستطيع التحمل",
    reframe: "أنت هنا الآن وقد تحملت حتى هذه اللحظة. الرغبة مؤقتة وستزول",
  },
  {
    thought: "لا أحد يهتم بي",
    reframe: "طبيبك وعائلتك وزملاؤك في التعافي يهتمون. اطلب الدعم الآن",
  },
];

function CognitiveReframe({ index, onNext }: { index: number; onNext: () => void }) {
  const prompt = REFRAME_PROMPTS[index];

  return (
    <div className="text-right">
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-3">
        <p className="text-red-600 text-sm font-bold mb-1">الفكر السلبي:</p>
        <p className="text-red-700 text-lg">&ldquo;{prompt.thought}&rdquo;</p>
      </div>

      <div className="flex items-center justify-center my-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-amber-500 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
        <p className="text-green-600 text-sm font-bold mb-1">الفكر البديل:</p>
        <p className="text-green-700 text-lg">{prompt.reframe}</p>
      </div>

      <div className="flex items-center justify-center gap-1 mb-4">
        {REFRAME_PROMPTS.map((_, i) => (
          <div
            key={i}
            className={`w-8 h-2 rounded-full ${
              i < index ? "bg-green-500" : i === index ? "bg-amber-400" : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      {index < REFRAME_PROMPTS.length - 1 ? (
        <button
          onClick={onNext}
          className="w-full bg-amber-500 text-white py-3 rounded-xl font-bold active:scale-95 transition-all"
        >
          الفكر التالي ←
        </button>
      ) : (
        <p className="text-center text-amber-600 font-bold">أحسنت! غيّرت طريقة تفكيرك 💡</p>
      )}
    </div>
  );
}

function PlayTapeForward() {
  return (
    <div className="text-right">
      <div className="mb-4">
        <h3 className="font-bold text-gray-700 mb-3">شريط المستقبل ⏩</h3>
        <p className="text-gray-500 text-sm mb-4">
          قبل التعاطي، تخيل ما سيحدث <strong>بعده</strong> وليس قبله:
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
          <span className="text-2xl">😰</span>
          <div>
            <p className="font-bold text-gray-700 text-sm">بعد 5 دقائق</p>
            <p className="text-gray-500 text-xs">شعور مؤقت بالراحة يتبعه ذنب وندم</p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
          <span className="text-2xl">😔</span>
          <div>
            <p className="font-bold text-gray-700 text-sm">بعد ساعة</p>
            <p className="text-gray-500 text-xs">عودة الرغبة بقوة أكبر مع شعور بالفشل</p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
          <span className="text-2xl">💔</span>
          <div>
            <p className="font-bold text-gray-700 text-sm">غداً</p>
            <p className="text-gray-500 text-xs">خسارة أيام التعافي وخيبة أمل من نفسك</p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-gray-50 rounded-xl p-3">
          <span className="text-2xl">😞</span>
          <div>
            <p className="font-bold text-gray-700 text-sm">أسبوع</p>
            <p className="text-gray-500 text-xs">العودة لنمط الإدمان الكامل من جديد</p>
          </div>
        </div>
      </div>

      <div className="mt-4 bg-purple-50 border border-purple-200 rounded-xl p-3 text-center">
        <p className="text-purple-700 font-bold text-sm">
          هل تستحق لحظات قليلة كل هذا الثمن؟
        </p>
      </div>
    </div>
  );
}

function DelayTimer({ seconds }: { seconds: number }) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const progress = Math.min(100, (seconds / 600) * 100);

  return (
    <div className="text-center">
      <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center">
        <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e7eb" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#e11d48"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="relative z-10">
          <p className="text-4xl font-bold text-gray-800">
            {minutes}:{secs.toString().padStart(2, "0")}
          </p>
          <p className="text-gray-400 text-xs mt-1">من 10:00 دقائق</p>
        </div>
      </div>

      <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-4 text-right">
        <p className="text-rose-700 text-sm font-bold mb-2">القاعدة:</p>
        <p className="text-rose-600 text-sm">
          لا تقل &ldquo;لا&rdquo; للتعاطي. قل &ldquo;سأنتظر 10 دقائق فقط&rdquo;.
          بعد 10 دقائق، غالباً ستكون الرغبة قد ضعفت.
        </p>
      </div>

      <div className="space-y-2 text-right">
        <p className="text-gray-600 text-sm font-bold">أثناء الانتظار:</p>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>💧</span>
          <span>اشرب كوب ماء بارد ببطء</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>🚶</span>
          <span>قم بالمشي قليلاً</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>📱</span>
          <span>اتصل بشخص تثق به</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>🎵</span>
          <span>استمع لموسيقى هادئة</span>
        </div>
      </div>

      {seconds >= 600 && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-3 text-center">
          <p className="text-green-700 font-bold">🎉 أحسنت! أكملت 10 دقائق من المقاومة</p>
        </div>
      )}
    </div>
  );
}

function CravingSlider({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const getColor = (v: number) => {
    if (v <= 3) return "bg-green-500";
    if (v <= 6) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-gray-500 text-sm">{label}</span>
        <span className={`text-2xl font-bold ${getColor(value).replace("bg-", "text-")}`}>{value}/10</span>
      </div>
      <input
        type="range"
        min="0"
        max="10"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-3 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, #22c55e ${value * 10}%, #e5e7eb ${value * 10}%)`,
        }}
      />
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>لا شيء</span>
        <span>ملحة جداً</span>
      </div>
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
