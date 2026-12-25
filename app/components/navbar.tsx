'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { LogIn,
    LogOut,
    ShieldCheck,
    User as UserIcon ,
    ShoppingCart

 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Navbar() {
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  

  // 1. Load session & listen for login/logout changes
  useEffect(() => {
    const fetchRole = async (activeUser: User | null) => {
      if (!activeUser) {
        setRole(null);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', activeUser.id)
        .single();

      setRole(profile?.role ?? 'customer');
    };

    const loadSession = async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      setUser(currentUser);
      await fetchRole(currentUser);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const activeUser = session?.user ?? null;
      setUser(activeUser);
      await fetchRole(activeUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  // 2. Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
  };

  return (
    <nav className="sticky top-0 z-40 h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      {/* Brand Logo */}
      <Link href="/" className="text-xl font-bold tracking-tight text-slate-900">
        Gadget<span className="text-[#FF5500]">Store</span>
      </Link>

      {/* Navigation & Account Dropdown */}
      <div className="flex items-center gap-4">
        <div className="relative" ref={dropdownRef}>
          {/* Account Icon Trigger */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label="Account menu"
            aria-expanded={isOpen}
            aria-haspopup="menu"
            className={`relative w-10 h-10 rounded-full flex items-center justify-center border transition cursor-pointer 
              ${
              user
                ? 'bg-blue-50 border-blue-200 text-[#FF5500] hover:bg-blue-100'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            {user && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#FF5500] border-2 border-white rounded-full"
              />
            )}
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-max min-w-[180px] max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg py-2.5 px-1.5 z-50"            >
              {user ? (
                <>
                  <div className="px-3 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-medium text-slate-900 truncate">
                      {user.email}
                    </p>
                    <span
                      className={`inline-block mt-1 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                        role === 'admin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {role === 'admin' ? 'Admin' : 'Customer'}
                    </span>
                  </div>


                {role === 'admin' && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span>Admin Panel</span>
                    </Link>
                  )}


                  {/* Profile (placeholder — swap to <Link href="/profile"> later) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => setIsOpen(false)}
          className="w-full flex items-center justify-between gap-4 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition whitespace-nowrap cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <UserIcon className="w-4 h-4 text-slate-500" />
            <span>Profile</span>
          </span>
          <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
            Soon
          </span>
        </button>

        {/* Cart (placeholder — swap to <Link href="/cart"> or drawer later) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => setIsOpen(false)}
          className="w-full flex items-center justify-between gap-4 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg transition whitespace-nowrap cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <ShoppingCart className="w-4 h-4 text-slate-500" />
            <span>Cart</span>
          </span>
          <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
            Soon
          </span>
        </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">
                      Account
                    </p>
                    <p className="text-xs text-slate-500">
                      Sign in to Buy Stuff
                    </p>
                  </div>

                  <Link
                    href="/auth/login"
                    role="menuitem"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 px-2 py-1.5 text-sm font-medium text-[#FF5500] hover:bg-blue-50 transition"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}