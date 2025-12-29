import { useEffect, useState } from 'react';
import { useSupabase } from '@/app/providers/supabase-provider';
import { createClient } from '@/lib/supabase/client';

export function useAdmin() {
  const { user, loading: authLoading } = useSupabase();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { data } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      setIsAdmin(data?.role === 'admin');
      setLoading(false);
    };

    if (!authLoading) {
      checkAdmin();
    }
  }, [user, authLoading]);

  return {
    isAdmin,
    loading: authLoading || loading,
    user,
  };
}