export default function SectionHeading({
  eyebrow,
  title,
  outlineWord,
  subtitle,
  align = 'left',
  action = null,
}) {
  const alignCls = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <div
      className={`flex flex-col justify-between gap-4 ${
        align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end'
      }`}
    >
      <div className={`flex flex-col ${alignCls}`}>
        {eyebrow && (
          <span
            className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em]"
            style={{ color: 'var(--accent)' }}
          >
            <span
              aria-hidden="true"
              className="h-px w-6"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            {eyebrow}
          </span>
        )}
        <h2
          className="font-display-tight text-[#F4F4F5]"
          style={{ fontSize: 'clamp(2.25rem, 6vw, 4.25rem)' }}
        >
          {title}{' '}
          {outlineWord && <span className="text-stroke block sm:inline">{outlineWord}</span>}
        </h2>
        {subtitle && (
          <p className="mt-2.5 max-w-xl text-base text-[#9B9BA4]">{subtitle}</p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
