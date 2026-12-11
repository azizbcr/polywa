import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'market_art.dart';
import 'scene.dart';
import 'svg_path.dart';

export 'market_art.dart';
export 'scene.dart';

/// Drawn sector scene for a market slug (ports of the web `markets/*Scene.tsx` art), or null.
MarketArt? marketArtFor(String slug) => switch (slug) {
      'automotive' => const CarArt(),
      'packaging' => const PackagingArt(),
      'construction' => const HouseArt(),
      'electrical' => const ElectricalArt(),
      'medical' => const MedicalArt(),
      'consumer' => const ConsumerArt(),
      'industrial' => const IndustrialArt(),
      'textile' => const TextileArt(),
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

// ---- medical ------------------------------------------------------------------------------------

class MedicalArt extends MarketArt {
  const MedicalArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 370);
  @override
  Map<String, Offset> get dots => const {
        'iv-bag': Offset(168, 66),
        'tubing': Offset(146, 196),
        'syringe': Offset(418, 262),
        'connectors': Offset(520, 250),
        'catheter': Offset(236, 300),
        'gloves': Offset(612, 262),
        'labware': Offset(470, 168),
        'monitor': Offset(880, 54),
        'implant-spine': Offset(742, 238),
        'implant-joint': Offset(900, 238),
      };

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    final pole = hex(0x94A3B8);
    sr(c, 0, 340, 1000, 30, fill: hex(0x1A2330));

    // IV stand, bag, drip chamber
    sp(c, 'M120 20V330M90 336H150', stroke: pole, sw: 4);
    sp(c, 'M120 24H186', stroke: pole, sw: 3);
    sp(c, 'M150 30H186V120Q186 132 174 132H162Q150 132 150 120Z', grad: [hex(0xE0F2FE, .5), hex(0x7DD3FC, .35)], stroke: hex(0xBAE6FD));
    sr(c, 156, 70, 24, 20, rx: 2, fill: hex(0xE8EEF5, .8));
    sr(c, 162, 132, 12, 26, rx: 3, fill: hex(0xE0F2FE, .5), stroke: hex(0xBAE6FD));
    final dp = loop(sec, 1.2);
    final dy = dp < .9 ? 14 * (dp / .9) * (dp / .9) : 14.0;
    final dop = dp < .2 ? dp / .2 : dp < .9 ? 1.0 : (1 - dp) / .1;
    sc(c, 168, 140 + dy, 2.2, fill: hex(0x7DD3FC), op: dop);

    // tubing to pump and catheter
    sp(c, 'M168 158Q170 200 200 214H226', stroke: hex(0xE0F2FE, .8), sw: 3);
    sr(c, 226, 190, 90, 62, rx: 8, fill: hex(0xCBD5E1), stroke: pole);
    sr(c, 236, 200, 44, 22, rx: 3, fill: hex(0x0F172A));
    stext(c, 'ml/h', 258, 215, size: 10, color: hex(0x22D3EE), weight: FontWeight.w500, align: TextAlign.center);
    sc(c, 298, 210, 4, fill: hex(0x22C55E), op: .35 + .65 * pulse(sec, 1.2));
    sp(c, 'M316 236Q330 280 290 300H262', stroke: hex(0xE0F2FE, .8), sw: 3);
    sp(c, 'M168 158Q170 200 200 214H226M316 236Q330 280 290 300H262', stroke: hex(0x7DD3FC), sw: 1.5, dash: const [2, 8], dashOffset: 10 * loop(sec, 1.4));
    sp(c, 'M262 300H214', stroke: hex(0xF0ABFC), sw: 3, cap: StrokeCap.round);
    sr(c, 250, 294, 12, 12, rx: 2, fill: hex(0xF472B6));

    // tray
    sr(c, 370, 280, 290, 14, rx: 5, fill: pole);
    sp(c, 'M376 294L384 330H646L654 294', fill: hex(0x64748B));
    // syringe
    sr(c, 384, 258, 74, 16, rx: 3, fill: hex(0xE0F2FE, .6), stroke: hex(0xBAE6FD));
    for (var i = 0; i < 6; i++) {
      sp(c, 'M${394 + i * 10} 258v5', stroke: hex(0x334155));
    }
    sr(c, 458, 262, 22, 8, fill: hex(0xCBD5E1));
    sp(c, 'M374 266H384M480 266H492', stroke: pole, sw: 3);
    sp(c, 'M362 266H374', stroke: hex(0xE8EEF5), sw: 1.2);
    // connectors
    for (var i = 0; i < 2; i++) {
      sr(c, 504 + i * 30.0, 256, 20, 20, rx: 4, fill: hex(0xE0F2FE, .55), stroke: hex(0x7DD3FC));
      sr(c, 510 + i * 30.0, 248, 8, 10, rx: 2, fill: hex(0xA78BFA));
    }
    // gloves
    sp(c, 'M578 274Q576 248 590 246L592 236Q596 230 600 236L602 244L606 232Q610 226 614 232L614 244L620 236Q624 232 626 238L622 256Q632 250 634 256Q628 268 618 276Z', fill: hex(0x60A5FA, .85));

    // sample tubes and petri dish
    sr(c, 400, 180, 170, 8, rx: 3, fill: pole);
    const caps = [0xEF4444, 0xA78BFA, 0x22C55E, 0xF59E0B, 0x3B82F6];
    for (var i = 0; i < 5; i++) {
      final x = 412 + i * 18.0;
      sr(c, x, 128, 10, 52, rx: 5, fill: hex(0xE0F2FE, .45), stroke: hex(0xBAE6FD));
      sr(c, x, 122, 10, 8, rx: 2, fill: hex(caps[i]));
      sr(c, x + 1, 150 + (i % 3) * 6.0, 8, 28 - (i % 3) * 6.0, rx: 4, fill: hex(0xF87171, .5));
    }
    se(c, 530, 172, 30, 8, hex(0xE0F2FE, .35), hex(0xBAE6FD));
    sc(c, 522, 171, 3, fill: hex(0xFDE68A));
    sc(c, 536, 173, 2, fill: hex(0xFDE68A));

    // monitor
    sr(c, 764, 36, 192, 120, rx: 10, fill: hex(0xCBD5E1), stroke: pole);
    sr(c, 772, 44, 176, 104, rx: 6, fill: hex(0x0F172A));
    clipped(c, rectPath(772, 44, 176, 104, 6), () {
      shifted(c, -120 * loop(sec, 2.4), 0, () {
        sp(c, 'M772 96H800L808 80L816 112L824 96H860L868 80L876 112L884 96H920L928 80L936 112L944 96H980L988 80L996 112L1004 96H1040L1048 80L1056 112L1064 96H1100', stroke: hex(0x22C55E), sw: 2);
      });
      stext(c, '72', 934, 68, size: 16, color: hex(0x22C55E), weight: FontWeight.w500, align: TextAlign.right);
      sp(c, 'M780 134H830', stroke: hex(0x38BDF8), sw: 3, cap: StrokeCap.round);
    });
    sp(c, 'M860 156V330M820 336H900', stroke: pole, sw: 4);

    // implants display
    sr(c, 700, 214, 250, 120, rx: 12, fill: hex(0x111824), stroke: hex(0x263244));
    sr(c, 722, 258, 44, 34, rx: 6, fill: hex(0xD6C7A1), stroke: hex(0xA08A5A));
    for (var i = 0; i < 3; i++) {
      sp(c, 'M${728 + i * 13} 262V288', stroke: hex(0xA08A5A));
    }
    sc(c, 744, 275, 5, fill: hex(0x0E131A, .5));
    sp(c, 'M862 300Q850 270 870 254Q890 244 906 258L900 268Q888 260 878 268Q868 280 876 300Z', fill: pole);
    sp(c, 'M878 268Q888 260 900 268Q904 280 896 290Q886 296 878 290Q872 280 878 268Z', fill: hex(0xF8FAFC), stroke: hex(0xCBD5E1));
    sc(c, 890, 252, 12, fill: hex(0xCBD5E1), stroke: hex(0x64748B));
  }
}

