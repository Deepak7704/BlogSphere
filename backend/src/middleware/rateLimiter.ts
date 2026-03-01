import { Context, Next } from 'hono';

// A simple in-memory store for rate limiting.
// In a real Cloudflare Worker environment, this should be replaced with KV storage or Durable Objects
// for persistent and distributed rate limiting across worker instances.
const requests = new Map<string, { count: number; firstRequestTime: number }>();
const WINDOW_SIZE_IN_SECONDS = 60; // 1 minute window
const MAX_REQUESTS_PER_WINDOW = 100; // 100 requests per minute

export const rateLimiter = async (c: Context, next: Next) => {
  const ip = c.req.header('CF-Connecting-IP') || 'unknown'; // Cloudflare provides real IP in this header

  const now = Date.now();
  const windowStart = now - WINDOW_SIZE_IN_SECONDS * 1000;

  if (!requests.has(ip)) {
    requests.set(ip, { count: 1, firstRequestTime: now });
  } else {
    const data = requests.get(ip)!;

    // Remove old requests outside the current window
    if (data.firstRequestTime < windowStart) {
      requests.set(ip, { count: 1, firstRequestTime: now });
    } else {
      data.count++;
      requests.set(ip, data);
    }
  }

  const currentRequestCount = requests.get(ip)!.count;

  if (currentRequestCount > MAX_REQUESTS_PER_WINDOW) {
    c.status(429); // Too Many Requests
    return c.json({ message: 'Too many requests, please try again after some time.' });
  }

  await next();
};
