const DashboardCard = ({
  title,
  description,
  value,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="surface p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Insight</p>
          <h2 className="mt-2 text-3xl leading-tight">{title}</h2>
          <p className="mt-3 max-w-md text-base">{description}</p>
        </div>
        {typeof value !== "undefined" && <span className="chip">{value}</span>}
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="primary-button mt-8"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default DashboardCard;
