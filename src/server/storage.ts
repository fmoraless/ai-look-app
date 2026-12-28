import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// CloudHike Storage (S3-compatible, private bucket). Server only: the access
// key must never reach the app. The app uploads with presigned PUT links.

// Takes the value directly so every env read is a literal (Expo inlines them).
function requireEnv(value: string | undefined, name: string) {
  if (!value) throw new Error(`${name} is not set. See .env.local.`);
  return value;
}

let client: S3Client | undefined;

function s3() {
  client ??= new S3Client({
    endpoint: requireEnv(process.env.S3_ENDPOINT, "S3_ENDPOINT"),
    region: requireEnv(process.env.S3_REGION, "S3_REGION"),
    forcePathStyle: true,
    // Without this, presigned browser/device uploads carry a checksum and fail.
    requestChecksumCalculation: "WHEN_REQUIRED",
    credentials: {
      accessKeyId: requireEnv(process.env.S3_ACCESS_KEY_ID, "S3_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv(
        process.env.S3_SECRET_ACCESS_KEY,
        "S3_SECRET_ACCESS_KEY",
      ),
    },
  });
  return client;
}

const UPLOAD_TTL_SECONDS = 15 * 60;
const DOWNLOAD_TTL_SECONDS = 60 * 60;

// Every garment has its own folder, and each view is one slot in it:
//   closet/{userId}/{itemId}/{view}.png
// The user id prefix keeps each user's files apart.
export function closetImageKey(
  userId: string,
  itemId: string,
  view: "front" | "side",
) {
  return `closet/${userId}/${itemId}/${view}.png`;
}

export function uploadUrl(key: string, contentType: string) {
  return getSignedUrl(
    s3(),
    new PutObjectCommand({
      Bucket: requireEnv(process.env.S3_BUCKET, "S3_BUCKET"),
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: UPLOAD_TTL_SECONDS },
  );
}

export function downloadUrl(key: string) {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: requireEnv(process.env.S3_BUCKET, "S3_BUCKET"),
      Key: key,
    }),
    { expiresIn: DOWNLOAD_TTL_SECONDS },
  );
}
