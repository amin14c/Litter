"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex flex-col items-center justify-center p-6">
      {/* Logo & Title */}
      <div className="text-center mb-10 fade-in">
        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-white/30 backdrop-blur">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-12 h-12 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">برنامج العلاج</h1>
        <p className="text-blue-200 text-sm leading-relaxed max-w-xs">
          مساعد متخصص لدعم علاج إدمان الكوكايين
          <br />
          بإشراف طبيب نفسي مختص
        </p>
      </div>

      {/* Role Selection */}
      <div className="w-full max-w-sm space-y-4 fade-in">
        <p className="text-blue-200 text-center text-sm font-medium mb-6 uppercase tracking-wide">
          اختر نوع الدخول
        </p>

        {/* Patient */}
        <Link href="/patient" className="block">
          <div className="bg-white rounded-2xl p-5 flex items-center gap-4 shadow-xl active:scale-95 transition-transform cursor-pointer">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-800">واجهة المريض</h2>
              <p className="text-gray-500 text-sm mt-0.5">
                تسجيل حالتك اليومية ومتابعة تقدمك
              </p>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-400 rotate-180"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </Link>

        {/* Doctor */}
        <Link href="/doctor" className="block">
          <div className="bg-white rounded-2xl p-5 flex items-center gap-4 shadow-xl active:scale-95 transition-transform cursor-pointer">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-7 h-7 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-800">
                واجهة الطبيب المعالج
              </h2>
              <p className="text-gray-500 text-sm mt-0.5">
                متابعة المرضى وتحليل البيانات السريرية
              </p>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5 text-gray-400 rotate-180"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </Link>
      </div>

      {/* Footer notice */}
      <p className="text-blue-300/60 text-xs text-center mt-10 max-w-xs leading-relaxed">
        هذا التطبيق مخصص للاستخدام الطبي المحدود داخل العيادة فقط. البيانات
        محفوظة محلياً على الجهاز.
      </p>
    </main>
  );
}
