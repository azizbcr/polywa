import Desktop from '@/components/aziz/Desktop';
import { COPY } from '@/components/aziz/content';
import { azizMeta, personLd } from '@/components/aziz/meta';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata = azizMeta('tr', '/azizbicer', false);

/** aziz's personal site: a desktop. The classic view (/azizbicer/klasik) is the indexable twin. */
export default function Page() {
  const c = COPY.tr;
  return (
    <>
      <Desktop initialLang="tr" />
      <div className="sr-only">
        <p>{c.name}, {c.role}. {c.thesis}</p>
        <a href="/azizbicer/klasik">{c.menu.classic}</a> · <a href="/azizbicer/classic">Classic view (English)</a>
      </div>
      <noscript>
        <p className="ab-noscript"><a href="/azizbicer/klasik">{c.menu.classic} →</a></p>
      </noscript>
      <JsonLd data={personLd('tr')} />
    </>
  );
}
