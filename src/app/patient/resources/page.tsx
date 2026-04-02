"use client";

import Link from "next/link";
import { BottomNav } from "../dashboard/page";

const RESOURCES = [
  {
    category: "تقنيات الإدارة الفورية",
    icon: "🧘",
    color: "blue",
    items: [
      {
        title: "تقنية التنفس 4-7-8",
        body: "استنشق لمدة 4 ثوانٍ، احبس النفس 7 ثوانٍ، أخرجه لمدة 8 ثوانٍ. كررها 4 مرات عند الشعور بالرغبة الشديدة.",
      },
      {
        title: "تقنية HALT",
        body: "توقف واسأل نفسك: هل أنا جائع؟ غاضب؟ وحيد؟ متعب؟ كثيراً ما تكون هذه الأسباب وراء الرغبة في التعاطي.",
      },
      {
        title: "تأجيل القرار",
        body: "قل لنفسك: سأنتظر 20 دقيقة قبل أي قرار. في معظم الأحيان ستتلاشى الرغبة من تلقاء نفسها.",
      },
    ],
  },
  {
    category: "فهم الإدمان والتعافي",
    icon: "🧠",
    color: "purple",
    items: [
      {
        title: "ما هو إدمان الكوكايين؟",
        body: "الكوكايين يزيد من مستويات الدوبامين في الدماغ بشكل مفرط. مع الاستمرار، يفقد الدماغ قدرته على إنتاج الدوبامين بشكل طبيعي، مما يسبب الاعتماد.",
      },
      {
        title: "أعراض الانسحاب الطبيعية",
        body: "الاكتئاب، الإرهاق، زيادة الشهية، الأرق، تقلبات المزاج، الرغبة الشديدة. هذه أعراض مؤقتة تتحسن مع الوقت.",
      },
      {
        title: "مراحل التعافي",
        body: "الأسبوع الأول الأصعب، ثم تتحسن الأعراض تدريجياً. بعد 3 أشهر يبدأ الدماغ بالتعافي. السنة الأولى حاسمة.",
      },
    ],
  },
  {
    category: "نمط الحياة الداعم للتعافي",
    icon: "💪",
    color: "green",
    items: [
      {
        title: "الرياضة والتعافي",
        body: "ممارسة الرياضة 30 دقيقة يومياً ترفع مستوى الدوبامين الطبيعي وتقلل الرغبة في التعاطي. المشي والسباحة وركوب الدراجة مثالية.",
      },
      {
        title: "النوم والتعافي",
        body: "النوم المنتظم بين 7-9 ساعات يومياً ضروري جداً لتعافي الدماغ. حاول النوم وقت ثابت كل يوم.",
      },
      {
        title: "التغذية وإعادة البناء",
        body: "تناول البروتين والخضروات والفواكه يساعد في إعادة بناء الناقلات العصبية. تجنب الكافيين الزائد والسكريات.",
      },
    ],
  },
  {
    category: "الدعم الاجتماعي",
    icon: "🤝",
    color: "orange",
    items: [
      {
        title: "أهمية الشبكة الداعمة",
        body: "حدد 2-3 أشخاص تثق بهم يمكنك الاتصال بهم في أوقات الأزمات. العزلة أحد أكبر عوامل الانتكاسة.",
      },
      {
        title: "تجنب المحفزات",
        body: "تعرف على الأماكن والأشخاص والمشاعر التي تستفز رغبتك. ضع خطة مسبقة للتعامل مع كل محفز.",
      },
    ],
  },
];

const colorMap: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  blue: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", badge: "bg-blue-100 text-blue-600" },
  purple: { bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-700", badge: "bg-purple-100 text-purple-600" },
  green: { bg: "bg-green-50", border: "border-green-200", text: "text-green-700", badge: "bg-green-100 text-green-600" },
  orange: { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", badge: "bg-orange-100 text-orange-600" },
};

export default function PatientResources() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/patient/dashboard" className="p-1.5 rounded-lg hover:bg-blue-500">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">موارد التعافي</h1>
      </div>

      <div className="p-4 space-y-5">
        {RESOURCES.map((section) => {
          const c = colorMap[section.color] ?? colorMap.blue;
          return (
            <div key={section.category}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{section.icon}</span>
                <h2 className="text-gray-700 font-bold text-sm">{section.category}</h2>
              </div>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.title} className={`rounded-xl p-4 border ${c.bg} ${c.border}`}>
                    <h3 className={`font-bold text-sm mb-1 ${c.text}`}>{item.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Emergency */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mt-4">
          <h3 className="text-red-700 font-bold mb-2">🆘 في حالة الأزمة</h3>
          <p className="text-red-600 text-sm mb-3">
            إذا كنت تشعر بأنك ستتعاطى أو في خطر، اتصل فوراً بطبيبك المعالج.
          </p>
          <Link href="/patient/emergency">
            <button className="w-full bg-red-500 text-white rounded-lg py-3 font-bold active:bg-red-600">
              اتصال طارئ
            </button>
          </Link>
        </div>
      </div>

      <BottomNav active="resources" />
    </main>
  );
}
