// TUM HUM basket - Supabase public config.
// The anon key is public by design; database Row Level Security is the security boundary.
// Never put a service-role key in this file or anywhere in htdocs.
const SUPABASE_CONFIG = (function () {
  var defUrl = "https://ysugaslkvsllfddjyffg.supabase.co";
  var defKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzdWdhc2xrdnNsbGZkZGp5ZmZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0NDI2ODQsImV4cCI6MjEwMzAxODY4NH0.9JR4urDo02in8zEGwgjcB0tde6tp9HZ_llgjjXouw6Q";
  var savedUrl = '', savedKey = '';
  try {
    savedUrl = localStorage.getItem('thb_supabase_url') || '';
    savedKey = localStorage.getItem('thb_supabase_key') || '';
  } catch (e) {}
  return {
    url: /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(savedUrl) ? savedUrl : defUrl,
    anonKey: (savedKey.length > 20 && savedKey.length < 500) ? savedKey : defKey,
    supabaseOnly: false,
    table: 'products'
  };
})();
function isSupabaseConfigured() {
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SUPABASE_CONFIG.url) &&
    SUPABASE_CONFIG.anonKey.length > 20;
}
