import { Hono } from 'hono'
import { userRouter } from './routes/user'
import { blogRouter } from './routes/blogs'
import { cors } from 'hono/cors'
import { rateLimiter } from '@hono/rate-limiter'


const app = new Hono<{
  Bindings:{
    DATABASE_URL : string,
    JWT_SECRET : string
  }
}>()
app.use('/*',cors());

const limiter = rateLimiter({
  windowMs: 10 * 1000,
  limit: 5,
  standardHeaders: true,
  keyGenerator: (c) => c.req.ip || 'anonymous',
  message: 'Too many requests, please try again after some time.',
});

app.use('/api/v1/*', limiter);

app.route("/api/v1/user",userRouter);
app.route("/api/v1/blogs",blogRouter);

export default app;

