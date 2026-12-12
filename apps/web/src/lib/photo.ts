import { photoUrl, type PhotoKey } from '@polywa/content';

/**
 * Props for a full-bleed banner photo: a responsive srcset so phones download a ~800 px image instead of 2000 px,
 * and high fetch priority because the banner is the largest thing above the fold.
 */
export function heroImg(photo: PhotoKey) {
  return {
    src: photoUrl(photo, 1600),
    srcSet: [800, 1200, 1600, 2400].map((w) => `${photoUrl(photo, w)} ${w}w`).join(', '),
    sizes: '100vw',
    fetchPriority: 'high' as const,
    decoding: 'async' as const,
  };
}
