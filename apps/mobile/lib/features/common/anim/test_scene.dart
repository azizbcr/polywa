import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'scene.dart';
import 'test_scene2.dart';
import 'test_scene3.dart';

typedef Lbl = String Function(String key);

/// Lab test schematics: the mobile port of the web TestAnimation (same 640x300 drawings, 8 s loop,
/// four caption steps). [text] gives the small labels drawn inside the picture (testAnim.<test>.<key>).
class TestScene extends Scene {
  const TestScene(this.test, this.text);
  final String test;
  final Lbl text;

  /// Start of each caption step, in % of the loop (same windows as the web).
  static const windows = <String, List<double>>{
    'mfi-mfr': [0, 20, 45, 75],
    'tensile': [0, 12, 32, 70],
    'dsc': [0, 14, 38, 62],
    'charpy': [0, 16, 34, 50],
    'izod': [0, 16, 34, 50],
    'flexural': [0, 15, 40, 70],
    'shore-a': [0, 15, 40, 70],
    'shore-d': [0, 15, 40, 70],
    'density': [0, 40, 56, 72],
    'tga': [0, 15, 40, 70],
    'ash-content': [0, 15, 40, 70],
    'ftir': [0, 16, 36, 66],
    'rheology': [0, 14, 40, 66],
    'color-measurement': [0, 20, 44, 66],
    'sem': [0, 16, 40, 66],
  };
  static Set<String> get tests => windows.keys.toSet();

  @override
  Size get viewBox => const Size(640, 300);
  @override
  Duration get cycle => const Duration(seconds: 8);
  @override
  List<double> get stepStarts => [for (final w in windows[test]!) w / 100];
  @override
  double get stillT => .9;

