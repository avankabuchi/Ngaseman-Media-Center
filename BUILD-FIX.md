# Vercel build fix

Fixed TypeScript TS7006 in `src/lib/supabase/server.ts` by explicitly typing the Supabase SSR cookie batch passed to `setAll`.

The original callback parameter was implicitly `any` under the project's TypeScript settings. The callback now declares the cookie name, value, and options fields explicitly.

After replacing the project files in GitHub, push to `main` and let Vercel redeploy. Confirm the deployment uses the expected Supabase environment variables in Vercel Project Settings > Environment Variables.