// ---- consumer -----------------------------------------------------------------------------------

class ConsumerArt extends MarketArt {
  const ConsumerArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 380);
  @override
  Map<String, Offset> get dots => const {
        'kettle': Offset(92, 140),
        'blender': Offset(178, 104),
        'box': Offset(268, 166),
        'washer': Offset(266, 252),
        'vacuum': Offset(660, 296),
        'chair': Offset(404, 188),
        'sofa': Offset(596, 196),
        'carpet': Offset(520, 352),
        'helmet': Offset(792, 84),
        'toy': Offset(918, 104),
        'shoe': Offset(846, 296),
        'toothbrush': Offset(936, 196),
      };

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    const round = StrokeCap.round;
    sr(c, 0, 0, 1000, 344, grad: [hex(0x17202C), hex(0x111821)]);
    sp(c, 'M340 0V344M720 0V344', stroke: hex(0x263244), sw: 2);
    sr(c, 0, 344, 1000, 36, fill: hex(0x2A211C));
    for (var r = 0; r < 6; r++) {
      for (var k = 0; k < 10; k++) {
        sr(c, 14 + k * 31.0, 40 + r * 26.0, 29, 24, fill: hex(0x1C2733), stroke: hex(0x22303F), sw: .8);
      }
    }

    // kitchen counter and cabinets
    sr(c, 10, 226, 320, 10, rx: 2, fill: hex(0x475569));
    sr(c, 16, 236, 180, 108, fill: hex(0x1E293B), stroke: hex(0x334155));
    sp(c, 'M106 236V344', stroke: hex(0x334155));
    sc(c, 96, 290, 2.5, fill: hex(0x94A3B8));
    sc(c, 116, 290, 2.5, fill: hex(0x94A3B8));

    // kettle
    sp(c, 'M66 224L72 168Q92 160 112 168L118 224Z', fill: hex(0xE8EEF5), stroke: hex(0x94A3B8));
    sp(c, 'M118 178Q136 184 130 210L118 214', stroke: hex(0xE8EEF5), sw: 7, cap: round);
    sp(c, 'M70 182L56 172', stroke: hex(0xE8EEF5), sw: 7, cap: round);
    sr(c, 74, 186, 6, 28, rx: 2, fill: hex(0x7DD3FC, .6));
    sr(c, 62, 222, 60, 6, rx: 2, fill: hex(0x334155));
    final ledT = loop(sec, 3.2);
    sc(c, 104, 216, 2.5, fill: hex(0x22D3EE), op: .4 + .6 * (ledT < .5 ? ledT * 2 : 2 - ledT * 2));
    for (var k = 0; k < 3; k++) {
      final p = loop(sec, 2.2, delay: k * .6);
      final e = 1 - (1 - p) * (1 - p);
      final o = p < .3 ? p / .3 * .8 : .8 * (1 - (p - .3) / .7);
      shifted(c, 0, 6 - 24 * e, () => sp(c, 'M${54 + k * 5} 164q-6 -10 0 -20q6 -10 0 -20', stroke: hex(0xE8EEF5, .5), sw: 2, op: o));
    }

    // blender
    sp(c, 'M154 120H204L198 196H160Z', fill: hex(0x7DD3FC, .15), stroke: hex(0xBAE6FD), sw: 1.5);
    sr(c, 152, 112, 54, 9, rx: 3, fill: hex(0x0F172A));
    sp(c, 'M160 168Q180 150 198 168V196H160Z', fill: hex(0xF472B6, .55));
    rotated(c, 360 * loop(sec, .35), 179, 192, () => sp(c, 'M166 192H192M179 186V198', stroke: hex(0xE8EEF5), sw: 2.5, cap: round));
    sr(c, 154, 198, 50, 28, rx: 5, fill: hex(0x1E293B), stroke: hex(0x64748B));
    sc(c, 179, 212, 5, fill: hex(0x0E131A), stroke: hex(0x22D3EE));

    // storage boxes
    for (var i = 0; i < 2; i++) {
      sr(c, 232, 202 - i * 26.0, 72, 22, rx: 4, fill: hex(0xE8EEF5, .18), stroke: hex(0xCBD5E1));
      sr(c, 230, 198 - i * 26.0, 76, 6, rx: 3, fill: hex(i == 1 ? 0x22D3EE : 0x34D399));
    }
    sr(c, 242, 212, 20, 10, rx: 2, fill: hex(0xF59E0B, .7));
    sr(c, 268, 210, 26, 12, rx: 2, fill: hex(0x84CC16, .6));

    // washing machine
    sr(c, 204, 236, 122, 108, rx: 4, fill: hex(0xE2E8F0), stroke: hex(0x94A3B8));
    sr(c, 212, 242, 54, 10, rx: 2, fill: hex(0xCBD5E1));
    sc(c, 306, 247, 4, fill: hex(0x64748B));
    sc(c, 265, 296, 36, fill: hex(0x94A3B8));
    sc(c, 265, 296, 29, fill: hex(0x0F172A));
    rotated(c, 360 * loop(sec, 2.6), 265, 296, () {
      drawShape(c, Path()..addOval(Rect.fromCircle(center: const Offset(265, 296), radius: 22)), stroke: hex(0x475569), dash: const [4, 4]);
      sp(c, 'M252 290Q265 276 278 290Q270 306 258 304Z', fill: hex(0x60A5FA, .7));
      sp(c, 'M262 308Q276 302 280 312', stroke: hex(0xF472B6), sw: 5, cap: round);
    });
    sc(c, 265, 296, 29, fill: hex(0x7DD3FC, .08));

    // living room window
    sr(c, 400, 40, 140, 110, rx: 4, fill: hex(0x0B1A2B), stroke: hex(0x334155), sw: 3);
    sp(c, 'M470 40V150M400 95H540', stroke: hex(0x334155), sw: 3);
    sc(c, 510, 68, 10, fill: hex(0xFDE68A, .8));

    // carpet
    sp(c, 'M372 322H704L690 350H386Z', fill: hex(0x7C3AED, .35), stroke: hex(0xA78BFA, .5));
    sp(c, 'M392 330H684M398 340H678', stroke: hex(0xC4B5FD, .35), dash: const [3, 5]);

    // moulded chair
    sp(c, 'M378 196Q404 188 430 196L428 262H380Z', fill: hex(0xF97316));
    sp(c, 'M372 262H438L432 276H378Z', fill: hex(0xEA580C));
    sp(c, 'M380 276L374 330M430 276L436 330M392 276L394 326M418 276L416 326', stroke: hex(0xEA580C), sw: 6, cap: round);

    // sofa
    sr(c, 498, 206, 196, 64, rx: 16, fill: hex(0x1E3A5F));
    sr(c, 486, 236, 24, 78, rx: 10, fill: hex(0x244A75));
    sr(c, 682, 236, 24, 78, rx: 10, fill: hex(0x244A75));
    sr(c, 508, 262, 88, 36, rx: 10, fill: hex(0x2F5D8F));
    sr(c, 598, 262, 88, 36, rx: 10, fill: hex(0x2F5D8F));
    sr(c, 504, 296, 186, 20, rx: 6, fill: hex(0x1E3A5F));
    rotated(c, -8, 540, 239, () => sr(c, 520, 222, 40, 34, rx: 10, fill: hex(0xF59E0B, .8)));

    // canister vacuum
    sp(c, 'M650 342Q622 342 622 322Q622 302 650 302H674Q690 302 690 322Q690 342 674 342Z', fill: hex(0xDC2626));
    sc(c, 636, 338, 6, fill: hex(0x0F172A));
    sc(c, 678, 338, 6, fill: hex(0x0F172A));
    sp(c, 'M624 324Q606 338 588 337', stroke: hex(0x64748B), sw: 5, cap: round);
    sp(c, 'M588 337H476', stroke: hex(0x94A3B8), sw: 4, cap: round);
    sr(c, 452, 331, 26, 10, rx: 3, fill: hex(0x334155), stroke: hex(0x64748B));
    sr(c, 648, 308, 26, 8, rx: 3, fill: hex(0xFCA5A5, .7));

    // hall shelf
    sr(c, 738, 140, 250, 8, rx: 2, fill: hex(0x78553A));
    sr(c, 738, 246, 250, 8, rx: 2, fill: hex(0x78553A));
    sp(c, 'M744 148V156M982 148V156M744 254V262M982 254V262', stroke: hex(0x5B4030), sw: 4);

    // bike helmet
    sp(c, 'M752 140Q752 88 800 86Q848 88 848 140Z', fill: hex(0x22D3EE));
    sp(c, 'M760 136Q760 100 800 98Q840 100 840 136', stroke: hex(0x0E131A), sw: 3);
    for (var i = 0; i < 3; i++) {
      sp(c, 'M${774 + i * 20} 96L${780 + i * 18} 126', stroke: hex(0x0E131A), sw: 5, cap: round);
    }
    sp(c, 'M752 140H848', stroke: hex(0xE8EEF5), sw: 4);

    // toy bricks
    for (final (x, y, col) in const [(872.0, 116.0, 0xEF4444), (912.0, 116.0, 0x3B82F6), (890.0, 92.0, 0xFACC15)]) {
      sr(c, x, y, 40, 24, rx: 2, fill: hex(col));
      for (var k = 0; k < 3; k++) {
        sr(c, x + 5 + k * 12, y - 5, 8, 5, rx: 1, fill: hex(col));
      }
    }

    // toothbrush cup
    sp(c, 'M916 246L912 206H952L948 246Z', fill: hex(0xE8EEF5, .22), stroke: hex(0xCBD5E1));
    sp(c, 'M924 208L918 166', stroke: hex(0x22D3EE), sw: 5, cap: round);
    sp(c, 'M916 172L912 160', stroke: hex(0xE8EEF5), sw: 6, dash: const [1.5, 1.5]);
    sp(c, 'M940 208L946 170', stroke: hex(0xA78BFA), sw: 5, cap: round);
    sp(c, 'M948 176L950 164', stroke: hex(0xE8EEF5), sw: 6, dash: const [1.5, 1.5]);

    // running shoes
    for (var i = 0; i < 2; i++) {
      shifted(c, i * 70, 0, () {
        sp(c, 'M784 330Q786 304 810 300L826 308Q846 316 858 320Q864 326 862 334H784Z', fill: hex(0xF8FAFC));
        sp(c, 'M784 334H862V342H786Z', fill: hex(0x334155));
        sp(c, 'M784 326H862', stroke: hex(0x22D3EE), sw: 6);
        sp(c, 'M810 304L818 316M816 302L824 312', stroke: hex(0x94A3B8), sw: 2);
      });
    }
  }
}

