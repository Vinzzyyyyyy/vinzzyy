const STATIC_ALLOWED_ORIGINS = [
  "https://dewasila.my.id",
  "https://www.dewasila.my.id",
  "https://vinzzyy.my.id",
  "https://www.vinzzyy.my.id",
  "https://project.vinzzyy.my.id",
  "http://127.0.0.1:5500",
];

const LOCALHOST_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

export function applyCors(req, res, methods = "GET,POST,PUT,DELETE,OPTIONS") {
  const envOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);

  const allowedOrigins = new Set([...STATIC_ALLOWED_ORIGINS, ...envOrigins]);
  const origin = req.headers.origin;

  if (origin && (allowedOrigins.has(origin) || LOCALHOST_REGEX.test(origin))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return true;
  }

  return false;
}
