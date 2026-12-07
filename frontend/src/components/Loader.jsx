export default function Loader({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center gap-3 p-6 text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-cobalt" />
      {label}…
    </div>
  );
}
