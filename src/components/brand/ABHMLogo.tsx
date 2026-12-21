export function ABHMLogo({
  size = 40,
  variant = "mark",
}: {
  size?: number;
  variant?: "mark" | "full";
}) {
  return (
    <img
      src="/images/logo/logo_trans.png"
      alt="ABHM"
      width={size}
      height={size}
      style={{ width: "100%", height: "100%", objectFit: "contain" }}
    />
  );
}