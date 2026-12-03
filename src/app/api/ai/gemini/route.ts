import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-flash-latest',
  'gemini-1.5-flash',
];

export async function POST(req: NextRequest) {
  try {
    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENAI_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
      '';

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY belum dikonfigurasi di file .env server.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { contents, models } = body || {};

    if (!Array.isArray(contents) || contents.length === 0) {
      return NextResponse.json({ error: 'Payload contents tidak valid.' }, { status: 400 });
    }

    const candidateModels: string[] =
      Array.isArray(models) && models.length > 0 ? models : DEFAULT_MODELS;

    let lastError = '';
    for (const model of candidateModels) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
        });

        if (res.ok) {
          const data = await res.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          if (text) {
            return NextResponse.json({ text, model });
          }
        } else {
          const errJson = await res.json().catch(() => ({}));
          lastError = errJson.error?.message || `HTTP ${res.status}`;
        }
      } catch (e: any) {
        lastError = e?.message || String(e);
      }
    }

    return NextResponse.json(
      { error: lastError || 'Semua endpoint model Gemini sedang tidak tersedia.' },
      { status: 502 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Gagal memproses permintaan AI.' },
      { status: 500 }
    );
  }
}
