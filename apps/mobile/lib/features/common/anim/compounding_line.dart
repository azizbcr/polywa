import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF5A6B81), Color(0xFF3A4859), Color(0xFF222D3B)];

/// Co-rotating twin-screw compounding line, top view (port of the web CompoundingLine). Continuous motion
/// on a one-minute loop.
class CompoundingLineScene extends MachineScene {
  const CompoundingLineScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 260);
  @override
  Duration get cycle => const Duration(seconds: 60);
  @override
  List<(double, double)> get windows => const [(0, 100)];
  @override
  Offset get captionAt => Offset.zero;
  @override
  Map<String, Spot> get spots => const {
        'drive': (box: Rect.fromLTWH(14, 112, 70, 76), dot: Offset(48, 98)),
        'feeders': (box: Rect.fromLTWH(92, 20, 120, 102), dot: Offset(222, 32)),
        'barrel': (box: Rect.fromLTWH(84, 108, 552, 84), dot: Offset(580, 96)),
        'screws': (box: Rect.fromLTWH(96, 124, 528, 52), dot: Offset(168, 208)),
        'side-feeder': (box: Rect.fromLTWH(300, 186, 76, 60), dot: Offset(392, 230)),
        'vent': (box: Rect.fromLTWH(454, 58, 56, 58), dot: Offset(524, 70)),
        'die': (box: Rect.fromLTWH(630, 118, 34, 64), dot: Offset(648, 100)),
        'bath': (box: Rect.fromLTWH(676, 128, 172, 70), dot: Offset(760, 114)),
        'pelletiser': (box: Rect.fromLTWH(858, 92, 92, 128), dot: Offset(962, 84)),
      };

  @override
  bool operator ==(Object other) => other is CompoundingLineScene;
  @override
  int get hashCode => 'tc'.hashCode;

  static const _sections = [(96.0, 228.0, false), (228.0, 284.0, true), (284.0, 384.0, false), (384.0, 436.0, true), (436.0, 624.0, false)];

  @override
  void paint(Canvas c, double t) {
    final sec = t * 60;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;
    double tri(double period) {
      final f = loop(period * 2);
      return f < .5 ? f * 2 : 2 - f * 2;
    }

    void st(double x, double y, double w, double h, {double r = 0}) => rect(c, x, y, w, h, r: r, grad: _steel, stroke: edge);
    void stPath(String d) {
      fillPath(c, d, grad: _steel, stops: const [0, .5, 1]);
      strokePath(c, d, edge, 1);
    }

    strokePath(c, 'M10 244H990', const Color(0xFF263244), 1);

    // Drive.
    rect(c, 16, 122, 34, 56, r: 5, color: const Color(0xFF2B3747), stroke: edge);
    st(50, 116, 34, 68, r: 4);
    c.save();
    c.translate(33, 150);
    c.rotate(2 * math.pi * loop(1));
    c.drawPath(dashPath(Path()..addOval(Rect.fromCircle(center: Offset.zero, radius: 10)), const [5, 4]), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = const Color(0xFF93A3B5));
    c.restore();

    // Feeders on load cells.
    for (final (i, (x, col)) in const [(104.0, Color(0xFFC9D3DF)), (160.0, Color(0xFF22D3EE))].indexed) {
      stPath('M$x 26H${x + 46}L${x + 34} 70H${x + 12}Z');
      rect(c, x + 6, 70, 34, 10, r: 2, color: const Color(0xFF2B3747), stroke: edge);
      strokePath(c, 'M${x + 4} 84H${x + 42}', const Color(0xFFF0A030), 2);
      label(c, 'kg', x + 23, 96, size: 8, color: const Color(0xFFF0A030));
      for (var k = 0; k < 3; k++) {
        final f = loop(1.05, k * .35 + i * .17);
        circle(c, x + 23 + (i == 0 ? 0 : -2) - 14 * f, 84 + 26 * f, i == 0 ? 2.8 : 1.8, col, opacity: f < .2 ? f / .2 : 1 - (f - .2) / .8);
      }
    }
    strokePath(c, 'M127 84L132 112M181 84L140 112', const Color(0xFF3B4757), 1, dash: const [2, 3]);

    // Barrel segments and bore.
    st(84, 108, 552, 84, r: 6);
    for (final x in const [150, 216, 282, 348, 414, 480, 546]) {
      strokePath(c, 'M$x 108V192', const Color(0xFF222D3B), 2);
    }
    rect(c, 118, 104, 30, 8, color: const Color(0xFF0A0F16));
    c.drawRect(const Rect.fromLTWH(96, 124, 528, 52), Paint()
      ..shader = ui.Gradient.linear(const Offset(96, 0), const Offset(624, 0), const [Color(0xFF3B4757), Color(0xFF4F4A4A), Color(0xFFD9612A), Color(0xFFFF9A3C)], const [0, .22, .32, 1]));
    c.save();
    c.clipRect(const Rect.fromLTWH(96, 124, 528, 52));
    final fx = 16 * loop(1.6);
    for (var i = 0; i < 18; i++) {
      final x = 340.0 + i * 16 + fx;
      final y = i.isOdd ? 130.0 : 168.0;
      strokePath(c, 'M$x ${y}l7 ${i % 3 != 0 ? 2 : -2}', const Color(0xFFE8EEF5), 1.4, opacity: .7);
    }
    final flo = 18 * loop(.5);
    final knead = 1 - .35 * tri(.5);
    final fp = Paint()
      ..color = const Color(0xFF9FB2C8)
      ..strokeWidth = 3.5
      ..strokeCap = StrokeCap.round;
    for (final y in const [138.0, 162.0]) {
      rect(c, 96, y - 4, 528, 8, grad: _steel);
      for (final (x0, x1, kneading) in _sections) {
        if (kneading) {
          for (var i = 0; i < ((x1 - x0) / 9).floor(); i++) {
            rect(c, x0 + i * 9, y - 10 + (i % 3) * 2, 7, 16 - (i % 3) * 2.0, r: 1.5, color: const Color(0xFF8DA0B6), stroke: const Color(0xFF3A4859), opacity: knead);
          }
        } else {
          c.save();
          c.clipRect(Rect.fromLTRB(x0, y - 11, x1, y + 11));
          final n = ((x1 - x0) / 18).ceil() + 2;
          for (var i = 0; i < n; i++) {
            final x = x0 + i * 18 - 18 + flo;
            c.drawLine(Offset(x, y - 11), Offset(x + 8, y + 11), fp);
          }
          c.restore();
        }
      }
    }
    c.restore();

    // Side feeder with glass fibre rising into the melt.
    st(314, 192, 48, 44, r: 4);
    strokePath(c, 'M306 236H370', edge, 3);
    for (var k = 0; k < 3; k++) {
      final f = loop(1.2, k * .4);
      strokePath(c, 'M332 ${214 + 10 - 50 * f}l8 -2', const Color(0xFFE8EEF5), 1.6, opacity: f < .3 ? f / .3 : 1 - (f - .3) / .7);
    }

    // Vacuum vent with bubbles pulled out.
    rect(c, 466, 88, 32, 20, color: const Color(0xFF0A0F16), stroke: edge);
    strokePath(c, 'M482 88V64H508', edge, 5);
    circle(c, 508, 64, 6, const Color(0xFF2B3747), stroke: const Color(0xFF7DD3FC));
    for (var k = 0; k < 4; k++) {
      final f = loop(1.8, k * .45);
      c.drawCircle(Offset(474.0 + (k % 2) * 14, 120 - 44 * f * f), 2.6, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = const Color(0xFF7DD3FC).withValues(alpha: f < .25 ? f / .25 : 1 - (f - .25) / .75));
    }

    // Die and strands.
    stPath('M624 116L664 128V172L624 184Z');
    final strandShader = ui.Gradient.linear(const Offset(664, 0), const Offset(900, 0), const [Color(0xFFFF9A3C), Color(0xFFC8693E), Color(0xFF5B7FA6), Color(0xFF9CB6D3)], const [0, .25, .6, 1]);
    for (final (i, y) in const [138.0, 146.0, 154.0, 162.0].indexed) {
      final path = Path()
        ..moveTo(664, y)
        ..quadraticBezierTo(690, y + 20, 720, y + 24)
        ..lineTo(830, y + 24)
        ..quadraticBezierTo(850, y + 22, 868, y + 6 - i * 2);
      c.drawPath(dashPath(path, const [10, 4], offset: 14 * loop(.6)), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round
        ..shader = strandShader);
    }

    // Water bath and air knife.
    rect(c, 690, 150, 150, 40, r: 4, color: const Color(0xFF22D3EE), opacity: .12, stroke: const Color(0xFF2F5D74));
    c.save();
    c.translate(0, 2 * tri(1.4));
    strokePath(c, 'M694 156Q712 152 730 156T766 156T802 156T836 156', const Color(0xFF7DD3FC), 1, opacity: .5);
    c.restore();
    rect(c, 840, 130, 10, 18, r: 2, color: const Color(0xFF2B3747), stroke: edge);
    for (var k = 0; k < 2; k++) {
      c.drawPath(dashPath(Path()
        ..moveTo(846, 150)
        ..lineTo(846, 164), const [2, 3], offset: 10 * loop(.6, k * .3)), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = const Color(0xFFC9D3DF));
    }

    // Pelletiser with spinning rotor, pellets dropping into the bin.
    st(862, 102, 78, 86, r: 6);
    circle(c, 874, 146, 7, const Color(0xFF2B3747), stroke: const Color(0xFF93A3B5));
    c.save();
    c.translate(904, 146);
    c.rotate(2 * math.pi * loop(.35));
    circle(c, 0, 0, 20, const Color(0xFF1C2532), stroke: const Color(0xFFC9D3DF), strokeWidth: 1.5);
    for (var a = 0; a < 6; a++) {
      final r = a * math.pi / 3;
      c.drawLine(Offset.zero, Offset(19 * math.cos(r), 19 * math.sin(r)), Paint()
        ..strokeWidth = 2
        ..color = const Color(0xFFC9D3DF));
    }
    c.restore();
    stPath('M880 188H930L920 206H890Z');
    for (var k = 0; k < 4; k++) {
      final f = loop(.9, k * .3);
      rect(c, 898.0 + (k % 2) * 8, 204 + 26 * f * f, 5, 4, r: 1.5, color: const Color(0xFF9CB6D3), opacity: f < .2 ? f / .2 : 1 - (f - .2) / .8);
    }
    fillPath(c, 'M872 216V240H944V216', color: const Color(0xFF151C26));
    strokePath(c, 'M872 216V240H944V216', edge, 1);
    for (final (x, y) in const [(884.0, 234.0), (894.0, 232.0), (904.0, 235.0), (914.0, 233.0), (924.0, 234.0), (934.0, 232.0), (889.0, 228.0), (909.0, 229.0), (929.0, 228.0)]) {
      rect(c, x, y, 5, 4, r: 1.5, color: const Color(0xFF9CB6D3));
    }
  }
}
