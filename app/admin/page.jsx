'use client';

import { useEffect, useState } from 'react';
import { API_URL } from '@/lib/config';

export default function AdminPage() {
  const [courses, setCourses] = useState([]); // [{ courseName, count }]
  const [selectedCourse, setSelectedCourse] = useState(''); // '' = ทั้งหมด (รวมทุกหลักสูตร)
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportingKey, setExportingKey] = useState(''); // '' | 'current' | 'by-course'

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchSummary(selectedCourse);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/api/responses/courses`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setCourses(data);
    } catch {
      // ไม่ critical — dropdown จะแสดงแค่ตัวเลือก "ทั้งหมด" ถ้าดึงไม่สำเร็จ
    }
  };

  const fetchSummary = async (courseName) => {
    setLoading(true);
    setError('');
    try {
      const url = courseName
        ? `${API_URL}/api/responses/summary?courseName=${encodeURIComponent(courseName)}`
        : `${API_URL}/api/responses/summary`;
      const res = await fetch(url);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSummary(data);
    } catch {
      setError('ไม่สามารถโหลดข้อมูลสรุปได้ กรุณาตรวจสอบว่า backend ทำงานอยู่');
    } finally {
      setLoading(false);
    }
  };

  const downloadBlob = async (url, filename) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error();
    const blob = await res.blob();
    const objUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(objUrl);
  };

  // ดาวน์โหลด Excel ของหลักสูตรที่เลือกอยู่ตอนนี้ (หรือรวมทุกหลักสูตรถ้าเลือก "ทั้งหมด")
  const handleExportCurrent = async () => {
    setExportingKey('current');
    try {
      const url = selectedCourse
        ? `${API_URL}/api/responses/export?courseName=${encodeURIComponent(selectedCourse)}`
        : `${API_URL}/api/responses/export`;
      const filename = selectedCourse
        ? `training-survey-${selectedCourse}-${Date.now()}.xlsx`
        : `training-survey-all-${Date.now()}.xlsx`;
      await downloadBlob(url, filename);
    } catch {
      setError('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ');
    } finally {
      setExportingKey('');
    }
  };

  // ดาวน์โหลด Excel ไฟล์เดียวที่แยกทุกหลักสูตรเป็นคนละ sheet
  const handleExportByCourse = async () => {
    setExportingKey('by-course');
    try {
      await downloadBlob(
        `${API_URL}/api/responses/export-by-course`,
        `training-survey-by-course-${Date.now()}.xlsx`
      );
    } catch {
      setError('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ');
    } finally {
      setExportingKey('');
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-ink text-[#EFEDE6] py-7 px-5">
        <div className="max-w-[900px] mx-auto flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[.14em] uppercase text-gold mb-2">
              ADMIN · สรุปผลการประเมิน
            </p>
            <h1 className="text-[22px] font-bold">สรุปผลแบบประเมินความพึงพอใจ</h1>
          </div>
        </div>
      </header>

      <main className="max-w-[900px] mx-auto px-5 pb-16 pt-6">
        {/* ตัวเลือกหลักสูตร + ปุ่ม export */}
        <div className="bg-card border border-line rounded-xl2 p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
            <div className="flex-1">
              <label className="block text-[13.5px] font-semibold mb-1.5">
                เลือกหลักสูตรที่ต้องการดูผลวิเคราะห์
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              >
                <option value="">ทั้งหมด (รวมทุกหลักสูตร)</option>
                {courses.map((c) => (
                  <option key={c.courseName} value={c.courseName}>
                    {c.courseName} ({c.count} คน)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleExportCurrent}
                disabled={exportingKey !== ''}
                className="bg-gold hover:bg-[#a1791f] disabled:opacity-50 text-white font-semibold text-[14px] rounded-lg py-2.5 px-5 whitespace-nowrap"
              >
                {exportingKey === 'current'
                  ? 'กำลังสร้างไฟล์...'
                  : selectedCourse
                  ? 'ดาวน์โหลด Excel หลักสูตรนี้'
                  : 'ดาวน์โหลด Excel ทั้งหมด'}
              </button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-dashed border-line flex items-center justify-between flex-wrap gap-2">
            <p className="text-[12.5px] text-slate">
              หรือดาวน์โหลดไฟล์เดียวที่แยกทุกหลักสูตรเป็นคนละ sheet ในตัว (เผื่อกรณีอยากดูรวมแต่แยกวิเคราะห์)
            </p>
            <button
              onClick={handleExportByCourse}
              disabled={exportingKey !== ''}
              className="border border-line text-slate hover:border-ink hover:text-ink disabled:opacity-50 font-semibold text-[13px] rounded-lg py-2 px-4 whitespace-nowrap"
            >
              {exportingKey === 'by-course' ? 'กำลังสร้างไฟล์...' : 'ดาวน์โหลด Excel แยกทุกหลักสูตร (ไฟล์เดียว)'}
            </button>
          </div>
        </div>

        {loading && <p className="text-slate text-sm">กำลังโหลดข้อมูล...</p>}
        {error && <p className="text-rust text-sm mb-4">{error}</p>}

        {summary && !loading && (
          <>
            {selectedCourse && (
              <div className="mb-4">
                <span className="inline-block text-[12px] font-semibold text-gold bg-goldsoft rounded-full px-3 py-1">
                  กำลังดูเฉพาะหลักสูตร: {selectedCourse}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <StatCard label="จำนวนผู้ตอบ" value={summary.total} />
              <StatCard
                label="คะแนนเฉลี่ยรวม"
                value={summary.overallAverage ? summary.overallAverage.toFixed(2) : '-'}
                suffix="/ 5"
              />
              {!selectedCourse && (
                <StatCard label="จำนวนหลักสูตร" value={Object.keys(summary.byCourse || {}).length} />
              )}
            </div>

            <div className="bg-card border border-line rounded-xl2 p-5 mb-4">
              <h2 className="text-[15px] font-bold mb-4">คะแนนเฉลี่ยรายข้อ</h2>
              <div className="space-y-3">
                {Object.entries(summary.averages || {}).map(([key, item]) => (
                  <div key={key}>
                    <div className="flex justify-between text-[13.5px] mb-1">
                      <span>{item.label}</span>
                      <span className="font-mono font-semibold text-ink">
                        {item.average.toFixed(2)} <span className="text-slate font-normal">({item.count})</span>
                      </span>
                    </div>
                    <div className="h-2 bg-[#F1EEE6] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gold rounded-full"
                        style={{ width: `${(item.average / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {!selectedCourse && (
              <div className="bg-card border border-line rounded-xl2 p-5">
                <h2 className="text-[15px] font-bold mb-4">จำนวนผู้ตอบต่อหลักสูตร</h2>
                <div className="space-y-2">
                  {Object.entries(summary.byCourse || {}).map(([course, count]) => (
                    <button
                      key={course}
                      onClick={() => setSelectedCourse(course)}
                      className="w-full flex justify-between text-[13.5px] py-2 border-t border-dashed border-line first:border-t-0 first:pt-0 text-left hover:text-gold transition-colors"
                    >
                      <span>{course}</span>
                      <span className="font-mono font-semibold">{count}</span>
                    </button>
                  ))}
                  {Object.keys(summary.byCourse || {}).length === 0 && (
                    <p className="text-slate text-sm">ยังไม่มีข้อมูล</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, suffix }) {
  return (
    <div className="bg-card border border-line rounded-xl2 p-4">
      <p className="text-[11.5px] text-slate mb-1">{label}</p>
      <p className="text-2xl font-bold text-ink">
        {value} {suffix && <span className="text-sm text-slate font-normal">{suffix}</span>}
      </p>
    </div>
  );
}
