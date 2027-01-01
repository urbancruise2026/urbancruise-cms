import pool from "@/lib/db";

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 3000;

// Used by deploy.sh and monitoring. 200 = app and MySQL are up, 503 = MySQL is not.
export async function GET() {
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      pool.query("SELECT 1"),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("MySQL timed out")), TIMEOUT_MS);
      }),
    ]);
    return Response.json(
      { status: "healthy" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[health] MySQL check failed:", error);
    return Response.json(
      { status: "unhealthy" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    clearTimeout(timer);
  }
}
