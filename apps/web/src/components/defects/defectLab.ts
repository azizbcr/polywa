import type { PhotoKey } from '@polywa/content';
import type { CloseupDefect } from './DefectCloseup';

/**
 * Per defect: which end of the lab slider makes it worse (`up` = the high end), and a real photo or
 * silent loop of the zone where it forms. No licensed photo shows the defects themselves, so these
 * show the place (mould, hopper, die, haul-off) and say so in the caption.
 */
export const DEFECT_LAB: Record<CloseupDefect, { up: boolean; photo?: PhotoKey; video?: 'inject' | 'extrude' }> = {
  'short-shot': { up: false, video: 'inject' },
  flash: { up: true, photo: 'mould' },
  'sink-marks': { up: false, photo: 'mould' },
  warpage: { up: true, photo: 'mould' },
  'weld-lines': { up: false, photo: 'mould' },
  'burn-marks': { up: true, photo: 'mould' },
  splay: { up: true, photo: 'feedHopper' },
  'jetting-flow-marks': { up: true, photo: 'mould' },
  'brittle-parts': { up: true, photo: 'injectionOperator' },
  'black-specks-molding': { up: true, photo: 'injectionOperator' },
  'melt-fracture': { up: true, photo: 'extruderHead' },
  'die-lines': { up: true, photo: 'extruderHead' },
  surging: { up: true, photo: 'feedHopper' },
  'bubbles-extrusion': { up: true, photo: 'feedHopper' },
  gels: { up: true, photo: 'extruderHead' },
  'dimensions-off': { up: true, video: 'extrude' },
};
