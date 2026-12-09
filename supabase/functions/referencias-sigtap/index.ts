import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { responderReferencias } from "./handler.ts";

Deno.serve(async req => {
  try {
    return await responderReferencias(req, async token => {
      const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
      const { data, error } = await client.auth.getUser(token);
      return !error && Boolean(data.user);
    }, corsHeaders);
  } catch {
    return new Response(JSON.stringify({ error: "Não foi possível carregar a base SIGTAP." }), { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
});