// ---- industrial ---------------------------------------------------------------------------------

class IndustrialArt extends MarketArt {
  const IndustrialArt();

  @override
  Rect get view => const Rect.fromLTWH(0, -22, 1000, 402);
  @override
  Map<String, Offset> get dots => const {
        'gear': Offset(468, 296),
        'bushing': Offset(40, 262),
        'wear-strip': Offset(300, 200),
        'chain': Offset(180, 250),
        'drag-chain': Offset(300, 6),
        'pump': Offset(868, 342),
        'tank': Offset(736, 112),
        'pipe': Offset(946, 236),
        'seal': Offset(916, 150),
        'guard': Offset(108, 120),
        'pallet': Offset(604, 256),
      };

  static void _links(Canvas c, Path p) => patternFill(c, p, 9, tileH: 12, (c) {
        sr(c, 0, 0, 9, 12, fill: hex(0x1F2937));
        sr(c, 1, 1.5, 7, 9, rx: 1.5, fill: hex(0xF59E0B));
      });

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    final steelG = [hex(0x94A3B8), hex(0x475569)];
    // alternate 6 s ease-in-out travel of the gantry
    var a = (sec % 12) / 6;
    if (a > 1) a = 2 - a;
    final m = kf(a * 100, const [(0, 0), (100, 1)]);

