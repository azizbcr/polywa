import type { PhotoKey } from '@polywa/content';
import { Reveal } from '@/components/brand/Reveal';
import { Photo } from './Photo';
import { LoopVideo } from './LoopVideo';

/**
 * Full-bleed photograph between sections, with a short mono caption under it. The picture opens with a
 * wipe once it scrolls in (.photo-wipe). Photos are representative shots, and the caption says so.
 */
export function PhotoBand({ photo, caption, position, tall = false, video }: { photo: PhotoKey; caption: string; position?: string; tall?: boolean; video?: string }) {
  return (
    <Reveal as="figure" threshold={0.2} className="photo-wipe mx-[calc(50%-50vw)]">
      <div className={`relative overflow-hidden bg-ink ${tall ? 'h-[62vh] min-h-[22rem] max-h-[44rem]' : 'h-[44vh] min-h-[16rem] max-h-[32rem]'}`}>
        {video ? (
          <LoopVideo src={`/video/${video}.mp4`} poster={`/video/${video}.jpg`} className="photo-img absolute inset-0 size-full object-cover" />
        ) : (
          <Photo photo={photo} sizes="100vw" widths={[800, 1200, 1800, 2400]} position={position} className="photo-img kb absolute inset-0 size-full object-cover" />
        )}
      </div>
      <figcaption className="mx-auto max-w-6xl px-4 pt-3 font-mono text-xs text-fg-muted lg:px-8">{caption}</figcaption>
    </Reveal>
  );
}

/** Three photographs side by side (stacked on phones), each with a caption. */
export function PhotoTriptych({ items, note }: { items: { photo: PhotoKey; caption: string; position?: string }[]; note?: string }) {
  return (
    <Reveal as="figure" threshold={0.2} className="photo-wipe">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.photo}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-ink">
              <Photo photo={it.photo} sizes="(min-width: 640px) 33vw, 100vw" widths={[480, 800, 1200]} position={it.position} className="photo-img kb absolute inset-0 size-full object-cover" />
            </div>
            <p className="mt-2 font-mono text-xs text-fg-muted">{it.caption}</p>
          </div>
        ))}
      </div>
      {note && <figcaption className="mt-3 border-t border-border pt-3 font-mono text-xs text-fg-muted">{note}</figcaption>}
    </Reveal>
  );
}
