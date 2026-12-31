import type { ReactNode } from 'react';
import { TondeStoreProvider } from '@/store/tonde-store';
import { AdminShell } from '@/components/admin/shell/admin-shell';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <TondeStoreProvider>
      <AdminShell>{children}</AdminShell>
    </TondeStoreProvider>
  );
}
