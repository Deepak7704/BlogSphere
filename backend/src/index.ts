import { Hono } from 'hono'
import { userRouter } from './routes/user'
import { blogRouter } from './routes/blogs'
import { cors } from 'hono/cors'
import { rateLimiter } from 'hono-rate-limiter'

const app = new Hono<{
  Bindings:{
    DATABASE_URL : string,
    JWT_SECRET : string
  }
}>()

// Configure rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  keyGenerator: (c) => c.req.ip, // Use IP address to identify users
  // Optional: onLimitReached hook (e.g., to log when a limit is hit)
  // onLimitReached: (c) => {
  //   console.warn(`Rate limit exceeded for IP: ${c.req.ip}`);
  // },
});

app.use('/*', cors());
app.use(limiter); // Apply the rate limiter to all routes

app.route("/api/v1/user",userRouter);
app.route("/api/v1/blogs",blogRouter);

export default app;

