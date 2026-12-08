import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import MembersClient from "./MembersClient";

export default function MembersPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "100px",
          }}
        >
          <Loader2 className="animate-spin" size={32} />
        </div>
      }
    >
      <MembersClient />
    </Suspense>
  );
}