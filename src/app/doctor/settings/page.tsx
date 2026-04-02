"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPatients, getRecords, seedDemoDataIfEmpty } from "@/lib/storage";
import { DoctorBottomNav } from "../dashboard/page";

export default function DoctorSettings() {
  const [mounted, setMounted] = useState(false);
  const [patientCount, setPatientCount] = useState(0);
  const [recordCount, setRecordCount] = useState(0);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("doctor_auth") !== "true") {
      window.location.href = "/doctor";
      return;
    }
    setPatientCount(getPatients().length);
    setRecordCount(getRecords().length);
    setMounted(true);
  }, []);

  function handleClearData() {
    if (!confirm("هل أنت متأكد من مسح جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه.")) return;
    localStorage.removeItem("addiction_app_patients");
    localStorage.removeItem("addiction_app_records");
    localStorage.removeItem("addiction_app_doctor_notes");
    localStorage.removeItem("addiction_app_active_patient");
    setPatientCount(0);
    setRecordCount(0);
    setCleared(true);
  }

  function handleReloadDemo() {
    localStorage.removeItem("addiction_app_patients");
    localStorage.removeItem("addiction_app_records");
    localStorage.removeItem("addiction_app_doctor_notes");
    seedDemoDataIfEmpty();
    setPatientCount(getPatients().length);
    setRecordCount(getRecords().length);
    setCleared(false);
  }

  function handleLogout() {
    sessionStorage.removeItem("doctor_auth");
    window.location.href = "/doctor";
  }

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col pb-20">
      <div className="bg-green-700 text-white px-4 py-4">
        <h1 className="text-lg font-bold">الإعدادات</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* App Info */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3">معلومات التطبيق</h3>
          <div className="space-y-2">
            <InfoRow label="اسم التطبيق" value="مساعد علاج الإدمان" />
            <InfoRow label="الإصدار" value="1.0.0" />
            <InfoRow label="عدد المرضى" value={String(patientCount)} />
            <InfoRow label="إجمالي السجلات" value={String(recordCount)} />
            <InfoRow label="نوع التخزين" value="محلي على الجهاز" />
          </div>
        </div>

        {/* About */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-2">حول التطبيق</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            تطبيق متخصص لدعم علاج إدمان الكوكايين ضمن برنامج العبادة النفسية. يتيح للمريض تسجيل حالته اليومية ومتابعة تقدمه، وللطبيب المعالج مراقبة مرضاه وتحليل البيانات السريرية.
          </p>
          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <p className="text-blue-700 text-xs font-medium">ملاحظة أمنية</p>
            <p className="text-blue-600 text-xs mt-1">
              جميع البيانات محفوظة محلياً على الجهاز فقط ولا تُرسل لأي خادم خارجي.
            </p>
          </div>
        </div>

        {/* Quick Access */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3">وصول سريع</h3>
          <div className="space-y-2">
            <Link href="/doctor/add-patient">
              <button className="w-full text-right py-3 px-4 rounded-lg hover:bg-gray-50 active:bg-gray-100 flex items-center justify-between">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-gray-700 text-sm">إضافة مريض جديد</span>
              </button>
            </Link>
            <Link href="/doctor/stats">
              <button className="w-full text-right py-3 px-4 rounded-lg hover:bg-gray-50 active:bg-gray-100 flex items-center justify-between">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span className="text-gray-700 text-sm">عرض الإحصائيات</span>
              </button>
            </Link>
          </div>
        </div>

        {/* Demo Data */}
        <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-700 mb-3">بيانات تجريبية</h3>
          <button
            onClick={handleReloadDemo}
            className="w-full border border-blue-300 text-blue-700 rounded-lg py-3 text-sm font-medium active:bg-blue-50"
          >
            إعادة تحميل البيانات التجريبية
          </button>
        </div>

        {/* Danger Zone */}
        <div className="border border-red-200 rounded-xl p-4 space-y-3">
          <h3 className="font-bold text-red-600 mb-2 text-sm">منطقة الخطر</h3>
          {cleared ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
              <p className="text-green-700 text-sm">تم مسح جميع البيانات</p>
            </div>
          ) : (
            <button
              onClick={handleClearData}
              className="w-full border border-red-300 text-red-600 rounded-lg py-3 text-sm font-medium active:bg-red-50"
            >
              مسح جميع البيانات
            </button>
          )}
          <button
            onClick={handleLogout}
            className="w-full bg-gray-100 text-gray-700 rounded-lg py-3 text-sm font-medium active:bg-gray-200"
          >
            تسجيل خروج الطبيب
          </button>
        </div>
      </div>

      <DoctorBottomNav active="settings" />
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-gray-700 text-sm">{value}</span>
      <span className="text-gray-400 text-xs">{label}</span>
    </div>
  );
}
