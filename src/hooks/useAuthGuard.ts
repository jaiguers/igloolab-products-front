'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { useAppSelector } from '@/store/hooks';

const useAuthGuard = () => {
  const token = useAppSelector((state) => state.auth.token);
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      Swal.fire({
        icon: 'warning',
        title: 'Session Required',
        text: 'Please log in to continue.',
        confirmButtonText: 'Go to login',
      }).then(() => {
        router.replace('/login');
      });
    }
  }, [token, router]);
};

export default useAuthGuard;

