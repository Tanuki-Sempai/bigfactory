import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY!);

// sujets autorisés
const SUBJECT_TAGS: Record<string, string> = {
  général: '[Contact général]',
  production: '[Production]',
  shop: '[Shop]',
  événement: '[Événement]',
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message } = body;

    /* ---------------- VALIDATION ---------------- */

    if (
      !name ||
      !email ||
      !subject ||
      !message
    ) {
      return NextResponse.json(
        { error: 'Champs manquants' },
        { status: 400 }
      );
    }

    if (typeof name !== 'string' || name.length < 2) {
      return NextResponse.json(
        { error: 'Nom invalide' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'Email invalide' },
        { status: 400 }
      );
    }

    if (!SUBJECT_TAGS[subject]) {
      return NextResponse.json(
        { error: 'Sujet invalide' },
        { status: 400 }
      );
    }

    if (message.length < 10) {
      return NextResponse.json(
        { error: 'Message trop court' },
        { status: 400 }
      );
    }

    /* ---------------- EMAIL ---------------- */

    const subjectTag = SUBJECT_TAGS[subject];

    await resend.emails.send({
      from: 'Big Factory <no-reply@bigfactory.be>',
      to: 'bigfactory.corp@gmail.com',
      replyTo: email,
      subject: `${subjectTag} Nouveau message de ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif">
          <h2>${subjectTag}</h2>
          <p><strong>Nom :</strong> ${name}</p>
          <p><strong>Email :</strong> ${email}</p>
          <p><strong>Sujet :</strong> ${subject}</p>
          <hr />
          <p>${message.replace(/\n/g, '<br/>')}</p>
        </div>
      `,
    });

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('CONTACT API ERROR:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
