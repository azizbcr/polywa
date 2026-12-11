import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF5A6B81), Color(0xFF3A4859), Color(0xFF222D3B)];
const _steelH = [Color(0xFF2B3747), Color(0xFF4D5E73), Color(0xFF2B3747)];
const _bottle = 'M390 140H410V158Q410 166 420 170L430 176Q436 180 436 190V252Q436 262 426 262H374Q364 262 364 252V190Q364 180 370 176L380 170Q390 166 390 158Z';

/// Extrusion blow moulder, one 10 s cycle (port of the web BlowMachine).
class BlowMachineScene extends MachineScene {
  const BlowMachineScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 290);
  @override
  Duration get cycle => const Duration(seconds: 10);
  @override
  List<(double, double)> get windows => const [(0, 25), (25, 34), (34, 46), (46, 66), (66, 76), (76, 100)];
  @override
  Offset get captionAt => const Offset(560, 34);
  @override
  Map<String, Spot> get spots => const {
        'extruder': (box: Rect.fromLTWH(40, 30, 330, 74), dot: Offset(200, 24)),
        'head': (box: Rect.fromLTWH(362, 26, 78, 104), dot: Offset(456, 46)),
        'blowpin': (box: Rect.fromLTWH(384, 96, 32, 56), dot: Offset(356, 112)),
        'mould': (box: Rect.fromLTWH(292, 128, 216, 148), dot: Offset(524, 150)),
        'cooling': (box: Rect.fromLTWH(300, 136, 200, 132), dot: Offset(524, 246)),
        'deflash': (box: Rect.fromLTWH(604, 132, 92, 140), dot: Offset(650, 120)),
        'leaktest': (box: Rect.fromLTWH(774, 132, 92, 140), dot: Offset(820, 120)),
      };

  @override
  bool operator ==(Object other) => other is BlowMachineScene && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('bm', stages.join());

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 10;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;
    void st(double x, double y, double w, double h, {double r = 0, bool hz = false}) => rect(c, x, y, w, h, r: r, grad: hz ? _steelH : _steel, horizontal: hz, stroke: edge);

    phaseCaption(c, p);

    // Conveyor.
    rect(c, 300, 272, 660, 8, r: 4, color: const Color(0xFF1C2532), stroke: const Color(0xFF263244));
    c.drawPath(dashPath(Path()
      ..moveTo(304, 276)
      ..lineTo(956, 276), const [4, 6], offset: 10 * loop(.9)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0xFF5B6B80));

    // Extruder.
    fillPath(c, 'M96 12H140L128 46H108Z', grad: _steel, stops: const [0, .5, 1]);
    strokePath(c, 'M96 12H140L128 46H108Z', edge, 1);
    st(44, 46, 320, 48, r: 5);
    for (var i = 0; i < 3; i++) {
      final f = loop(2.4, i * .4);
      final h = f < .5 ? f * 2 : 2 - f * 2;
      rect(c, 120.0 + i * 70, 40, 30, 60, r: 4, color: Color.lerp(const Color(0xFF4A2F24), const Color(0xFF7A3A22), h)!, stroke: const Color(0xFF8A4A2E));
    }
    c.drawRect(const Rect.fromLTWH(64, 56, 296, 28), Paint()
      ..shader = ui.Gradient.linear(const Offset(60, 0), const Offset(360, 0), const [Color(0xFF3B4757), Color(0xFFD9612A), Color(0xFFFF9A3C)], const [0, .45, 1]));
    c.save();
    c.clipRect(const Rect.fromLTWH(64, 56, 296, 28));
    rect(c, 64, 66, 296, 8, grad: _steel);
    final fo = 22 * loop(.6);
    final fp = Paint()
      ..color = const Color(0xFF9FB2C8)
      ..strokeWidth = 3.5
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 16; i++) {
      final x = 44 + i * 22 + fo;
      c.drawLine(Offset(x, 56), Offset(x + 9, 84), fp);
    }
    c.restore();

    // Die head.
    st(364, 30, 72, 84, r: 6, hz: true);
    strokePath(c, 'M360 70H392V112', const Color(0xFFFF8A2A), 5, opacity: .85);
    fillPath(c, 'M384 114H416L410 124H390Z', color: const Color(0xFF2B3747));
    strokePath(c, 'M384 114H416L410 124H390Z', edge, 1);

    // Mould halves with cooling channels.
    final cool = kf(p, const [(46, 0), (52, 1), (64, 1), (70, 0)], linear: true);
    final coolCol = Color.lerp(const Color(0xFF1C3A52), const Color(0xFF38BDF8), cool)!;
    final open = kf(p, const [(25, 64), (32, 0), (66, 0), (74, 64)], linear: true);
    for (final (dir, x0, chans) in const [(-1.0, 300.0, [(322.0, 160.0), (322.0, 214.0), (340.0, 250.0)]), (1.0, 400.0, [(478.0, 160.0), (478.0, 214.0), (460.0, 250.0)])]) {
      c.save();
      c.translate(dir * open, 0);
      st(x0, 130, 100, 146, r: 4);
      c.save();
      c.clipRect(Rect.fromLTWH(x0, 130, 100, 146));
      fillPath(c, _bottle, color: const Color(0xFF0A0F16));
      c.restore();
      for (final (x, y) in chans) {
        circle(c, x, y, 5, coolCol, stroke: const Color(0xFF3B82F6));
      }
      c.restore();
    }

    // Knife and parison.
    rect(c, 330 + kf(p, const [(28, 0), (31, 70), (34, 0)], linear: true), 124, 40, 4, r: 2, color: const Color(0xFFE8EEF5));
    final ps = kf(p, const [(0, .05), (25, 1)], linear: true);
    final po = kf(p, const [(34, .92), (40, 0)], linear: true);
    if (po > 0) rect(c, 389, 124, 22, 140 * ps, r: 6, color: const Color(0xFFFF8A2A), opacity: po);

    // Bottle: inflates in the mould, then rides to trimming and the leak test.
    final mo = kf(p, const [(98, 1), (99.5, 0)], linear: true);
    final mx = kf(p, const [(74, 0), (80, 250), (86, 250), (92, 420)], linear: true);
    if (mo > 0) {
      c.save();
      c.translate(mx, 0);
      final bo = kf(p, const [(35, 0), (37, 1)], linear: true) * mo;
      final bs = kf(p, const [(35, .3), (46, 1)], linear: true);
      final col = p < 58 ? Color.lerp(const Color(0xFFFF8A2A), const Color(0xFFC9875E), ((p - 46) / 12).clamp(0, 1))! : Color.lerp(const Color(0xFFC9875E), const Color(0xFFDCE6F1), ((p - 58) / 8).clamp(0, 1))!;
      around(c, 400, 201, () {
        fillPath(c, _bottle, color: col, opacity: bo);
        strokePath(c, 'M394 146V158M372 196V250', Colors.white, 2, cap: StrokeCap.round, opacity: .35 * bo);
      }, sx: bs);
      final to = kf(p, const [(35, 0), (40, 1), (83, 1), (86, 0)], linear: true) * mo;
      final ty = kf(p, const [(83, 0), (86, 16)], linear: true);
      rect(c, 394, 262 + ty, 12, 8, r: 2, color: const Color(0xFFC9D3DF), opacity: to);
      rect(c, 392, 132 + ty, 16, 8, r: 2, color: const Color(0xFFC9D3DF), opacity: to);
      c.restore();
    }

    // Blow pin with air.
    c.save();
    c.translate(0, kf(p, const [(32, -34), (36, 0), (62, 0), (66, -34)], linear: true));
    rect(c, 394, 96, 12, 34, r: 3, color: const Color(0xFFC9D3DF), stroke: edge);
    strokePath(c, 'M400 132V150', const Color(0xFF7DD3FC), 2, dash: const [3, 3], opacity: kf(p, const [(36, 0), (38, 1), (62, 1), (64, 0)], linear: true));
    c.restore();

    // Trimming station.
    st(612, 136, 76, 12, r: 3);
    strokePath(c, 'M620 148V268M680 148V268', const Color(0xFF3A4859), 3);
    rect(c, 638, 148 + kf(p, const [(81, 0), (83, 8), (85, 0)], linear: true), 24, 10, r: 2, color: const Color(0xFF93A3B5));

    // Leak tester with gauge and tick.
    st(782, 136, 76, 12, r: 3);
    strokePath(c, 'M790 148V268M850 148V268', const Color(0xFF3A4859), 3);
    circle(c, 820, 118, 9, const Color(0xFF0E131A), stroke: edge);
    around(c, 820, 118, () => strokePath(c, 'M820 118L826 112', const Color(0xFFF0A030), 2, cap: StrokeCap.round), rotateDeg: kf(p, const [(91, 0), (94, 80), (97, 80), (100, 0)], linear: true));
    final ok = kf(p, const [(94, 0), (96, 1), (99, 1), (100, 0)], linear: true);
    circle(c, 880, 160, 12, const Color(0xFF34D399), opacity: .15 * ok);
    c.drawCircle(const Offset(880, 160), 12, Paint()
      ..style = PaintingStyle.stroke
      ..color = const Color(0xFF34D399).withValues(alpha: ok));
    strokePath(c, 'M874 160L878 164L886 155', const Color(0xFF34D399), 2.4, cap: StrokeCap.round, join: StrokeJoin.round, opacity: ok);
  }
}
