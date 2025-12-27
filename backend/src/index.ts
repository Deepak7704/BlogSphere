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

const limiter = rateLimiter({
  windowMs: 10 * 1000,
  limit: 10,
  standardHeaders: true,
  keyGenerator: (c) => c.req.header('x-forwarded-for') || c.req.ip,
  message: 'Too many requests, please try again after some time.'
});
app.use('/*', limiter);()
app.use('/*',cors());

app.route("/api/v1/user",userRouter);
app.route("/api/v1/blogs",blogRouter);

export default app;

