import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF6A7B91), Color(0xFF3F4D5F), Color(0xFF26313F)];
const _tool = [Color(0xFF8DA0B6), Color(0xFF56677D)];
const _hot = Color(0xFFF0A030);
const _cured = Color(0xFF5B9BFF);

/// Downstroke hydraulic press with heated platens, set up for compression or transfer moulding (port of the
/// web PressMachine). One press cycle is 9 s; the loop runs seven cycles so the drum and the degating
/// station keep their own rhythm without a jump.
class PressMachineScene extends MachineScene {
  const PressMachineScene(super.stages, {required this.transfer});
  final bool transfer;

  @override
  Size get viewBox => const Size(1000, 280);
  @override
  Duration get cycle => const Duration(seconds: 63);
  @override
  List<(double, double)> get windows => transfer ? const [(0, 14), (14, 26), (26, 46), (46, 80), (80, 100)] : const [(0, 16), (16, 30), (30, 44), (44, 80), (80, 100)];
  @override
  Offset get captionAt => const Offset(30, 30);
  @override
  Map<String, Spot> get spots => transfer
      ? const {
          'clamp': (box: Rect.fromLTWH(344, 18, 312, 60), dot: Offset(688, 30)),
          'pot': (box: Rect.fromLTWH(480, 76, 40, 52), dot: Offset(458, 112)),
          'plunger': (box: Rect.fromLTWH(480, 44, 40, 40), dot: Offset(546, 66)),
          'runners': (box: Rect.fromLTWH(470, 160, 60, 20), dot: Offset(500, 194)),
          'cavities': (box: Rect.fromLTWH(400, 160, 200, 32), dot: Offset(620, 176)),
          'cull': (box: Rect.fromLTWH(790, 120, 190, 142), dot: Offset(884, 108)),
        }
      : const {
          'cylinder': (box: Rect.fromLTWH(344, 18, 312, 60), dot: Offset(688, 30)),
          'platens': (box: Rect.fromLTWH(338, 196, 324, 34), dot: Offset(688, 214)),
          'mould': (box: Rect.fromLTWH(396, 98, 208, 98), dot: Offset(620, 132)),
          'charge': (box: Rect.fromLTWH(30, 150, 176, 112), dot: Offset(118, 138)),
          'ejectors': (box: Rect.fromLTWH(432, 236, 136, 28), dot: Offset(586, 252)),
          'deflash': (box: Rect.fromLTWH(790, 120, 190, 142), dot: Offset(884, 108)),
        };

  @override
  bool operator ==(Object other) => other is PressMachineScene && other.transfer == transfer && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('pm', transfer, stages.join());

