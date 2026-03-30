import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://wstffrensfzezgrxldig.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzdGZmcmVuc2Z6ZXpncnhsZGlnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5MDA0MDUsImV4cCI6MjA5MDQ3NjQwNX0.cXrSFUlQdxxd_G3wPZScHYprpOCQsTTRcaHOPDynGdE';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
