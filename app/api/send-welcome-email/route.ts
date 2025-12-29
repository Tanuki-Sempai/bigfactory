import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { email, prenom } = await req.json();

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`
    },
    body: JSON.stringify({
      from: 'newsletter@bigfactory.com',
      to: email,
      subject: `Bienvenue ${prenom} !`,
      html: `<p>Salut ${prenom}, merci pour votre inscription à notre newsletter ! 🎵</p>`
    })
  });

  if (!res.ok) {
    return NextResponse.json({ error: 'Impossible d’envoyer l’email' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