  @override
  bool operator ==(Object other) => other is TestScene && other.test == test;
  @override
  int get hashCode => test.hashCode;

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 8;
    strokePath(c, 'M0 284H640', Colors.white, 1, opacity: .06);
    switch (test) {
      case 'mfi-mfr':
        _mfi(c, p, sec);
      case 'tensile':
        _tensile(c, p);
      case 'dsc':
        _dsc(c, p, sec);
      case 'charpy':
      case 'izod':
        _pendulum(c, p, test == 'izod');
      default:
        paintTest2(c, test, p, sec, text);
        paintTest3(c, test, p, sec, text);
    }
  }

  void _mfi(Canvas c, double p, double sec) {
    final L = text;
    rect(c, 250, 70, 100, 168, grad: steel, r: 6, stroke: edge);
    for (var i = 0; i < 4; i++) {
      heatBand(c, 244, 86.0 + i * 36, 112, 14, sec - i * .3);
    }
    rect(c, 286, 62, 28, 176, color: ink);
    final ms = kf(p, const [(18, 1), (92, .633), (100, 1)], linear: true);
    around(c, 300, 238, () {
      rect(c, 286, 116, 28, 124, color: hot[0], opacity: .5, blur: 3);
      rect(c, 288, 118, 24, 120, grad: taHot);
    }, sy: ms);
    c.save();
    c.translate(0, kf(p, const [(18, 0), (92, 44), (100, 0)], linear: true));
    rect(c, 292, 26, 16, 92, color: const Color(0xFF8FA3BA));
    rect(c, 288, 110, 24, 8, color: const Color(0xFFB8C4D3));
    rect(c, 246, 6, 108, 34, grad: steelH, horizontal: true, r: 5, stroke: edge);
    label(c, L('weight'), 300, 28, size: 12, color: const Color(0xFFE8EEF5));
    c.restore();
    rect(c, 290, 238, 20, 10, color: const Color(0xFFB8C4D3));
    final sf = (sec % 1.6) / 1.6 * 100;
    final ss = kf(sf, const [(0, 0), (80, 1), (80.5, 0)], linear: true);
    if (ss > 0) around(c, 300, 248, () => rect(c, 297, 248, 6, 22, r: 2, grad: taHot), sy: ss);
    c.save();
    c.translate(kf(sf, const [(70, -30), (80, 22), (100, -30)]), 0);
    fillPath(c, 'M232 266h46l8 4-8 4h-46z', color: const Color(0xFFE8EEF5));
    c.restore();
    for (var i = 0; i < 2; i++) {
      final dur = i == 0 ? 1.6 : 3.2;
      final f = (((sec - i * .8) % dur) / dur) * 100;
      final o = kf(f, const [(80, 0), (82, 1), (100, 0)], linear: true);
      final m = kf(f, const [(82, 0), (100, 1)]);
      if (o > 0) around(c, 300, 259, () => rect(c, 297, 250, 6, 18, r: 2, color: const Color(0xFFFFB020), opacity: o), dx: 60 * m, dy: 24 * m, rotateDeg: 80 * m);
    }
    c.save();
    c.translate(450, 170);
    rect(c, 0, 62, 120, 44, grad: steel, r: 6, stroke: edge);
    rect(c, 14, 74, 70, 20, r: 3, color: const Color(0xFF0A0F16));
    around(c, 18, 84, () => rect(c, 18, 80, 62, 8, r: 2, color: const Color(0xFFF7782A)), sx: kf(p, const [(48, .05), (90, 1), (97, 1), (100, .05)]));
    strokePath(c, 'M10 58h100', const Color(0xFFB8C4D3), 4, cap: StrokeCap.round);
    const w = [(26.0, 50.0, 48.0), (48.0, 50.0, 58.0), (70.0, 50.0, 68.0), (38.0, 43.0, 78.0)];
    for (final (x, y, s) in w) {
      rect(c, x, y, 18, 6, r: 2, color: const Color(0xFFFFB020), opacity: kf(p, [(s, 0), (s + 4, 1), (97, 1), (100, 0)]));
    }
    tagText(c, L('weigh'), 60, -6, align: TextAlign.center);
    strokePath(c, 'M60 2V30', amber, 1, dash: const [3, 3]);
    c.restore();
    strokePath(c, 'M330 270C380 270 400 230 446 226', const Color(0xFF93A3B5), 1, opacity: .4, dash: const [3, 4]);
  }

  void _tensile(Canvas c, double p) {
    final L = text;
    rect(c, 150, 30, 16, 250, grad: steelH, horizontal: true);
    rect(c, 334, 30, 16, 250, grad: steelH, horizontal: true);
    rect(c, 140, 262, 220, 20, r: 3, grad: steel);
    rect(c, 228, 214, 44, 34, r: 3, grad: steel, stroke: edge);
    coldRect(c, 236, 206, 28, 30);
    final go = kf(p, const [(72, 1), (73, 0), (96, 0), (100, 1)], linear: true);
    final gs = kf(p, const [(12, 1), (72, 1.385), (96, 1.385), (100, 1)]);
    around(c, 250, 208, () => coldRect(c, 243, 104, 14, 104, opacity: go), sy: gs);
    final no = kf(p, const [(32, 0), (42, 1), (72, 1), (73, 0)], linear: true);
    if (no > 0) {
      around(c, 250, 156, () => fillPath(c, 'M243 150q5 6 0 12zM257 150q-5 6 0 12z', color: const Color(0xFF0A0F16), opacity: no), dy: kf(p, const [(32, 0), (72, -22)]), sy: kf(p, const [(32, .4), (72, 1.4)]));
    }
    final so = kf(p, const [(72, 0), (73, 1), (96, 1), (100, 0)], linear: true);
    fillPath(c, 'M243 170h14v38h-14l2-6-2-6 3-6-3-5 2-5z', grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: so);
    c.save();
    c.translate(0, kf(p, const [(12, 0), (72, -40), (74, -52), (94, -52), (100, 0)]));
    rect(c, 160, 40, 180, 20, r: 3, grad: steel, stroke: edge);
    rect(c, 228, 60, 44, 34, r: 3, grad: steel, stroke: edge);
    coldRect(c, 236, 76, 28, 30);
    fillPath(c, 'M243 104h14v34l-2 5 3 6-2 6 2 6h-15z', grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: so);
    c.restore();
    final sn = kf(p, const [(72, 0), (73, 1), (80, 0)], linear: true);
    if (sn > 0) {
      c.save();
      c.translate(0, -14);
      sparks(c, 'M236 160l-12-6M264 160l12-6M238 168l-12 4M262 168l12 4', sn);
      c.restore();
    }
    chart(c, 392, 30, 232, 230, L('strain'), L('stress'));
    strokePath(c, 'M416 230L452 108Q460 92 470 104Q480 118 498 120L586 112L590 230', const Color(0xFFF7782A), 3, join: StrokeJoin.round, drawn: kf(p, const [(12, 0), (72, .87), (74, 1), (96, 1), (100, 0)], linear: true));
    final l1 = fade(p, 22, 26, 96, 100), l2 = fade(p, 32, 36, 96, 100), l3 = fade(p, 72, 76, 96, 100);
    strokePath(c, 'M430 196l-14-6', amber, 1, opacity: l1);
    tagText(c, L('modulus'), 438, 206, opacity: l1);
    circle(c, 461, 98, 4, amber, opacity: l2);
    tagText(c, L('yield'), 472, 86, opacity: l2);
    circle(c, 586, 112, 4, amber, opacity: l3);
    tagText(c, L('break'), 580, 98, align: TextAlign.right, opacity: l3);
  }

  void _dsc(Canvas c, double p, double sec) {
    final L = text;
    rect(c, 40, 80, 280, 180, r: 12, grad: steel, stroke: edge);
    rect(c, 56, 96, 248, 148, r: 8, color: Color.lerp(const Color(0xFF0E1C2E), const Color(0xFF3A1A0C), kf(p, const [(14, 0), (92, 1), (100, 0)], linear: true))!);
    for (var i = 0; i < 3; i++) {
      final f = ((sec - i * .45) % 1.4) / 1.4 * 100;
      final o = kf(f, const [(0, 0), (40, .8), (100, 0)]);
      c.save();
      c.translate(0, kf(f, const [(0, 8), (100, -16)]));
      strokePath(c, 'M${100 + i * 80} 236c-6-8 6-14 0-22s6-14 0-22', const Color(0xFFFF8A2A), 2, cap: StrokeCap.round, opacity: o);
      c.restore();
    }
    for (final (x, name, full) in [(110.0, L('sample'), true), (250.0, L('reference'), false)]) {
      rect(c, x - 30, 186, 60, 8, r: 2, color: const Color(0xFF8FA3BA));
      fillPath(c, 'M${x - 22} 160h44l-4 24h-36z', color: const Color(0xFFB8C4D3));
      strokePath(c, 'M${x - 22} 160h44l-4 24h-36z', const Color(0xFFE8EEF5), 1);
      if (full) {
        final m = kf(p, const [(62, 0), (76, 1), (96, 1), (100, 0)]);
        around(c, x, 175, () => rect(c, x - 14, 170, 28, 10, r: 2, color: Color.lerp(const Color(0xFFF7782A), const Color(0xFFFFB020), m)!), sy: 1 - .3 * m);
      }
      label(c, name, x, 148, size: 12, color: const Color(0xFFE8EEF5));
    }
    rect(c, 40, 38, 280, 10, r: 5, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
    around(c, 42, 43, () => rect(c, 42, 40, 276, 6, r: 3, grad: taHot, horizontal: true), sx: kf(p, const [(14, .04), (92, 1), (96, 1), (100, .04)], linear: true));
    label(c, L('temperature'), 40, 30, size: 12, align: TextAlign.left);
    chart(c, 360, 30, 264, 230, L('temperature'), L('heatFlow'));
    strokePath(c, 'M388 110H446C456 110 458 134 470 134H520C532 134 538 136 544 160Q552 214 560 160C564 140 570 136 580 136H612', const Color(0xFFF7782A), 3, join: StrokeJoin.round, drawn: kf(p, const [(14, 0), (92, 1), (96, 1), (100, 0)], linear: true));
    final l1 = fade(p, 40, 44, 96, 100), l2 = fade(p, 66, 70, 96, 100);
    strokePath(c, 'M458 122h-16', amber, 1, opacity: l1);
    tagText(c, L('tg'), 438, 126, align: TextAlign.right, opacity: l1);
    circle(c, 552, 200, 4, amber, opacity: l2);
    tagText(c, L('tm'), 566, 214, opacity: l2);
    label(c, '↓ ${L('endo')}', 612, 54, size: 11, align: TextAlign.right);
  }

  void _pendulum(Canvas c, double p, bool izod) {
    final L = text;
    rect(c, 120, 22, 200, 12, r: 4, grad: steelH, horizontal: true);
    rect(c, 130, 34, 12, 250, grad: steelH, horizontal: true);
    strokePath(c, 'M20 70H200', const Color(0xFF93A3B5), 1, dash: const [4, 4], opacity: .6);
    label(c, L('start'), 200, 86, size: 12, align: TextAlign.right);
    final eo = fade(p, 52, 56, 94, 97);
    strokePath(c, 'M250 138H420', amber, 1, dash: const [4, 4], opacity: eo);
    tagText(c, L('end'), 420, 156, align: TextAlign.right, opacity: eo);

    // Broken halves fly off after the hit, then come back while fading in.
    void bar(double cx, double cy, double tx, double ty, double rot, void Function(double o) draw) {
      final m = kf(p, const [(34, 0), (48, 1), (94, 1), (100, 0)]);
      final o = kf(p, const [(94, 1), (96, 0), (100, 1)], linear: true);
      around(c, cx, cy, () => draw(o), dx: tx * m, dy: ty * m, rotateDeg: rot * m);
    }

    if (izod) {
      rect(c, 196, 236, 48, 40, r: 3, grad: steel, stroke: edge);
      coldRect(c, 214, 236, 12, 40);
      bar(220, 218, 70, -30, 110, (o) => coldRect(c, 214, 200, 12, 36, opacity: o));
      fillPath(c, 'M226 236l-4 0 4-5z', color: const Color(0xFF0A0F16));
    } else {
      rect(c, 180, 238, 14, 38, grad: steel, stroke: edge);
      rect(c, 246, 238, 14, 38, grad: steel, stroke: edge);
      bar(198, 232, -40, 34, -50, (o) => coldRect(c, 176, 226, 44, 12, opacity: o));
      bar(242, 232, 56, 30, 60, (o) => coldRect(c, 220, 226, 44, 12, opacity: o));
      fillPath(c, 'M216 238l4-5 4 5z', color: const Color(0xFF0A0F16));
    }
    sparks(c, izod ? 'M232 212l14-6M232 220l16 2M208 214l-12-6' : 'M220 220l-6-14M220 220l6-14M220 220l-14-4M220 220l14-4', kf(p, const [(33, 0), (34, 1), (42, 0)], linear: true));

    // Arm: falls (ease-in), swings through and up (ease-out), holds, returns.
    double arm;
    if (p < 16) {
      arm = 80;
    } else if (p < 34) {
      final f = (p - 16) / 18;
      arm = 80 * (1 - f * f * f);
    } else if (p < 50) {
      final f = (p - 34) / 16;
      arm = -55 * (1 - math.pow(1 - f, 3).toDouble());
    } else {
      arm = kf(p, const [(80, -55), (96, 80)]);
    }
    around(c, 220, 40, () {
      rect(c, 217, 40, 6, 160, color: const Color(0xFF8FA3BA));
      rect(c, 198, 196, 44, 30, r: 5, grad: steel, stroke: const Color(0xFFB8C4D3));
    }, rotateDeg: arm);
    circle(c, 220, 40, 7, const Color(0xFFE8EEF5));

    c.save();
    c.translate(520, 120);
    circle(c, 0, 0, 62, const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
    arcDeg(c, 52.7, 144.25, 251.5, const Color(0xFF4B5B70), 1.7);
    arcDeg(c, 52, -144.5, 109, amber, 6, cap: StrokeCap.round, drawn: kf(p, const [(48, 0), (60, .55), (94, .55), (98, 0)]));
    tagText(c, L('absorbed'), 0, 30, align: TextAlign.center);
    c.restore();
  }
}

// ---- shared bits for the test drawings ---------------------------------------------------------

const taHot = [Color(0xFFFF6A1A), Color(0xFFFFB020)];

void coldRect(Canvas c, double x, double y, double w, double h, {double opacity = 1, double r = 0}) =>
    c.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(r)), Paint()
      ..shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [for (final k in cold) k.withValues(alpha: opacity.clamp(0.0, 1.0))]).createShader(Rect.fromLTWH(x, y, w, h)));

