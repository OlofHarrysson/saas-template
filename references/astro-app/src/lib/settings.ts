import { z } from 'zod';

/** What the settings API accepts and returns. The server and the browser both check against it. */
export const settingsSchema = z.object({ displayName: z.string().trim().max(80) });
export type Settings = z.infer<typeof settingsSchema>;
