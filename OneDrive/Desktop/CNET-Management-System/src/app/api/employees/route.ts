import { NextRequest, NextResponse } from 'next/server';
import { authenticateEmployee } from '@/lib/server/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const identity = await authenticateEmployee(request);
    if (!identity) return NextResponse.json({ error: 'Sign in with an active employee account.' }, { status: 401 });
    if (!['ADMIN', 'OWNER'].includes(identity.employee.role)) {
      return NextResponse.json({ error: 'Only Admin or Owner can create employee accounts.' }, { status: 403 });
    }

    const body = await request.json();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const role = String(body.role || '').toUpperCase();
    const position = String(body.position || '').trim();
    const department = String(body.department || '').trim();
    const baseSalary = Number(body.baseSalary);
    const employeeId = body.employeeId ? String(body.employeeId) : null;
    const allowedRoles = ['ADMIN', 'OWNER', 'HR', 'OFFICE_STAFF', 'TECHNICIAN'];

    if (!email || password.length < 8) {
      return NextResponse.json({ error: 'Provide a valid email and a password with at least 8 characters.' }, { status: 400 });
    }

    let employeeToLink: {
      id: string | number;
      full_name: string;
      role: string;
      position: string;
      department: string;
      base_salary: number;
      auth_user_id: string | null;
      is_active: boolean;
    } | null = null;

    if (employeeId) {
      const { data: employee, error: lookupError } = await identity.admin
        .from('employees')
        .select('id, full_name, role, position, department, base_salary, auth_user_id, is_active')
        .eq('id', employeeId)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (!employee) return NextResponse.json({ error: 'Employee record not found.' }, { status: 404 });
      if (employee.auth_user_id) {
        return NextResponse.json({ error: 'This employee already has a linked sign-in account.' }, { status: 409 });
      }
      if (!employee.is_active) {
        return NextResponse.json({ error: 'Reactivate this employee before linking a sign-in account.' }, { status: 400 });
      }
      employeeToLink = employee;
    } else if (!fullName || !allowedRoles.includes(role) || !position || !department || !Number.isFinite(baseSalary)) {
      return NextResponse.json({ error: 'Provide a name, valid email, password with at least 8 characters, role, position, department, and salary.' }, { status: 400 });
    }

    const accountName = employeeToLink?.full_name || fullName;
    const accountRole = employeeToLink?.role || role;
    const { data: created, error: createError } = await identity.admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: accountName, role: accountRole }
    });
    if (createError || !created.user) {
      return NextResponse.json({ error: createError?.message || 'Unable to create the authentication account.' }, { status: 400 });
    }
    const createdUserId = created.user.id;

    const employeeWrite = employeeToLink
      ? await identity.admin
        .from('employees')
        .update({ email, auth_user_id: createdUserId })
        .eq('id', employeeToLink.id)
        .is('auth_user_id', null)
        .select('id')
        .maybeSingle()
      : await identity.admin.from('employees').insert([{
        full_name: fullName,
        email,
        auth_user_id: createdUserId,
        position,
        department,
        role,
        base_salary: baseSalary,
        is_active: true
      }]);
    const employeeError = employeeWrite.error;
    if (employeeError || (employeeToLink && !employeeWrite.data)) {
      const { error: rollbackError } = await identity.admin.auth.admin.deleteUser(createdUserId);
      if (rollbackError) {
        console.error('Unable to roll back the new Auth user after employee write failure:', rollbackError);
        return NextResponse.json({ error: 'Employee update failed and the new sign-in account could not be rolled back. Contact an administrator before retrying.' }, { status: 500 });
      }
      if (employeeToLink && !employeeWrite.data) {
        return NextResponse.json({ error: 'This employee was linked by another administrator. Refresh the employee list and try again.' }, { status: 409 });
      }
      return NextResponse.json({ error: employeeError?.message || 'Unable to save the employee account.' }, { status: 400 });
    }

    return NextResponse.json({ created: true, linkedExistingEmployee: Boolean(employeeToLink) }, { status: 201 });
  } catch (error) {
    console.error('Employee account creation failed:', error);
    if (error instanceof Error && error.message.includes('SUPABASE_SERVICE_ROLE_KEY')) {
      return NextResponse.json({
        error: 'Server setup is incomplete: SUPABASE_SERVICE_ROLE_KEY is missing. Locally, add it to .env.local in the app folder and restart the server; on Vercel, add it as a server environment variable and redeploy. Never use a NEXT_PUBLIC_ prefix or commit this secret.'
      }, { status: 503 });
    }
    return NextResponse.json({ error: 'Unable to create the employee account. Check server configuration and database logs.' }, { status: 500 });
  }
}
