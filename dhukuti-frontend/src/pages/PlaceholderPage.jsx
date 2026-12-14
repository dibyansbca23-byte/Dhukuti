export default function PlaceholderPage({ title, description }) {
  return (
    <div className="dhk-card p-4">
      <h2 className="h5 fw-bold mb-2">{title}</h2>
      <p className="text-muted mb-0 small">
        {description || 'This module will be implemented in the upcoming step.'}
      </p>
    </div>
  );
}
