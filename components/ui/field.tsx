export function Field({ label, name, error, ...props }: React.ComponentProps<"input"> & { label: string; name: string; error?: string[] }) {
  const errorId = `${name}-error`;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={name} className="text-sm font-semibold">{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-12 rounded-control border bg-surface px-4 text-base aria-invalid:border-danger"
        {...props}
      />
      {error && <p id={errorId} className="text-sm text-danger">{error[0]}</p>}
    </div>
  );
}
