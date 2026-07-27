export default function Input({
  label,
  icon: Icon,
  className = "",
  containerClassName = "",
  ...props
}) {
  return (
    <div className={containerClassName}>
      {label && (
        <label className="block text-xs font-semibold text-volu-muted mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-volu-muted" />
        )}
        <input
          className={`w-full bg-volu-surface border border-volu-border text-volu-ink ${Icon ? "pl-10" : "px-4"} pr-4 py-3 rounded-2xl outline-none focus:border-volu-emerald focus:ring-2 focus:ring-volu-emerald/20 transition placeholder:text-volu-muted/60 text-sm ${className}`}
          {...props}
        />
      </div>
    </div>
  );
}
