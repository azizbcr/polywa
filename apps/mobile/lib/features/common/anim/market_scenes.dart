import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'market_art.dart';
import 'svg_path.dart';

export 'market_art.dart';
export 'scene.dart';

/// Drawn sector scene for a market slug (ports of the web `markets/*Scene.tsx` art), or null.
MarketArt? marketArtFor(String slug) => switch (slug) {
      'automotive' => const CarArt(),
      'packaging' => const PackagingArt(),
      'construction' => const HouseArt(),
      'electrical' => const ElectricalArt(),
      _ => null,
    };

double _lerp(double a, double b, double t) => a + (b - a) * t;

// ---- automotive ---------------------------------------------------------------------------------

class CarArt extends MarketArt {
  const CarArt();
  static const _body = 'M95 330L88 300L92 262L112 238L215 226L330 152Q345 140 365 138L520 132Q548 132 565 145L665 218L840 236Q905 244 918 262L928 300L918 330L822 330A62 62 0 0 0 698 330L312 330A62 62 0 0 0 188 330Z';
  static const _line = Color(0xFF6B8CB3);

  @override
  Rect get view => const Rect.fromLTWH(40, 100, 940, 290);
  @override
  Set<String> get xrayAreas => const {'interior', 'under-hood'};
  @override
  Map<String, Offset> get dots => const {
        'bumper': Offset(906, 314),
        'headlamp': Offset(896, 246),
        'tail-lamp': Offset(104, 246),
        'mirror': Offset(612, 196),
        'door-handle': Offset(588, 246),
        'seals': Offset(520, 136),
        'dashboard': Offset(620, 226),
        'seats': Offset(486, 196),
        'door-panel': Offset(360, 262),
        'carpet': Offset(520, 304),
        'intake': Offset(748, 250),
        'engine-cover': Offset(852, 288),
        'connectors': Offset(700, 296),
        'fuel': Offset(372, 316),
        'wheel-arch': Offset(250, 276),
        'cables': Offset(158, 302),
      };

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    final body = _lerp(1, .3, xray);
    final ghost = _lerp(.16, .9, xray);
    se(c, 510, 384, 440, 10, Colors.black, null, 1, .45);
    sp(c, 'M40 386H980', stroke: hex(0x263244));
    // headlight beam
    final beam = Path()..addPath(svgPath('M918 256L1000 226V300Z'), Offset.zero);
    c.drawPath(beam, Paint()
      ..shader = RadialGradient(center: Alignment.centerLeft, radius: 1, colors: [hex(0xFFF4C2, .55 * (.5 + .45 * pulse(sec, 3))), hex(0xFFF4C2, 0)]).createShader(beam.getBounds()));
    // body
    sp(c, _body, grad: [hex(0x3B5677), hex(0x22344B), hex(0x141F2D)], stops: const [0, .55, 1], stroke: _line, sw: 1.5, op: body);
    final shine = body * (1 - xray);
    sp(c, 'M120 244L215 234L330 160', stroke: hex(0x9CC3EE, .35), sw: 2, op: shine);
    sp(c, 'M565 150L665 222L840 242Q895 248 910 262', stroke: hex(0x9CC3EE, .3), sw: 2, op: shine);
    sp(c, 'M300 214L342 160Q352 150 372 149L512 145Q535 145 548 156L618 214Z',
        grad: [hex(0x7DD3FC, .35), hex(0x0E131A, .6)], begin: Alignment.topLeft, end: Alignment.bottomRight, stroke: _line, op: body);
    sp(c, 'M440 146V214', stroke: hex(0x22344B), sw: 7);
    for (final d in const ['M300 214V318Q300 326 308 326H432', 'M440 214V326', 'M618 214Q632 260 626 326H448']) {
      sp(c, d, stroke: hex(0x0E131A, .7), sw: 1.6, op: body);
    }
    sr(c, 402, 236, 22, 5, rx: 2.5, fill: hex(0x8FA9C8));
    sr(c, 580, 236, 22, 5, rx: 2.5, fill: hex(0x8FA9C8));
    sp(c, 'M604 204Q610 194 626 196L630 210Q616 212 604 204Z', fill: hex(0x2C4361), stroke: _line);
    sp(c, 'M872 250Q900 248 914 258L912 268Q890 266 870 262Z', fill: hex(0xE8F4FF, .9));
    sp(c, 'M90 244L116 240L118 258L92 262Z', fill: hex(0xE5484D));
    sp(c, 'M904 276H926L928 294H906Z', fill: hex(0x0E131A), stroke: _line);
    sp(c, 'M860 300H926L918 330H840Q848 312 860 300Z', fill: hex(0x1A2738), stroke: _line, op: body);
    sp(c, 'M88 300H150Q162 314 170 330H95Z', fill: hex(0x1A2738), stroke: _line, op: body);

