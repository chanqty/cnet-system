import { NextRequest, NextResponse } from 'next/server';
import { authenticateEmployee } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account.' }, { status: 401 });
    const body = await request.json();
    const fullName = String(body.fullName || '').trim();
    if (fullName.length < 2 || fullName.length > 100) {
      return NextResponse.json({ error: 'Enter a name between 2 and 100 characters.' }, { status: 400 });
    }

    const { error } = await identity.admin
      .from('employees')
      .update({ full_name: fullName })
      .eq('auth_user_id', identity.user.id);
    if (error) throw error;

    const { error: metadataError } = await identity.admin.auth.admin.updateUserById(identity.user.id, {
      user_metadata: { ...identity.user.user_metadata, full_name: fullName }
    });
    if (metadataError) throw metadataError;
    return NextResponse.json({ fullName });
  } catch (error) {
    console.error('Profile update failed:', error);
    return NextResponse.json({ error: 'Unable to save profile changes.' }, { status: 500 });
  }
}
