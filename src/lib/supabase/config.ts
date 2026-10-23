// Supabase isn't connected until .env.local is filled in (see
// .env.local.example). Everything that touches the database checks this
// first so the app degrades to a clear message instead of throwing
// "Your project's URL and Key are required to create a Supabase client!".
export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export const NOT_CONFIGURED_MESSAGE =
  "The database isn't connected yet, so accounts can't be created. Add your Supabase keys to .env.local to enable this.";
