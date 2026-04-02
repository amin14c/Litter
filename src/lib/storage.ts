// ========== Types ==========

export interface DailyRecord {
  id: string;
  patientId: string;
  date: string; // ISO date string YYYY-MM-DD
  timestamp: string; // Full ISO timestamp
  // Cravings scale 0-10
  cravingLevel: number;
  // Mood scale 0-10 (0=very bad, 10=excellent)
  moodLevel: number;
  // Sleep hours
  sleepHours: number;
  // Symptoms checkboxes
  symptoms: {
    anxiety: boolean;
    insomnia: boolean;
    irritability: boolean;
    depression: boolean;
    fatigue: boolean;
    appetite_loss: boolean;
    sweating: boolean;
    headache: boolean;
  };
  // Whether patient used any substance
  relapse: boolean;
  // Free text note from patient
  note: string;
  // Emergency contact pressed
  emergencyPressed: boolean;
  // Help request (craving intervention)
  helpRequested?: boolean;
  helpStepsCompleted?: number;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  phone: string;
  startDate: string; // ISO date
  notes: string;
  targetDays: number; // treatment goal in days
  code: string; // 4-digit PIN for patient login
}

export interface DoctorNote {
  id: string;
  patientId: string;
  date: string;
  content: string;
}

// ========== Storage Keys ==========
const KEYS = {
  PATIENTS: "addiction_app_patients",
  RECORDS: "addiction_app_records",
  DOCTOR_NOTES: "addiction_app_doctor_notes",
  ACTIVE_PATIENT: "addiction_app_active_patient",
};

// ========== Helpers ==========
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota exceeded – silently fail
  }
}

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// ========== Patients ==========

export function getPatients(): Patient[] {
  return load<Patient[]>(KEYS.PATIENTS, []);
}

export function savePatient(patient: Omit<Patient, "id">): Patient {
  const patients = getPatients();
  const newPatient: Patient = { ...patient, id: uid() };
  patients.push(newPatient);
  save(KEYS.PATIENTS, patients);
  return newPatient;
}

export function updatePatient(patient: Patient): void {
  const patients = getPatients();
  const idx = patients.findIndex((p) => p.id === patient.id);
  if (idx !== -1) {
    patients[idx] = patient;
    save(KEYS.PATIENTS, patients);
  }
}

export function deletePatient(id: string): void {
  const patients = getPatients().filter((p) => p.id !== id);
  save(KEYS.PATIENTS, patients);
  // also delete records
  const records = getRecords().filter((r) => r.patientId !== id);
  save(KEYS.RECORDS, records);
}

export function getPatientByCode(code: string): Patient | null {
  return getPatients().find((p) => p.code === code) ?? null;
}

// ========== Active Patient (current patient session) ==========

export function setActivePatient(patientId: string): void {
  save(KEYS.ACTIVE_PATIENT, patientId);
}

export function getActivePatientId(): string | null {
  return load<string | null>(KEYS.ACTIVE_PATIENT, null);
}

export function clearActivePatient(): void {
  localStorage.removeItem(KEYS.ACTIVE_PATIENT);
}

// ========== Daily Records ==========

export function getRecords(): DailyRecord[] {
  return load<DailyRecord[]>(KEYS.RECORDS, []);
}