    // x-ray contents
    clipped(c, svgPath(_body), () {
      final g = hex(0x7DD3FC);
      void gp(String d, {List<double>? dash, double sw = 1.5}) => sp(c, d, stroke: g, sw: sw, op: ghost, dash: dash);
      gp('M470 300V236Q470 226 480 226H500L512 168Q516 160 524 162L530 166L516 232V300Z');
      gp('M332 300V238Q332 228 342 228H362L374 172Q378 164 386 166L392 170L378 234V300Z');
      gp('M552 214H640Q652 220 650 240H560Z');
      sc(c, 572, 206, 16, stroke: g, sw: 1.5, op: ghost);
      gp('M320 304H650', dash: const [5, 4]);
      sr(c, 712, 258, 112, 56, rx: 6, stroke: g, sw: 1.5, op: ghost);
      gp('M716 258Q722 238 748 240H800Q818 242 822 258');
      gp('M732 240V258M756 240V258M780 240V258M804 242V258');
      sr(c, 874, 262, 10, 56, rx: 2, stroke: g, sw: 1.5, op: ghost);
      sr(c, 316, 306, 110, 20, rx: 6, stroke: g, sw: 1.5, op: ghost);
      gp('M700 300Q640 316 560 316T300 318Q200 318 150 300Q120 290 108 262', dash: const [2, 4]);
      gp('M194 330A56 56 0 0 1 306 330M704 330A56 56 0 0 1 816 330', sw: 3);
      if (xray > 0) {
        final s = loop(sec, 3.2);
        final o = s < .1 ? s / .1 * .7 : s > .9 ? (1 - s) / .1 * .7 : .7;
        sr(c, 80 + 850 * s, 120, 3, 214, fill: hex(0x22D3EE), op: o * xray);
      }
    });

    // wheels
    for (final x in const [250.0, 760.0]) {
      sc(c, x, 330, 50, fill: hex(0x0B1016), stroke: hex(0x2B3747), sw: 3);
      sc(c, x, 330, 30, fill: hex(0x1F2A38), stroke: hex(0x8DA0B6), sw: 2);
      for (final a in const [0, 72, 144, 216, 288]) {
        final r = a * math.pi / 180;
        c.drawLine(Offset(x, 330), Offset(x + 28 * math.cos(r), 330 + 28 * math.sin(r)), Paint()
          ..color = hex(0x8DA0B6)
          ..strokeWidth = 4
          ..strokeCap = StrokeCap.round);
      }
      sc(c, x, 330, 6, fill: hex(0x8DA0B6));
    }
  }
}

// ---- packaging ----------------------------------------------------------------------------------

