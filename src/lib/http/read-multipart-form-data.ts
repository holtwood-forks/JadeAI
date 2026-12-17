import { RequestBodyError } from './read-json-body';

/**
 * Bounded multipart reader for file-upload routes.
 *
 * `request.formData()` buffers the complete body before route validation can
 * run, so a large upload can consume memory even when the eventual file limit
 * is much smaller. The declared length is checked first, then the stream is
 * capped while being read so chunked uploads cannot bypass the limit.
 */
export async function readMultipartFormData(
  request: Request,
  options: { maxBytes: number },
): Promise<FormData> {
  const { maxBytes } = options;
  const declaredLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    throw new RequestBodyError('Request body too large', 413);
  }
  if (!request.body) {
    throw new RequestBodyError('Request body is required', 400);
  }

  const contentType = request.headers.get('content-type')?.trim();
  if (!contentType?.toLowerCase().startsWith('multipart/form-data;')) {
    throw new RequestBodyError('Content-Type must be multipart/form-data', 415);
  }
  if (!/(?:^|;)\s*boundary=(?:"[^"]+"|[^;\s]+)/i.test(contentType)) {
    throw new RequestBodyError('Invalid multipart boundary', 400);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        throw new RequestBodyError('Request body too large', 413);
      }
      chunks.push(value);
    }
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }

  try {
    return await new Response(Buffer.concat(chunks), {
      headers: { 'content-type': contentType },
    }).formData();
  } catch {
    throw new RequestBodyError('Invalid multipart form data', 400);
  }
}
