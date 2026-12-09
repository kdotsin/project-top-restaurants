// in production the frontend is on a different site, so the browser
// needs permission from us before it will send requests here
export function corsMiddleware(req, res, next) {
  // remove a trailing slash, the browser never sends one in the origin
  let allowedOrigin = process.env.CLIENT_URL;
  if (allowedOrigin) {
    allowedOrigin = allowedOrigin.replace(/\/$/, '');
  }

  // only our own frontend is allowed, not every site on the internet
  if (allowedOrigin && req.headers.origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader('Vary', 'Origin');
  }

  // the browser sends an OPTIONS "may I?" request before PUT, DELETE, or anything with a token
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
}
