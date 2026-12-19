import { Classic } from '@/components/aziz/Classic';
import { azizMeta, personLd } from '@/components/aziz/meta';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = azizMeta('tr', '/azizbicer/klasik', true);

export default function Page() {
  return (
    <>
      <Classic lang="tr" />
      <JsonLd data={personLd('tr')} />
    </>
  );
}
