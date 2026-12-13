import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://kqrkwrpfxscamgrxycph.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISH_KEY || 'sb_publishable_DjBBDhhLAEvS4_1rMpkfmw_orVMUxUw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
