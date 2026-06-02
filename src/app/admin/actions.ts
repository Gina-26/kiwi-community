'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createAdminSupabaseClient } from '@/lib/supabase-server';

export async function adminLogin(formData: FormData): Promise<void> {
  const pwd = (formData.get('password') as string)?.trim();
  const adminPwd = process.env.ADMIN_PASSWORD ?? '';

  if (adminPwd.length > 0 && pwd === adminPwd) {
    const cookieStore = await cookies();
    cookieStore.set('kiwi_admin', adminPwd, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8, // 8 hours
      path: '/',
    });
  }
  redirect('/admin');
}

export async function adminLogout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('kiwi_admin');
  redirect('/admin');
}

export async function adminDeletePost(postId: string): Promise<void> {
  const supabase = createAdminSupabaseClient();
  await supabase.from('posts').delete().eq('id', postId);
  revalidatePath('/admin');
  revalidatePath('/');
  revalidatePath('/hot');
}

export async function adminDismissReport(reportId: string): Promise<void> {
  const supabase = createAdminSupabaseClient();
  await supabase.from('reports').delete().eq('id', reportId);
  revalidatePath('/admin');
}

export async function adminDismissAllReports(postId: string): Promise<void> {
  const supabase = createAdminSupabaseClient();
  await supabase.from('reports').delete().eq('post_id', postId);
  revalidatePath('/admin');
}
