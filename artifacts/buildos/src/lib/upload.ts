interface UploadUrlResponse {
  uploadURL: string;
  objectPath: string;
}

export async function uploadImage(file: File): Promise<string> {
  const res = await fetch("/api/storage/uploads/request-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: file.name,
      size: file.size,
      contentType: file.type,
    }),
  });
  if (!res.ok) {
    throw new Error("Failed to request upload URL");
  }
  const { uploadURL, objectPath } = (await res.json()) as UploadUrlResponse;

  const putRes = await fetch(uploadURL, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error("Failed to upload file");
  }

  return `/api/storage${objectPath}`;
}
