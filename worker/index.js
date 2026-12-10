// Canonical host and scheme. Every request that is not https://sapfde.com is sent there with a 301,
// keeping the path and query: http → https, www.sapfde.com, fdesap.com and the workers.dev host.
// Everything else is served from the static build (./dist), with _headers and _redirects applied.
const CANONICAL = 'sapfde.com';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol !== 'https:' || url.hostname !== CANONICAL) {
      url.protocol = 'https:';
      url.hostname = CANONICAL;
      url.port = '';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
