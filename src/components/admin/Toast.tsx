export default function Toast({
  message,
  type = "error",
}: {
  message: string;
  type?: "success" | "error" | "info";
}) {
  const styles = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
    error: "border-red-200 bg-red-50 text-red-700",
    info: "border-blue-200 bg-blue-50 text-blue-700",
  };
  return <div role="status" className={`rounded-lg border px-4 py-3 text-sm ${styles[type]}`}>{message}</div>;
}
