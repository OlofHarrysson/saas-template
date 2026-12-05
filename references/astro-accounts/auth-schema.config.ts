// Loaded only by `npm run auth:schema`, which writes Better Auth's tables to src/db/auth-schema.ts.
import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as schema from './src/db/schema';
import { createAuth } from './src/lib/create-auth';

export const auth = createAuth(drizzle(createClient({ url: ':memory:' }), { schema }), {
  secret: 'schema-generation-only-0000000000000000',
  baseURL: 'http://localhost',
  googleClientId: 'schema-generation-only',
  googleClientSecret: 'schema-generation-only',
  resendApiKey: 're_schema_generation_only',
  emailFrom: 'schema@example.com',
});
