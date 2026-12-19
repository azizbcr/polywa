import { AzizHtml } from '@/components/aziz/Html';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AzizHtml lang="en">{children}</AzizHtml>;
}
