# Initial load optimization rollout

- Home and blog index use an anonymous Supabase read client, published content only, with 60-second revalidation.
- Home query count reduced from 3 to 1 on regeneration. Hero and header visible without entrance animation.
- No session refresh on the exact public routes; protected routes retain existing checks. Existing root providers remain except Query Devtools.
- Project summaries omit private company metrics. No database migrations or RLS changes.
- Follow-ups: blog pagination, detail query/view-counter repair, provider scoping, timeline animation and technical article publication.

## Required checks before production

1. Run production build and type checks. Confirm ISR for home and blog.
2. Preview smoke test home, blog, projects, timeline, blog details, theme, mobile navigation and admin redirects.
3. Verify authenticated login, edit and publish/unpublish with a disposable post and cache refresh.
4. Compare cold and warm performance with Lighthouse and Web Vitals. Do not claim measured speedup without data.
5. Release only after checks pass; revert or roll back if regressions appear.
