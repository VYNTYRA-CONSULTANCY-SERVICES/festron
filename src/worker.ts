/**
 * Cloudflare Worker for serving Next.js static build
 * Handles SPA routing and Firebase authentication
 */

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Serve static assets with proper caching
    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/static') ||
      pathname.startsWith('/public') ||
      pathname.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)
    ) {
      // Fetch from origin (your server or CDN)
      const response = await fetch(request);
      
      // Add cache headers for static assets
      const newResponse = new Response(response.body, response);
      newResponse.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      return newResponse;
    }

    // For dynamic routes, serve the SPA index
    try {
      const indexUrl = new URL('/', url);
      const indexRequest = new Request(indexUrl, {
        method: 'GET',
        headers: request.headers,
      });

      return await fetch(indexRequest);
    } catch (error) {
      console.error('Worker error:', error);
      return new Response('Service Unavailable', { status: 503 });
    }
  },
};

