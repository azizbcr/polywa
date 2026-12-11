import 'package:flutter/material.dart';

import 'machine.dart';
import 'market_art.dart';
import 'scene.dart';

/// Mechanical recycling line (port of the web `RecyclingLine`): sorting belt with NIR sensor and air jet, shredder,
/// sink-float tank, hot-air dryer, extruder with melt filter, strand pelletiser. Continuous, no phases.
class RecyclingLineScene extends MachineScene {
  const RecyclingLineScene() : super(const []);

  // A long loop so the many short CSS cycles (0.5 to 4.2 s) all run several hundred times without a visible jump.
  @override
  Duration get cycle => const Duration(milliseconds: 100800);
  @override
  Size get viewBox => const Size(1000, 280);
  @override
  List<(double, double)> get windows => const [(0, 100)];
  @override
  Offset get captionAt => Offset.zero;
  @override
  Map<String, Spot> get spots => const {
        'collection-sorting': (box: Rect.fromLTWH(8, 70, 196, 190), dot: Offset(40, 58)),
        'size-reduction': (box: Rect.fromLTWH(210, 40, 120, 220), dot: Offset(270, 30)),
        'washing': (box: Rect.fromLTWH(336, 110, 190, 150), dot: Offset(430, 98)),
        'drying': (box: Rect.fromLTWH(532, 70, 110, 190), dot: Offset(588, 58)),
        'extrusion-filtration': (box: Rect.fromLTWH(648, 120, 216, 100), dot: Offset(700, 108)),
        'pelletizing': (box: Rect.fromLTWH(868, 120, 126, 140), dot: Offset(930, 108)),
      };

  static const _items = [0x5B9BFF, 0xE8EEF5, 0x22D3EE, 0xFF8A2A, 0x34D399, 0xE8EEF5];
  static const _bottle = 'M0 194v-14q0-4 4-6h0v-4h4v4q4 2 4 6v14z';

  static void _steel(Canvas c, String d) => sp(c, d, grad: steel, stops: const [0, .5, 1], stroke: edge);
  static void _steelRect(Canvas c, double x, double y, double w, double h, double rx) => sr(c, x, y, w, h, rx: rx, grad: steel, stops: const [0, .5, 1], stroke: edge);

  /// Alternate-direction 0..1..0 ramp with ease-in-out, like `animation-direction: alternate`.
  static double _alt(double sec, double period, {double delay = 0}) {
    var a = loop(sec, period * 2, delay: delay) * 2;
    if (a > 1) a = 2 - a;
    return kf(a * 100, const [(0, 0), (100, 1)]);
  }

