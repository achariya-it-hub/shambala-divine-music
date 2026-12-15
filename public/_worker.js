// Cloudflare Pages Advanced Mode Worker (_worker.js)
// Proxies /xmen_media/* -> http://xmenschool.com/music_app/* over valid HTTPS
// with byte-range streaming (206 Partial Content) for MP3 audio and edge caching for artwork.

const UPSTREAM_BASE = 'http://xmenschool.com/music_app/';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. CORS preflight for media/API proxy
    if (request.method === 'OPTIONS' && (url.pathname.startsWith('/xmen_media/') || url.pathname.startsWith('/xmen_api/'))) {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Range, Content-Type',
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    // 2. HTTPS Media Proxy: /xmen_media/<path> -> http://xmenschool.com/music_app/<path>
    if (url.pathname.startsWith('/xmen_media/')) {
      let subPath = url.pathname.slice('/xmen_media/'.length);
      // Auto-heal legacy cached paths without songlist/songs/ or playlist/images/
      if (subPath.startsWith('songuploads/')) {
        subPath = 'songlist/songs/' + subPath;
      } else if (subPath.startsWith('uploads/')) {
        subPath = 'playlist/images/' + subPath;
      } else if (/^[0-9a-f]+_image\.(png|jpe?g|webp)$/i.test(subPath)) {
        subPath = 'playlist/images/' + subPath;
      }
      const targetUrl = UPSTREAM_BASE + subPath + url.search;

      const forwardHeaders = new Headers();
      const range = request.headers.get('Range');
      if (range) {
        forwardHeaders.set('Range', range);
      }
      const ifNoneMatch = request.headers.get('If-None-Match');
      if (ifNoneMatch) {
        forwardHeaders.set('If-None-Match', ifNoneMatch);
      }

      try {
        const upstreamRes = await fetch(targetUrl, {
          method: request.method === 'HEAD' ? 'HEAD' : 'GET',
          headers: forwardHeaders
        });

        const resHeaders = new Headers(upstreamRes.headers);
        resHeaders.set('Access-Control-Allow-Origin', '*');
        resHeaders.set('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
        if (!resHeaders.has('Accept-Ranges')) {
          resHeaders.set('Accept-Ranges', 'bytes');
        }
        if (upstreamRes.ok || upstreamRes.status === 206) {
          resHeaders.set('Cache-Control', 'public, max-age=604800');
        }

        return new Response(upstreamRes.body, {
          status: upstreamRes.status,
          statusText: upstreamRes.statusText,
          headers: resHeaders
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: 'Upstream media fetch failed', detail: String(err) }), {
          status: 502,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }
    }

    // 3. Optional Live API Proxy: /xmen_api/<endpoint> -> http://xmenschool.com/music_app/<endpoint>
    if (url.pathname.startsWith('/xmen_api/')) {
      const endpoint = url.pathname.slice('/xmen_api/'.length);
      if (['fetch_playlist.php', 'fetch_songlist.php', 'playlist/fetch_playlist.php', 'songlist/fetch_song.php'].includes(endpoint)) {
        const upstreamRes = await fetch(UPSTREAM_BASE + endpoint + url.search, {
          method: request.method,
          headers: { 'Content-Type': 'application/json' },
          body: request.method === 'POST' ? await request.text() : undefined
        });
        const resHeaders = new Headers(upstreamRes.headers);
        resHeaders.set('Access-Control-Allow-Origin', '*');
        return new Response(upstreamRes.body, {
          status: upstreamRes.status,
          headers: resHeaders
        });
      }
    }

    // 4. Static Assets & SPA Fallback
    if (url.pathname === '/privacy') {
      const privacyUrl = new URL('/privacy.html', request.url);
      return env.ASSETS.fetch(new Request(privacyUrl, request));
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status === 404 && !url.pathname.includes('.')) {
      const indexUrl = new URL('/index.html', request.url);
      return env.ASSETS.fetch(new Request(indexUrl, request));
    }
    return assetRes;
  }
};
