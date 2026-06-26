import { Suspense } from "react";
import LoadingContent from "./loading-content";

export default function LoadingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
        </div>
      }
    >
      <LoadingContent />
    </Suspense>
  );
}
