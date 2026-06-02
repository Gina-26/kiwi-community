import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  // Client created at request time so build-time env var absence doesn't crash
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const { path, referrer } = await req.json();

    if (!path || typeof path !== 'string' || path.startsWith('/admin')) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // Vercel injects geo headers automatically on deployed instances
    const country = req.headers.get('x-vercel-ip-country') ?? null;
    const cityRaw = req.headers.get('x-vercel-ip-city');
    const city = cityRaw ? decodeURIComponent(cityRaw) : null;

    await supabase.from('page_views').insert({
      path,
      country,
      city,
      referrer: referrer ?? null,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
