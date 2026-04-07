const LoadingSpinner = ({ label = "Loading..." }) => {
  return (
    <div
      className="inline-flex items-center gap-3 rounded-[4px] border border-[var(--line)] bg-white px-4 py-3 text-[var(--muted)]"
      aria-live="polite"
    >
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#d0d0cb] border-t-[var(--accent)]" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};

export default LoadingSpinner;
