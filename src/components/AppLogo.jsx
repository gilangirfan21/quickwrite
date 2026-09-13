export default function AppLogo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="text-neutral-900 dark:text-white"
      role="img"
      aria-label="QuickWrite"
    >
      <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 72 L32 58 L62 28 A5 5 0 0 1 69 28 L72 31 A5 5 0 0 1 72 38 L42 68 Z" />
        <path d="M28 72 L42 68 L32 58 Z" fill="#6366f1" stroke="none" />
      </g>
    </svg>
  )
}
