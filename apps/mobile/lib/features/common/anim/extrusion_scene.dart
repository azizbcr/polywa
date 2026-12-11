import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'scene.dart';

/// Extruder end with a defect at the die or on the extrudate: the mobile port of the web
/// ExtrusionDefectAnimation (same 640x260 drawing, 8 s timeline, three caption steps).
class ExtrusionScene extends Scene {
  const ExtrusionScene(this.variant, {required this.tag, required this.pressure, required this.cue});
  final String variant;
  final String tag;
  final String pressure;
  final String cue;

  static const variants = {'melt-fracture', 'die-lines', 'surging', 'bubbles-extrusion', 'gels', 'dimensions-off'};
  static const _y = 122.0;
  static const _h = 16.0;

  @override
  Size get viewBox => const Size(640, 260);
  @override
  Duration get cycle => const Duration(seconds: 8);
  @override
  List<double> get stepStarts => const [0, .29, .61];
  @override
  double get stillT => .8;

  @override
  bool operator ==(Object other) => other is ExtrusionScene && other.variant == variant && other.tag == tag;
  @override
  int get hashCode => Object.hash(variant, tag);

  static const _rod = [Color(0xFFFFB020), Color(0xFF5B9BFF), Color(0xFF22D3EE)];

  void _cold(Canvas c, String d, {double opacity = 1}) => fillPath(c, d, grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: opacity);

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 8;
    final v = variant;
    double loop(double period) => (sec % period) / period;

    strokePath(c, 'M0 252H640', Colors.white, 1, opacity: .06);