void tagText(Canvas c, String s, double x, double y, {TextAlign align = TextAlign.left, double opacity = 1, Color color = amber}) =>
    label(c, s, x, y, size: 12, color: color, weight: FontWeight.w700, family: 'BarlowCondensed', align: align, opacity: opacity);

void sparks(Canvas c, String d, double o) {
  if (o <= 0) return;
  strokePath(c, d, amber, 3, cap: StrokeCap.round, opacity: o * .6, blur: 3);
  strokePath(c, d, amber, 2, cap: StrokeCap.round, opacity: o);
}

/// Heater band that glows on a 2 s alternate loop.
void heatBand(Canvas c, double x, double y, double w, double h, double sec) {
  final f = (sec % 4) / 4;
  final k = f < .5 ? f * 2 : 2 - f * 2;
  if (k > .2) rect(c, x - 2, y - 2, w + 4, h + 4, r: 4, color: const Color(0xFFF97316), opacity: k * .8, blur: 4);
  rect(c, x, y, w, h, r: 3, color: Color.lerp(const Color(0xFF9A3412), const Color(0xFFF97316), k)!);
}

/// Chart frame with faint grid lines and axis labels (y label reads bottom to top).
void chart(Canvas c, double x, double y, double w, double h, String xLabel, String yLabel) {
  rect(c, x, y, w, h, r: 8, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  for (final f in const [.25, .5, .75]) {
    strokePath(c, 'M${x + 24} ${y + 14 + (h - 44) * f}H${x + w - 12}', Colors.white, 1, opacity: .05);
  }
  strokePath(c, 'M${x + 24} ${y + 12}V${y + h - 30}H${x + w - 12}', const Color(0xFF4B5B70), 1.5);
  label(c, xLabel, x + w - 12, y + h - 12, size: 12, align: TextAlign.right);
  label(c, yLabel, x + 14, y + 14, size: 12, align: TextAlign.right, rotate: -90);
}
