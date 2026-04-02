"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getPatientByCode,
  setActivePatient,
  getActivePatientId,
  getPatients,
  seedDemoDataIfEmpty,
  type Patient,
} from "@/lib/storage";

export default function PatientLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    seedDemoDataIfEmpty();
    setMounted(true);
    // If already logged in, redirect
    const activeId = getActivePatientId();
    if (activeId) {
      const patients = getPatients();
      const p = patients.find((x) => x.id === activeId);
      if (p) {
        window.location.href = "/patient/dashboard";
      }
    }
  }, []);

  function handleDigit(d: string) {
    if (code.length < 4) {
      const next = code + d;
      setCode(next);
      setError("");
      if (next.length === 4) {
        checkCode(next);
      }
    }
  }

  function handleDelete() {
    setCode((c) => c.slice(0, -1));
    setError("");
  }

  function checkCode(c: string) {
    setLoading(true);
    setTimeout(() => {
      const patient = getPatientByCode(c);
      if (patient) {
        setActivePatient(patient.id);
        window.location.href = "/patient/dashboard";
      } else {
        setError("الرمز غير صحيح. تواصل مع طبيبك.");
        setCode("");
        setLoading(false);
      }
    }, 300);
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/" className="p-1.5 rounded-lg hover:bg-blue-500 active:bg-blue-700">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">دخول المريض</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {/* Icon */}
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-800 mb-1">أدخل رمزك الشخصي</h2>
        <p className="text-gray-500 text-sm mb-8">الرمز المؤلف من 4 أرقام الذي أعطاك إياه طبيبك</p>

        {/* Code Display */}
        <div className="flex gap-3 mb-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${
                code.length > i
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 bg-white text-gray-300"
              }`}
            >
              {code.length > i ? "●" : "○"}
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-500 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-blue-600 mb-4">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">جاري التحقق...</span>
          </div>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3 mt-4 w-64">
          {["1","2","3","4","5","6","7","8","9"].map((d) => (
            <button
              key={d}
              onClick={() => handleDigit(d)}
              disabled={loading}
              className="h-14 bg-white border border-gray-200 rounded-xl text-xl font-semibold text-gray-800 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleDigit("0")}
            disabled={loading}
            className="h-14 bg-white border border-gray-200 rounded-xl text-xl font-semibold text-gray-800 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="h-14 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 shadow-sm active:bg-gray-100 active:scale-95 transition-all disabled:opacity-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
            </svg>
          </button>
        </div>

        <p className="text-gray-400 text-xs mt-8 text-center">
          مثال للتجربة: رمز <span className="font-mono font-bold text-blue-500">1234</span>
        </p>
      </div>
    </main>
  );
}
