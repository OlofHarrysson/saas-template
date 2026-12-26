import { PostHog } from "posthog-node";

const POSTHOG_EU_HOST = "https://eu.i.posthog.com";

export default function PostHogClient() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) throw new Error("NEXT_PUBLIC_POSTHOG_KEY is not set");
  const posthogClient = new PostHog(key, {
    host: POSTHOG_EU_HOST,
    flushAt: 1,
    flushInterval: 0,
  });
  return posthogClient;
}

// To use this client, we import it into our pages and call it with the PostHogClient function:

// JavaScript

// import Link from 'next/link'
// import PostHogClient from '../posthog'

// export default async function About() {

//   const posthog = PostHogClient()
//   const flags = await posthog.getAllFlags(
//     'user_distinct_id' // replace with a user's distinct ID
//   );
//   await posthog.shutdown()

//   return (
//     <main>
//       <h1>About</h1>
//       <Link href="/">Go home</Link>
//       { flags['main-cta'] &&
//         <Link href="http://posthog.com/">Go to PostHog</Link>
//       }
//     </main>
//   )
// }
