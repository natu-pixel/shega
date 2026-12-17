import { getAdminEnv, hasAdminSession } from "@/lib/admin";

export async function GET(request: Request) {
  const env = await getAdminEnv();
  if (!await hasAdminSession(request, env.SESSION_SECRET)) return Response.json({ error: "Sign in to view inquiries." }, { status: 401 });
  if (!env.CONTENT_DB) return Response.json({ error: "The CONTENT_DB D1 binding is not configured." }, { status: 503 });
  try {
    const { results } = await env.CONTENT_DB.prepare("SELECT reference, experience_type, name, email, created_at, data FROM site_inquiries ORDER BY created_at DESC LIMIT 200").all<{ reference: string; experience_type: string; name: string; email: string; created_at: string; data: string }>();
    return Response.json(results.map((row) => ({ ...row, data: JSON.parse(row.data) as Record<string, unknown> })));
  } catch { return Response.json({ error: "Could not load inquiries. Apply the D1 migrations and retry." }, { status: 503 }); }
}