    sr(c, 0, 344, 1000, 36, fill: hex(0x1C232D));
    sp(c, 'M0 350H1000', stroke: hex(0xFACC15, .6), sw: 4, dash: const [18, 12]);

    // gantry beam, carriage and cable carrier
    sr(c, 88, 40, 262, 12, rx: 2, grad: steelG);
    around(c, 100, 35, () => _links(c, rectPath(100, 30, 175, 10)), sx: 1 + .343 * m);
    shifted(c, 60 * m, 0, () => sp(c, 'M275 30A10 10 0 0 1 275 10', stroke: hex(0xF59E0B), sw: 10));
    around(c, 150, 5, () => _links(c, rectPath(150, 0, 125, 10)), dx: 120 * m, sx: 1 - .48 * m);
    shifted(c, 120 * m, 0, () {
      sr(c, 136, 38, 30, 20, rx: 3, fill: hex(0x1E293B), stroke: hex(0x94A3B8));
      sr(c, 148, 58, 6, 96, fill: hex(0xCBD5E1));
      final g = kf(loop(sec, 3) * 100, const [(0, 0), (30, 0), (45, 14), (60, 14), (75, 0), (100, 0)]);
      shifted(c, 0, g, () => sp(c, 'M140 154H162M142 154V170M160 154V170', stroke: hex(0x22D3EE), sw: 4, cap: StrokeCap.round));
    });

