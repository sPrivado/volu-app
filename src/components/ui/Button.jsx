const variants = {
  primary:
    "bg-volu-emerald text-white hover:bg-emerald-700 shadow-sm border border-transparent",
  secondary:
    "bg-volu-surface text-volu-ink border border-volu-border hover:bg-volu-emerald-soft",
  ghost: "bg-transparent text-volu-muted hover:text-volu-ink hover:bg-black/5",
  danger: "bg-rose-50 text-volu-rose border border-rose-200 hover:bg-rose-100",
};

const sizes = {
  sm: "px-3 py-2 text-xs rounded-xl",
  md: "px-5 py-3 text-sm rounded-2xl",
  lg: "px-8 py-4 text-base rounded-full",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
