import { Suspense } from "react";
import { connection } from "next/server";

type BackendStatus = {
  status: string;
  service: string;
  message: string;
};

async function BackendConnection() {
  await connection();

  let data: BackendStatus;

  try {
    const baseUrl = process.env.API_BASE_URL;

    if (!baseUrl) {
      throw new Error("API_BASE_URL is missing.");
    }

    const response = await fetch(`${baseUrl}/api/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(90000),
    });

    if (!response.ok) {
      throw new Error(`Backend returned HTTP ${response.status}`);
    }

    data = await response.json();

    if (data.status !== "ok") {
      throw new Error("Backend reported an unexpected status.");
    }
  } catch (error) {
    console.error("Backend connection failed:", error);

    return (
      <p className="rounded-lg bg-red-50 p-4 text-red-700">
        Connection failed. Check that Laravel is running on port 8000.
      </p>
    );
  }

  return (
    <div className="rounded-lg bg-green-50 p-4 text-green-800">
      <p className="font-semibold">Backend connected successfully</p>
      <p className="mt-2">{data.service}</p>
      <p className="mt-1">{data.message}</p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          SorSU Eventify
        </h1>

        <p className="mb-6 mt-2 text-slate-600">
          University Event Announcement and Registration System
        </p>

        <Suspense fallback={<p className="text-slate-600">Checking backend connection…</p>}>
          <BackendConnection />
        </Suspense>
      </section>
    </main>
  );
}