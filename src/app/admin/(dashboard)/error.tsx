"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** Generic message only; details stay in server logs (docs/04). */
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex max-w-lg flex-col gap-4">
      <Alert tone="error">Something went wrong loading this page. Please try again.</Alert>
      <div>
        <Button variant="secondary" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
