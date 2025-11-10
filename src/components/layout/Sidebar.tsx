'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import Swal from 'sweetalert2';
import { clearSession } from '@/store/auth/authSlice';
import { useAppDispatch } from '@/store/hooks';

const navItems = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Products', href: '/dashboard/products' },
];

const Sidebar = () => {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleLogout = async () => {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Log out',
      text: 'Do you want to end the current session?',
      showCancelButton: true,
      confirmButtonText: 'Yes, log out',
      cancelButtonText: 'Cancel',
    });

    if (result.isConfirmed) {
      dispatch(clearSession());
      Swal.fire({
        icon: 'success',
        title: 'Logged out',
        timer: 1200,
        showConfirmButton: false,
      }).then(() => {
        router.replace('/login');
      });
    }
  };

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-white">
      <div className="px-6 py-8">
        <h1 className="text-2xl font-semibold text-slate-900">Product Admin</h1>
      </div>
      <nav className="flex-1 space-y-2 px-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'block rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-slate-100 hover:text-slate-900',
              pathname === item.href ? 'bg-slate-900 text-white' : 'text-slate-600',
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-600"
        >
          Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