    // Hopper, barrel, heater bands, screw.
    fillPath(c, 'M56 40h56l-18 36v30h-20V76z', grad: steel, stops: const [0, .5, 1]);
    strokePath(c, 'M56 40h56l-18 36v30h-20V76z', edge, 1);
    for (final (x, y) in const [(68.0, 50.0), (80.0, 47.0), (94.0, 51.0), (74.0, 60.0), (88.0, 61.0)]) {
      circle(c, x, y, 3, const Color(0xFFC9D4E1));
    }
    if (v == 'bubbles-extrusion') {
      final f = loop(3.2);
      final o = .5 + .5 * (f < .5 ? f * 2 : 2 - f * 2);
      for (final (x, y) in const [(66.0, 45.0), (100.0, 56.0), (84.0, 70.0)]) {
        fillPath(c, 'M$x ${y - 5}q3.5 4.5 0 7q-3.5-2.5 0-7z', color: const Color(0xFF60A5FA), opacity: o);
      }
    }
    rect(c, 30, 110, 300, 40, grad: steel, r: 6, stroke: edge);
    for (var i = 0; i < 4; i++) {
      final f = ((sec - i * .3) % 4) / 4;
      final h = f < .5 ? f * 2 : 2 - f * 2;
      rect(c, 70.0 + i * 60, 104, 18, 52, color: Color.lerp(const Color(0xFF9A3412), const Color(0xFFF97316), h)!, r: 3);
    }
    rect(c, 40, 124, 276, 12, color: const Color(0xFF1B2430));
    c.save();
    c.clipRect(const Rect.fromLTWH(40, 124, 276, 12));
    final fo = 14 * loop(.45);
    final fl = Paint()
      ..color = const Color(0xFF8FA3BA)
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 22; i++) {
      final x = 24 + i * 14 + fo;
      c.drawLine(Offset(x, 124), Offset(x + 8, 136), fl);
    }
    c.restore();
    rect(c, 230, 125, 86, 10, color: const Color(0xFFFF8A2A), opacity: .8);
    if (v == 'gels') {
      final o = kf(p, const [(28, 0), (32, 1), (52, 1), (56, 0)]);
      final x = kf(p, const [(32, 0), (52, 130), (56, 140)]);
      circle(c, 236 + x, 130, 3.4, const Color(0xFFF8FAFC), opacity: o, stroke: const Color(0xFF94A3B8));
    }

    // Die.
    fillPath(c, 'M330 104h30l12 14v24l-12 14h-30z', grad: steel, stops: const [0, .5, 1]);
    strokePath(c, 'M330 104h30l12 14v24l-12 14h-30z', edge, 1);
    rect(c, 330, 126, 42, 8, color: const Color(0xFFFF8A2A), opacity: .9);

    // Gauge.
    strokePath(c, 'M344 104V86', edge, 4);
    c.save();
    c.translate(344, 62);
    circle(c, 0, 0, 24, const Color(0xFF0E151F), stroke: const Color(0xFF4B5B70), strokeWidth: 2);
    c.drawArc(Rect.fromCircle(center: Offset.zero, radius: 21), math.pi * 1.2, math.pi * .6, false, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..color = const Color(0xFF263244));
    final double ang;
    if (v == 'surging') {
      final f = loop(2.4);
      final h = f < .5 ? f * 2 : 2 - f * 2;
      ang = -55 + 85 * (h < .5 ? 2 * h * h : 1 - math.pow(-2 * h + 2, 2) / 2);
    } else if (v == 'melt-fracture') {
      ang = kf(p, const [(28, -20), (40, 55), (92, 55), (100, -20)]);
    } else {
      ang = -20;
    }
    c.save();
    c.rotate(ang * math.pi / 180);
    fillPath(c, 'M0 2L-2 0L0 -17L2 0z', color: const Color(0xFFE8EEF5));
    c.restore();
    circle(c, 0, 0, 3, const Color(0xFFE8EEF5));
    label(c, pressure, 0, -30);
    c.restore();

    // Extrudate.
    final rough = kf(p, const [(32, 0), (42, 1), (94, 1), (98, 0)]);
    c.save();
    c.clipRect(const Rect.fromLTWH(372, 96, 268, 72));
    if (v == 'surging') {
      c.save();
      c.translate(120 * loop(2.4), 0);
      for (var k = 0; k < 4; k++) {
        final x = 372 + k * 120 - 240;
        _cold(c, 'M$x ${_y}q30-7 60 0t60 0V${_y + _h}q-30 7-60 0t-60 0z');
      }
      c.restore();
    } else {
      final sy = v == 'dimensions-off' ? kf(p, const [(32, 1), (44, 1.7), (58, .5), (70, 1.6), (82, .55), (94, .55), (100, 1)]) : 1.0;
      final h = _h * sy;
      rect(c, 372, _y + _h / 2 - h / 2, 268, h, grad: _rod, horizontal: true);
    }
    if (v == 'gels' && rough > 0) {
      c.save();
      c.translate(30 * loop(1.2), 0);
      for (var i = 0; i < 6; i++) {
        final x = 252.0 + i * 60, y = _y + 6 + (i % 2) * 4;
        strokePath(c, 'M${x - 14} ${y}h12', const Color(0xFFE8EEF5), 1.5, opacity: .45 * rough);
        final r = Rect.fromCenter(center: Offset(x, y), width: 8, height: 6.4);
        c.drawOval(r, Paint()..color = const Color(0xFFF8FAFC).withValues(alpha: .85 * rough));
        c.drawOval(r, Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = .8
          ..color = const Color(0xFF94A3B8).withValues(alpha: rough));
      }
      c.restore();
    }
    if (v == 'melt-fracture' && rough > 0) {
      c.save();
      c.translate(10 * loop(.4), 0);
      final b = StringBuffer();
      for (var i = 0; i < 40; i++) {
        final x = 252 + i * 10;
        b.write('M$x ${_y}l5-4l5 4z M$x ${_y + _h}l5 4l5-4z ');
      }
      fillPath(c, b.toString(), color: const Color(0xFF5B9BFF), opacity: rough);
      c.restore();
    }
    if (v == 'die-lines') {
      final d = kf(p, const [(36, 0), (60, 1), (94, 1), (98, 0)], linear: true);
      strokePath(c, 'M372 ${_y + 4}H640', const Color(0xFF0B1A2E), 1.6, drawn: d);
      strokePath(c, 'M372 ${_y + 11}H640', const Color(0xFF0B1A2E), 1.6, drawn: d);
    }
    if (v == 'bubbles-extrusion' && rough > 0) {
      c.save();
      c.translate(30 * loop(1.2), 0);
      for (var i = 0; i < 14; i++) {
        final x = 252.0 + i * 30 + (i % 3) * 6;
        circle(c, x, _y + 4 + (i % 3) * 4, i.isOdd ? 2.4 : 1.8, const Color(0xFF0E1C2E), opacity: rough, stroke: const Color(0xFFE8EEF5), strokeWidth: .8);
      }
      c.restore();
    }
    c.restore();

    if (v == 'die-lines') {
      final o = kf(p, const [(26, 0), (34, 1), (94, 1), (98, 0)]);
      final s = kf(p, const [(26, .3), (34, 1)]);
      c.save();
      c.translate(370, 123.5);
      c.scale(s);
      c.translate(-370, -123.5);
      fillPath(c, 'M370 120q6 0 6 4t-6 3z', color: const Color(0xFF5A2E12), opacity: o);
      strokePath(c, 'M370 120q6 0 6 4t-6 3z', amber, .8, opacity: o);
      c.restore();
    }

    // Cue badge.
    final co = kf(p, const [(28, 0), (32, 1), (92, 1), (96, 0)]);
    final cy = kf(p, const [(28, 4), (32, 0)]);
    if (v == 'dimensions-off') strokePath(c, 'M440 ${_y - 3}H548M440 ${_y + _h + 3}H548', amber, 1.2, dash: const [4, 3]);
    final (cx, cyy, cw, col) = switch (v) {
      'bubbles-extrusion' => (120.0, 56.0, 92.0, const Color(0xFF60A5FA)),
      'die-lines' => (388.0, 72.0, 104.0, amber),
      'dimensions-off' => (540.0, 56.0, 92.0, amber),
      _ => (200.0, 56.0, 92.0, amber),
    };
    pill(c, cue, cx, cyy + cy, cw, col, opacity: co);

    // Haul-off caterpillar.
    final belt = v == 'dimensions-off' ? kf(p, const [(32, 0), (100, 140)], linear: true) : 8 * loop(.6);
    for (final y in const [_y - 26, _y + _h + 2]) {
      rect(c, 560, y, 72, 24, grad: steel, r: 12, stroke: edge);
      rect(c, 566, y + 9, 60, 6, color: const Color(0xFF1B2430), r: 3);
      final bp = Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(566, y + 9, 60, 6), const Radius.circular(3)));
      c.drawPath(dashPath(bp, const [4, 4], offset: belt), Paint()
        ..style = PaintingStyle.stroke
        ..color = const Color(0xFF8FA3BA));
    }

    // Lens.
    final lo = kf(p, const [(60, 0), (64, 1), (96, 1), (99, 0)]);
    if (lo > 0) {
      strokePath(c, 'M470 178V142', amber, 1.5, dash: const [3, 3], opacity: lo);
      final w = math.max(64.0, textWidth(tag, 13) + 24);
      lens(c, cx: 470, cy: 214, r: 36, opacity: lo, scale: kf(p, const [(60, .9), (64, 1)]), ringT: 0, ring: false, tag: tag, tagAt: Offset(470 - 44 - w / 2, 214), content: _lens);
    }
  }

  void _lens(Canvas c) {
    const y = 200.0;
    switch (variant) {
      case 'melt-fracture':
        _cold(c, 'M430 ${y}h80v28h-80z');
        fillPath(c, 'M430 $y${List.filled(9, 'l5-7l5 7').join()}', color: const Color(0xFF5B9BFF));
        fillPath(c, 'M430 ${y + 28}${List.filled(9, 'l5 7l5-7').join()}', color: const Color(0xFF5B9BFF));
      case 'die-lines':
        _cold(c, 'M430 ${y}h80v28h-80z');
        strokePath(c, 'M430 ${y + 8}H510M430 ${y + 19}H510', const Color(0xFF0B1A2E), 2.5);
      case 'gels':
        _cold(c, 'M430 190h80v48h-80z', opacity: .55);
        strokePath(c, 'M440 214h22', const Color(0xFFE8EEF5), 3, opacity: .6, cap: StrokeCap.round);
        final r = Rect.fromCenter(center: const Offset(470, 214), width: 20, height: 16);
        c.drawOval(r, Paint()..color = const Color(0xFFF8FAFC).withValues(alpha: .9));
        c.drawOval(r, Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.2
          ..color = const Color(0xFF94A3B8));
        c.drawOval(Rect.fromCenter(center: const Offset(467, 211), width: 6, height: 4), Paint()..color = Colors.white);
      case 'dimensions-off':
        c.drawCircle(const Offset(470, 214), 27, Paint()..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: cold).createShader(Rect.fromCircle(center: const Offset(470, 214), radius: 27)));
        circle(c, 478, 210, 16, const Color(0xFF0A0F16));
        strokePath(c, 'M443 214h8M497 214h-3', amber, 2);
      case 'surging':
        _cold(c, 'M430 ${y + 2}q20-8 40 0t40 0V${y + 26}q-20 8-40 0t-40 0z');
        strokePath(c, 'M430 ${y + 2}H510M430 ${y + 26}H510', amber, 1.2, dash: const [4, 3]);
      default:
        _cold(c, 'M430 ${y}h80v28h-80z');
        for (final (x, yy, r) in const [(446.0, 210.0, 4.0), (468.0, 218.0, 3.0), (488.0, 207.0, 5.0), (500.0, 220.0, 2.5)]) {
          circle(c, x, yy, r, const Color(0xFF0E1C2E), stroke: const Color(0xFFE8EEF5));
        }
    }
  }
}