  @override
  void paint(Canvas c, double t) {
    final sec = t * cycle.inMilliseconds / 1000;
    final water = [hex(0x1E4E8C, .85), hex(0x0B2240, .95)];
    final hotG = [hex(0xFF6A1A), hex(0xFFB020)];
    sp(c, 'M0 268H1000', stroke: Colors.white.withValues(alpha: .06));

    // 1 sorting belt, NIR sensor, air jet, reject bin
    sr(c, 14, 196, 190, 10, rx: 5, fill: hex(0x1B2430), stroke: hex(0x4B5B70));
    for (final x in const [24.0, 194.0]) {
      sc(c, x, 201, 7, fill: hex(0x8FA3BA));
    }
    clipped(c, rectPath(16, 150, 186, 46), () {
      for (var i = 0; i < 6; i++) {
        shifted(c, 200 * loop(sec, 4.2, delay: -i * .7), 0, () => sp(c, _bottle, fill: hex(_items[i]), op: .9));
      }
    });
    _steelRect(c, 84, 86, 56, 26, 4);
    label(c, 'NIR', 112, 103, size: 11, weight: FontWeight.w700, color: hex(0xE8EEF5));
    sp(c, 'M98 112L90 176H134L126 112Z', fill: hex(0xA78BFA), op: .08 + .2 * _alt(sec, 1.4));
    sr(c, 150, 206, 8, 16, fill: hex(0x8FA3BA));
    final rp = loop(sec, 2.8) * 100;
    sp(c, 'M158 214c10-4 14 2 22-2', stroke: hex(0xE8EEF5), sw: 2, cap: StrokeCap.round, op: kf(rp, const [(0, 0), (52, 0), (56, .9), (70, 0), (100, 0)]));
    final rx = kf(rp, const [(0, 0), (55, 0), (80, 22), (90, 26), (100, 26)]);
    final ry = kf(rp, const [(0, 0), (55, 0), (80, 52), (90, 64), (100, 64)]);
    final rr = kf(rp, const [(0, 0), (55, 0), (80, 30), (100, 30)]);
    final ro = kf(rp, const [(0, 0), (50, 0), (55, 1), (80, 1), (90, 0), (100, 0)]);
    around(c, 156, 166, () => sp(c, 'M150 174v-12q0-4 4-6v-4h4v4q4 2 4 6v12z', fill: hex(0xFF8A2A), op: ro), dx: rx, dy: ry, rotateDeg: rr);
    _steel(c, 'M170 232h34l-4 30h-26z');

    // 2 shredder
    _steel(c, 'M214 60h112l-22 50h-68z');
    _steelRect(c, 236, 110, 68, 70, 6);
    rotated(c, 360 * loop(sec, 1.6), 270, 145, () {
      sc(c, 270, 145, 22, fill: hex(0x1B2430), stroke: hex(0x8FA3BA), sw: 2);
      for (final a in const [0.0, 60.0, 120.0, 180.0, 240.0, 300.0]) {
        rotated(c, a, 270, 145, () => sp(c, 'M270 145l0-22l6 6z', fill: hex(0xB8C4D3)));
      }
    });
    sp(c, 'M248 180h44l-8 20h-28z', fill: hex(0x263241));
    for (var i = 0; i < 6; i++) {
      final p = loop(sec, 1.5, delay: i * .25);
      final e = p * p;
      final o = p < .15 ? p / .15 : 1 - (p - .15) / .85;
      final x = 256 + (i % 3) * 10.0;
      around(c, x + 3.5, 200, () => sr(c, x, 198, 7, 4, rx: 1, fill: hex(_items[i]), op: o), dx: 14 * e, dy: 40 * e, rotateDeg: 90 * e);
    }
    sp(c, 'M240 244h120', stroke: hex(0x4B5B70), sw: 6, cap: StrokeCap.round);

    // 3 sink-float tank
    sr(c, 344, 130, 176, 120, rx: 6, grad: water, stroke: edge);
    sp(c, 'M344 144H520', stroke: hex(0x93C5FD, .5), dash: const [6, 6], dashOffset: 24 * loop(sec, 2));
    for (var i = 0; i < 6; i++) {
      final p = loop(sec, 3.6, delay: -i * .6);
      final o = p < .1 ? p / .1 : p > .9 ? (1 - p) / .1 : 1.0;
      sr(c, 352 + 158 * p, 138 + 2 * p, 8, 4, rx: 1, fill: hex(_items[i % 3]), op: o);
    }
    for (var i = 0; i < 3; i++) {
      final p = loop(sec, 2.7, delay: i * .9);
      final o = p < .15 ? p / .15 : 1 - .1 * (p - .15) / .85;
      sc(c, 380 + i * 44.0, 150 + 90 * p * p, 3, fill: hex(0x6B4F2A), op: o);
    }
    sp(c, 'M350 246h164', stroke: hex(0x3A2A18), sw: 6, cap: StrokeCap.round);
    rotated(c, 360 * loop(sec, 3), 470, 140, () {
      for (final a in const [0.0, 90.0]) {
        rotated(c, a, 470, 140, () => sp(c, 'M470 118v44M448 140h44', stroke: hex(0xB8C4D3), sw: 3));
      }
    });

    // 4 hot-air dryer
    _steelRect(c, 544, 84, 86, 160, 10);
    sr(c, 556, 100, 62, 128, rx: 6, fill: hex(0x0E1C2E));
    rotated(c, 360 * loop(sec, 1.2), 587, 164, () {
      for (final a in const [0.0, 45.0, 90.0, 135.0]) {
        rotated(c, a, 587, 164, () => sp(c, 'M587 120V208', stroke: hex(0x8FA3BA), sw: 2));
      }
    });
    for (var i = 0; i < 3; i++) {
      final p = loop(sec, 1.2, delay: i * .4);
      final e = 1 - (1 - p) * (1 - p);
      final o = p < .4 ? p / .4 * .85 : .85 * (1 - (p - .4) / .6);
      shifted(c, 0, 6 - 24 * e, () => sp(c, 'M${570 + i * 17} 222c-4-6 4-10 0-16s4-10 0-16', stroke: hex(0xFF8A2A), sw: 2, cap: StrokeCap.round, op: o));
    }

    // 5 extruder with melt filter
    _steelRect(c, 656, 152, 176, 40, 6);
    _steel(c, 'M660 124h28l-6 28h-16z');
    for (final (i, x) in const [690.0, 730.0, 770.0].indexed) {
      sr(c, x, 148, 16, 48, rx: 3, fill: Color.lerp(hex(0x9A3412), hex(0xF97316), _alt(sec, 2, delay: i * .3)));
    }
    sr(c, 668, 166, 150, 12, fill: hex(0x1B2430));
    clipped(c, rectPath(668, 166, 150, 12), () {
      shifted(c, 14 * loop(sec, .5), 0, () {
        for (var i = 0; i < 13; i++) {
          sp(c, 'M${652 + i * 14} 166l8 12', stroke: hex(0x8FA3BA), sw: 3, cap: StrokeCap.round);
        }
      });
    });
    sr(c, 746, 167, 72, 10, grad: hotG, begin: Alignment.centerLeft, end: Alignment.centerRight, op: .85);
    _steelRect(c, 832, 144, 22, 56, 3);
    for (final y in const [150, 158, 166, 174, 182, 190]) {
      sp(c, 'M836 ${y}h14', stroke: hex(0xB8C4D3));
    }
    for (final x in const [838, 843, 848]) {
      sp(c, 'M$x 148v48', stroke: hex(0xB8C4D3));
    }
    for (var i = 0; i < 3; i++) {
      final p = loop(sec, 2.4, delay: i * .8) * 100;
      final dx = kf(p, const [(0, -30), (40, 0), (100, 0)]);
      final o = kf(p, const [(0, 0), (40, 1), (85, 1), (100, 0)]);
      sc(c, 836 + dx, 160 + i * 10.0, 2.5, fill: hex(0x1F2937), stroke: hex(0xFBBF24), sw: .8, op: o);
    }

    // 6 strands, water bath, cutter, pellets
    strokePath(c, 'M854 170H900', hotG.first, 4, grad: hotG);
    sr(c, 872, 176, 60, 18, rx: 3, grad: water, stroke: edge);
    sp(c, 'M880 172H940', stroke: hex(0x22D3EE), sw: 4);
    _steelRect(c, 936, 148, 40, 44, 5);
    rotated(c, 360 * loop(sec, .7), 956, 170, () {
      sc(c, 956, 170, 13, fill: hex(0x1B2430), stroke: hex(0xB8C4D3), sw: 2);
      for (final a in const [0.0, 90.0, 180.0, 270.0]) {
        rotated(c, a, 956, 170, () => sp(c, 'M956 170v-13', stroke: hex(0xE8EEF5), sw: 2.5));
      }
    });
    _steel(c, 'M934 214h44l-6 40h-32z');
    for (var i = 0; i < 4; i++) {
      final p = loop(sec, 1.4, delay: i * .35);
      final o = p < .2 ? p / .2 : 1 - (p - .2) / .8;
      se(c, 950 + (i % 2) * 10.0, 196 + 44 * p * p, 4, 3, hex(0x22D3EE, o));
    }
    for (final (i, x) in const [944.0, 954.0, 964.0, 949.0, 959.0].indexed) {
      se(c, x, i < 3 ? 248 : 242, 4.5, 3, hex(0x22D3EE, .85));
    }

    // flow arrows between stations
    for (final (a, b) in const [(206, 230), (330, 344), (522, 546), (634, 660)]) {
      sp(c, 'M$a 256H$b', stroke: hex(0x22D3EE, .4), sw: 1.5, dash: const [3, 4]);
    }
  }
}
