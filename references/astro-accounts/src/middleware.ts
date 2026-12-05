import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.user = null;
  context.locals.session = null;
  if (context.isPrerendered || context.url.pathname.startsWith('/api/auth/')) return next();
  const { auth } = await import('./lib/auth');
  const data = await auth.api.getSession({ headers: context.request.headers });
  context.locals.user = data?.user ?? null;
  context.locals.session = data?.session ?? null;
  return next();
});
