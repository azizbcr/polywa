import type { PhotoKey } from '@polywa/content';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/brand/Reveal';
import { Photo } from './Photo';
import { LoopVideo } from './LoopVideo';

export interface FieldTile { key: string; photo: PhotoKey; title: string; body: string; href: string; position?: string; video?: string }

/**
 * Home "from the floor" mosaic: five places on a plastics site, each a short silent loop (photo underneath
 * as the fallback) that opens the section covering it. Desktop: one tall tile on the left, four on a 2x2 grid to its right. Phones: one column.
 */
export function PhotoField({ tiles }: { tiles: FieldTile[] }) {
  return (
    <Reveal as="ol" threshold={0.15} className="photo-wipe grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
      {tiles.map((t, i) => (
        <li key={t.key} className={i === 0 ? 'sm:col-span-2 lg:col-span-2 lg:row-span-2' : ''}>
          <Link href={t.href} className="group relative flex h-full min-h-[17rem] overflow-hidden rounded-sm bg-ink text-white lg:min-h-[19rem]">
            {t.video ? (
              <LoopVideo src={`/video/${t.video}.mp4`} poster={`/video/${t.video}.jpg`} className="photo-img absolute inset-0 size-full object-cover" />
            ) : (
              <Photo
                photo={t.photo}
                sizes={i === 0 ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
                widths={i === 0 ? [640, 960, 1400, 2000] : [480, 720, 1000]}
                position={t.position}
                className="photo-img kb absolute inset-0 size-full object-cover"
              />
            )}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(20_23_26/0)_25%,rgb(20_23_26/0.55)_55%,rgb(20_23_26/0.92))]" />
            <span className="relative mt-auto block p-5 lg:p-6">
              <span className="font-mono text-xs text-[#F7782A]">0{i + 1}</span>
              <span className={`mt-1 block font-display font-extrabold leading-tight ${i === 0 ? 'text-[1.75rem] lg:text-[2.25rem]' : 'text-xl'}`}>{t.title}</span>
              <span className={`mt-2 block leading-snug text-white/80 ${i === 0 ? 'max-w-[40ch] text-base' : 'text-sm'}`}>{t.body}</span>
              <span aria-hidden className="link-arrow mt-3 inline-block text-[#F7782A]"><span className="arr transition-transform group-hover:translate-x-1">→</span></span>
            </span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
