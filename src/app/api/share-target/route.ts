import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const files = form.getAll('screenshots') as File[];
    if (!files.length) return NextResponse.redirect(new URL('/plan', req.url));

    // Encode images to base64 and store in a cookie so the plan page can read them
    const encoded = await Promise.all(
      files.map(async (f) => {
        const buf = await f.arrayBuffer();
        return { name: f.name, type: f.type, data: Buffer.from(buf).toString('base64') };
      })
    );

    const response = NextResponse.redirect(new URL('/plan?shared=1', req.url));
    response.cookies.set('shared_screenshots', JSON.stringify(encoded), {
      httpOnly: true,
      maxAge: 300, // 5 minutes — only needed to get to the plan page
      path: '/',
    });
    return response;
  } catch {
    return NextResponse.redirect(new URL('/plan', req.url));
  }
}
