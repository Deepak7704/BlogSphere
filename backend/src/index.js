import { Hono } from 'hono';
import { userRouter } from './routes/user';
import { blogRouter } from './routes/blogs';
import { cors } from 'hono/cors';import { rateLimiter } from 'hono/middleware/rate-limiter';
const app = new Hono();
app.use('/*', cors());app.use(
  '/api/*',
  rateLimiter({
    windowMs: 15 * 60 * 1000, 
    limit: 100, 
    standardHeaders: true, 
    handler: (c) => {
      return c.json({
        message: 'Too many requests, please try again later.'
      }, 429);
    }
  })
);
app.route("/api/v1/user", userRouter);
app.route("/api/v1/blogs", blogRouter);
export default app;
