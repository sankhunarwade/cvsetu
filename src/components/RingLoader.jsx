/**
 * Smooth tapered conic-gradient circular ring loader with rounded leading cap.
 */
export default function RingLoader({
  size = 'md',
  label = '',
  variant = 'orange',
  className = '',
}) {
  const sizes = {
    sm: { px: 24, thickness: 3 },
    md: { px: 40, thickness: 5 },
    lg: { px: 56, thickness: 7 },
    xl: { px: 72, thickness: 9 },
  };

  const palettes = {
    orange: {
      head: '#ea580c',
      mid: 'rgba(249, 115, 22, 0.52)',
      tail: 'rgba(249, 115, 22, 0.14)',
    },
    blue: {
      head: '#1d4ed8',
      mid: 'rgba(37, 99, 235, 0.5)',
      tail: 'rgba(96, 165, 250, 0.16)',
    },
  };

  const { px, thickness } = sizes[size] || sizes.md;
  const palette = palettes[variant] || palettes.orange;
  const maskGradient = `radial-gradient(farthest-side, transparent calc(100% - ${thickness}px), #000 calc(100% - ${thickness}px + 0.5px))`;

  return (
    <div className={`inline-flex flex-col items-center justify-center gap-3 ${className}`} role="status" aria-live="polite">
      <div
        className="relative animate-spin"
        style={{
          width: `${px}px`,
          height: `${px}px`,
          animationDuration: '0.9s',
        }}
      >
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${palette.tail} 85deg, ${palette.mid} 255deg, ${palette.head} 360deg)`,
            WebkitMaskImage: maskGradient,
            maskImage: maskGradient,
          }}
        />
        <span
          className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: `${thickness}px`,
            height: `${thickness}px`,
            backgroundColor: palette.head,
          }}
        />
      </div>
      {label ? (
        <p className="text-xs font-semibold tracking-wide text-neutral-500 dark:text-neutral-400">
          {label}
        </p>
      ) : null}
    </div>
  );
}
