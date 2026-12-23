import { getAdminEnv, hasAdminSession } from "@/lib/admin";
import { mergePhotoLibrary } from "@/lib/media-library";

export async function GET(request: Request) {
  try {
    const env = await getAdminEnv();
    if (!(await hasAdminSession(request, env.SESSION_SECRET))) {
      return Response.json({ error: "Sign in to view the photo library." }, { status: 401 });
    }

    const uploadedUrls: string[] = [];
    if (env.MEDIA?.list) {
      const listing = await env.MEDIA.list({ prefix: "events/", limit: 200 });
      for (const obj of listing.objects) {
        uploadedUrls.push(`/media/${obj.key}`);
      }
    }

    return Response.json(
      { photos: mergePhotoLibrary(uploadedUrls, []) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Could not load the photo library." }, { status: 503 });
  }
}
