export async function uploadToCloudinaryUnsigned(
  uri: string,
  cloudName: string,
  uploadPreset: string
): Promise<{ secure_url: string; public_id: string }> {
  const filename = uri.split('/').pop() ?? 'selfie.jpg';
  const lower = filename.toLowerCase();
  const isPng = lower.endsWith('.png');
  const type = isPng ? 'image/png' : 'image/jpeg';

  const form = new FormData();
  form.append('file', { uri, name: filename, type } as any);
  form.append('upload_preset', uploadPreset);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`cloudinary_${res.status}${text ? `_${text}` : ''}`);
  }

  return res.json();
}