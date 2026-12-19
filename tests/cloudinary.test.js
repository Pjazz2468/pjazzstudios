import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.CLOUDINARY_URL = 'cloudinary://123456789012345:abcdefghijklmnopqrstuvwxyz12@democloud';
const c = await import('../lib/cloudinary.js');
const path = 'pjazzstudios/stems/0b5e3c62-0000-4000-8000-000000000000/keys_abc123.mp3';

test('reads the account from CLOUDINARY_URL', () => {
  assert.equal(c.cldReady(), true);
  assert.equal(c.cloudName(), 'democloud');
});

test('uploads are signed for private (authenticated) storage in the song folder', () => {
  const s = c.signUpload('pjazzstudios/stems/x');
  assert.equal(s.params.type, 'authenticated');
  assert.equal(s.params.folder, 'pjazzstudios/stems/x');
  assert.match(s.signature, /^[0-9a-f]{40}$/);
  assert.equal(s.uploadUrl, 'https://api.cloudinary.com/v1_1/democloud/video/upload');
  assert.equal('api_secret' in s, false);
  assert.equal(JSON.stringify(s).includes('abcdefghijklmnopqrstuvwxyz12'), false);
});

test('previews are signed, cut and low bitrate', () => {
  const u = c.previewUrl(path, 45);
  assert.match(u, /^https:\/\/res\.cloudinary\.com\/democloud\/video\/authenticated\/s--[\w-]{8}--\//);
  assert.match(u, /br_64k,du_45,so_0/);
  assert.match(u, /\.mp3$/);
});

test('full play links are signed; download links expire', () => {
  assert.match(c.playUrl(path), /\/video\/authenticated\/s--[\w-]{8}--\/.*keys_abc123\.mp3$/);
  const d = new URL(c.downloadUrl(path, 6));
  assert.equal(d.hostname, 'api.cloudinary.com');
  assert.equal(d.searchParams.get('attachment'), 'true');
  const left = Number(d.searchParams.get('expires_at')) - Date.now() / 1000;
  assert.ok(left > 6 * 3600 - 60 && left <= 6 * 3600);
});

test('splits public id and format', () => {
  assert.deepEqual(c.splitPath('a/b/c.m4a'), { publicId: 'a/b/c', format: 'm4a' });
});