    // conveyor
    sp(c, 'M70 250V344M280 250V344M470 250V344', stroke: hex(0x475569), sw: 6);
    sr(c, 30, 238, 482, 14, rx: 3, grad: steelG);
    sr(c, 38, 224, 466, 12, fill: hex(0xF59E0B));
    sp(c, 'M38 230H504', stroke: hex(0x1F2937), sw: 12, dash: const [2, 7], dashOffset: 9 * loop(sec, .15));
    for (final x in const [40.0, 502.0]) {
      sc(c, x, 236, 12, fill: hex(0x334155), stroke: hex(0x94A3B8));
      sc(c, x, 236, 5, fill: hex(0x0E131A), stroke: hex(0x22D3EE), sw: 2.5);
    }
    sp(c, 'M40 206H504', stroke: hex(0x64748B), sw: 4);
    sp(c, 'M40 212H504', stroke: hex(0xF8FAFC), sw: 5);
    for (final x in const [80, 200, 320, 440]) {
      sp(c, 'M$x 204V224', stroke: hex(0x64748B), sw: 3);
    }
    for (var k = 0; k < 3; k++) {
      final p = loop(sec, 7.2, delay: -k * 2.4);
      final o = p < .06 ? p / .06 : p > .9 ? (1 - p) / .1 : 1.0;
      shifted(c, 410 * p, 0, () {
        sr(c, 40, 194, 44, 30, rx: 3, fill: hex(0x2563EB), op: o);
        sp(c, 'M44 204H80M44 214H80', stroke: hex(0x1D4ED8), sw: 3, op: o);
      });
    }

    // gear drive
    sr(c, 482, 252, 84, 64, rx: 6, fill: hex(0x1E293B), stroke: hex(0x475569));
    rotated(c, 360 * loop(sec, 4), 508, 284, () {
      drawShape(c, Path()..addOval(Rect.fromCircle(center: const Offset(508, 284), radius: 20)), stroke: hex(0xE8EEF5), sw: 7, dash: const [4.5, 3.4]);
      sc(c, 508, 284, 15, fill: hex(0xE8EEF5));
      sc(c, 508, 284, 4, fill: hex(0x1E293B));
      sp(c, 'M508 272V296M496 284H520', stroke: hex(0x94A3B8), sw: 2);
    });
    rotated(c, -360 * loop(sec, 2.3), 543, 272, () {
      drawShape(c, Path()..addOval(Rect.fromCircle(center: const Offset(543, 272), radius: 11)), stroke: hex(0x38BDF8), sw: 6, dash: const [3.6, 3.2]);
      sc(c, 543, 272, 8, fill: hex(0x38BDF8));
      sc(c, 543, 272, 2.5, fill: hex(0x1E293B));
    });