class PackagingArt extends MarketArt {
  const PackagingArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 390);
  @override
  Map<String, Offset> get dots => const {
        'water-bottle': Offset(58, 196),
        'cap': Offset(96, 150),
        'milk': Offset(150, 222),
        'yoghurt': Offset(226, 262),
        'tray': Offset(304, 288),
        'snack': Offset(384, 236),
        'cling': Offset(176, 112),
        'shampoo': Offset(500, 160),
        'tube': Offset(584, 218),
        'blister': Offset(652, 182),
        'stretch': Offset(846, 120),
        'crate': Offset(924, 268),
        'foam': Offset(770, 250),
      };

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    final wrapGrad = [hex(0xBAE6FD, .28), hex(0xBAE6FD, .08)];
    final pet = [hex(0x7DD3FC, .55), hex(0xBAE6FD, .25), hex(0x7DD3FC, .5)];
    final white = [hex(0xE8EEF5), hex(0xB8C4D3)];
    void zone(double x, double w, String key) {
      sr(c, x, 20, w, 350, rx: 14, fill: Colors.white.withValues(alpha: .025), stroke: hex(0x263244));
      stext(c, areaNames[key] ?? '', x + 16, 48, size: 20);
    }

    zone(14, 422, 'food');
    zone(448, 252, 'home');
    zone(712, 274, 'transport');

    // kitchen
    sr(c, 112, 128, 150, 8, rx: 3, fill: hex(0x3A4859));
    sr(c, 128, 96, 118, 32, rx: 4, fill: hex(0x22344B), stroke: hex(0x6B8CB3));
    sr(c, 136, 104, 96, 16, rx: 8, grad: wrapGrad, begin: Alignment.topLeft, end: Alignment.bottomRight, stroke: hex(0xBAE6FD, .5));
    sr(c, 28, 330, 394, 12, rx: 4, fill: hex(0x3A4859));
    sr(c, 28, 342, 394, 22, fill: hex(0x22344B));

    // water bottle + cap
    sp(c, 'M84 164H104V176Q120 186 120 204V318Q120 330 108 330H80Q68 330 68 318V204Q68 186 84 176Z',
        grad: pet, stops: const [0, .5, 1], begin: Alignment.centerLeft, end: Alignment.centerRight, stroke: hex(0x7DD3FC, .8));
    sp(c, 'M70 236H118M70 280H118', stroke: hex(0x7DD3FC, .4));
    sr(c, 70, 244, 48, 26, fill: hex(0x3B82F6, .5));
    sr(c, 82, 154, 24, 12, rx: 2, fill: hex(0x3B82F6));
    for (var k = 0; k < 3; k++) {
      final p = loop(sec, 1.8, delay: k * .6);
      final e = p * p; // ease-in
      final o = p < .2 ? p / .2 : 1 - (p - .2) / .8;
      sc(c, 84 + k * 8.0, 318 - 120 * e, 2, stroke: hex(0xE0F2FE), op: o);
    }

    // milk jug
    sp(c, 'M140 210H168V198H180V210H196Q206 210 206 222V318Q206 330 194 330H140Q128 330 128 318V222Q128 210 140 210Z',
        grad: white, begin: Alignment.centerLeft, end: Alignment.centerRight);
    sp(c, 'M188 224Q200 230 196 252Q192 262 184 260', stroke: hex(0x93A3B5), sw: 4);
    sr(c, 166, 190, 16, 10, rx: 2, fill: hex(0x22D3EE));
    sr(c, 136, 266, 58, 22, rx: 3, fill: hex(0x3B82F6, .55));

    // yoghurt cups
    for (var i = 0; i < 2; i++) {
      shifted(c, i * 34, 0, () {
        sp(c, 'M214 282H246L242 330H218Z', fill: hex(0xE8EEF5));
        sr(c, 212, 278, 36, 6, rx: 2, fill: hex(0x94A3B8));
        sr(c, 219, 300, 22, 12, rx: 2, fill: hex(0xF472B6, .6));
      });
    }

    // meat tray
    sp(c, 'M282 306H352L346 330H288Z', fill: hex(0x1F2A38), stroke: hex(0x93A3B5));
    sp(c, 'M292 312Q318 300 342 312V322H292Z', fill: hex(0xE5484D, .75));
    sp(c, 'M280 306H354', stroke: hex(0xBAE6FD, .8), sw: 2);

    // snack bag
    sp(c, 'M362 250Q384 244 406 250L410 324Q384 332 358 324Z', fill: hex(0xF0A030));
    sp(c, 'M362 250L364 258M406 250L404 258M358 324L360 316M410 324L408 316', stroke: hex(0x7A4A10), sw: 1.5);
    sc(c, 384, 288, 13, fill: hex(0x7A4A10, .4));

    // bathroom shelf
    sr(c, 462, 300, 226, 10, rx: 3, fill: hex(0x3A4859));
    sp(c, 'M486 196H512V184H520V196Q534 200 534 214V300H472V214Q472 200 486 196Z', fill: hex(0x22D3EE, .75));
    sr(c, 484, 178, 32, 8, rx: 2, fill: hex(0xE8EEF5));
    sr(c, 480, 232, 46, 28, rx: 3, fill: hex(0x0E131A, .35));
    sp(c, 'M548 286L620 270L624 286L552 298Z', fill: hex(0xE8EEF5));
    rotated(c, -12, 547, 291, () => sr(c, 540, 284, 14, 14, rx: 2, fill: hex(0x3B82F6)));
    sr(c, 632, 226, 44, 66, rx: 4, fill: hex(0xC9D3DF), stroke: hex(0x93A3B5));
    for (var r = 0; r < 4; r++) {
      for (var k = 0; k < 2; k++) {
        se(c, 646 + k * 16.0, 240 + r * 14.0, 6, 4.5, hex(0xE8EEF5), hex(0x7DD3FC, .6));
      }
    }

    // warehouse
    sr(c, 730, 342, 236, 10, fill: hex(0x8A6A44));
    sp(c, 'M740 352V362M800 352V362M860 352V362M920 352V362M956 352V362', stroke: hex(0x8A6A44), sw: 8);
    for (var r = 0; r < 2; r++) {
      for (var k = 0; k < 3; k++) {
        sr(c, 790 + k * 56.0, 150 + r * 48.0, 54, 46, rx: 2, fill: hex(0xB08560), stroke: hex(0x7A5A3A));
      }
    }
    sr(c, 784, 140, 178, 112, rx: 6, grad: wrapGrad, begin: Alignment.topLeft, end: Alignment.bottomRight, stroke: hex(0xBAE6FD, .5), op: .75 + .25 * pulse(sec, 3));
    for (var k = 0; k < 5; k++) {
      sp(c, 'M786 ${150 + k * 22}L960 ${140 + k * 22}', stroke: hex(0xE0F2FE, .18));
    }
    for (var r = 0; r < 2; r++) {
      sr(c, 880, 254 + r * 44.0, 80, 42, rx: 3, fill: hex(0x22D3EE, .55), stroke: hex(0x0E7490));
      final y = 262 + r * 44;
      sp(c, 'M888 ${y}H952M888 ${y + 12}H952M888 ${y + 24}H952', stroke: hex(0x0E7490, .6));
    }
    sp(c, 'M736 260H860V342H736Z', fill: hex(0xB08560), stroke: hex(0x7A5A3A));
    sp(c, 'M736 260L716 246M860 260L878 248', stroke: hex(0x7A5A3A), sw: 3);
    for (final (x, y) in const [(750.0, 276.0), (790.0, 270.0), (826.0, 278.0), (764.0, 300.0), (808.0, 300.0), (840.0, 306.0)]) {
      sr(c, x, y, 28, 18, rx: 5, fill: hex(0xE8EEF5, .9));
    }
  }
}