  @override
  void paint(Canvas c, double t) {
    final sec = t * 63;
    final p = (sec % 9) / 9 * 100;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;
    double alt(double half) {
      final f = loop(half * 2);
      final x = f < .5 ? f * 2 : 2 - f * 2;
      return x < .5 ? 2 * x * x : 1 - math.pow(-2 * x + 2, 2) / 2;
    }

    void st(double x, double y, double w, double h, {double r = 0, Color stroke = edge}) => rect(c, x, y, w, h, r: r, grad: _steel, stroke: stroke);
    void tool(double x, double y, double w, double h) => rect(c, x, y, w, h, grad: _tool, stroke: edge);
    final heater = Color.lerp(const Color(0xFFB4461A), const Color(0xFFFFB020), alt(1.8))!;
    Color matCol(double from, double to) => Color.lerp(_hot, _cured, kf(p, [(from, 0), (to, 1)], linear: true))!;

    phaseCaption(c, p);
    strokePath(c, 'M14 264H990', const Color(0xFF263244), 1);

    // Left station.
    if (transfer) {
      rect(c, 40, 176, 150, 66, r: 6, color: const Color(0xFF1A2330), stroke: edge);
      rect(c, 48, 184, 134, 50, r: 4, color: const Color(0xFFFF6A1A), opacity: .05 + .17 * alt(2));
      for (final x in const [64.0, 92.0, 120.0, 148.0]) {
        rect(c, x, 202, 20, 22, r: 3, color: _hot, stroke: const Color(0xFF7C4A10));
      }
      strokePath(c, 'M60 242V256M170 242V256', const Color(0xFF3A4859), 4);
    } else {
      st(44, 232, 140, 12, r: 3);
      strokePath(c, 'M70 244V256M158 244V256', const Color(0xFF3A4859), 4);
      rect(c, 78, 226, 72, 6, r: 2, color: const Color(0xFF8DA0B6));
      for (var i = 0; i < 3; i++) {
        rect(c, 84.0 + (i % 2) * 4, 206.0 - i * 20, 60, 18, r: 3, color: _hot, stroke: const Color(0xFF7C4A10), opacity: 1 - i * .2);
      }
      rect(c, 150, 238, 22, 4, r: 1, color: const Color(0xFF22D3EE));
    }

    // Frame and bed.
    strokePath(c, 'M340 40V236M660 40V236', const Color(0xFF5A6B81), 6);
    st(330, 236, 340, 26, r: 4);

    // Moving upper platen with tool (and pot + plunger for transfer).
    final platen = transfer
        ? kf(p, const [(4, 0), (10, 36), (14, 44), (80, 44), (90, 0)], linear: true)
        : kf(p, const [(16, 0), (26, 36), (32, 44), (52, 44), (55, 38), (58, 44), (80, 44), (90, 0)], linear: true);
    c.save();
    c.translate(0, platen);
    strokePath(c, 'M370 30V80M630 30V80', const Color(0xFFC9D3DF), 8);
    st(344, 80, 312, 20, r: 3);
    for (final x in const [372.0, 412.0, 452.0, 548.0, 588.0, 628.0]) {
      rect(c, x, 87, 18, 6, r: 2, color: heater);
    }
    if (transfer) {
      tool(400, 100, 200, 24);
      rect(c, 489, 80, 22, 44, color: const Color(0xFF0A0F16), stroke: const Color(0xFF2A3545));
      final to = kf(p, const [(14, 0), (20, 1)], linear: true);
      final ty = kf(p, const [(14, -14), (20, 0)], linear: true);
      final ts = kf(p, const [(26, 1), (44, 0)], linear: true);
      if (to > 0 && ts > 0) around(c, 500, 123, () => rect(c, 491, 100, 18, 23, r: 2, color: _hot, opacity: to), dy: ty, sy: ts);
      c.save();
      c.translate(0, kf(p, const [(26, 0), (44, 31), (82, 31), (92, 0)], linear: true));
      rect(c, 496, 38, 8, 46, color: const Color(0xFFC9D3DF));
      rect(c, 490, 80, 20, 8, r: 1, color: const Color(0xFFE8EEF5));
      c.restore();
      st(482, 50, 36, 30, r: 4, stroke: const Color(0xFF8DA0B6));
    } else {
      tool(400, 100, 200, 8);
      tool(421, 108, 158, 16);
    }
    c.restore();

    // Crown, cylinders, pressure gauge.
    st(330, 20, 340, 22, r: 4);
    for (final x in const [356.0, 616.0]) {
      st(x, 42, 28, 30, r: 3, stroke: const Color(0xFF8DA0B6));
    }
    circle(c, 702, 56, 17, const Color(0xFF0E131A), stroke: edge);
    c.save();
    c.translate(702, 56);
    arcDeg(c, 14.4, 146.3, 247.4, const Color(0xFF263244), 3);
    c.restore();
    final needle = transfer
        ? kf(p, const [(8, 0), (14, 110), (80, 110), (86, 0)], linear: true)
        : kf(p, const [(24, 0), (32, 150), (52, 150), (55, 40), (58, 150), (80, 150), (86, 0)], linear: true);
    around(c, 702, 56, () => strokePath(c, 'M702 56L691 64', _hot, 2.5, cap: StrokeCap.round), rotateDeg: needle);
    strokePath(c, 'M670 34H700V39', const Color(0xFF3A4859), 3);

    // Lower tool, ejector pins, lower platen.
    if (transfer) {
      tool(400, 168, 200, 38);
      rect(c, 414, 168, 60, 16, color: const Color(0xFF0A0F16));
      rect(c, 526, 168, 60, 16, color: const Color(0xFF0A0F16));
      rect(c, 474, 168, 52, 5, color: const Color(0xFF0A0F16));
    } else {
      tool(400, 160, 200, 46);
      rect(c, 421, 160, 158, 26, color: const Color(0xFF0A0F16));
    }
    final pins = transfer ? kf(p, const [(88, 0), (94, -26), (97, -26), (100, 0)], linear: true) : kf(p, const [(86, 0), (94, -30), (97, -30), (100, 0)], linear: true);
    for (final x in transfer ? const [441.0, 553.0] : const [445.0, 497.0, 549.0]) {
      rect(c, x, (transfer ? 184 : 186) + pins, 6, 56, color: const Color(0xFFC9D3DF));
    }
    st(338, 206, 324, 20, r: 3);
    for (final x in const [372.0, 412.0, 452.0, 548.0, 588.0, 628.0]) {
      rect(c, x, 213, 18, 6, r: 2, color: heater);
    }

    // The material.
    if (transfer) {
      final so = kf(p, const [(97, 1), (100, 0)], linear: true);
      c.save();
      c.translate(0, kf(p, const [(88, 0), (94, -26)], linear: true));
      final cav = kf(p, const [(32, 0), (44, 1)], linear: true);
      final col = matCol(56, 66);
      if (cav > 0) {
        rect(c, 474 - 60 * cav, 168, 60 * cav, 16, color: col, opacity: so);
        rect(c, 526, 168, 60 * cav, 16, color: col, opacity: so);
      }
      final rs = kf(p, const [(28, 0), (33, 1)], linear: true);
      rect(c, 500 - 26 * rs, 168, 52 * rs, 5, color: col, opacity: rs * so);
      rect(c, 489, 162, 22, 6, color: col, opacity: kf(p, const [(38, 0), (44, 1)], linear: true) * so);
      strokePath(c, 'M404 178H596', const Color(0xFFA9B8C9), 2, opacity: so);
      for (final x in const [436.0, 548.0]) {
        rect(c, x, 172, 16, 6, color: const Color(0xFF1E293B), stroke: const Color(0xFF64748B), opacity: so);
        strokePath(c, 'M$x 174Q${x - 7} 170 ${x - 10} 178M${x + 16} 174Q${x + 23} 170 ${x + 26} 178', const Color(0xFFFCD34D), 1, opacity: so);
      }
      c.restore();
    } else {
      final co = kf(p, const [(2, 0), (5, 1), (94, 1), (100, 0)], linear: true);
      if (co > 0) {
        final dx = kf(p, const [(2, -150), (10, 0)], linear: true);
        final dy = kf(p, const [(10, -34), (13, 0)], linear: true);
        final sx = kf(p, const [(26, 1), (40, 2.633)], linear: true);
        final ty = kf(p, const [(86, 0), (94, -30)], linear: true);
        around(c, 500, 186, () => rect(c, 470, 168 + ty, 60, 18, r: 2, color: matCol(56, 66), opacity: co), dx: dx, dy: dy, sx: sx);
      }
      final fo = kf(p, const [(34, 0), (42, 1), (66, 1), (86, 0)], linear: true);
      rect(c, 402, 161, 19, 3, color: matCol(56, 66), opacity: fo);
      rect(c, 579, 161, 19, 3, color: matCol(56, 66), opacity: fo);
    }

    // Right station.
    if (transfer) {
      st(800, 226, 170, 10, r: 3);
      strokePath(c, 'M816 236V256M954 236V256', const Color(0xFF3A4859), 4);
      strokePath(c, 'M812 204H958', const Color(0xFFA9B8C9), 2);
      rect(c, 822, 196, 40, 14, r: 2, color: _cured);
      rect(c, 908, 196, 40, 14, r: 2, color: _cured);
      final d = loop(3) * 100;
      final dop = kf(d, const [(50, 1), (85, 0), (100, 0)], linear: true);
      final dty = kf(d, const [(50, 0), (85, 40), (100, 0)], linear: true);
      rect(c, 862, 196 + dty, 46, 5, color: _cured, opacity: dop);
      rect(c, 876, 190 + dty, 18, 6, color: _cured, opacity: dop);
      strokePath(c, 'M885 150V180', edge, 5);
      c.save();
      c.translate(0, kf(d, const [(40, 0), (50, 12), (60, 12), (70, 0)], linear: true));
      strokePath(c, 'M872 180H898', const Color(0xFFC9D3DF), 6, cap: StrokeCap.round);
      c.restore();
    } else {
      circle(c, 885, 196, 54, const Color(0xFF1A2330), stroke: edge, strokeWidth: 2);
      final rot = 360 * loop(3.5);
      for (var a = 0; a < 6; a++) {
        around(c, 885, 196, () => strokePath(c, 'M885 146V158', edge, 3), rotateDeg: a * 60 + rot);
      }
      around(c, 885, 196, () {
        for (final (i, (x, y)) in const [(862.0, 214.0), (890.0, 222.0), (904.0, 200.0)].indexed) {
          around(c, x, y, () => rect(c, x - 16, y - 5, 32, 10, r: 2, color: _cured), rotateDeg: i * 25 - 20.0);
        }
      }, rotateDeg: rot);
      for (var k = 0; k < 3; k++) {
        final f = loop(1.2, k * .3);
        circle(c, 872.0 + k * 12, 246 - 8 + 18 * f, 2, _hot, opacity: f < .3 ? f / .3 : 1 - (f - .3) / .7);
      }
      strokePath(c, 'M840 250L832 262M930 250L938 262', const Color(0xFF3A4859), 4);
    }
  }
}