    // pallet with crates
    sr(c, 548, 326, 116, 8, rx: 2, fill: hex(0x1F2937));
    sr(c, 548, 336, 116, 8, rx: 2, fill: hex(0x1F2937));
    for (final x in const [556.0, 598.0, 640.0]) {
      sr(c, x, 332, 16, 6, fill: hex(0x111827));
    }
    for (final (x, y) in const [(552.0, 296.0), (608.0, 296.0), (580.0, 266.0)]) {
      sr(c, x, y, 52, 30, rx: 3, fill: hex(0x2563EB));
      sp(c, 'M${x + 4} ${y + 10}H${x + 48}M${x + 4} ${y + 20}H${x + 48}', stroke: hex(0x1D4ED8), sw: 3);
    }

    // polycarbonate guard
    sp(c, 'M86 18V344M352 18V344M86 18H352', stroke: hex(0xFACC15), sw: 5);
    sr(c, 88, 20, 262, 176, fill: hex(0x7DD3FC, .06));
    sp(c, 'M110 180L180 30M130 180L200 30', stroke: hex(0xE0F2FE, .12), sw: 6);

    // chemical tank
    sp(c, 'M690 270V344M780 270V344', stroke: hex(0x475569), sw: 6);
    sr(c, 680, 92, 110, 180, rx: 10, grad: [hex(0xCBD5E1), hex(0xF1F5F9), hex(0x94A3B8)], stops: const [0, .5, 1], begin: Alignment.centerLeft, end: Alignment.centerRight);
    var lv = (sec % 14) / 7;
    if (lv > 1) lv = 2 - lv;
    clipped(c, rectPath(684, 96, 102, 172, 6), () => sr(c, 684, 150 + 24 * kf(lv * 100, const [(0, 0), (100, 1)]), 102, 120, fill: hex(0xA3E635, .35)));
    se(c, 735, 92, 55, 8, hex(0xE2E8F0), hex(0x94A3B8));
    sr(c, 694, 120, 10, 130, rx: 3, fill: hex(0x0E131A, .25));
    sp(c, 'M716 180h38M716 196h30', stroke: hex(0x0E131A, .25), sw: 3);

    // piping
    final flow = 12 * loop(sec, 1);
    for (final d in const ['M735 272V306H842', 'M868 280V120H1000']) {
      sp(c, d, stroke: hex(0x64748B), sw: 12);
      sp(c, d, stroke: hex(0xA3E635), sw: 3, dash: const [4, 8], dashOffset: flow);
    }
    sr(c, 856, 222, 24, 26, rx: 3, fill: hex(0x475569));
    sp(c, 'M880 235H896', stroke: hex(0x94A3B8), sw: 4);
    sc(c, 906, 235, 11, stroke: hex(0xEF4444), sw: 4);
    sr(c, 852, 140, 32, 7, rx: 2, fill: hex(0x94A3B8));
    sr(c, 852, 150, 32, 7, rx: 2, fill: hex(0x94A3B8));
    sr(c, 856, 147, 24, 3, fill: hex(0xF97316));

    // pump with impeller
    sr(c, 820, 318, 150, 10, rx: 2, fill: hex(0x334155));
    sc(c, 868, 296, 24, fill: hex(0xE2E8F0), stroke: hex(0x94A3B8), sw: 2);
    sc(c, 868, 296, 17, fill: hex(0x0F172A));
    rotated(c, 360 * loop(sec, .8), 868, 296, () {
      for (final a in const [0.0, 60.0, 120.0, 180.0, 240.0, 300.0]) {
        rotated(c, a, 868, 296, () => sp(c, 'M868 296q6 -8 3 -15', stroke: hex(0xA3E635), sw: 3, cap: StrokeCap.round));
      }
    });
    sr(c, 894, 282, 70, 30, rx: 5, fill: hex(0x2563EB));
    for (final x in const [904, 916, 928, 940, 952]) {
      sp(c, 'M$x 286V308', stroke: hex(0x1D4ED8), sw: 3);
    }
  }
}

// ---- textile ------------------------------------------------------------------------------------

class TextileArt extends MarketArt {
  const TextileArt();

  @override
  Rect get view => const Rect.fromLTWH(0, 0, 1000, 380);
  @override
  Map<String, Offset> get dots => const {
        'shirt': Offset(196, 120),
        'leggings': Offset(150, 262),
        'jacket': Offset(298, 96),
        'sweater': Offset(282, 290),
        'curtain': Offset(404, 112),
        'upholstery': Offset(530, 244),
        'carpet': Offset(612, 350),
        'mask': Offset(930, 66),
        'airbag': Offset(858, 168),
        'seatbelt': Offset(728, 196),
        'rope': Offset(940, 290),
        'geotextile': Offset(726, 312),
      };

