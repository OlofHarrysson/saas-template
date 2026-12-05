import {
  BETTER_AUTH_SECRET, BETTER_AUTH_URL, EMAIL_FROM, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RESEND_API_KEY,
} from 'astro:env/server';
import { db } from '../db/client';
import { createAuth } from './create-auth';

export const auth = createAuth(db, {
  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,
  googleClientId: GOOGLE_CLIENT_ID,
  googleClientSecret: GOOGLE_CLIENT_SECRET,
  resendApiKey: RESEND_API_KEY,
  emailFrom: EMAIL_FROM,
});
