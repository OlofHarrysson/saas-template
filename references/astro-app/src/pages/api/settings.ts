import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { userSettings } from '../../db/schema';
import { settingsSchema, type Settings } from '../../lib/settings';

export const prerender = false;

const signInFirst = () => Response.json({ error: 'Sign in first' }, { status: 401 });

export const GET: APIRoute = async ({ locals: { user } }) => {
  if (!user) return signInFirst();
  const saved = await db.query.userSettings.findFirst({ where: eq(userSettings.userId, user.id) });
  return Response.json({ displayName: saved?.displayName ?? '' } satisfies Settings);
};

export const PUT: APIRoute = async ({ locals: { user }, request }) => {
  if (!user) return signInFirst();
  const input = settingsSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: 'Invalid settings' }, { status: 400 });
  const displayName = input.data.displayName || null;
  await db.insert(userSettings).values({ userId: user.id, displayName })
    .onConflictDoUpdate({ target: userSettings.userId, set: { displayName } });
  return Response.json(input.data);
};
