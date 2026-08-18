'use client';

import { useState } from 'react';
import Swal from 'sweetalert2';
import {
  COURSES,
  DEPARTMENTS,
  POSITIONS,
  CATEGORIES,
  RATING_KEYS,
  SCALE,
  APPLY_LEVELS,
} from '@/lib/surveyData';
import { API_URL } from '@/lib/config';

const initialText = {
  courseName: '',
  department: '',
  deptOther: '',
  position: '',
  posOther: '',
  applyLevel: '',
  usefulTopic: '',
  applyPlan: '',
  impressed: '',
  improve: '',
  futureTopic: '',
  suggestion: '',
};

function Chip({ name, value, label, sub, checked, onChange }) {
  const id = `${name}_${value}`;
  return (
    <div className="flex-1 min-w-[64px] sm:min-w-[76px]">
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="chip-input"
      />
      <label
        htmlFor={id}
        className="flex flex-col items-center gap-1 border border-line rounded-lg py-2.5 px-1 cursor-pointer text-[10.5px] text-slate text-center leading-tight bg-[#FCFBF8] transition-colors hover:border-ink"
      >
        <span className="chip-num font-mono font-semibold text-[15px] text-ink">{value}</span>
        <span>{sub}</span>
      </label>
    </div>
  );
}

export default function SurveyPage() {
  const [form, setForm] = useState(initialText);
  const [ratings, setRatings] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setRating = (key, value) => setRatings((r) => ({ ...r, [key]: value }));

  const resetForm = () => {
    setForm(initialText);
    setRatings({});
    setError('');
    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const missingRatings = RATING_KEYS.filter((k) => !ratings[k]);
    const deptMissing = !form.department || (form.department === 'อื่นๆ' && !form.deptOther.trim());
    const posMissing = !form.position || (form.position === 'อื่นๆ' && !form.posOther.trim());

    // รวบรวมรายการหัวข้อที่ยังกรอก/เลือกไม่ครบ เพื่อแจ้งเตือนให้ชัดเจน
    const missingList = [];
    if (!form.courseName) missingList.push('ชื่อหลักสูตร');
    if (deptMissing) missingList.push('แผนก / ส่วน');
    if (posMissing) missingList.push('ตำแหน่ง / ลักษณะงาน');
    if (missingRatings.length) missingList.push(`คะแนนความพึงพอใจ (ยังขาด ${missingRatings.length} ข้อ)`);
    if (!form.applyLevel) missingList.push('ระดับการนำไปประยุกต์ใช้ (ข้อ 16)');
    if (!form.usefulTopic.trim()) missingList.push('หัวข้อที่มีประโยชน์ที่สุด (ข้อ 17)');
    if (!form.applyPlan.trim()) missingList.push('แนวทางการนำไปประยุกต์ใช้ (ข้อ 18)');

    if (missingList.length) {
      setError('กรุณาระบุชื่อหลักสูตร ตำแหน่ง และให้คะแนนหัวข้อการประเมินให้ครบทุกข้อ');

      await Swal.fire({
        icon: 'warning',
        title: 'กรอกข้อมูลไม่ครบถ้วน',
        html: `
          <p style="text-align:left;color:#55617A;font-size:14px;margin-bottom:8px;">
            กรุณากรอก/เลือกหัวข้อต่อไปนี้ให้ครบก่อนส่งแบบประเมิน:
          </p>
          <ul style="text-align:left;color:#1C2B44;font-size:14px;padding-left:20px;margin:0;line-height:1.7;">
            ${missingList.map((m) => `<li>${m}</li>`).join('')}
          </ul>
        `,
        confirmButtonText: 'กลับไปกรอกต่อ',
        confirmButtonColor: '#1C2B44',
        iconColor: '#B8862E',
        background: '#FFFFFF',
        customClass: { popup: 'font-kanit rounded-2xl' },
      });

      // เลื่อนหน้าจอขึ้นไปด้านบนสุด เพื่อให้เริ่มกรอกใหม่ได้ง่าย
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        courseName: form.courseName,
        trainingDate: new Date().toISOString().slice(0, 10),
        department: form.department === 'อื่นๆ' ? form.deptOther.trim() : form.department,
        position: form.position === 'อื่นๆ' ? form.posOther.trim() : form.position,
        ratings,
        applyLevel: form.applyLevel,
        usefulTopic: form.usefulTopic.trim(),
        applyPlan: form.applyPlan.trim(),
        impressed: form.impressed.trim(),
        improve: form.improve.trim(),
        futureTopic: form.futureTopic.trim(),
        suggestion: form.suggestion.trim(),
      };

      const res = await fetch(`${API_URL}/api/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('บันทึกไม่สำเร็จ');
      setSubmitted(true);

      await Swal.fire({
        icon: 'success',
        title: 'ส่งแบบประเมินสำเร็จ',
        text: 'ขอบคุณสำหรับความคิดเห็นของท่าน',
        confirmButtonText: 'ตกลง',
        confirmButtonColor: '#1C2B44',
        iconColor: '#4B7A63',
        background: '#FFFFFF',
        customClass: { popup: 'font-kanit rounded-2xl' },
        timer: 2500,
        timerProgressBar: true,
      });
    } catch (err) {
      setError('เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง');
      await Swal.fire({
        icon: 'error',
        title: 'บันทึกข้อมูลไม่สำเร็จ',
        text: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล กรุณาลองใหม่อีกครั้ง',
        confirmButtonText: 'ปิด',
        confirmButtonColor: '#1C2B44',
        iconColor: '#A8543A',
        background: '#FFFFFF',
        customClass: { popup: 'font-kanit rounded-2xl' },
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-5">
        <div className="max-w-[520px] w-full bg-card border border-line rounded-xl2 text-center py-16 px-6">
          <div className="w-14 h-14 rounded-full bg-sagesoft flex items-center justify-center mx-auto mb-4">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4B7A63" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-lg font-bold mb-2">ขอบคุณสำหรับความคิดเห็นและข้อเสนอแนะของท่าน</h2>
          <p className="text-slate text-sm mb-6">คำตอบจะถูกนำไปใช้ในการวางแผนและปรับปรุงการจัดอบรมครั้งต่อไป</p>
          <button
            onClick={resetForm}
            className="border border-line text-slate hover:border-ink hover:text-ink font-semibold text-[13.5px] rounded-lg py-2.5 px-4"
          >
            ส่งแบบประเมินอีกครั้ง
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-ink text-[#EFEDE6] py-7 px-5">
        <div className="max-w-[780px] mx-auto">
          <p className="font-mono text-[11px] tracking-[.14em] uppercase text-gold mb-2">
            TRAINING EVALUATION · หลังการอบรม
          </p>
          <h1 className="text-[22px] font-bold leading-snug mb-1">แบบประเมินความพึงพอใจหลังการอบรม</h1>
          <p className="text-[#B9C0D2] text-[13.5px]">
            Training Satisfaction Evaluation Form — กรุณาตอบตามความเป็นจริง คำตอบของท่านจะถูกนำไปใช้วางแผนและปรับปรุงการจัดอบรมครั้งต่อไป
          </p>
        </div>
      </header>

      <main className="max-w-[780px] mx-auto px-5 pb-16 pt-6">
        <form onSubmit={handleSubmit}>
          {/* ส่วนที่ 1 */}
          <SectionHead num="ส่วนที่ 1" title="ข้อมูลทั่วไป" first />
          <div className="bg-card border border-line rounded-xl2 p-5 mb-4 space-y-4">
            <Field label="ชื่อหลักสูตร">
              <select
                value={form.courseName}
                onChange={(e) => setField('courseName', e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              >
                <option value="" disabled>เลือกหลักสูตร</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>

            <Field label="แผนก / ส่วน">
              <select
                value={form.department}
                onChange={(e) => setField('department', e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              >
                <option value="" disabled>เลือกแผนก/ส่วน</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {form.department === 'อื่นๆ' && (
                <input
                  type="text"
                  placeholder="ระบุแผนก/ส่วน"
                  value={form.deptOther}
                  onChange={(e) => setField('deptOther', e.target.value)}
                  className="mt-2 w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
                />
              )}
            </Field>

            <Field label="ตำแหน่ง / ลักษณะงาน">
              <select
                value={form.position}
                onChange={(e) => setField('position', e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              >
                <option value="" disabled>เลือกตำแหน่ง</option>
                {POSITIONS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {form.position === 'อื่นๆ' && (
                <input
                  type="text"
                  placeholder="ระบุตำแหน่ง"
                  value={form.posOther}
                  onChange={(e) => setField('posOther', e.target.value)}
                  className="mt-2 w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
                />
              )}
            </Field>
          </div>

          {/* ส่วนที่ 2 */}
          <SectionHead num="ส่วนที่ 2" title="การประเมินความพึงพอใจ" />
          <div className="bg-card border border-line rounded-xl2 p-5 mb-4">
            <p className="text-[11.5px] text-slate mb-4">
              <b>ระดับคะแนน</b> — 5 = เห็นด้วยมากที่สุด, 4 = เห็นด้วยมาก, 3 = ปานกลาง, 2 = เห็นด้วยน้อย, 1 = เห็นด้วยน้อยที่สุด
            </p>

            {CATEGORIES.map((cat) => (
              <div key={cat.key} className="mb-1.5">
                <p className="text-[12.5px] font-bold uppercase tracking-wide text-slate mb-1 pb-2 border-b border-line">
                  {cat.label}
                </p>
                {cat.items.map((item, idx) => (
                  <div
                    key={item.key}
                    className={`py-4 ${idx !== 0 ? 'border-t border-dashed border-line' : ''}`}
                  >
                    <p className="font-semibold text-sm mb-2.5">{item.label}</p>
                    <div className="flex gap-1.5 flex-wrap">
                      {SCALE.map((s) => (
                        <Chip
                          key={s.v}
                          name={`rate_${item.key}`}
                          value={s.v}
                          sub={s.t}
                          checked={ratings[item.key] === s.v}
                          onChange={() => setRating(item.key, s.v)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* ส่วนที่ 3 */}
          <SectionHead num="ส่วนที่ 3" title="การนำไปประยุกต์ใช้" />
          <div className="bg-card border border-line rounded-xl2 p-5 mb-4 space-y-4">
            <div>
              <p className="font-semibold text-sm mb-2.5">
                16. ท่านคาดว่าจะสามารถนำความรู้จากการอบรมไปประยุกต์ใช้ในการทำงานได้ในระดับใด?
              </p>
              <div className="flex gap-1.5 flex-wrap">
                {APPLY_LEVELS.map((t, idx) => {
                  const v = 5 - idx;
                  return (
                    <Chip
                      key={t}
                      name="applyLevel"
                      value={v}
                      sub={t}
                      checked={form.applyLevel === t}
                      onChange={() => setField('applyLevel', t)}
                    />
                  );
                })}
              </div>
            </div>

            <Field label="17. หัวข้อหรือความรู้ใดจากการอบรมที่ท่านคิดว่ามีประโยชน์ต่อการทำงานมากที่สุด">
              <input
                type="text"
                placeholder="ระบุหัวข้อ"
                value={form.usefulTopic}
                onChange={(e) => setField('usefulTopic', e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>

            <Field label="18. ท่านมีแนวทางที่จะนำความรู้จากการอบรมไปประยุกต์ใช้กับงานอย่างไร">
              <textarea
                placeholder="อธิบายแนวทาง..."
                value={form.applyPlan}
                onChange={(e) => setField('applyPlan', e.target.value)}
                className="w-full min-h-[66px] text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>
          </div>

          {/* ส่วนที่ 4 */}
          <SectionHead num="ส่วนที่ 4" title="ข้อเสนอแนะ" optionalNote="ไม่บังคับกรอก" />
          <div className="bg-card border border-line rounded-xl2 p-5 mb-4 space-y-4">
            <Field label="19. สิ่งที่ท่านประทับใจในการอบรมครั้งนี้" optional>
              <textarea
                value={form.impressed}
                onChange={(e) => setField('impressed', e.target.value)}
                className="w-full min-h-[66px] text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>
            <Field label="20. สิ่งที่ควรปรับปรุงในการจัดอบรมครั้งต่อไป" optional>
              <textarea
                value={form.improve}
                onChange={(e) => setField('improve', e.target.value)}
                className="w-full min-h-[66px] text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>
            <Field label="21. หัวข้อที่ต้องการให้จัดอบรมเพิ่มเติมในอนาคต" optional>
              <input
                type="text"
                value={form.futureTopic}
                onChange={(e) => setField('futureTopic', e.target.value)}
                className="w-full text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>
            <Field label="22. ข้อเสนอแนะเพิ่มเติม" optional>
              <textarea
                value={form.suggestion}
                onChange={(e) => setField('suggestion', e.target.value)}
                className="w-full min-h-[66px] text-[14.5px] px-3 py-2.5 border border-line rounded-lg bg-[#FCFBF8] focus:outline-gold"
              />
            </Field>
          </div>

          {error && <p className="text-rust text-[13px] mt-2">{error}</p>}

          <div className="flex justify-end mt-4">
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink hover:bg-[#132038] disabled:opacity-50 text-white font-semibold text-[15px] rounded-lg py-3 px-7"
            >
              {submitting ? 'กำลังบันทึก...' : 'ส่งแบบประเมิน'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

function SectionHead({ num, title, first, optionalNote }) {
  return (
    <div className={`flex items-baseline gap-2.5 flex-wrap ${first ? 'mt-0 mb-3' : 'mt-7 mb-3'}`}>
      <span className="font-mono text-[12px] text-gold font-semibold tracking-wide whitespace-nowrap">{num}</span>
      <h2 className="text-[15.5px] font-bold m-0">{title}</h2>
      {optionalNote && (
        <span className="text-[11px] font-semibold text-slate bg-[#EDEAE1] rounded-full px-2.5 py-0.5">
          {optionalNote}
        </span>
      )}
    </div>
  );
}

function Field({ label, children, optional }) {
  return (
    <div>
      <label className="block text-[13.5px] font-semibold mb-1.5">
        {label}
        {optional && (
          <span className="ml-1.5 text-[11.5px] font-normal text-slate">(ไม่บังคับ)</span>
        )}
      </label>
      {children}
    </div>
  );
}