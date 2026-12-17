import crypto from "node:crypto";
import { revalidateTournamentPages } from "@/lib/tournament-isr";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function matchesSecret(header, secret) {
  if (!secret) return false;
  const expected = `Bearer ${secret}`;
  if (header.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}

function authorized(request) {
  const header = request.headers.get("authorization") ?? "";
  return (
    matchesSecret(header, process.env.CRON_SECRET) ||
    matchesSecret(header, process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export async function POST(request) {
  if (!authorized(request)) {
    return Response.json({ error: "Not authorized" }, { status: 401 });
  }
  let body = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const slug = typeof body.slug === "string" && body.slug.trim() ? body.slug.trim() : undefined;
  const tournamentId = typeof body.tournamentId === "string" && body.tournamentId.trim() ? body.tournamentId.trim() : undefined;
  const divisionId = typeof body.divisionId === "string" && body.divisionId.trim() ? body.divisionId.trim() : undefined;
  const divisionIds = Array.isArray(body.divisionIds)
    ? body.divisionIds.filter((id) => typeof id === "string" && id.trim())
    : undefined;
  if (!slug && !tournamentId && !divisionId && !(divisionIds && divisionIds.length)) {
    return Response.json({ error: "Provide slug, tournamentId, divisionId, or divisionIds" }, { status: 400 });
  }
  await revalidateTournamentPages({ slug, tournamentId, divisionId, divisionIds });
  return Response.json({ revalidated: true });
}