// ---- construction -------------------------------------------------------------------------------

class HouseArt extends MarketArt {
  const HouseArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 410);
  @override
  Map<String, Offset> get dots => const {
        'roof-membrane': Offset(880, 196),
        'insulation-roof': Offset(330, 108),
        'perimeter': Offset(232, 356),
        'window': Offset(300, 196),
        'skylight': Offset(560, 70),
        'gutter': Offset(180, 150),
        'drain': Offset(664, 372),
        'hot-water': Offset(610, 200),
        'underfloor': Offset(430, 318),
        'mains': Offset(880, 384),
        'cables': Offset(500, 196),
        'floor': Offset(400, 238),
        'dpm': Offset(540, 334),
      };

  static void _ins(Canvas c, Path p) => patternFill(c, p, 10, (c) {
        sr(c, 0, 0, 10, 10, fill: hex(0xE8C547, .55));
        sp(c, 'M0 10L10 0', stroke: hex(0xA88A1E));
      });
  static void _xps(Canvas c, Path p) => patternFill(c, p, 8, (c) {
        sr(c, 0, 0, 8, 8, fill: hex(0x60A5FA, .6));
        sc(c, 4, 4, 1.2, fill: hex(0x1E3A8A, .6));
      });

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    final sky = [hex(0x7DD3FC, .5), hex(0x7DD3FC, .15)];
    sr(c, 0, 330, 1000, 80, grad: [hex(0x3B2F25), hex(0x1E1814)]);
    sp(c, 'M0 330H1000', stroke: hex(0x4A7A3A), sw: 3);

    sr(c, 196, 330, 560, 22, fill: hex(0x4B5563));
    _xps(c, rectPath(182, 318, 14, 44));
    _xps(c, rectPath(756, 318, 14, 44));

    sr(c, 196, 150, 560, 180, fill: hex(0x151C26), stroke: hex(0x3A4859));
    _ins(c, rectPath(196, 150, 12, 180));
    _ins(c, rectPath(744, 150, 12, 180));
    sr(c, 208, 150, 8, 180, fill: hex(0x4B5563));
    sr(c, 736, 150, 8, 180, fill: hex(0x4B5563));

    sp(c, 'M172 154L476 40L780 154Z', fill: hex(0x5B3A2E), stroke: hex(0x3A2A22));
    _ins(c, svgPath('M214 150L476 56L738 150Z'));
    sp(c, 'M240 150L476 66L712 150Z', fill: hex(0x151C26));
    sp(c, 'M520 72L588 96L582 108L516 84Z', grad: sky, stroke: hex(0x7DD3FC, .7));
    sp(c, 'M550 92L520 150M566 98L548 150', stroke: hex(0xFDE68A, .3), sw: 6, op: .5 + .5 * pulse(sec, 3));

    // gutter, downpipe, rain
    sp(c, 'M160 152H200V160Q196 166 180 166Q164 166 160 160Z', fill: hex(0x9CA3AF));
    sr(c, 172, 164, 8, 166, fill: hex(0x9CA3AF));
    for (var k = 0; k < 4; k++) {
      final p = loop(sec, .9, delay: k * .3);
      final o = p < .2 ? p / .2 : 1 - (p - .2) / .8;
      shifted(c, -8 * p, 46 * p, () => sp(c, 'M${150 + k * 14} 100l-3 10', stroke: hex(0x7DD3FC, .6), sw: 1.5, op: o));
    }

    // windows
    for (final (x, y) in const [(250.0, 178.0), (610.0, 178.0), (250.0, 262.0)]) {
      sr(c, x, y, 70, 46, rx: 2, fill: hex(0xE8EEF5));
      sr(c, x + 5, y + 5, 27, 36, grad: sky);
      sr(c, x + 38, y + 5, 27, 36, grad: sky);
    }

    // upper floor with vinyl
    sr(c, 216, 236, 520, 8, fill: hex(0x4B5563));
    sr(c, 216, 230, 520, 6, fill: hex(0xB08560));
    for (var i = 0; i < 13; i++) {
      sp(c, 'M${236 + i * 40} 230V236', stroke: hex(0x7A5A3A));
    }

    // underfloor heating over DPM
    sr(c, 216, 326, 520, 2, fill: hex(0x93A3B5));
    final heat = Color.lerp(hex(0xB4461A), hex(0xFB923C), pulse(sec, 2.4))!;
    sp(c, 'M360 320Q370 312 380 320T400 320T420 320T440 320T460 320T480 320T500 320T520 320T540 320T560 320', stroke: heat, sw: 3);

    // hot and cold pipes
    sr(c, 640, 198, 44, 28, rx: 4, fill: hex(0xE8EEF5));
    final flow = 12 * loop(sec, 1.2);
    sp(c, 'M690 326V210H660', stroke: hex(0xEF4444), sw: 3, dash: const [6, 6], dashOffset: flow);
    sp(c, 'M700 326V214H670', stroke: hex(0x3B82F6), sw: 3, dash: const [6, 6], dashOffset: flow);

    // drain
    sp(c, 'M664 226V376H990', stroke: hex(0xF97316, .9), sw: 9, join: StrokeJoin.round);
    sp(c, 'M664 230V376H990', stroke: hex(0xFED7AA, .6), sw: 2, dash: const [3, 10], dashOffset: 13 * loop(sec, 1.4));

    // water main
    sp(c, 'M0 392H1000', stroke: hex(0x1D4ED8), sw: 10);
    sp(c, 'M0 392H1000', stroke: hex(0x93C5FD, .6), sw: 2, dash: const [8, 14], dashOffset: 22 * loop(sec, 2));
    sp(c, 'M700 392V326', stroke: hex(0x1D4ED8), sw: 5);

    // cables
    sp(c, 'M480 326V160H560M480 244V200H520', stroke: hex(0xFACC15), sw: 2, dash: const [4, 4], dashOffset: 8 * loop(sec, 1));
    sr(c, 514, 194, 12, 12, rx: 2, fill: hex(0xE8EEF5));

    // garage with flat roof membrane
    sr(c, 770, 214, 200, 116, fill: hex(0x151C26), stroke: hex(0x3A4859));
    sr(c, 770, 206, 208, 8, fill: hex(0x9CA3AF));
    sr(c, 770, 200, 208, 6, fill: hex(0x111827));
    sr(c, 800, 250, 140, 80, fill: hex(0x22344B), stroke: hex(0x3A4859));
    for (var k = 0; k < 4; k++) {
      sp(c, 'M800 ${266 + k * 16}H940', stroke: hex(0x3A4859));
    }
  }
}

