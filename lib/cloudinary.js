// Cloudinary audio storage (server-side only). Reads CLOUDINARY_URL:
//   cloudinary://<api_key>:<api_secret>@<cloud_name>
// Stems are uploaded as private ("authenticated") files; only signed links can reach them.
import { v2 as cld } from 'cloudinary';

const AUDIO = { resource_type: 'video', type: 'authenticated' };

export function cldReady() {
  return /^cloudinary:\/\/[^:]+:[^@]+@.+/.test(process.env.CLOUDINARY_URL || '');
}

function config() {
  if (!cldReady()) throw new Error('Cloudinary is not configured');
  cld.config(true); // re-read CLOUDINARY_URL
  cld.config({ secure: true, analytics: false });
  return cld.config();
}

export function cloudName() { return cldReady() ? config().cloud_name : ''; }

/** Parameters + signature the admin's browser sends to Cloudinary's upload API with the file. */
export function signUpload(folder) {
  const c = config();
  const params = { folder, type: 'authenticated', timestamp: Math.floor(Date.now() / 1000), use_filename: 'true', unique_filename: 'true' };
  const signature = cld.utils.api_sign_request(params, c.api_secret);
  return { cloudName: c.cloud_name, apiKey: c.api_key, params, signature, uploadUrl: `https://api.cloudinary.com/v1_1/${c.cloud_name}/video/upload` };
}

// file_path for Cloudinary tracks is "<public_id>.<format>"
export function splitPath(filePath) {
  const i = filePath.lastIndexOf('.');
  return i > 0 ? { publicId: filePath.slice(0, i), format: filePath.slice(i + 1) } : { publicId: filePath, format: 'mp3' };
}

/** Low-bitrate preview of the first `seconds`, cut by Cloudinary. The signed link never expires; it only ever gives the preview. */
export function previewUrl(filePath, seconds) {
  config();
  const { publicId } = splitPath(filePath);
  return cld.url(publicId, { ...AUDIO, sign_url: true, format: 'mp3', transformation: [{ start_offset: 0, duration: seconds, bit_rate: '64k' }] });
}

/** Full track for the stem player (buyers only; handed out by the library API). */
export function playUrl(filePath) {
  config();
  const { publicId, format } = splitPath(filePath);
  return cld.url(publicId, { ...AUDIO, sign_url: true, format });
}

/** Download link that expires (default 6 hours). */
export function downloadUrl(filePath, hours = 6) {
  config();
  const { publicId, format } = splitPath(filePath);
  return cld.utils.private_download_url(publicId, format, { ...AUDIO, attachment: true, expires_at: Math.floor(Date.now() / 1000) + hours * 3600 });
}

export async function destroy(filePath) {
  config();
  const { publicId } = splitPath(filePath);
  return cld.uploader.destroy(publicId, { ...AUDIO, invalidate: true });
}

export async function ping() {
  config();
  return cld.api.ping();
}
