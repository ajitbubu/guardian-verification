export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-lockup" aria-label="Sentinel Guardian">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 36" role="img">
          <path d="M16 1.8 28 6.4v9.7c0 8.3-4.8 14.9-12 18.1C8.8 31 4 24.4 4 16.1V6.4L16 1.8Z" fill="currentColor" />
          <path d="m11.2 17.6 3.1 3.1 6.9-7.2" fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
        </svg>
      </span>
      {!compact && (
        <span>
          <strong>Sentinel</strong>
          <small>Guardian</small>
        </span>
      )}
    </div>
  );
}
