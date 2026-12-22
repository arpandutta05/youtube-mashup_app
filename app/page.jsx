"use client";
import dynamic from "next/dynamic";
// Browser extensions can annotate form controls before hydration. Mount the
// Web Audio console client-side so React creates all controls directly.
export default dynamic(() => import("../components/Studio"), {
  ssr: false,
  loading: () => <main role="status">Loading YouTube Mashup Studio…</main>,
});
