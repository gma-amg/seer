import { EventEmitter } from 'node:events';
import { handleApiRequest } from '../../server/oriane-proxy.mjs';

export const config = {
  path: '/api/*',
};

export default async function handler(request) {
  const url = new URL(request.url);
  const bodyBuf =
    request.method !== 'GET' && request.method !== 'HEAD'
      ? Buffer.from(await request.arrayBuffer())
      : null;

  const req = new EventEmitter();
  req.method = request.method;
  req.url = `${url.pathname}${url.search}`;
  req.headers = Object.fromEntries(request.headers.entries());
  req.socket = { remoteAddress: req.headers['x-nf-client-connection-ip'] || '' };
  req.destroy = () => {};

  let statusCode = 200;
  let responseHeaders = {};
  let responseChunks = [];
  let finished = false;
  let resolveDone;
  const done = new Promise((r) => {
    resolveDone = r;
  });

  const res = {
    headersSent: false,
    writeHead(code, headers = {}) {
      statusCode = code;
      responseHeaders = { ...responseHeaders, ...headers };
      this.headersSent = true;
    },
    end(chunk) {
      if (chunk != null) {
        responseChunks.push(
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)),
        );
      }
      finished = true;
      resolveDone();
    },
  };

  // Emit request body on next tick so readJsonBody listeners attach first
  queueMicrotask(() => {
    if (bodyBuf && bodyBuf.length > 0) {
      req.emit('data', bodyBuf);
    }
    req.emit('end');
  });

  try {
    const handled = await handleApiRequest(req, res);
    if (!handled) {
      return new Response(JSON.stringify({ ok: false, reason: 'not_found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (!finished) {
      await done;
    }
    return new Response(Buffer.concat(responseChunks), {
      status: statusCode,
      headers: responseHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        reason: 'internal_error',
        message: err instanceof Error ? err.message : 'Unexpected server error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
}
