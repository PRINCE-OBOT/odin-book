import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../utils/env";
import { UploadApiResponse } from "cloudinary";
import { UploadApiErrorResponse } from "cloudinary";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME!,
  api_key: env.CLOUDINARY_API_KEY!,
  api_secret: env.CLOUDINARY_API_SECRET!
});

export async function uploadToCloudinary(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const isLarge = file.size > 5 * 1024 * 1024; // 5 MB

  const options = {
    folder: "odin-book",
    resource_type: "auto" as const,
    timeout: 120000, // 2 minutes
    chunk_size: 6_000_000 // used by upload_large_stream
  };

  return new Promise<UploadApiResponse>((resolve, reject) => {
    const callback = (
      error?: UploadApiErrorResponse,
      result?: UploadApiResponse
    ) =>
      error || !result
        ? reject(error ?? new Error("Upload failed"))
        : resolve(result);

    const stream = isLarge
      ? cloudinary.uploader.upload_chunked_stream(options, callback)
      : cloudinary.uploader.upload_stream(options, callback);

    stream.end(buffer);
  });
}
