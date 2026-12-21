import { photoUrl, type PhotoKey } from '@polywa/content';

/** Responsive <img> for a registry photo: srcset across widths so phones fetch a small file. */
export function Photo({ photo, sizes, className, position, priority = false, widths = [640, 960, 1400, 2000] }: {
  photo: PhotoKey;
  sizes: string;
  className?: string;
  position?: string;
  priority?: boolean;
  widths?: number[];
}) {
  return (
    <img
      src={photoUrl(photo, widths[Math.min(1, widths.length - 1)])}
      srcSet={widths.map((w) => `${photoUrl(photo, w)} ${w}w`).join(', ')}
      sizes={sizes}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      style={position ? { objectPosition: position } : undefined}
      className={className}
    />
  );
}
