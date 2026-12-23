import { notFound } from "next/navigation";

export default function LiveApiVerificationPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main>
      <h1>Local API verification</h1>
      <p>Runs a fixed, authenticated development-only organisation and membership acceptance probe.</p>
      <form action="/api/internal/live-api-verification" method="post">
        <button type="submit">Run verification</button>
      </form>
    </main>
  );
}
