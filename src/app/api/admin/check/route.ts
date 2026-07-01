import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('admin_authenticated');
  const isAdmin = authCookie?.value === 'true';
  return NextResponse.json({ isAdmin });
}
