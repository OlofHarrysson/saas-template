import { PUBLIC_ANALYTICS_ENABLED, PUBLIC_POSTHOG_KEY } from 'astro:env/client';

// Adapted from ai-girlfriend-content; product-specific events and cookies stay there.
const posthogKey = PUBLIC_POSTHOG_KEY;
if (import.meta.env.PROD && PUBLIC_ANALYTICS_ENABLED && posthogKey) {
  const optOutNow = new URLSearchParams(window.location.search).get('analytics') === 'off';
  void import('posthog-js').then(({ default: posthog }) => {
    posthog.init(posthogKey, {
      api_host: '/improve-now', // Proxied through vercel.json so ad blockers don't drop events
      // Why: PostHog's server tells the SDK to send everything after a page's first events to /i/v0/e/, and the
      // EasyPrivacy blocklist stops that path on every site, also through our proxy. Vercel can also redirect addresses
      // that end in a slash, and an event sent just before a tab closes gets lost in that extra hop. PostHog's older
      // address, /e, avoids both. Found in Label Me on 27 December 2026, where 8 of 10 saves were missing.
      // Revisit when events go missing: look for "/e/" and "/i/v0/e" in https://easylist.to/easylist/easyprivacy.txt.
      rewriteRequestPath(url) {
        if (['/improve-now/e/', '/improve-now/i/v0/e/'].includes(url.pathname)) url.pathname = '/improve-now/e';
        return url;
      },
      ui_host: 'https://eu.posthog.com', // PostHog's own links can't go through the proxy
      defaults: '2026-06-25',
      capture_pageview: !optOutNow,
      capture_pageleave: !optOutNow,
      opt_out_capturing_by_default: optOutNow,
      opt_out_capturing_persistence_type: 'cookie',
      consent_persistence_name: 'olof_analytics_consent', // Shared, so ?analytics=off on one of Olof's sites covers its sibling subdomains
      cross_subdomain_cookie: true,
      loaded(client) {
        if (!optOutNow) return;
        client.opt_out_capturing();
        const url = new URL(window.location.href);
        url.searchParams.delete('analytics');
        window.history.replaceState(window.history.state, '', url);
      },
      // Pageviews only: decide on clicks, recordings and consent in the new project.
      autocapture: false,
      disable_session_recording: true,
      person_profiles: 'identified_only',
    });
  });
}
