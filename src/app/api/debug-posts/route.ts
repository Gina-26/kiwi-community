import { createAdminSupabaseClient } from '@/lib/supabase-server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function GET() {
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const svc  = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // 1. Check env vars are present
  const envCheck = {
    SUPABASE_URL:       url  ? `${url.slice(0, 30)}…` : '❌ MISSING',
    ANON_KEY_present:   anon ? '✅' : '❌ MISSING',
    SERVICE_KEY_present: svc ? '✅' : '❌ MISSING',
  };

  // 2. Query with anon key (what the site uses)
  let anonResult: { count: number | null; error: string | null; firstRow: unknown } = { count: null, error: null, firstRow: null };
  try {
    const anonClient = createClient(url!, anon!);
    const { data, error, count } = await anonClient
      .from('posts')
      .select('*', { count: 'exact' })
      .limit(1);
    anonResult = {
      count: count ?? (data?.length ?? 0),
      error: error ? `${error.code}: ${error.message}` : null,
      firstRow: data?.[0] ?? null,
    };
  } catch (e) {
    anonResult.error = String(e);
  }

  // 3. Query with service role key (bypasses RLS)
  let adminResult: { count: number | null; error: string | null } = { count: null, error: null };
  try {
    const admin = createAdminSupabaseClient();
    const { count, error } = await admin
      .from('posts')
      .select('*', { count: 'exact', head: true });
    adminResult = {
      count: count ?? null,
      error: error ? `${error.code}: ${error.message}` : null,
    };
  } catch (e) {
    adminResult.error = String(e);
  }

  return Response.json({
    env: envCheck,
    anonKey_query: anonResult,
    serviceKey_query: adminResult,
    diagnosis:
      adminResult.count && !anonResult.count
        ? '⚠️ 数据存在但 anon key 查不到 → RLS 策略问题'
        : !adminResult.count && !anonResult.count
        ? '❌ 两种方式都查不到 → 数据库为空或连接错误'
        : anonResult.error
        ? `❌ Anon key 查询报错 → 检查 env var 或 RLS`
        : '✅ 正常，数据可查到',
  });
}
