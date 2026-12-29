import { createHandler } from './handler.mjs';

Deno.serve(createHandler({
  supabaseUrl: Deno.env.get('SUPABASE_URL') ?? '',
  publishableKey: Deno.env.get('SUPABASE_ANON_KEY') ?? '',
  ownerId: Deno.env.get('PORTFOLIO_OWNER_ID') ?? '',
  githubToken: Deno.env.get('PORTFOLIO_GITHUB_TOKEN') ?? '',
}));
