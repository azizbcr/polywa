import { ScopedMessages } from '@/components/i18n/ScopedMessages';

/** Sends this section's translation namespaces to its client components (the root layout sends only the shell's). */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ScopedMessages ns={['formulations', 'basis']}>{children}</ScopedMessages>;
}
