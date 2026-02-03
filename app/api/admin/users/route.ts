import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { data: adminUser, error: adminError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (adminError) {
      return NextResponse.json({ error: 'Erreur lors de la vérification' }, { status: 500 });
    }

    if (adminUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('users')
      .select('id, email, first_name, last_name, role, is_blocked, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json(data || []);
  } catch (error: any) {
    console.error('Erreur API users GET:', error);
    return NextResponse.json({ error: error.message || 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const adminClient = createAdminClient();

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { data: adminUser, error: adminError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (adminError || adminUser?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await request.json();
    const { email, first_name, last_name, password, role } = body;

    if (!email || !password || !first_name || !last_name) {
      return NextResponse.json({ error: 'Champs requis manquants' }, { status: 400 });
    }

    // Créer l'utilisateur avec le client admin (service role)
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        first_name,
        last_name,
      }
    });

    if (authError) {
      console.log('Erreur auth create:', authError);
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'Erreur création compte' }, { status: 500 });
    }

    // Créer le profil utilisateur dans la table 'users'
    const { error: profileError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email,
          first_name,
          last_name,
          role: role || 'user',
          is_blocked: false,
        },
      ]);

    if (profileError) {
      console.log('Erreur profile create:', profileError);
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    return NextResponse.json({ 
      id: authData.user.id, 
      email, 
      first_name, 
      last_name, 
      role: role || 'user',
      is_blocked: false,
    });
  } catch (error: any) {
    console.error('Erreur API users POST:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}