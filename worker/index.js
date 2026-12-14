// Canonical URLs: https://sapfde.com, and page paths always end in "/".
// Every other form gets ONE permanent redirect (301) straight to the final URL, keeping the path
// and query: http → https, www.sapfde.com, fdesap.com, the workers.dev host, and a page path
// without its trailing slash (/guides → /guides/). Without this, http://www.sapfde.com/guides
// would take two hops, the second a 307 from the static assets layer.
// Everything else is served from the static build (./dist), with _headers applied.
const CANONICAL = 'sapfde.com';

// A path whose last segment has no dot is a page (/guides, /es/guias/cap-o-rap); files keep theirs.
// Retired pages, resolved here so even http://www.sapfde.com/how-we-verify takes a single hop.
const MOVED = {
  '/how-we-verify/': '/editorial-standards/',
  '/es/como-verificamos/': '/es/estandares-editoriales/',
};

const needsSlash = (path) => !path.endsWith('/') && !path.split('/').pop().includes('.');

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const wrongHost = url.protocol !== 'https:' || url.hostname !== CANONICAL;
    const slash = needsSlash(url.pathname);
    const path = slash ? url.pathname + '/' : url.pathname;
    const moved = MOVED[path];
    if (wrongHost || slash || moved) {
      url.protocol = 'https:';
      url.hostname = CANONICAL;
      url.port = '';
      url.pathname = moved ?? path;
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
