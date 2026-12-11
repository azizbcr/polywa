import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF5A6B81), Color(0xFF3A4859), Color(0xFF222D3B)];
const _steelV = [Color(0xFF2B3747), Color(0xFF4D5E73), Color(0xFF2B3747)];

/// Toggle-clamp injection moulding machine running one cycle (port of the web InjectionMachine, 9 s loop).
class InjectionMachineScene extends MachineScene {
  const InjectionMachineScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 260);
  @override
  Duration get cycle => const Duration(seconds: 9);
  @override
  List<(double, double)> get windows => const [(0, 10), (10, 24), (24, 36), (36, 70), (70, 80), (80, 100)];
  @override
  Offset get captionAt => const Offset(430, 34);
  @override
  Map<String, Spot> get spots => const {
        'hopper': (box: Rect.fromLTWH(694, 30, 76, 96), dot: Offset(784, 40)),
        'barrel': (box: Rect.fromLTWH(392, 112, 412, 76), dot: Offset(620, 100)),
        'screw': (box: Rect.fromLTWH(414, 134, 392, 32), dot: Offset(620, 200)),
        'nozzle': (box: Rect.fromLTWH(366, 128, 30, 44), dot: Offset(384, 104)),
        'mould': (box: Rect.fromLTWH(256, 86, 96, 128), dot: Offset(322, 70)),
        'cooling': (box: Rect.fromLTWH(236, 90, 116, 120), dot: Offset(346, 224)),
        'clamp': (box: Rect.fromLTWH(22, 62, 214, 176), dot: Offset(92, 48)),
        'ejector': (box: Rect.fromLTWH(230, 104, 62, 92), dot: Offset(242, 224)),
      };

  @override
  bool operator ==(Object other) => other is InjectionMachineScene && other.stages.join() == stages.join();
  @override
  int get hashCode => stages.join().hashCode;

  static void _st(Canvas c, double x, double y, double w, double h, {double r = 0, bool v = false}) =>
      rect(c, x, y, w, h, r: r, grad: v ? _steelV : _steel, horizontal: v, stroke: edge);
  static void _stPath(Canvas c, String d) {
    fillPath(c, d, grad: _steel, stops: const [0, .5, 1]);
    strokePath(c, d, edge, 1);
  }

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 9;

    rect(c, 18, 236, 964, 14, r: 3, color: const Color(0xFF1A2330), stroke: const Color(0xFF263244));
    phaseCaption(c, p);

    // Clamp: cylinder, rear platen, tie bars, toggle links.
    _st(c, 24, 128, 88, 44, r: 5);
    _st(c, 112, 70, 18, 160, r: 3, v: true);
    for (final y in const [86.0, 214.0]) {
      rect(c, 112, y - 2, 268, 4, r: 2, color: const Color(0xFFB8C4D3), opacity: .55);
    }
    final close = kf(p, const [(0, 0), (10, 1), (70, 1), (80, 0), (100, 0)], linear: true);
    for (final (y, k) in const [(110.0, 70.0), (190.0, 230.0)]) {
      final kx = 135 + 35 * close, ky = k + (y - k) * close, ex = 140 + 70 * close;
      c.drawPath(Path()
        ..moveTo(130, y)
        ..lineTo(kx, ky)
        ..lineTo(ex, y), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 8
        ..strokeJoin = StrokeJoin.round
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFF7C8DA3));
      circle(c, kx, ky, 5.5, const Color(0xFF0E131A), stroke: const Color(0xFFC9D3DF), strokeWidth: 2);
      circle(c, 130, y, 4, const Color(0xFFC9D3DF));
    }

    final cool = kf(p, const [(36, 0), (44, 1), (64, 1), (72, 0)], linear: true);
    final coolCol = Color.lerp(const Color(0xFF1C3A52), const Color(0xFF38BDF8), cool)!;

    // Moving half.
    c.save();
    c.translate(kf(p, const [(0, -70), (10, 0), (70, 0), (80, -70)], linear: true), 0);
    _st(c, 210, 74, 20, 152, r: 3, v: true);
    _stPath(c, 'M230 90H290V112H262V188H290V210H230Z');
    _st(c, 262, 124, 34, 52);
    rect(c, 262, 112, 28, 12, color: const Color(0xFF0A0F16));
    rect(c, 262, 176, 28, 12, color: const Color(0xFF0A0F16));
    final ej = kf(p, const [(80, 0), (86, 22), (92, 22), (98, 0)], linear: true);
    rect(c, 236 + ej, 112, 8, 76, r: 2, color: const Color(0xFF5B6B80));
    for (final y in const [118.0, 182.0]) {
      rect(c, 244 + ej, y - 2, 18, 4, color: const Color(0xFFC9D3DF));
    }
    for (final (x, y) in const [(250.0, 100.0), (250.0, 200.0), (282.0, 150.0)]) {
      circle(c, x, y, 4.5, coolCol, stroke: const Color(0xFF3B82F6));
    }
    c.restore();

    // Fixed half, platen, sprue.
    _stPath(c, 'M290 90H352V210H290V188H308V112H290Z');
    _st(c, 352, 70, 18, 160, r: 3, v: true);
    for (final (x, y) in const [(330.0, 100.0), (330.0, 200.0), (338.0, 126.0), (338.0, 174.0)]) {
      circle(c, x, y, 4.5, coolCol, stroke: const Color(0xFF3B82F6));
    }
    rect(c, 308, 147, 62, 6, color: const Color(0xFF0A0F16));
    final sp = kf(p, const [(10, 0), (12, 1), (36, 1), (60, 0)], linear: true);
    rect(c, 306, 145, 66, 10, color: const Color(0xFFFF8A2A), opacity: sp * .6, blur: 3);
    rect(c, 308, 147, 62, 6, color: const Color(0xFFFF8A2A), opacity: sp);

    // Part: fills from the sprue side, rides out with the core, is pushed off and drops.
    fillPath(c, 'M290 112H308V188H290Z', color: const Color(0xFF0A0F16));
    final po = kf(p, const [(93, 1), (96, 0)], linear: true);
    if (po > 0) {
      final px = kf(p, const [(70, 0), (80, -70), (86, -48), (93, -40)], linear: true);
      final py = kf(p, const [(86, 0), (93, 96)], linear: true);
      final rot = kf(p, const [(86, 0), (93, 18)], linear: true);
      around(c, 285, 150, () {
        final fill = kf(p, const [(10, 0), (24, 1)], linear: true);
        c.save();
        c.clipRect(Rect.fromLTRB(310 - 52 * fill, 108, 310, 192));
        final col = p < 50 ? Color.lerp(const Color(0xFFFF8A2A), const Color(0xFFC0603A), ((p - 30) / 20).clamp(0, 1))! : Color.lerp(const Color(0xFFC0603A), const Color(0xFF8FB3D9), ((p - 50) / 20).clamp(0, 1))!;
        fillPath(c, 'M262 112H308V188H262V176H296V124H262Z', color: col, opacity: po);
        c.restore();
      }, dx: px, dy: py, rotateDeg: rot);
    }

    // Injection unit.
    _stPath(c, 'M370 140L394 132V168L370 160Z');
    _st(c, 392, 120, 412, 60, r: 5);
    for (var i = 0; i < 4; i++) {
      final f = ((sec - i * .4) % 2.4) / 2.4;
      final h = f < .5 ? f * 2 : 2 - f * 2;
      rect(c, 440.0 + i * 80, 113, 34, 74, r: 4, color: Color.lerp(const Color(0xFF4A2F24), const Color(0xFF7A3A22), h)!, stroke: const Color(0xFF8A4A2E));
    }
    c.drawRect(const Rect.fromLTWH(398, 130, 404, 40), Paint()
      ..shader = ui.Gradient.linear(const Offset(392, 0), const Offset(800, 0), const [Color(0xFFFFA43C), Color(0xFFE0612A), Color(0xFF5B4A44), Color(0xFF3B4757)], const [0, .45, .8, 1]));
    final shot = kf(p, const [(10, 1), (24, .18), (36, .08), (40, .08), (66, 1)], linear: true);
    rect(c, 398, 132, 36 * shot, 36, color: const Color(0xFFFFB020), opacity: .9);
    c.save();
    c.translate(kf(p, const [(10, 0), (24, -30), (36, -34), (40, -34), (66, 0)], linear: true), 0);
    fillPath(c, 'M418 150L430 138H806V162H430Z', grad: _steel, stops: const [0, .5, 1]);
    rect(c, 430, 141, 376, 18, grad: _steel);
    c.save();
    c.clipRect(const Rect.fromLTWH(430, 130, 372, 40));
    final fl = p < 40 || p >= 66 ? 0.0 : -156 * (p - 40) / 26;
    final fp = Paint()
      ..color = const Color(0xFF8DA0B6)
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 22; i++) {
      final x = 430 + i * 26 + fl;
      c.drawLine(Offset(x, 130), Offset(x + 11, 170), fp);
    }
    c.restore();
    c.restore();
    _st(c, 804, 126, 70, 48, r: 5);
    rect(c, 874, 134, 40, 32, r: 4, color: const Color(0xFF2B3747), stroke: edge);
    _stPath(c, 'M700 34H764L742 100H722Z');
    rect(c, 722, 100, 20, 20, color: const Color(0xFF2B3747));
    for (final (x, y) in const [(716.0, 46.0), (732.0, 44.0), (748.0, 48.0), (724.0, 60.0), (740.0, 62.0), (732.0, 76.0)]) {
      circle(c, x, y, 3, const Color(0xFFC9D3DF), opacity: .85);
    }
    final d = (sec % 1.1) / 1.1;
    circle(c, 732, 104 - 12 + 32 * d, 2.8, const Color(0xFFC9D3DF), opacity: d < .25 ? d / .25 : 1 - (d - .25) / .75);

    // Conveyor.
    rect(c, 150, 228, 190, 6, r: 3, color: const Color(0xFF2B3747));
    c.drawPath(dashPath(Path()
      ..moveTo(152, 231)
      ..lineTo(338, 231), const [4, 6], offset: 10 * ((sec % .9) / .9)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0xFF5B6B80));
  }
}
