import { describe, expect, it } from 'vitest';
import { readMultipartFormData } from './read-multipart-form-data';

function multipartBody(boundary: string, fileContents = 'hello') {
  return `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="resume.txt"\r\nContent-Type: text/plain\r\n\r\n${fileContents}\r\n--${boundary}--\r\n`;
}

function multipartRequest(body: BodyInit, headers: Record<string, string> = {}, boundary = 'test-boundary') {
  return new Request('http://localhost/api/resume/parse', {
    method: 'POST',
    headers: { 'content-type': `multipart/form-data; boundary=${boundary}`, ...headers },
    body,
    ...(typeof body !== 'string' ? { duplex: 'half' } : {}),
  } as RequestInit);
}

describe('readMultipartFormData', () => {
  it('parses a valid multipart body', async () => {
    const boundary = 'test-boundary';
    const formData = await readMultipartFormData(multipartRequest(multipartBody(boundary)), { maxBytes: 4096 });
    const file = formData.get('file');

    expect(file).toBeInstanceOf(File);
    expect((file as File).name).toBe('resume.txt');
    await expect((file as File).text()).resolves.toBe('hello');
  });

  it('rejects an oversized Content-Length before reading the stream', async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new Uint8Array([1]));
        controller.close();
      },
    });
    const request = multipartRequest(stream, { 'content-length': '100' });
    let readerRequested = false;
    const body = request.body!;
    const originalGetReader = body.getReader.bind(body);
    body.getReader = (() => {
      readerRequested = true;
      return originalGetReader();
    }) as typeof body.getReader;

    await expect(readMultipartFormData(request, { maxBytes: 99 })).rejects.toMatchObject({ status: 413 });
    expect(readerRequested).toBe(false);
  });

  it('rejects an oversized streamed body without Content-Length', async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(60));
        controller.enqueue(new Uint8Array(60));
        controller.close();
      },
    });
    const request = multipartRequest(stream);

    await expect(readMultipartFormData(request, { maxBytes: 100 })).rejects.toMatchObject({ status: 413 });
  });

  it('rejects non-multipart media types before reading the body', async () => {
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.close();
      },
    });
    const request = new Request('http://localhost/api/resume/parse', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: stream,
      duplex: 'half',
    } as RequestInit);

    let readerRequested = false;
    const body = request.body!;
    const originalGetReader = body.getReader.bind(body);
    body.getReader = (() => {
      readerRequested = true;
      return originalGetReader();
    }) as typeof body.getReader;

    await expect(readMultipartFormData(request, { maxBytes: 100 })).rejects.toMatchObject({ status: 415 });
    expect(readerRequested).toBe(false);
  });

  it('rejects malformed multipart data as a client error', async () => {
    const request = multipartRequest('not-a-valid-multipart-body');
    await expect(readMultipartFormData(request, { maxBytes: 4096 })).rejects.toMatchObject({ status: 400 });
  });
});
