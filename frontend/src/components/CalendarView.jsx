import { useState } from 'react';
import { getMonthDays } from '../dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({ habits, today, onToggleHabit }) {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleString('default', {
    month: 'long',
    year: 'numeric',
  });

  const cells = getMonthDays(viewYear, viewMonth);

  const shiftMonth = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <section aria-labelledby="calendar-heading" className="space-y-4">
      <nav
        aria-label="Month navigation"
        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Previous month"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          <span aria-hidden="true">←</span> Prev
        </button>

        <h2 id="calendar-heading" className="text-lg font-bold tracking-tight">
          {monthLabel}
        </h2>

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Next month"
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          Next <span aria-hidden="true">→</span>
        </button>
      </nav>

      <div
        aria-hidden="true"
        className="hidden grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wider text-slate-500 sm:grid dark:text-slate-400"
      >
        {WEEKDAYS.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} aria-hidden="true" className="hidden sm:block" />;
          }

          const isToday = cell.dateStr === today;

          return (
            <div
              key={cell.dateStr}
              aria-label={`${cell.dateStr}${isToday ? ' (Today)' : ''}`}
              className={`min-h-28 rounded-xl border p-2 shadow-sm ${
                isToday
                  ? 'border-2 border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/30'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="mb-1.5 text-xs font-bold">
                {cell.day}
                {isToday && <span className="sr-only"> (Today)</span>}
              </div>

              <div className="flex flex-col gap-1">
                {habits.map((habit) => {
                  const done = habit.completedDates?.includes(cell.dateStr);
                  return (
                    <label
                      key={habit.id}
                      className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-1.5 py-1 text-[11px] transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50 text-slate-400 line-through dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-slate-500'
                          : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => onToggleHabit(habit.id, cell.dateStr)}
                        aria-label={`${habit.title} on ${cell.dateStr}`}
                        className="h-3.5 w-3.5 shrink-0 accent-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-500"
                      />
                      <span className="truncate">{habit.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}