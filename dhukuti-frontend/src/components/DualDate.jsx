export default function DualDate({ bs, ad, className = '' }) {
  return (
    <div className={`lh-sm ${className}`}>
      <div className="fw-medium" style={{ fontSize: '0.875rem' }}>
        {bs || '—'} <span className="text-muted" style={{ fontSize: '0.72rem' }}>BS</span>
      </div>
      {ad && (
        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
          {ad} AD
        </div>
      )}
    </div>
  );
}
