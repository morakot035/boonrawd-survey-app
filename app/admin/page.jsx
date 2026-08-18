'use client';

import { useEffect, useState } from 'react';
import { API_URL } from '@/lib/config';

export default function AdminPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/responses/summary`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSummary(data);
    } catch {
      setError('ไม่สามารถโหลดข้อมูลสรุปได้ กรุณาตรวจสอบว่า backend ทำงานอยู่');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch(`${API_URL}/api/responses/export`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `training-survey-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('ดาวน์โหลดไฟล์ Excel ไม่สำเร็จ');
    } finally {
      setExporting(false);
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
          <button
            onClick={handleExport}
            disabled={exporting}
            className="bg-gold hover:bg-[#a1791f] disabled:opacity-50 text-white font-semibold text-[14px] rounded-lg py-2.5 px-5 flex items-center gap-2"
          >
            {exporting ? 'กำลังสร้างไฟล์...' : 'ดาวน์โหลด Excel'}
          </button>
        </div>
      </header>

      <main className="max-w-[900px] mx-auto px-5 pb-16 pt-6">
        {loading && <p className="text-slate text-sm">กำลังโหลดข้อมูล...</p>}
        {error && <p className="text-rust text-sm">{error}</p>}

        {summary && !loading && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <StatCard label="จำนวนผู้ตอบทั้งหมด" value={summary.total} />
              <StatCard
                label="คะแนนเฉลี่ยรวม"
                value={summary.overallAverage ? summary.overallAverage.toFixed(2) : '-'}
                suffix="/ 5"
              />
              <StatCard label="จำนวนหลักสูตร" value={Object.keys(summary.byCourse || {}).length} />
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

            <div className="bg-card border border-line rounded-xl2 p-5">
              <h2 className="text-[15px] font-bold mb-4">จำนวนผู้ตอบต่อหลักสูตร</h2>
              <div className="space-y-2">
                {Object.entries(summary.byCourse || {}).map(([course, count]) => (
                  <div key={course} className="flex justify-between text-[13.5px] py-2 border-t border-dashed border-line first:border-t-0 first:pt-0">
                    <span>{course}</span>
                    <span className="font-mono font-semibold">{count}</span>
                  </div>
                ))}
                {Object.keys(summary.byCourse || {}).length === 0 && (
                  <p className="text-slate text-sm">ยังไม่มีข้อมูล</p>
                )}
              </div>
            </div>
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
