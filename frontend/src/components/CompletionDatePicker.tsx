"use client";

const MIN_YEAR = 1990;
const MAX_YEAR = 2029;
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function daysInMonth(year: number, month: number): number {
  if (month < 1 || month > 12) return 31;
  const d = new Date(year, month, 0);
  return d.getDate();
}

function parseDate(value: string): { y: number; m: number; d: number } {
  if (!value || !value.trim()) return { y: 0, m: 0, d: 0 };
  const v = value.trim();
  if (v.length === 4 && /^\d{4}$/.test(v)) return { y: Number(v), m: 1, d: 1 };
  if (v.length < 10) return { y: 0, m: 0, d: 0 };
  const [y, m, d] = v.slice(0, 10).split("-").map(Number);
  return { y: y || 0, m: m || 0, d: d || 0 };
}

function buildDate(y: number, m: number, d: number): string {
  if (!y || !m) return "";
  const maxDay = daysInMonth(y, m);
  const day = Math.min(Math.max(1, d), maxDay);
  const yy = String(y).padStart(4, "0");
  const mm = String(m).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  locale: "ar" | "en";
};

export function CompletionDatePicker({ value, onChange, locale }: Props) {
  const { y, m, d } = parseDate(value);
  const months = locale === "ar" ? MONTHS_AR : MONTHS_EN;
  const years = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);
  const maxDay = y && m ? daysInMonth(y, m) : 31;
  const days = Array.from({ length: maxDay }, (_, i) => i + 1);

  const setYear = (year: number) => onChange(buildDate(year, m || 1, d || 1));
  const setMonth = (month: number) => onChange(buildDate(y || new Date().getFullYear(), month, d || 1));
  const setDay = (day: number) => onChange(buildDate(y || new Date().getFullYear(), m || 1, day));

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <select
        value={y || ""}
        onChange={(e) => setYear(Number(e.target.value))}
        className="border rounded-lg px-3 py-2 bg-transparent min-w-[100px]"
        aria-label={locale === "ar" ? "السنة" : "Year"}
      >
        <option value="">{locale === "ar" ? "— السنة —" : "— Year —"}</option>
        {years.map((year) => (
          <option key={year} value={year}>{year}</option>
        ))}
      </select>
      <select
        value={m || ""}
        onChange={(e) => setMonth(Number(e.target.value))}
        className="border rounded-lg px-3 py-2 bg-transparent min-w-[120px]"
        aria-label={locale === "ar" ? "الشهر" : "Month"}
      >
        <option value="">{locale === "ar" ? "— الشهر —" : "— Month —"}</option>
        {months.map((name, i) => (
          <option key={i} value={i + 1}>{name} {i + 1}</option>
        ))}
      </select>
      <select
        value={d || ""}
        onChange={(e) => setDay(Number(e.target.value))}
        className="border rounded-lg px-3 py-2 bg-transparent min-w-[80px]"
        aria-label={locale === "ar" ? "اليوم" : "Day"}
      >
        <option value="">{locale === "ar" ? "— اليوم —" : "— Day —"}</option>
        {days.map((day) => (
          <option key={day} value={day}>{day}</option>
        ))}
      </select>
      {value && (
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          {locale === "ar" ? "النتيجة: " : "Result: "}
          <strong>{value}</strong>
        </span>
      )}
    </div>
  );
}