export function getRecordsByPatient(patientId: string): DailyRecord[] {
  return getRecords()
    .filter((r) => r.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getTodayRecord(patientId: string): DailyRecord | null {
  const today = todayStr();
  return (
    getRecords().find(
      (r) => r.patientId === patientId && r.date === today
    ) ?? null
  );
}

export function saveDailyRecord(
  record: Omit<DailyRecord, "id" | "timestamp">
): DailyRecord {
  const records = getRecords();
  const existing = records.findIndex(
    (r) => r.patientId === record.patientId && r.date === record.date
  );
  const full: DailyRecord = {
    ...record,
    id: existing !== -1 ? records[existing].id : uid(),
    timestamp: new Date().toISOString(),
  };
  if (existing !== -1) {
    records[existing] = full;
  } else {
    records.push(full);
  }
  save(KEYS.RECORDS, records);
  return full;
}

// ========== Statistics ==========

export interface PatientStats {
  totalDays: number;
  cleanDays: number;
  relapseDays: number;
  avgCraving: number;
  avgMood: number;
  avgSleep: number;
  streakDays: number; // current consecutive clean days
  lastRecord: DailyRecord | null;
}

export function getPatientStats(patientId: string): PatientStats {
  const records = getRecordsByPatient(patientId);
  if (records.length === 0) {
    return {
      totalDays: 0,
      cleanDays: 0,
      relapseDays: 0,
      avgCraving: 0,
      avgMood: 0,
      avgSleep: 0,
      streakDays: 0,
      lastRecord: null,
    };
  }

  const cleanDays = records.filter((r) => !r.relapse).length;
  const relapseDays = records.filter((r) => r.relapse).length;
  const avgCraving =
    records.reduce((s, r) => s + r.cravingLevel, 0) / records.length;
  const avgMood =
    records.reduce((s, r) => s + r.moodLevel, 0) / records.length;
  const avgSleep =
    records.reduce((s, r) => s + r.sleepHours, 0) / records.length;

  // Calculate current clean streak (most recent consecutive days without relapse)
  // Records are sorted descending by date
  let streakDays = 0;
  for (const r of records) {
    if (!r.relapse) streakDays++;
    else break;
  }

  return {
    totalDays: records.length,
    cleanDays,
    relapseDays,
    avgCraving: Math.round(avgCraving * 10) / 10,
    avgMood: Math.round(avgMood * 10) / 10,
    avgSleep: Math.round(avgSleep * 10) / 10,
    streakDays,
    lastRecord: records[0] ?? null,
  };
}

// ========== Doctor Notes ==========

export function getDoctorNotes(patientId: string): DoctorNote[] {
  return load<DoctorNote[]>(KEYS.DOCTOR_NOTES, [])
    .filter((n) => n.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function saveDoctorNote(
  note: Omit<DoctorNote, "id" | "date">
): DoctorNote {
  const notes = load<DoctorNote[]>(KEYS.DOCTOR_NOTES, []);
  const full: DoctorNote = {
    ...note,
    id: uid(),
    date: new Date().toISOString(),
  };
  notes.push(full);
  save(KEYS.DOCTOR_NOTES, notes);
  return full;
}

export function deleteDoctorNote(id: string): void {
  const notes = load<DoctorNote[]>(KEYS.DOCTOR_NOTES, []).filter(
    (n) => n.id !== id
  );
  save(KEYS.DOCTOR_NOTES, notes);
}

// ========== Seed demo data for first launch ==========

export function seedDemoDataIfEmpty(): void {
  const patients = getPatients();
  if (patients.length > 0) return;

  const p1 = savePatient({
    name: "أحمد بن علي",
    age: 32,
    phone: "0555-123-456",
    startDate: new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10),
    notes: "حالة متوسطة الخطورة. يتلقى العلاج الدوائي ويحضر الجلسات.",
    targetDays: 90,
    code: "1234",
  });

  const p2 = savePatient({
    name: "سارة محمد",
    age: 27,
    phone: "0555-789-012",
    startDate: new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
    notes: "مرحلة مبكرة من العلاج. تشعر بالقلق الشديد.",
    targetDays: 90,
    code: "5678",
  });

  // Generate records for p1 (last 14 days)
  for (let i = 13; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    saveDailyRecord({
      patientId: p1.id,
      date,
      cravingLevel: Math.max(0, 8 - Math.floor(i / 2) + Math.round(Math.random() * 2 - 1)),
      moodLevel: Math.min(10, 3 + Math.floor(i / 3) + Math.round(Math.random() * 2)),
      sleepHours: 4 + Math.round(Math.random() * 4),
      symptoms: {
        anxiety: i > 8,
        insomnia: i > 6,
        irritability: i > 10,
        depression: i > 9,
        fatigue: i > 5,
        appetite_loss: i > 7,
        sweating: i > 11,
        headache: i > 8,
      },
      relapse: false,
      note: i === 0 ? "أشعر بتحسن تدريجي" : "",
      emergencyPressed: false,
    });
  }

  // Generate records for p2 (last 7 days)
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    saveDailyRecord({
      patientId: p2.id,
      date,
      cravingLevel: 9 - i,
      moodLevel: 2 + i,
      sleepHours: 3 + i,
      symptoms: {
        anxiety: true,
        insomnia: i > 2,
        irritability: i > 3,
        depression: i > 4,
        fatigue: true,
        appetite_loss: i > 1,
        sweating: i > 4,
        headache: i > 3,
      },
      relapse: i === 5,
      note: "",
      emergencyPressed: false,
    });
  }
}
