import { v2 as cloudinary } from "cloudinary";
import { writeAuditLog } from "@/lib/audit";
import { guardAdminMutation, noStoreJson, parseJsonBody } from "@/lib/admin-api";
import { uploadSignatureSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const guard = await guardAdminMutation(req);
  if (!guard.ok) return guard.response;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return noStoreJson({ error: "Media upload configuration missing" }, 503);
  }

  const body = await parseJsonBody(req);
  const parsed = uploadSignatureSchema.safeParse(body);
  if (!parsed.success) {
    return noStoreJson({ error: "Invalid upload parameters" }, 400);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = {
    allowed_formats: "jpg,jpeg,png,webp,avif",
    folder: parsed.data.folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  await writeAuditLog({
    actorEmail: guard.actor.email,
    action: "media.sign_upload",
    entity: "cloudinary",
    outcome: "success",
    ipHash: guard.ipHash,
    meta: { folder: parsed.data.folder, mimeType: parsed.data.mimeType },
  });

  return noStoreJson({
    signature,
    timestamp,
    cloudName,
    apiKey,
    folder: parsed.data.folder,
    allowedFormats: "jpg,jpeg,png,webp,avif",
    maxFileSizeBytes: 5 * 1024 * 1024,
  });
}
