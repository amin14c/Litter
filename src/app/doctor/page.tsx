"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { seedDemoDataIfEmpty } from "@/lib/storage";

// Simple doctor PIN - in a real app this would be proper auth
const DOCTOR_PIN = "0000";

export default function DoctorLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    seedDemoDataIfEmpty();
    setMounted(true);
    if (sessionStorage.getItem("doctor_auth") === "true") {
      window.location.href = "/doctor/dashboard";
    }
  }, []);

  function handleDigit(d: string) {
    if (code.length < 4) {
      const next = code + d;
      setCode(next);
      setError("");
      if (next.length === 4) checkCode(next);
    }
  }

  function handleDelete() {
    setCode((c) => c.slice(0, -1));
    setError("");
  }

  function checkCode(c: string) {
    setLoading(true);
    setTimeout(() => {
      if (c === DOCTOR_PIN) {
        sessionStorage.setItem("doctor_auth", "true");
        window.location.href = "/doctor/dashboard";
      } else {
        setError("رمز الطبيب غير صحيح");
        setCode("");
        setLoading(false);
      }
    }, 300);
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-50 to-white flex flex-col">
      <div className="bg-green-700 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/" className="p-1.5 rounded-lg hover:bg-green-600 active:bg-green-800">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">دخول الطبيب المعالج</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 3h6m-6 4h6m-6 4h4" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-1">رمز الطبيب</h2>
        <p className="text-gray-500 text-sm mb-8">أدخل رمز الدخول الخاص بك</p>

        <div className="flex gap-3 mb-3">
          {[0,1,2,3].map((i) => (
            <div key={i} className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${
              code.length > i ? "border-green-500 bg-green-50 text-green-700" : "border-gray-300 bg-white text-gray-300"
            }`}>
              {code.length > i ? "●" : "○"}
            </div>
          ))}
        </div>

        {error && <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
        {loading && (
          <div className="flex items-center gap-2 text-green-700 mb-4">
            <div className="w-4 h-4 border-2 border-green-700 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">جاري التحقق...</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mt-4 w-64">
          {["1","2","3","4","5","6","7","8","9"].map((d) => (
            <button key={d} onClick={() => handleDigit(d)} disabled={loading}
              className="h-14 bg-white border border-gray-200 rounded-xl text-xl font-semibold text-gray-800 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50">
              {d}
            </button>
          ))}
          <div />
          <button onClick={() => handleDigit("0")} disabled={loading}
            className="h-14 bg-white border border-gray-200 rounded-xl text-xl font-semibold text-gray-800 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50">
            0
          </button>
          <button onClick={handleDelete} disabled={loading}
            className="h-14 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
            </svg>
          </button>
        </div>

        <p className="text-gray-400 text-xs mt-8 text-center">
          رمز الطبيب للتجربة: <span className="font-mono font-bold text-green-600">0000</span>
        </p>
      </div>
    </main>
  );
}
