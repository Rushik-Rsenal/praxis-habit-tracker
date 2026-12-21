import { useEffect, useState } from 'react';
import { categoryApi, habitApi, aiApi } from '../api';
import { addDays, formatDate } from '../dateUtils';
import CalendarView from './CalendarView';
import ThemeToggle from './ThemeToggle';

export default function Dashboard({ user, onLogout }) {
  const today = formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState(today);
  const [view, setView] = useState('day');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [categories, setCategories] = useState([]);
  const [habits, setHabits] = useState([]);
  const [newCategory, setNewCategory] = useState('');
  const [newHabitTitles, setNewHabitTitles] = useState({});
  const [goalInput, setGoalInput] = useState('');
  const [generating, setGenerating] = useState(false);

  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, habs] = await Promise.all([
          categoryApi.getAll(),
          habitApi.getAll(),
        ]);
        setCategories(cats);
        setHabits(habs);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const announce = (msg) => {
    setStatusMessage('');
    setTimeout(() => setStatusMessage(msg), 20);
  };

  const handleGeneratePlan = async (e) => {
    e.preventDefault();
    if (!goalInput.trim()) return;
    setError('');
    setGenerating(true);

    try {
      const { category, habits: newHabits } = await aiApi.generatePlan(goalInput.trim());
      setCategories((prev) => [...prev, category]);
      setHabits((prev) => [...prev, ...newHabits]);
      setGoalInput('');
      announce(`Created category ${category.name} with ${newHabits.length} habits.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setError('');
    try {
      const created = await categoryApi.create(newCategory.trim());
      setCategories((prev) => [...prev, created]);
      setNewCategory('');
      announce(`Added category ${created.name}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCategory = async (category) => {
    setError('');
    try {
      await categoryApi.delete(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      setHabits((prev) => prev.filter((h) => h.categoryId !== category.id));
      announce(`Deleted category ${category.name}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddHabit = async (e, categoryId) => {
    e.preventDefault();
    const title = (newHabitTitles[categoryId] || '').trim();
    if (!title) return;
    setError('');
    try {
      const created = await habitApi.create(categoryId, title);
      setHabits((prev) => [...prev, created]);
      setNewHabitTitles((prev) => ({ ...prev, [categoryId]: '' }));
      announce(`Added habit ${created.title}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleHabit = async (habit, dateStr = selectedDate) => {
    setError('');
    try {
      const updated = await habitApi.toggle(habit.id, dateStr);
      setHabits((prev) => prev.map((h) => (h.id === habit.id ? updated : h)));
      const nowDone = updated.completedDates?.includes(dateStr);
      announce(`${habit.title} marked ${nowDone ? 'complete' : 'incomplete'} for ${dateStr}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteHabit = async (habit) => {
    setError('');
    try {
      await habitApi.delete(habit.id);
      setHabits((prev) => prev.filter((h) => h.id !== habit.id));
      announce(`Deleted habit ${habit.title}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const completedCount = habits.filter((h) => h.completedDates?.includes(selectedDate)).length;
  const totalCount = habits.length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  if (loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300"
        aria-busy="true"
      >
        <p className="text-sm font-medium">Loading your habits…</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
      >
        Skip to main content
      </a>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>

      <div className={`mx-auto px-4 py-8 sm:px-6 ${view === 'calendar' ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#5b8def] px-6 py-4 text-white shadow-sm dark:bg-[#1e3a6e]">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Praxis - Turn your goals into actual daily practice
            </h1>
            <p className="mt-0.5 text-sm text-blue-100">{user?.email}</p>
          </div>

          <nav className="flex flex-wrap items-center gap-4" aria-label="Dashboard controls">
            <button
              type="button"
              onClick={() => setView(view === 'day' ? 'calendar' : 'day')}
              aria-pressed={view === 'calendar'}
              className="inline-flex min-h-10 items-center rounded-xl border border-white/30 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {view === 'day' ? 'Calendar View' : 'Day View'}
            </button>

            <ThemeToggle
              darkMode={darkMode}
              onToggle={() => setDarkMode((prev) => !prev)}
            />

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-10 items-center rounded-xl border border-white/30 bg-transparent px-5 text-sm font-medium text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Logout
            </button>
          </nav>
        </header>

        <main id="main-content" className="space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {view === 'calendar' ? (
            <CalendarView
              habits={habits}
              today={today}
              onToggleHabit={(habitId, dateStr) => {
                const target = habits.find((h) => h.id === habitId);
                if (target) handleToggleHabit(target, dateStr);
              }}
            />
          ) : (
            <>
              {/* Date Navigation */}
              <nav
                aria-label="Date navigation"
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setSelectedDate((d) => addDays(d, -1))}
                  aria-label="Previous day"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-semibold transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <span aria-hidden="true">←</span>
                </button>

                <div className="flex items-center gap-3">
                  <time dateTime={selectedDate} className="text-lg font-bold tracking-tight">
                    {selectedDate}
                  </time>
                  {selectedDate !== today && (
                    <button
                      type="button"
                      onClick={() => setSelectedDate(today)}
                      className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                    >
                      Today
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDate((d) => addDays(d, 1))}
                  aria-label="Next day"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-semibold transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                >
                  <span aria-hidden="true">→</span>
                </button>
              </nav>

              {/* Daily Progress */}
              {totalCount > 0 && (
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>Daily Progress</span>
                    <span>
                      {completedCount} / {totalCount} completed ({progressPct}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={progressPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Daily habit completion progress"
                    className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
                  >
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300 motion-reduce:transition-none"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* AI Coach */}
              <section
                aria-labelledby="ai-heading"
                className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 via-white to-white p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/50 dark:via-slate-900 dark:to-slate-900"
              >
                <span className="mb-1 inline-block text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Praxis - AI Coach
                </span>
                <h2 id="ai-heading" className="mb-3 text-lg font-bold">
                  Turn a goal into daily habits
                </h2>
                <form onSubmit={handleGeneratePlan} className="flex flex-wrap gap-2.5">
                  <label htmlFor="goal-input" className="sr-only">
                    Enter a goal
                  </label>
                  <input
                    id="goal-input"
                    type="text"
                    placeholder="e.g., Run a 10km in 8 weeks…"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    disabled={generating}
                    className="min-h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3.5 text-sm shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    disabled={generating}
                    aria-busy={generating}
                    className="inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {generating ? 'Generating…' : 'Generate Habits'}
                  </button>
                </form>
              </section>

              {/* Add Category */}
              <section
                aria-labelledby="add-cat-heading"
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 id="add-cat-heading" className="sr-only">
                  Add a new category
                </h2>
                <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2.5">
                  <label htmlFor="new-category-input" className="sr-only">
                    New category name
                  </label>
                  <input
                    id="new-category-input"
                    type="text"
                    placeholder="New category (e.g., Fitness)"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="min-h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Add Category
                  </button>
                </form>
              </section>

              {/* Category Cards */}
              {categories.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No categories yet. Add one above or let the AI Coach generate a plan.
                </div>
              ) : (
                categories.map((cat) => {
                  const catHabits = habits.filter((h) => h.categoryId === cat.id);
                  const catDone = catHabits.filter((h) =>
                    h.completedDates?.includes(selectedDate)
                  ).length;

                  return (
                    <section
                      key={cat.id}
                      aria-labelledby={`cat-heading-${cat.id}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="mb-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <h2 id={`cat-heading-${cat.id}`} className="text-lg font-bold">
                            {cat.name}
                          </h2>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {catDone}/{catHabits.length}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          aria-label={`Delete category ${cat.name}`}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          Delete
                        </button>
                      </div>

                      <ul className="mb-3.5 space-y-2">
                        {catHabits.map((habit) => {
                          const doneOnDate = habit.completedDates?.includes(selectedDate);
                          const checkboxId = `habit-${habit.id}`;
                          return (
                            <li
                              key={habit.id}
                              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                                doneOnDate
                                  ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                                  : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                              }`}
                            >
                              <label
                                htmlFor={checkboxId}
                                className="flex flex-1 cursor-pointer items-center gap-3"
                              >
                                <input
                                  id={checkboxId}
                                  type="checkbox"
                                  checked={doneOnDate}
                                  onChange={() => handleToggleHabit(habit, selectedDate)}
                                  className="h-4 w-4 cursor-pointer rounded accent-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                                />
                                <span
                                  className={`text-sm font-medium ${
                                    doneOnDate
                                      ? 'text-slate-400 line-through dark:text-slate-500'
                                      : 'text-slate-800 dark:text-slate-100'
                                  }`}
                                >
                                  {habit.title}
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => handleDeleteHabit(habit)}
                                aria-label={`Delete habit ${habit.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                              >
                                <span aria-hidden="true">✕</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      <form onSubmit={(e) => handleAddHabit(e, cat.id)} className="flex gap-2">
                        <label htmlFor={`new-habit-${cat.id}`} className="sr-only">
                          Add habit to {cat.name}
                        </label>
                        <input
                          id={`new-habit-${cat.id}`}
                          type="text"
                          placeholder={`Add habit to ${cat.name}…`}
                          value={newHabitTitles[cat.id] || ''}
                          onChange={(e) =>
                            setNewHabitTitles((prev) => ({
                              ...prev,
                              [cat.id]: e.target.value,
                            }))
                          }
                          className="min-h-10 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-950"
                        />
                        <button
                          type="submit"
                          className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          Add
                        </button>
                      </form>
                    </section>
                  );
                })
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}