"use client";
import { lazy, startTransition, Suspense, useState } from "react";
import StudioLoader from "../components/StudioLoader";

const Studio = lazy(() => import("../components/Studio"));

export default function Page() {
  const [ready, setReady] = useState(false);

  function openStudio() {
    // Keep the mounted drummer visible while the studio chunk finishes loading.
    startTransition(() => setReady(true));
  }

  return (
    <Suspense fallback={null}>
      {ready ? <Studio /> : <StudioLoader onFinish={openStudio} />}
    </Suspense>
  );
}
