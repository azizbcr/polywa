import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF7A8BA1), Color(0xFF4A5869), Color(0xFF2A3545)];

/// One arm of a carousel rotomoulding machine, 12 s cycle (port of the web RotoMachine).
class RotoMachineScene extends MachineScene {
  const RotoMachineScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 280);
  @override
  Duration get cycle => const Duration(seconds: 12);
  @override
  List<(double, double)> get windows => const [(0, 14), (14, 38), (38, 58), (58, 86), (86, 100)];
  @override
  Offset get captionAt => const Offset(30, 30);
  @override
  Map<String, Spot> get spots => const {
        'powder': (box: Rect.fromLTWH(24, 84, 104, 174), dot: Offset(76, 74)),
        'mould': (box: Rect.fromLTWH(158, 116, 134, 100), dot: Offset(302, 124)),
        'arm': (box: Rect.fromLTWH(166, 44, 632, 24), dot: Offset(600, 56)),
        'oven': (box: Rect.fromLTWH(344, 70, 232, 192), dot: Offset(556, 92)),
        'probe': (box: Rect.fromLTWH(868, 56, 126, 108), dot: Offset(930, 182)),
        'cooling': (box: Rect.fromLTWH(624, 70, 232, 192), dot: Offset(836, 92)),
        'unload': (box: Rect.fromLTWH(150, 236, 150, 30), dot: Offset(312, 252)),
      };

  @override
  bool operator ==(Object other) => other is RotoMachineScene && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('rm', stages.join());

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 12;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;
    double alt(double half, [double delay = 0]) {
      final f = loop(half * 2, delay);
      final x = f < .5 ? f * 2 : 2 - f * 2;
      return x < .5 ? 2 * x * x : 1 - math.pow(-2 * x + 2, 2) / 2;
    }

    phaseCaption(c, p);
    strokePath(c, 'M14 264H990', const Color(0xFF263244), 1);

    // Pulveriser: hopper, disc mill, powder bin.
    fillPath(c, 'M42 92H110L96 120H56Z', color: const Color(0xFF2B3747));
    strokePath(c, 'M42 92H110L96 120H56Z', edge, 1);
    for (final (x, y) in const [(62.0, 100.0), (76.0, 104.0), (90.0, 99.0)]) {
      circle(c, x, y, 3, const Color(0xFF9CB6D3));
    }
    rect(c, 52, 120, 48, 46, r: 5, grad: _steel, stroke: edge);
    around(c, 76, 143, () {
      circle(c, 76, 143, 14, const Color(0xFF2A3545), stroke: const Color(0xFFA9B8C9));
      strokePath(c, 'M76 129V157M62 143H90M66 133L86 153M86 133L66 153', const Color(0xFFA9B8C9), 1, opacity: .6);
    }, rotateDeg: 360 * loop(.9));
    fillPath(c, 'M70 166V198H82V166', color: const Color(0xFF2B3747));
    strokePath(c, 'M70 166V198H82V166', edge, 1);
    c.drawPath(dashPath(Path()
      ..moveTo(76, 170)
      ..lineTo(76, 214), const [1, 5], offset: 12 * loop(1)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round
      ..color = const Color(0xFFE8EEF5));
    fillPath(c, 'M36 214H116V256H36Z', color: const Color(0xFF1A2330));
    strokePath(c, 'M36 214H116V256H36Z', edge, 1);
    fillPath(c, 'M42 256Q76 222 110 256Z', color: const Color(0xFFC9D3DF), opacity: .85);

    // Rail and load station.
    rect(c, 168, 54, 628, 6, r: 3, color: const Color(0xFF2B3747), stroke: edge);
    rect(c, 160, 250, 130, 8, r: 3, color: const Color(0xFF2B3747), stroke: edge);
    strokePath(c, 'M150 84H184M150 84V250', const Color(0xFF3A4859), 3);
    fillPath(c, 'M186 80H222L210 98H198Z', color: const Color(0xFF2B3747));
    strokePath(c, 'M186 80H222L210 98H198Z', edge, 1);
    for (var k = 0; k < 4; k++) {
      final q = p - k;
      circle(c, 200.0 + (k % 2) * 8, 102 + kf(q, const [(2, 0), (8, 58)], linear: true), 2.6, const Color(0xFFE8EEF5), opacity: kf(q, const [(2, 0), (3, 1), (8, 1), (9, 0)], linear: true));
    }

    // Oven (back).
    rect(c, 350, 76, 220, 180, r: 8, grad: const [Color(0xFF2A1D18), Color(0xFF4A2414)], stroke: const Color(0xFF7C4A30));
    rect(c, 356, 82, 208, 168, r: 6, color: const Color(0xFFFF6A1A), opacity: .04 + .09 * alt(2.4));
    for (var i = 0; i < 5; i++) {
      final x = 380.0 + i * 40;
      final f = alt(.5, i * .17);
      around(c, x, 250, () => fillPath(c, 'M${x - 7} 250Q$x 228 ${x + 7} 250Z', color: Color.lerp(const Color(0xFFFF6A1A), const Color(0xFFFFB020), f)!), sy: .7 + .45 * f);
    }
    for (var k = 0; k < 3; k++) {
      final f = loop(1.6, k * .35);
      c.save();
      c.translate(0, -50 * f);
      strokePath(c, 'M${372 + k * 80} 236q6 -10 0 -20q-6 -10 0 -20', const Color(0xFFFFB020), 2, opacity: .35 * (f < .4 ? f / .4 : 1 - (f - .4) / .6));
      c.restore();
    }

    // Cooling chamber (back) with fans and mist.
    rect(c, 630, 76, 220, 180, r: 8, grad: const [Color(0xFF13263A), Color(0xFF0F1E2E)], stroke: const Color(0xFF2F5577));
    for (final x in const [652.0, 828.0]) {
      circle(c, x, 110, 18, const Color(0xFF0E131A), stroke: const Color(0xFF4C7BA6));
      for (final a in const [0.0, 120.0, 240.0]) {
        around(c, x, 110, () => fillPath(c, 'M$x 110q12 -4 14 -14q-10 2 -14 14Z', color: const Color(0xFF7DD3FC), opacity: .8), rotateDeg: a + 360 * loop(.6));
      }
    }
    for (var k = 0; k < 4; k++) {
      final path = k < 2 ? Path() : Path();
      if (k < 2) {
        path
          ..moveTo(672, 120.0 + k * 22)
          ..lineTo(712.0 + k * 6, 150.0 + k * 18);
      } else {
        path
          ..moveTo(808, 120.0 + (k - 2) * 22)
          ..lineTo(768.0 - (k - 2) * 6, 150.0 + (k - 2) * 18);
      }
      c.drawPath(dashPath(path, const [2, 6], offset: 16 * loop(.9, k * .2)), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round
        ..color = const Color(0xFF7DD3FC));
    }

    // The travelling arm with probe and mould.
    final tx = kf(p, const [(10, 0), (14, 235), (56, 235), (60, 515), (82, 515), (88, 0)]);
    c.save();
    c.translate(225 + tx, 166);
    rect(c, -24, -114, 48, 12, r: 3, grad: _steel, stroke: edge);
    strokePath(c, 'M0 -102V0', const Color(0xFF5A6B81), 5);
    rect(c, -9, -84, 18, 14, r: 3, color: const Color(0xFF0E131A), stroke: const Color(0xFF22D3EE));
    strokePath(c, 'M0 -84V-94', const Color(0xFF22D3EE), 1.5);
    strokePath(c, 'M6 -96q5 4 0 9M10 -99q9 7 0 15', const Color(0xFF22D3EE), 1.5, opacity: kf(p, const [(14, 0), (16, 1), (84, 1), (86, 0)], linear: true));
    final po = kf(p, const [(3, 0), (9, .9), (20, .9), (34, .6), (44, 0)], linear: true);
    if (po > 0) {
      c.drawOval(Rect.fromCenter(center: const Offset(0, 10), width: 60 * kf(p, const [(3, .3), (9, 1), (20, 1), (34, .5), (44, .1)], linear: true), height: 10), Paint()..color = const Color(0xFFE8EEF5).withValues(alpha: po));
    }
    final tilt = kf(p, const [(14, 1), (22, .55), (31, 1), (40, .55), (49, 1), (58, .55), (67, 1), (75, .55), (82, 1)]);
    c.scale(1, tilt);
    c.rotate(kf(p, const [(14, 0), (82, 720)], linear: true) * math.pi / 180);
    fillPath(c, 'M-60 0V22Q-60 40 -42 40H42Q60 40 60 22V0Z', grad: _steel, stops: const [0, .5, 1], opacity: .55);
    strokePath(c, 'M-60 0V22Q-60 40 -42 40H42Q60 40 60 22V0Z', const Color(0xFF8DA0B6), 1);
    final lid = kf(p, const [(7, 1), (11, 0), (86, 0), (91, 1)]);
    c.save();
    c.translate(62 * lid, -46 * lid);
    fillPath(c, 'M-60 0V-22Q-60 -40 -42 -40H42Q60 -40 60 -22V0Z', grad: _steel, stops: const [0, .5, 1], opacity: .55);
    strokePath(c, 'M-60 0V-22Q-60 -40 -42 -40H42Q60 -40 60 -22V0Z', const Color(0xFF8DA0B6), 1);
    c.restore();
    rect(c, -60, -40, 120, 80, r: 18, color: const Color(0xFFFF6A1A), opacity: kf(p, const [(14, 0), (44, .32), (56, .32), (76, 0)], linear: true));
    final so = kf(p, const [(18, 0), (40, 1), (97, 1), (100, 0)], linear: true);
    if (so > 0) {
      final cool = kf(p, const [(58, 0), (80, 1)], linear: true);
      final sy = kf(p, const [(88, 0), (97, -46)], linear: true);
      final rr = RRect.fromRectAndRadius(Rect.fromLTWH(-54, -34 + sy, 108, 68), const Radius.circular(14));
      c.drawRRect(rr, Paint()..color = const Color(0xFF5B9BFF).withValues(alpha: .15 * cool * so));
      c.drawRRect(rr, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..color = Color.lerp(const Color(0xFFFF8A2A), const Color(0xFF9CB6D3), cool)!.withValues(alpha: so));
    }
    strokePath(c, 'M-66 0H66', const Color(0xFFC9D3DF), 2);
    c.restore();

    // Oven and chamber fronts.
    c.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(350, 76, 220, 180), const Radius.circular(8)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0xFFC2410C).withValues(alpha: .7));
    c.drawRRect(RRect.fromRectAndRadius(const Rect.fromLTWH(630, 76, 220, 180), const Radius.circular(8)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0xFF38BDF8).withValues(alpha: .5));

    // Internal air temperature, drawn in step.
    rect(c, 876, 62, 112, 96, r: 6, color: const Color(0xFF0E131A), stroke: const Color(0xFF263244));
    strokePath(c, 'M886 72V148H980', const Color(0xFF3A4859), 1);
    const curve = 'M886 140L906 122L914 118L922 106L934 90L944 82L952 92L962 116L980 134';
    strokePath(c, curve, const Color(0xFF263244), 2.5);
    strokePath(c, curve, const Color(0xFF22D3EE), 2.5, drawn: kf(p, const [(14, 0), (58, .58), (86, 1), (96, 1), (100, 0)], linear: true));
    circle(c, 944, 82, 3, const Color(0xFFF0A030), opacity: fade(p, 52, 56, 96, 100));
  }
}
