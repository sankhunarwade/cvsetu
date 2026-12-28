/* From Uiverse.io by Charly-T */
export default function UiverseLoader({ label = 'Loading...', fullscreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="uiverse-eight-container">
        <svg width="100%" height="100" viewBox="-1 -1 22 22" aria-hidden="true">
          <path
            style={{ '--order': 7 }}
            className="eight e-8"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 6 }}
            className="eight e-7"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 5 }}
            className="eight e-6"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 4 }}
            className="eight e-5"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 3 }}
            className="eight e-4"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 2 }}
            className="eight e-3"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 1 }}
            className="eight e-2"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
          <path
            style={{ '--order': 0 }}
            className="eight e-1"
            d="M 10 1 L 16.36 3.64 L 19 10 L 16.36 16.36 L 10 19 L 3.64 16.36 L 1 10 L 3.64 3.64 Z"
          />
        </svg>
      </div>
      {label && (
        <p className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-300">
          {label}
        </p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-700 dark:text-neutral-200">
        {content}
      </div>
    );
  }

  return content;
}
