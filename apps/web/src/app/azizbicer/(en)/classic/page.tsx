import { Classic } from '@/components/aziz/Classic';
import { azizMeta, personLd } from '@/components/aziz/meta';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = azizMeta('en', '/azizbicer/classic', true);

export default function Page() {
  return (
    <>
      <Classic lang="en" />
      <JsonLd data={personLd('en')} />
    </>
  );
}
