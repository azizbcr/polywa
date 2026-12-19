import { PageTransition } from '@/components/motion/PageTransition';

/**
 * Re-mounted on every navigation (unlike the layout), so the page's view transition gets enter/exit events.
 * Each section has its own entrance (see PageTransition); they share one easing family and duration scale.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
