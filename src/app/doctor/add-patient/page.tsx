"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { savePatient } from "@/lib/storage";

export default function AddPatient() {
  const [form, setForm] = useState({
    name: "",
    age: "",
    phone: "",
    startDate: new Date().toISOString().slice(0, 10),
    notes: "",
    targetDays: "90",
    code: "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("doctor_auth") !== "true") {
      window.location.href = "/doctor";
      return;
    }
    // Generate random 4-digit code
    setForm((f) => ({ ...f, code: String(Math.floor(1000 + Math.random() * 9000)) }));
    setMounted(true);
  }, []);

  function handleSave() {
    if (!form.name.trim() || !form.age || !form.code) return;
    setSaving(true);
    setTimeout(() => {
      savePatient({
        name: form.name.trim(),
        age: Number(form.age),
        phone: form.phone.trim(),
        startDate: form.startDate,
        notes: form.notes.trim(),
        targetDays: Number(form.targetDays) || 90,
        code: form.code.trim(),
      });
      setSaving(false);
      setSaved(true);
    }, 300);
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-green-700 text-white px-4 py-4 flex items-center gap-3">
        <Link href="/doctor/dashboard" className="p-1.5 rounded-lg hover:bg-green-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-lg font-bold">إضافة مريض جديد</h1>
      </div>

      {saved ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">تم إضافة المريض</h2>
          <p className="text-gray-500 mb-2">اسم المريض: <strong>{form.name}</strong></p>
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 w-full">
            <p className="text-green-700 font-bold mb-1">رمز المريض للدخول:</p>
            <p className="text-4xl font-mono font-bold text-green-800 tracking-widest">{form.code}</p>
            <p className="text-green-600 text-xs mt-2">احتفظ بهذا الرمز وأعطه للمريض</p>
          </div>
          <Link href="/doctor/dashboard" className="w-full">
            <button className="w-full bg-green-700 text-white rounded-xl py-4 font-bold active:bg-green-800">
              العودة للقائمة
            </button>
          </Link>
        </div>
      ) : (
        <div className="flex-1 p-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-4">
            <Field
              label="الاسم الكامل *"
              value={form.name}
              onChange={(v) => setForm((f) => ({ ...f, name: v }))}
              placeholder="محمد أحمد"
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="العمر *"
                value={form.age}
                onChange={(v) => setForm((f) => ({ ...f, age: v }))}
                placeholder="30"
                type="number"
              />
              <Field
                label="رقم الهاتف"
                value={form.phone}
                onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                placeholder="0555-000-000"
                type="tel"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="تاريخ بدء العلاج"
                value={form.startDate}
                onChange={(v) => setForm((f) => ({ ...f, startDate: v }))}
                type="date"
              />
              <Field
                label="هدف العلاج (أيام)"
                value={form.targetDays}
                onChange={(v) => setForm((f) => ({ ...f, targetDays: v }))}
                placeholder="90"
                type="number"
              />
            </div>
            <div>
              <label className="text-gray-600 text-sm font-medium block mb-1.5">رمز الدخول (4 أرقام) *</label>
              <div className="flex gap-2">
                <input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.slice(0, 4) }))}
                  maxLength={4}
                  className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-center text-2xl font-mono font-bold text-gray-800 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 tracking-widest"
                  dir="ltr"
                />
                <button
                  onClick={() => setForm((f) => ({ ...f, code: String(Math.floor(1000 + Math.random() * 9000)) }))}
                  className="px-3 py-2.5 bg-gray-100 rounded-xl text-gray-600 text-sm hover:bg-gray-200 active:bg-gray-300"
                >
                  توليد
                </button>
              </div>
            </div>
            <div>
              <label className="text-gray-600 text-sm font-medium block mb-1.5">ملاحظات سريرية</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="اكتب ملاحظاتك السريرية..."
                rows={3}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-gray-800 text-sm resize-none focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
                dir="rtl"
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving || !form.name.trim() || !form.age || !form.code}
            className="w-full mt-4 bg-green-700 text-white rounded-xl py-4 font-bold text-lg active:bg-green-800 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                حفظ...
              </>
            ) : "إضافة المريض"}
          </button>
        </div>
      )}
    </main>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className="text-gray-600 text-sm font-medium block mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-gray-800 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500"
        dir="rtl"
      />
    </div>
  );
}
