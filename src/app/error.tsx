"use client";
import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to the console
    console.error("GLOBAL ERROR CAUGHT:", error);
    
    // Attempt to log the error to the server so I can see it
    fetch('/api/log-error', {
      method: 'POST',
      body: JSON.stringify({ message: error.message, stack: error.stack }),
      headers: { 'Content-Type': 'application/json' }
    }).catch(e => console.error(e));
  }, [error]);

  return (
    <div style={{ padding: 20, color: "red", backgroundColor: "#ffe6e6" }}>
      <h2>Something went wrong!</h2>
      <p><b>{error.message}</b></p>
      <pre style={{ whiteSpace: "pre-wrap", overflowX: "auto" }}>{error.stack}</pre>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