  static void _knit(Canvas c, Path p) => patternFill(c, p, 8, (c) {
        sr(c, 0, 0, 8, 8, fill: hex(0xB45309));
        sp(c, 'M0 0L4 6L8 0', stroke: hex(0xF59E0B), sw: 1.5);
      });
  static void _weave(Canvas c, Path p) => patternFill(c, p, 6, (c) {
        sr(c, 0, 0, 6, 6, fill: hex(0x334155));
        sp(c, 'M0 3H6M3 0V6', stroke: hex(0x64748B));
      });

  static void _skewX(Canvas c, double deg, double ox, double oy, void Function() draw) {
    c.save();
    c.translate(ox, oy);
    c.skew(math.tan(deg * math.pi / 180), 0);
    c.translate(-ox, -oy);
    draw();
    c.restore();
  }

  @override
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames) {
    sr(c, 0, 0, 1000, 346, fill: hex(0x141B24));
    sp(c, 'M350 0V346M640 0V346', stroke: hex(0x263244), sw: 2);
    sr(c, 0, 346, 1000, 34, fill: hex(0x2A211C));

    // runner
    sc(c, 118, 62, 20, fill: hex(0xC9A27E));
    sp(c, 'M100 52Q118 34 136 52', fill: hex(0x1F2937));
    sp(c, 'M84 92Q118 80 152 92L160 176H76Z', fill: hex(0x22D3EE));
    sp(c, 'M84 92L60 146L72 152L92 112M152 92L176 146L164 152L144 112', fill: hex(0x22D3EE));
    sp(c, 'M98 120H138', stroke: hex(0x0E7490), sw: 3);
    sp(c, 'M78 176H158L156 228L144 318H124L118 222L112 318H92L80 228Z', fill: hex(0x1E1B4B));
    sp(c, 'M84 196L94 318M152 196L140 318', stroke: hex(0xA78BFA), sw: 3);
    sp(c, 'M84 318H124V332H80ZM118 318H158L162 332H118Z', fill: hex(0xF8FAFC));

    // rain jacket
    sp(c, 'M260 40V56', stroke: hex(0x94A3B8), sw: 3);
    sp(c, 'M256 56Q260 50 264 56', stroke: hex(0x94A3B8), sw: 3);
    sp(c, 'M236 64Q260 56 284 64L308 76L318 176L294 180L290 120L288 196H232L230 120L226 180L202 176L212 76Z', fill: hex(0xF97316));
    sp(c, 'M260 66V196', stroke: hex(0xC2410C), sw: 2);
    sp(c, 'M244 70Q260 84 276 70', stroke: hex(0xC2410C), sw: 3);
    for (var k = 0; k < 4; k++) {
      final p = loop(sec, 1.4, delay: k * .35) * 100;
      final dx = kf(p, const [(0, 0), (55, 0), (70, -10), (100, -10)], linear: true);
      final dy = kf(p, const [(0, 0), (55, 40), (70, 30), (100, 30)], linear: true);
      final o = kf(p, const [(0, 0), (20, 1), (55, 1), (70, 0), (100, 0)], linear: true);
      shifted(c, dx, dy, () => sp(c, 'M${222 + k * 22} ${14 + (k % 2) * 8}v10', stroke: hex(0x7DD3FC), sw: 2.5, cap: StrokeCap.round, op: o));
    }
    for (var k = 0; k < 2; k++) {
      final p = loop(sec, 2.2, delay: k * 1.1);
      final e = 1 - (1 - p) * (1 - p);
      final o = p < .3 ? p / .3 * .9 : .9 * (1 - (p - .3) / .7);
      shifted(c, 0, 8 - 34 * e, () => sp(c, 'M${236 + k * 40} 150q-6 -8 0 -16q6 -8 0 -16', stroke: hex(0xE8EEF5, .55), sw: 2, op: o));
    }

    // folded sweater on a stool
    sr(c, 226, 314, 112, 8, rx: 2, fill: hex(0x78553A));
    sp(c, 'M236 322V346M328 322V346', stroke: hex(0x5B4030), sw: 5);
    for (var i = 0; i < 3; i++) {
      final r = rectPath(234 - i * 2.0, 296 - i * 18.0, 96 + i * 4.0, 18, 5);
      c.saveLayer(r.getBounds().inflate(2), Paint()..color = Colors.black.withValues(alpha: 1 - i * .12));
      _knit(c, r);
      drawShape(c, r, stroke: hex(0x78350F));
      c.restore();
    }

    // window with swaying curtains
    sr(c, 414, 40, 176, 130, fill: hex(0x0B1A2B), stroke: hex(0x334155), sw: 3);
    sp(c, 'M502 40V170M414 105H590', stroke: hex(0x334155), sw: 3);
    sp(c, 'M400 30H604', stroke: hex(0x94A3B8), sw: 4, cap: StrokeCap.round);
    var sw = (sec % 10) / 5;
    if (sw > 1) sw = 2 - sw;
    final skew = -2 + 4 * kf(sw * 100, const [(0, 0), (100, 1)]);
    _skewX(c, skew, 404, 30, () {
      sp(c, 'M398 32H446Q440 110 452 196H398Z', fill: hex(0x14B8A6, .85));
      sp(c, 'M410 34V196M424 34V196M436 34V196', stroke: hex(0x0F766E), sw: 2);
    });
    _skewX(c, -skew, 600, 30, () {
      sp(c, 'M606 32H558Q564 110 552 196H606Z', fill: hex(0x14B8A6, .85));
      sp(c, 'M594 34V196M580 34V196M568 34V196', stroke: hex(0x0F766E), sw: 2);
    });

    // sofa with woven upholstery
    _weave(c, rectPath(414, 222, 190, 60, 16));
    sr(c, 402, 250, 24, 70, rx: 10, fill: hex(0x475569));
    sr(c, 592, 250, 24, 70, rx: 10, fill: hex(0x475569));
    for (final x in const [424.0, 510.0]) {
      final r = rectPath(x, 274, 84, 34, 10);
      _weave(c, r);
      drawShape(c, r, stroke: hex(0x475569));
    }
    sr(c, 420, 306, 180, 18, rx: 6, fill: hex(0x475569));

    // rug
    sp(c, 'M378 326H630L618 352H390Z', fill: hex(0xB91C1C, .55), stroke: hex(0xFCA5A5, .5));
    sp(c, 'M400 334H608M404 344H604', stroke: hex(0xFECACA, .4), dash: const [5, 4]);

    // car seat, belt, steering wheel, airbag
    sp(c, 'M672 84Q700 74 726 86L734 230H676Z', fill: hex(0x1F2937), stroke: hex(0x475569));
    sr(c, 680, 60, 44, 26, rx: 10, fill: hex(0x1F2937), stroke: hex(0x475569));
    sp(c, 'M668 230H770Q780 230 778 244L772 270H676Z', fill: hex(0x1F2937), stroke: hex(0x475569));
    sp(c, 'M700 270V300M752 270V300', stroke: hex(0x475569), sw: 6);
    sp(c, 'M728 96L690 250', stroke: hex(0x9CA3AF), sw: 9, cap: StrokeCap.round);
    sp(c, 'M672 236H770', stroke: hex(0x9CA3AF), sw: 8, cap: StrokeCap.round);
    sr(c, 682, 230, 18, 12, rx: 2, fill: hex(0xE5E7EB));
    sp(c, 'M830 220L800 270', stroke: hex(0x64748B), sw: 8, cap: StrokeCap.round);
    rotated(c, -20, 834, 200, () => se(c, 834, 200, 14, 34, null, hex(0x475569), 7));
    final ap = loop(sec, 5) * 100;
    final as = kf(ap, const [(0, 0), (40, 0), (44, 1.08), (48, 1), (80, 1), (92, .2), (100, .2)]);
    final ao = kf(ap, const [(0, 0), (40, 0), (44, 1), (80, 1), (92, 0), (100, 0)]);
    if (as > .01) around(c, 837.2, 204.8, () => se(c, 822, 196, 38, 44, hex(0xF8FAFC, .9), hex(0xCBD5E1), 1, ao), sx: as, sy: as);

    // face mask
    sp(c, 'M930 22V36', stroke: hex(0x94A3B8), sw: 3);
    sp(c, 'M898 56Q930 32 962 56', stroke: hex(0xE8EEF5), sw: 2);
    sp(c, 'M900 56H960Q964 86 930 104Q896 86 900 56Z', fill: hex(0xBAE6FD));
    sp(c, 'M904 66H956M904 78H956M908 90H952', stroke: hex(0x7DD3FC), sw: 2);

    // rope coil
    for (final (i, r) in const [34.0, 26.0, 18.0, 10.0].indexed) {
      se(c, 930, 318, r + 14, r * .45 + 6, null, hex(i.isOdd ? 0xFBBF24 : 0xF59E0B), 7);
    }
    sp(c, 'M974 318Q992 300 984 270', stroke: hex(0xF59E0B), sw: 7, cap: StrokeCap.round);

    // geotextile roll
    sp(c, 'M700 330H860L850 344H690Z', fill: hex(0xE5E7EB, .85));
    sp(c, 'M716 334H842M712 340H846', stroke: hex(0x94A3B8), dash: const [2, 3]);
    sr(c, 664, 304, 44, 40, rx: 6, fill: hex(0xE5E7EB));
    se(c, 664, 324, 9, 20, hex(0xCBD5E1));
    se(c, 664, 324, 3, 7, hex(0x475569));
  }
}
