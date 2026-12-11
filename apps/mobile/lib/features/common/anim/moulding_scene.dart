import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'scene.dart';

/// Injection moulding cycle that ends in a defect: the mobile port of the web MouldingDefectAnimation
/// (same 640x300 drawing, same 10 s timeline and five caption steps).
class MouldingScene extends Scene {
  const MouldingScene(this.variant, {required this.tag, required this.pressure});
  final String variant;
  final String tag;
  final String pressure;

  static const variants = {'flash', 'short-shot', 'sink-marks', 'warpage', 'weld-lines', 'burn-marks', 'splay', 'jetting-flow-marks', 'brittle-parts', 'black-specks-molding'};

  @override
  Size get viewBox => const Size(640, 300);
  @override
  Duration get cycle => const Duration(seconds: 10);
  @override
  List<double> get stepStarts => const [0, .14, .34, .47, .59];
  @override
  double get stillT => .86;

  @override
  bool operator ==(Object other) => other is MouldingScene && other.variant == variant && other.tag == tag;
  @override
  int get hashCode => Object.hash(variant, tag);

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 10;
    final v = variant;

    // Floor and tie bars.
    strokePath(c, 'M0 282H640', Colors.white, 1, opacity: .06);
    rect(c, 268, 52, 330, 5, grad: steelH, horizontal: true, r: 2.5, opacity: .8);
    rect(c, 268, 243, 330, 5, grad: steelH, horizontal: true, r: 2.5, opacity: .8);

    // Hopper and pellets.
    fillPath(c, 'M58 22h60l-20 40v26h-20V62z', grad: steel, stops: const [0, .5, 1]);
    strokePath(c, 'M58 22h60l-20 40v26h-20V62z', edge, 1);
    for (final (x, y) in const [(70.0, 30.0), (80.0, 34.0), (92.0, 29.0), (104.0, 33.0), (75.0, 40.0), (88.0, 41.0), (100.0, 40.0), (82.0, 48.0), (94.0, 49.0)]) {
      circle(c, x, y, 3, const Color(0xFFC9D4E1), opacity: .9);
    }
    for (var i = 0; i < 3; i++) {
      final f = ((sec - i * .4) % 1.2) / 1.2;
      circle(c, 88, 66 - 12 + 72 * f, 2.6, const Color(0xFFC9D4E1), opacity: f < .2 ? f / .2 : 1 - (f - .2) / .8);
    }
    if (v == 'splay' || v == 'brittle-parts') {
      final o = .5 + .5 * _tri(sec, 1.6);
      for (final (x, y) in const [(72.0, 27.0), (97.0, 36.0), (84.0, 45.0)]) {
        fillPath(c, 'M$x ${y - 5}q3.5 4.5 0 7q-3.5-2.5 0-7z', color: const Color(0xFF60A5FA), opacity: o);
      }
    }

