import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { NextRequest } from 'next/server';
import { SUPABASE_URL } from '@/lib/supabaseConfig';

export interface AuthenticatedEmployee {
  id: string | number;
  auth_user_id: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export function createSupabaseAdmin(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY. Add it as a server-only environment variable and restart the app.');
  }
  return createClient(SUPABASE_URL, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

export async function authenticateEmployee(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;

  const admin = createSupabaseAdmin();
  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user) return null;

  const { data: employee, error } = await admin
    .from('employees')
    .select('id, auth_user_id, full_name, role, is_active')
    .eq('auth_user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (!employee || !employee.is_active) return null;

  return { admin, user, employee: employee as AuthenticatedEmployee };
}

export function isManagementRole(role: string): boolean {
  return ['ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF'].includes(role);
}
