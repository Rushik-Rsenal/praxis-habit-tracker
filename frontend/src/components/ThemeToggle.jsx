export default function ThemeToggle({ darkMode, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={darkMode}
      aria-label={`Switch to ${darkMode ? 'light' : 'dark'} theme`}
      onClick={onToggle}
      className="group relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full bg-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      {/* Oversized circular thumb matching the screenshot */}
      <span
        className={`pointer-events-none flex h-9 w-9 items-center justify-center rounded-full bg-[#072038] text-white shadow-md transition-transform duration-200 motion-reduce:transition-none ${
          darkMode ? 'translate-x-6' : '-translate-x-1'
        }`}
      >
        {darkMode ? (
          /* Moon icon */
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        ) : (
          /* Sun icon */
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        )}
      </span>
    </button>
  );
}