    // Barrel, heater bands, screw, nozzle.
    rect(c, 40, 130, 212, 30, grad: steel, r: 5, stroke: edge);
    for (var i = 0; i < 5; i++) {
      final h = _tri(sec - i * .25, 2);
      final hi = v == 'brittle-parts';
      final col = Color.lerp(hi ? const Color(0xFFC2410C) : const Color(0xFF9A3412), hi ? const Color(0xFFEF4444) : const Color(0xFFF97316), h)!;
      final gx = 66.0 + i * 40;
      if (hi || h > .2) rect(c, gx - 2, 123, 18, 44, color: hi ? const Color(0xFFEF4444) : const Color(0xFFF97316), r: 4, blur: hi ? 3 + 5 * h : 4 * h, opacity: hi ? .8 : h);
      rect(c, gx, 125, 14, 40, color: col, r: 3);
    }
    final sx = kf(p, const [(0, 0), (15, 0), (38, 30), (46, 30), (80, 0), (100, 0)]);
    c.save();
    c.translate(sx, 0);
    rect(c, 46, 140, 186, 10, color: const Color(0xFF1B2430), r: 3);
    c.save();
    c.clipRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(46, 137, 186, 16), const Radius.circular(3)));
    final fo = -16 * ((sec % .45) / .45);
    for (var i = 0; i < 15; i++) {
      final x = 30 + i * 16 + fo;
      c.drawLine(Offset(x, 137), Offset(x + 9, 153), Paint()
        ..color = const Color(0xFF8FA3BA)
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round);
    }
    c.restore();
    fillPath(c, 'M232 137h8l6 8-6 8h-8z', color: const Color(0xFF8FA3BA));
    c.restore();
    fillPath(c, 'M252 136h10l8 6v6l-8 6h-10z', grad: steel, stops: const [0, .5, 1]);
    strokePath(c, 'M252 136h10l8 6v6l-8 6h-10z', edge, 1);
    if (v == 'black-specks-molding') {
      fillPath(c, 'M253 137h6l-1 3h-5z M253 153h6l-1-3h-5z', color: const Color(0xFF1A0F08));
      final f = (sec % 2.5) / 2.5 * 100;
      final fx = kf(f, const [(0, 0), (40, 0), (90, 50), (100, 56)], linear: true);
      final fop = kf(f, const [(0, 1), (40, 1), (90, .2), (100, 0)], linear: true);
      circle(c, 262 + fx, 145, 2.4, const Color(0xFF1A0F08), opacity: fop, stroke: const Color(0xFF5A2E12), strokeWidth: .8);
    }

    // Pressure gauge.
    c.save();
    c.translate(176, 66);
    circle(c, 0, 0, 30, const Color(0xFF0E151F), stroke: const Color(0xFF4B5B70), strokeWidth: 2);
    _arc(c, 144.5, 107.6, const Color(0xFF22C55E));
    _arc(c, -107.9, 56, const Color(0xFFFBBF24));
    final red = v == 'flash' ? kf(p, const [(34, 0), (38, 1), (46, 1), (52, 0)]) : 0.0;
    if (red > 0) _arc(c, -51.9, 84.4, const Color(0xFFEF4444), blur: 5, opacity: red);
    _arc(c, -51.9, 84.4, const Color(0xFFEF4444));
    final List<(double, double)> needle = switch (v) {
      'flash' => const [(0, -120), (15, -120), (30, -20), (38, 62), (40, 54), (42, 64), (46, 58), (58, -60), (70, -120), (100, -120)],
      'short-shot' => const [(0, -120), (15, -120), (34, -55), (46, -60), (58, -95), (70, -120), (100, -120)],
      _ => const [(0, -120), (15, -120), (32, -30), (46, -10), (58, -70), (70, -120), (100, -120)],
    };
    c.save();
    c.rotate(kf(p, needle) * math.pi / 180);
    fillPath(c, 'M0 3L-2.5 0L0 -22L2.5 0z', color: const Color(0xFFE8EEF5));
    c.restore();
    circle(c, 0, 0, 3.5, const Color(0xFFE8EEF5));
    label(c, pressure, 0, 44);
    c.restore();

    // Fixed platen and fixed half.
    rect(c, 270, 38, 30, 224, grad: steelH, horizontal: true, r: 3, stroke: edge);
    rect(c, 300, 72, 60, 156, grad: steel, stroke: edge);
    fillPath(c, 'M300 145h26v6h-26z M326 100h34v100h-34z', color: ink);
    final chan = kf(p, const [(44, 0), (50, 1), (56, 1), (62, 0)]);
    for (final (x, y) in const [(313.0, 88.0), (313.0, 212.0), (345.0, 84.0), (345.0, 216.0)]) {
      _chan(c, x, y, chan, const Color(0xFF38BDF8));
    }

    // Moving half.
    final mx = kf(p, const [(0, 120), (2, 120), (13, 0), (58, 0), (68, 120), (100, 120)]);
    c.save();
    c.translate(mx, 0);
    rect(c, 360, 72, 60, 156, grad: steel, stroke: edge);
    fillPath(c, 'M360 100h32v14h-32z M360 186h32v14h-32z', color: ink);
    final px = kf(p, const [(0, 0), (69, 0), (76, -34), (84, 0), (100, 0)]);
    rect(c, 392 + px, 128, 40, 5, color: const Color(0xFFB8C4D3), r: 1);
    rect(c, 392 + px, 167, 40, 5, color: const Color(0xFFB8C4D3), r: 1);
    for (final (x, y) in const [(405.0, 84.0), (405.0, 216.0)]) {
      _chan(c, x, y, chan, v == 'warpage' ? const Color(0xFFF97316) : const Color(0xFF38BDF8));
    }
    rect(c, 420, 38, 30, 224, grad: steelH, horizontal: true, r: 3, stroke: edge);
    rect(c, 450, 132, 190, 36, grad: steel, r: 3, stroke: edge);
    c.restore();

    // Spotlight dim while the lens is up.
    rect(c, 0, 0, 640, 300, color: ink, opacity: kf(p, const [(77, 0), (81, .6), (93, .6), (97, 0)]));

    // Melt flow.
    final fp = v == 'jetting-flow-marks' ? p - 8 : p;
    final flowOp = kf(fp, const [(50, 1), (58, 0)]);
    glowStroke(c, 'M262 148H333V107H392', 14, drawn: kf(fp, const [(16, 0), (36, 1)]), opacity: flowOp);
    glowStroke(c, 'M333 148V193H392', 14, drawn: kf(fp, v == 'short-shot' ? const [(24, 0), (40, .48)] : const [(24, 0), (36, 1)]), opacity: flowOp);
    _extra(c, p);

    // The part (moves out with the mould, then drops onto the conveyor).
    final partX = kf(p, const [(58, 0), (68, 120), (70, 120), (76, 86), (97, 86), (97.9, 86), (98, 0)]);
    final partY = kf(p, const [(70, 0), (76, 6), (97.9, 6), (98, 0)]);
    final partOp = kf(p, const [(93, 1), (97, 0)]);
    if (partOp > 0) {
      c.saveLayer(null, Paint()..color = Color.fromRGBO(0, 0, 0, partOp));
      c.translate(partX, partY);
      _part(c, p);
      c.restore();
    }

    // Lens.
    final lo = kf(p, const [(77, 0), (81, 1), (93, 1), (97, 0)]);
    if (lo > 0) {
      strokePath(c, 'M450 86L522 78', amber, 1.5, dash: const [3, 3], opacity: lo);
      lens(c, cx: 566, cy: 76, r: 44, opacity: lo, scale: kf(p, const [(77, .85), (81, 1)]), ringT: (sec % 1.3) / 1.3, tag: tag, tagY: 130, content: (c) => _lens(c, p));
    }

    // Parting line marker.
    strokePath(c, 'M360 30v36M360 234v40', const Color(0xFF93A3B5), 1, opacity: .6, dash: const [2, 4]);
  }

  /// 0..1..0 triangle wave with the given full period (CSS alternate).
  static double _tri(double sec, double period) {
    final f = (sec % period) / period;
    final x = f < .5 ? f * 2 : 2 - f * 2;
    return x < .5 ? 2 * x * x : 1 - math.pow(-2 * x + 2, 2) / 2;
  }

  static void _arc(Canvas c, double startDeg, double sweepDeg, Color col, {double blur = 0, double opacity = 1}) {
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..color = col.withValues(alpha: opacity);
    if (blur > 0) paint.maskFilter = MaskFilter.blur(BlurStyle.normal, blur);
    c.drawArc(Rect.fromCircle(center: Offset.zero, radius: 26), startDeg * math.pi / 180, sweepDeg * math.pi / 180, false, paint);
  }

  static void _chan(Canvas c, double x, double y, double f, Color hotCol) {
    final col = Color.lerp(const Color(0xFF1D4ED8), hotCol, f)!;
    if (f > 0) circle(c, x, y, 7, hotCol, opacity: f * .7, blur: 4);
    circle(c, x, y, 4.5, col, stroke: const Color(0xFF60A5FA));
  }

  static const _cup = 'M326 100H392V114H340V186H392V200H326Z';
  static const _shine = 'M326 100H392V103H329V197H392V200H326Z';

  void _coldFill(Canvas c, String d, {double opacity = 1}) => fillPath(c, d, grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: opacity);

  void _part(Canvas c, double p) {
    final cup = kf(p, const [(48, 0), (57, 1)]);
    void plainCup() {
      _coldFill(c, _cup, opacity: cup);
      fillPath(c, _shine, color: Colors.white, opacity: .25 * cup);
    }

    switch (variant) {
      case 'short-shot':
        _coldFill(c, 'M326 100H392V114H340V186H366Q372 193 366 200H326Z', opacity: cup);
        strokePath(c, 'M366 186H392V200H366', amber, 1.5, dash: const [3, 3], opacity: cup);
        fillPath(c, _shine, color: Colors.white, opacity: .25 * cup);
      case 'sink-marks':
        _coldFill(c, 'M326 100H392V114H340V141H354V157H340V186H392V200H326Z', opacity: cup);
        fillPath(c, _shine, color: Colors.white, opacity: .25 * cup);
        final core = kf(p, const [(50, 0), (53, 1), (60, 1), (66, 0)]);
        circle(c, 342, 149, 9, const Color(0xFFFF8A2A), opacity: core * .7, blur: 4);
        circle(c, 342, 149, 7, const Color(0xFFFF8A2A), opacity: core);
        final sk = kf(p, const [(52, 0), (60, 1), (95, 1), (98, 0)]);
        if (sk > 0) {
          c.save();
          c.translate(326, 0);
          c.scale(kf(p, const [(52, 0), (60, 1)]), 1);
          c.translate(-326, 0);
          fillPath(c, 'M326 139Q335 149 326 159Z', color: ink, opacity: sk);
          c.restore();
        }
      case 'warpage':
        final st = kf(p, const [(72, 1), (76, 0)]);
        _coldFill(c, _cup, opacity: cup * st);
        fillPath(c, _shine, color: Colors.white, opacity: .25 * cup * st);
        final w = kf(p, const [(72, 0), (76, 1), (96, 1), (98, 0)]);
        _coldFill(c, 'M326 100Q364 100 390 112L386 126Q362 114 340 114V186Q362 186 386 174L390 188Q364 200 326 200Z', opacity: w);
        strokePath(c, _cup, amber, 1.2, dash: const [3, 3], opacity: w);
      case 'brittle-parts':
        plainCup();
        final cr = kf(p, const [(74, 0), (75, 1), (95, 1), (97, 0)]);
        strokePath(c, 'M340 114l5 6-4 5 6 6-3 5', const Color(0xFF0A0F16), 2, opacity: cr, join: StrokeJoin.bevel, drawn: kf(p, const [(75, 0), (80, 1)], linear: true));
      case 'black-specks-molding':
        plainCup();
        for (final (x, y, r) in const [(333.0, 128.0, 1.8), (334.0, 170.0, 1.4), (358.0, 106.0, 1.6), (378.0, 194.0, 1.8), (332.0, 150.0, 1.2)]) {
          circle(c, x, y, r, const Color(0xFF120A05), opacity: cup);
        }
      case 'burn-marks':
        plainCup();
        fillPath(c, 'M380 100h12v14h-12q-4-7 0-14z', color: const Color(0xFF2A1608), opacity: cup);
      case 'splay':
        plainCup();
        strokePath(c, 'M336 110v24M330 160v26M346 104h28M346 196h30', const Color(0xFFE8EEF5), 1.2, dash: const [5, 3], opacity: .9 * cup);
      case 'jetting-flow-marks':
        plainCup();
        strokePath(c, 'M333 146q-4-5 0-10t0-10 0-10 0-10', const Color(0xFF1D4ED8), 2, opacity: .9 * cup);
      default:
        if (variant == 'flash') {
          final f = kf(p, const [(36, 0), (44, 1)]);
          if (f > 0) {
            c.save();
            c.translate(0, 150);
            c.scale(1, .2 + .8 * f);
            c.translate(0, -150);
            const fins = 'M355 100l1.2-5-1.8-4 2.6-5 .8-6 2 5 1.6 4.5-1 4.5 2.6 6z M355 200l1.2 5-1.8 4 2.6 5 .8 6 2-5 1.6-4.5-1-4.5 2.6-6z';
            fillPath(c, fins, color: const Color(0xFFFFB020), opacity: f * .6, blur: 3);
            fillPath(c, fins, color: const Color(0xFFFFB020), opacity: f);
            fillPath(c, 'M392 103l7-1.5 5 1-5 1.2z M392 197l7 1.5 5-1-5-1.2z', color: const Color(0xFFFFB020), opacity: f * .85);
            c.restore();
          }
        }
        plainCup();
        if (variant == 'weld-lines') strokePath(c, 'M326 150H340', amber, 1.5, opacity: cup);
    }
  }

  /// Things that happen inside the cavity while it fills.
  void _extra(Canvas c, double p) {
    double steam(int i, double delay) => kf(p - i * delay, const [(20, 0), (28, .95), (44, .95), (52, 0)]);
    double steamX(int i, double delay) => kf(p - i * delay, const [(20, -6), (28, 0)]);
    switch (variant) {
      case 'burn-marks':
        final gs = kf(p, const [(22, 1.6), (26, 1.6), (36, .6), (40, .4)]);
        circle(c, 386, 107, 6 * gs, const Color(0xFFE8EEF5), opacity: .5 * kf(p, const [(22, 0), (26, .6), (36, .7), (40, 0)]));
        final b = kf(p, const [(35, 0), (38, 1), (44, .8), (50, 0)]);
        final bs = kf(p, const [(35, .4), (38, 1.2), (44, .9)]);
        circle(c, 386, 107, 9 * bs, const Color(0xFFFF3B1F), opacity: b * .7, blur: 4);
        circle(c, 386, 107, 6 * bs, const Color(0xFFFF3B1F), opacity: b);
        strokePath(c, 'M392 103h10M392 111h10', const Color(0xFFEF4444), 1.5);
        strokePath(c, 'M398 100l8 14M406 100l-8 14', const Color(0xFFEF4444), 1.5);
      case 'splay':
        final pts = const [(333.0, 135.0), (333.0, 120.0), (350.0, 107.0), (372.0, 107.0), (333.0, 165.0), (350.0, 193.0), (372.0, 193.0)];
        for (var i = 0; i < pts.length; i++) {
          circle(c, pts[i].$1 + steamX(i, 1.2), pts[i].$2, 2.4, Colors.white, opacity: steam(i, 1.2));
        }
      case 'brittle-parts':
        final pts = const [(333.0, 132.0), (333.0, 118.0), (352.0, 107.0), (374.0, 107.0), (333.0, 168.0), (352.0, 193.0), (374.0, 193.0)];
        for (var i = 0; i < pts.length; i++) {
          final (x, y) = pts[i];
          strokePath(c, 'M${x - 5 + steamX(i, 1.2)} ${y}l3-3 2 3m2 0l3-3', const Color(0xFF7C2D12), 2, cap: StrokeCap.round, opacity: steam(i, 1.2));
        }
      case 'black-specks-molding':
        final pts = const [(333.0, 136.0), (333.0, 116.0), (356.0, 107.0), (333.0, 172.0), (362.0, 193.0)];
        for (var i = 0; i < pts.length; i++) {
          circle(c, pts[i].$1 + steamX(i, 1.5), pts[i].$2, 2.6, const Color(0xFF120A05), opacity: steam(i, 1.5));
        }
      case 'jetting-flow-marks':
        final o = kf(p, const [(15, 0), (16, 1), (34, 1), (40, 0)]);
        glowStroke(c, 'M333 148q-6-5 0-10t0-10 0-10 0-10', 5, grad: const [Color(0xFFFFB020), Color(0xFFFFB020)], opacity: o, drawn: kf(p, const [(16, 0), (26, 1)]), cap: StrokeCap.round);
    }
  }

  void _lens(Canvas c, double p) {
    switch (variant) {
      case 'burn-marks':
        _coldFill(c, 'M500 56h100v40h-100z');
        fillPath(c, 'M576 56h24v40h-24q-10-20 0-40z', color: const Color(0xFF2A1608));
        strokePath(c, 'M570 60q6 16 0 32', const Color(0xFF7C2D12), 3);
      case 'splay':
        _coldFill(c, 'M500 40h140v80h-140z');
        final ys = [52, 64, 76, 88, 100];
        for (var i = 0; i < ys.length; i++) {
          strokePath(c, 'M${530 + (i % 2) * 8} ${ys[i]}h${44 + (i % 3) * 8}', const Color(0xFFF1F5F9), 2, cap: StrokeCap.round, dash: const [10, 4], opacity: .9);
        }
        strokePath(c, 'M600 76l10 0l-4-4M610 76l-4 4', amber, 1.5);
      case 'jetting-flow-marks':
        _coldFill(c, 'M500 40h140v80h-140z');
        strokePath(c, 'M520 76q10-18 20 0t20 0 20 0 20 0', const Color(0xFF1E3A8A), 5, cap: StrokeCap.round, opacity: .85);
        strokePath(c, 'M520 76q10-18 20 0t20 0 20 0 20 0', const Color(0xFF93C5FD), 1.2, cap: StrokeCap.round);
      case 'brittle-parts':
        _coldFill(c, 'M500 44h140v72h-140z');
        strokePath(c, 'M556 44l8 12-9 10 11 10-8 10 7 12-4 18', const Color(0xFF0A0F16), 3.5, join: StrokeJoin.bevel);
        strokePath(c, 'M558 44l8 12-9 10 11 10-8 10 7 12', const Color(0xFFE8EEF5), 1, opacity: .5, join: StrokeJoin.bevel);
        strokePath(c, 'M546 58l-8 4M570 92l9 3', const Color(0xFF0A0F16), 2);
        strokePath(c, 'M600 50l-14 10M600 50h-8M600 50v8', amber, 2);
      case 'black-specks-molding':
        fillPath(c, 'M500 40h140v80h-140z', color: const Color(0xFFBFE3F6));
        _coldFill(c, 'M500 40h140v80h-140z', opacity: .35);
        for (final (x, y, r) in const [(540.0, 60.0, 4.0), (572.0, 82.0, 3.0), (590.0, 58.0, 2.2), (552.0, 96.0, 2.6), (604.0, 96.0, 3.6), (530.0, 84.0, 1.6)]) {
          fillPath(c, 'M${x - r} ${y}l${r * .6} ${-r}l${r * 1.2} ${r * .3}l${r * .4} ${r}l${-r} ${r * .6}z', color: const Color(0xFF120A05));
        }
      case 'short-shot':
        _coldFill(c, 'M500 60H566Q586 76 566 92H500Z');
        strokePath(c, 'M566 60H640M566 92H640M600 60V92', amber, 1.5, dash: const [4, 4]);
        strokePath(c, 'M500 60H566', Colors.white, 1, opacity: .35);
      case 'sink-marks':
        _coldFill(c, 'M500 56H546Q566 70 586 56H640V86H500Z');
        _coldFill(c, 'M556 86h20v40h-20z');
        strokePath(c, 'M500 56H546Q566 70 586 56H640', Colors.white, 1, opacity: .45);
        strokePath(c, 'M546 50H586', amber, 1.5, dash: const [3, 3]);
      case 'warpage':
        _coldFill(c, 'M510 70Q566 96 622 70L622 80Q566 106 510 80Z');
        strokePath(c, 'M510 70H622', amber, 1.5, dash: const [4, 4]);
      case 'weld-lines':
        _coldFill(c, 'M510 40h112v80h-112z');
        circle(c, 566, 62, 10, const Color(0xFF0A0F16), stroke: Colors.white.withValues(alpha: .35));
        strokePath(c, 'M566 72V120', amber, 2, drawn: kf(p, const [(80, 0), (88, 1)]));
        strokePath(c, 'M540 62Q550 84 562 92M592 62Q582 84 570 92', Colors.white, 1.5, opacity: .5, dash: const [3, 3]);
      default:
        _coldFill(c, 'M500 88h140v40h-140z');
        const fin = 'M562 88l1.5-14-2-11 3.5-11 2 9 2.2 13-1 14z';
        fillPath(c, fin, color: const Color(0xFFFFB020), blur: 3, opacity: .7);
        fillPath(c, fin, color: const Color(0xFFFFB020));
        strokePath(c, 'M548 88h40', Colors.white, 1, opacity: .35);
    }
  }
}
