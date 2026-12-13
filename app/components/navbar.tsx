'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const loadSession = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      setUser(currentUser);

      if (currentUser) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', currentUser.id)
          .single();
        setRole(profile?.role ?? 'customer');
      } else {
        setRole(null);
      }
    };

    loadSession();

    // Update navbar immediately on login or logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const activeUser = session?.user ?? null;
        setUser(activeUser);

        if (activeUser) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', activeUser.id)
            .single();
          setRole(profile?.role ?? 'customer');
        } else {
          setRole(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  };

  return (
    <nav className="sticky top-0 z-40 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      {/* Brand Logo */}
      <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
        Gadget<span className="text-blue-600">Store</span>
      </Link>

      {/* Navigation & Auth Actions */}
      <div className="flex items-center gap-4">
        <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Store
        </Link>

        {role === 'admin' && (
          <Link
            href="/admin"
            className="text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-200 transition"
          >
            Admin Panel
          </Link>
        )}

        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-500">
              {user.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm font-medium border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            href="/auth/login"
            className="text-sm font-semibold bg-blue-600 text-white px-4 py-1.5 rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}