// ---- electrical ---------------------------------------------------------------------------------

class ElectricalArt extends MarketArt {
  const ElectricalArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 380);
  @override
  Map<String, Offset> get dots => const {
        'housing': Offset(110, 300),
        'keys': Offset(250, 286),
        'screen': Offset(344, 64),
        'board': Offset(560, 262),
        'flex': Offset(520, 206),
        'connector': Offset(646, 286),
        'fan': Offset(690, 200),
        'charger': Offset(760, 300),
        'cable': Offset(700, 346),
        'socket': Offset(924, 238),
        'breaker': Offset(924, 70),
      };

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    sr(c, 0, 330, 840, 12, fill: hex(0x3A2A22));
    sr(c, 840, 0, 160, 380, fill: hex(0x151C26));
    sp(c, 'M840 0V380', stroke: hex(0x263244));

    // laptop
    sp(c, 'M120 40H460L470 250H110Z', fill: hex(0x1F2937), stroke: hex(0x64748B));
    sp(c, 'M132 52H448L456 238H124Z',
        grad: [hex(0x1D4ED8), hex(0x0E7490), hex(0x0E131A)], stops: const [0, .6, 1], begin: Alignment.topLeft, end: Alignment.bottomRight, op: .85 + .15 * pulse(sec, 4));
    sp(c, 'M150 90H330M150 110H290M150 130H350', stroke: hex(0xE0F2FE, .35), sw: 6, cap: StrokeCap.round);
    sp(c, 'M456 238L462 52', stroke: hex(0xE0F2FE, .4), sw: 2);
    sp(c, 'M110 250H470L520 322H60Z', grad: [hex(0x64748B), hex(0x334155)], stroke: hex(0x94A3B8));
    for (var r = 0; r < 4; r++) {
      for (var k = 0; k < 12; k++) {
        sr(c, 112 - r * 7 + k * (29 + r * .9), 260 + r * 12.0, 24, 9, rx: 2, fill: hex(0x0F172A), stroke: hex(0x475569), sw: .6);
      }
    }
    sr(c, 248, 308, 84, 10, rx: 2, fill: hex(0x475569));

    // cut-away lens
    sp(c, 'M520 290L560 266', stroke: hex(0x22D3EE), dash: const [3, 3]);
    sc(c, 600, 232, 98, fill: hex(0x0A0F16), stroke: hex(0x22D3EE), sw: 2);
    clipped(c, Path()..addOval(Rect.fromCircle(center: const Offset(600, 232), radius: 96)), () {
      sr(c, 500, 132, 200, 200, fill: hex(0x14532D));
      for (var i = 0; i < 10; i++) {
        sp(c, 'M500 ${150 + i * 18}H700', stroke: hex(0x22C55E, .35));
      }
      for (var i = 0; i < 8; i++) {
        sp(c, 'M${520 + i * 24} 132V332', stroke: hex(0x22C55E, .2));
      }
      sr(c, 540, 236, 46, 46, rx: 3, fill: hex(0x111827), stroke: hex(0x64748B));
      sr(c, 600, 270, 70, 20, rx: 2, fill: hex(0xE8EEF5));
      for (var i = 0; i < 8; i++) {
        sr(c, 604 + i * 8.0, 274, 4, 12, fill: hex(0xB45309));
      }
      sp(c, 'M510 200Q540 190 560 210T610 196', stroke: hex(0xF59E0B, .85), sw: 10);
      rotated(c, 360 * loop(sec, .5), 650, 200, () {
        sc(c, 650, 200, 30, fill: hex(0x1F2937), stroke: hex(0x94A3B8));
        for (final a in const [0.0, 60.0, 120.0, 180.0, 240.0, 300.0]) {
          rotated(c, a, 650, 200, () => sp(c, 'M650 200Q660 180 650 172', stroke: hex(0xCBD5E1), sw: 5, cap: StrokeCap.round));
        }
        sc(c, 650, 200, 7, fill: hex(0x94A3B8));
      });
    });

    // charger and cable
    sr(c, 730, 298, 66, 32, rx: 6, fill: hex(0xE8EEF5));
    sc(c, 784, 306, 2.5, fill: hex(0x22C55E), op: .4 + .6 * pulse(sec, 1.6));
    const cable1 = 'M520 316Q560 350 640 340T730 316';
    const cable2 = 'M900 260H870Q840 312 796 312';
    final cur = 18 * loop(sec, 1);
    sp(c, cable1, stroke: hex(0xE8EEF5), sw: 4);
    sp(c, cable1, stroke: hex(0x22D3EE), sw: 2, dash: const [4, 14], dashOffset: cur);
    sp(c, 'M796 312Q840 312 870 260H900', stroke: hex(0xE8EEF5), sw: 4);
    sp(c, cable2, stroke: hex(0x22D3EE), sw: 2, dash: const [4, 14], dashOffset: cur);

    // socket
    sr(c, 888, 214, 72, 72, rx: 10, fill: hex(0xE8EEF5), stroke: hex(0x94A3B8));
    sc(c, 924, 250, 22, fill: hex(0xCBD5E1));
    sc(c, 914, 250, 3.5, fill: hex(0x334155));
    sc(c, 934, 250, 3.5, fill: hex(0x334155));

    // breaker panel
    sr(c, 870, 40, 108, 120, rx: 6, fill: hex(0xCBD5E1), stroke: hex(0x94A3B8));
    for (var i = 0; i < 4; i++) {
      sr(c, 882 + i * 23.0, 78, 18, 52, rx: 2, fill: hex(0xF8FAFC), stroke: hex(0x94A3B8));
      sr(c, 886 + i * 23.0, i == 2 ? 108 : 88, 10, 12, rx: 1.5, fill: i == 2 ? hex(0xEF4444) : hex(0x334155));
    }
  }
}
