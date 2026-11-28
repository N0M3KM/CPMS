import type { RequestHandler } from 'express';
import helmet from 'helmet';

// Browser features the app never uses (ZAP 10063). An empty list turns the feature off for every origin.
const PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

// Security headers (CSP, nosniff, frame protection, referrer policy, permissions policy). No CORS middleware
// is installed on purpose: the API is same-origin only.
// The CSP tightens two Helmet defaults (ZAP 10055): fonts and styles come only from the app itself, because the
// client has no external fonts and no inline styles (Vite builds the CSS as a file).
// upgrade-insecure-requests is switched off for plain-http origins (local container runs on
// http://localhost) because browsers would otherwise rewrite same-origin asset requests to https.
export const securityHeaders = (options: { upgradeInsecureRequests?: boolean } = {}): RequestHandler => {
  const upgrade = options.upgradeInsecureRequests ?? true;
  const helmetHeaders = helmet({
    contentSecurityPolicy: {
      directives: {
        'font-src': ["'self'"],
        'style-src': ["'self'"],
        'upgrade-insecure-requests': upgrade ? [] : null,
      },
    },
  });
  return (req, res, next) => {
    res.setHeader('Permissions-Policy', PERMISSIONS_POLICY);
    helmetHeaders(req, res, next);
  };
};
