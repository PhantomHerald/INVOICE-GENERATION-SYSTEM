import { redirect } from 'next/navigation';
import { getCurrentContext, type CurrentContext } from '@/lib/auth/getCurrentUser';

export async function requireCurrentContext(): Promise<CurrentContext> {
  const context = await getCurrentContext();
  if (!context) {
    redirect('/login');
  }
  return context;
}
