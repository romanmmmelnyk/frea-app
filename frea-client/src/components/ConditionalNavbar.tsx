'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';

export function ConditionalNavbar() {
  const pathname = usePathname();
  
  // Don't show Navbar on /app routes since they have their own navigation
  if (pathname?.startsWith('/app')) {
    return null;
  }
  
  return <Navbar />;
}
