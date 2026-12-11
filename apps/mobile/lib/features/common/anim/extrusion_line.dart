import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';

const _steel = [Color(0xFF5A6B81), Color(0xFF3A4859), Color(0xFF222D3B)];

/// Pipe extrusion line (port of the web ExtrusionLine). The motion is continuous, so the loop is long
/// (one minute) and every part runs on its own short period; [stages] give the three screw zone names.
class ExtrusionLineScene extends MachineScene {
  const ExtrusionLineScene(super.stages);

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
        'hopper': (box: Rect.fromLTWH(62, 24, 96, 112), dot: Offset(168, 42)),
        'barrel': (box: Rect.fromLTWH(80, 108, 444, 94), dot: Offset(436, 92)),
        'screw': (box: Rect.fromLTWH(90, 130, 428, 50), dot: Offset(62, 155)),
        'screen': (box: Rect.fromLTWH(518, 122, 18, 66), dot: Offset(527, 104)),
        'die': (box: Rect.fromLTWH(532, 118, 56, 74), dot: Offset(566, 104)),
        'calibrator': (box: Rect.fromLTWH(604, 106, 120, 98), dot: Offset(664, 90)),
        'bath': (box: Rect.fromLTWH(730, 106, 116, 98), dot: Offset(788, 90)),
        'puller': (box: Rect.fromLTWH(852, 110, 68, 90), dot: Offset(886, 92)),
        'cutter': (box: Rect.fromLTWH(926, 78, 50, 92), dot: Offset(982, 100)),
      };

  @override
  bool operator ==(Object other) => other is ExtrusionLineScene && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('el', stages.join());

  static const _water = [Color(0x0D22D3EE), Color(0x3822D3EE)];

  @override
  void paint(Canvas c, double t) {
    final sec = t * 60;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;

    strokePath(c, 'M20 232H990', const Color(0xFF263244), 1);

    // Hopper, pellets dropping into the throat.
    fillPath(c, 'M66 28H154L124 96H96Z', grad: _steel, stops: const [0, .5, 1]);
    strokePath(c, 'M66 28H154L124 96H96Z', edge, 1);
    rect(c, 98, 96, 24, 16, color: const Color(0xFF2B3747));
    for (final (x, y) in const [(88.0, 44.0), (104.0, 40.0), (120.0, 46.0), (136.0, 42.0), (96.0, 58.0), (112.0, 56.0), (128.0, 60.0), (104.0, 72.0), (118.0, 74.0), (110.0, 86.0)]) {
      circle(c, x, y, 3.2, const Color(0xFFC9D3DF), opacity: .85);
    }
    for (final (x, y, r, d) in const [(110.0, 100.0, 3.0, 0.0), (106.0, 92.0, 2.6, .3)]) {
      final f = loop(1.1, d);
      circle(c, x, y - 10 + 40 * f, r, const Color(0xFFC9D3DF), opacity: f < .25 ? f / .25 : 1 - (f - .25) / .75);
    }

    // Barrel, heater bands, bore with melt, pellets, screw.
    rect(c, 80, 120, 444, 70, r: 6, grad: _steel, stroke: edge);
    for (var i = 0; i < 5; i++) {
      final f = loop(2.4, i * .35);
      final h = f < .5 ? f * 2 : 2 - f * 2;
      rect(c, const [150.0, 232.0, 314.0, 396.0, 470.0][i], 112, 36, 86, r: 4, color: Color.lerp(const Color(0xFF4A2F24), const Color(0xFF7A3A22), h)!, stroke: const Color(0xFF8A4A2E));
    }
    c.drawRect(const Rect.fromLTWH(92, 132, 424, 46), Paint()
      ..shader = ui.Gradient.linear(const Offset(90, 0), const Offset(516, 0), const [Color(0xFF3B4757), Color(0xFF5B4A44), Color(0xFFE0612A), Color(0xFFFFA43C)], const [0, .35, .62, 1]));
    c.save();
    c.clipRect(const Rect.fromLTWH(92, 132, 424, 46));
    final pe = 22 * loop(1.4);
    for (var i = 0; i < 8; i++) {
      final x = 100.0 + i * 22 + pe;
      circle(c, x, i.isOdd ? 138 : 172, 3, const Color(0xFFC9D3DF), opacity: .75);
      circle(c, x + 10, i.isOdd ? 171 : 139, 3, const Color(0xFFC9D3DF), opacity: .75);
    }
    fillPath(c, 'M80 149H240L380 141H520V169H380L240 161H80Z', grad: _steel, stops: const [0, .5, 1]);
    final fo = 26 * loop(.7);
    final fp = Paint()
      ..color = const Color(0xFF8DA0B6)
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 19; i++) {
      final x = 60 + i * 26 + fo;
      c.drawLine(Offset(x, 132), Offset(x + 12, 178), fp);
    }
    c.restore();

    // Zone brackets.
    for (final (i, (a, b, col)) in const [(94.0, 238.0, Color(0xFF5B9BFF)), (242.0, 378.0, Color(0xFFF0A030)), (382.0, 514.0, Color(0xFFFF7A3C))].indexed) {
      strokePath(c, 'M$a 200V205H${b}V200', col, 1);
      if (i < stages.length) label(c, stages[i], (a + b) / 2, 222, size: 11);
    }

    // Screen pack and die.
    rect(c, 520, 126, 12, 58, color: const Color(0xFF2B3747), stroke: edge);
    for (var y = 129.0; y <= 177; y += 6) {
      strokePath(c, 'M521 ${y}H531', const Color(0xFF93A3B5), 1);
    }
    fillPath(c, 'M532 120L586 138V172L532 190Z', grad: _steel, stops: const [0, .5, 1]);
    strokePath(c, 'M532 120L586 138V172L532 190Z', edge, 1);
    fillPath(c, 'M532 146L586 148V162L532 164Z', color: const Color(0xFFE86A2A), opacity: .85);

    // Extrudate cooling from orange to steel blue.
    c.drawRect(const Rect.fromLTWH(586, 143, 414, 24), Paint()
      ..shader = ui.Gradient.linear(const Offset(586, 0), const Offset(1000, 0), const [Color(0xFFFF9A3C), Color(0xFFF06A2A), Color(0xFF8A5A62), Color(0xFF4B6A8C), Color(0xFF6E8FB2)], const [0, .12, .38, .6, 1]));
    rect(c, 586, 143, 414, 3, color: Colors.white, opacity: .12);
    c.drawPath(dashPath(Path()
      ..moveTo(586, 155)
      ..lineTo(1000, 155), const [3, 21], offset: 24 * loop(.8)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = Colors.white.withValues(alpha: .28));
    strokePath(c, 'M586 155H700', const Color(0xFFFFB020), 10, opacity: .25, blur: 4);

    // Vacuum calibrator with rising bubbles.
    rect(c, 606, 108, 116, 94, r: 6, grad: _water, stroke: const Color(0xFF2F5D74));
    rect(c, 606, 138, 22, 34, color: const Color(0xFF3A4859), opacity: .9);
    for (final (i, (x, y)) in const [(640.0, 196.0), (672.0, 198.0), (700.0, 194.0), (656.0, 192.0), (688.0, 197.0)].indexed) {
      final f = loop(2.2, i * .45);
      final e = f * f;
      c.drawCircle(Offset(x, y - 60 * e), 2.4, Paint()
        ..style = PaintingStyle.stroke
        ..color = const Color(0xFF7DD3FC).withValues(alpha: f < .2 ? f / .2 : 1 - (f - .2) / .8));
    }
    label(c, '−p', 664, 124, size: 10, color: const Color(0xFF7DD3FC));

    // Spray bath.
    rect(c, 732, 108, 112, 94, r: 6, grad: _water, stroke: const Color(0xFF2F5D74));
    for (final (i, x) in const [748.0, 770.0, 792.0, 814.0, 834.0].indexed) {
      final f = loop(.9, i * .18);
      final o = f < .3 ? f / .3 : 1 - (f - .3) / .7;
      final dy = -4 + 22 * f;
      strokePath(c, 'M$x ${116 + dy}v6', const Color(0xFF7DD3FC), 1.6, cap: StrokeCap.round, opacity: o);
      strokePath(c, 'M${x - 4} ${124 + dy}v5', const Color(0xFF7DD3FC), 1.2, cap: StrokeCap.round, opacity: o);
    }
    final w = loop(3.2);
    strokePath(c, 'M736 ${190 - 3 * (w < .5 ? w * 2 : 2 - w * 2)}H840', const Color(0xFF22D3EE), 1.2, opacity: .35);

    // Haul-off belts.
    for (final (y, dir) in const [(118.0, 1.0), (170.0, -1.0)]) {
      rect(c, 854, y, 64, 22, r: 11, color: const Color(0xFF1C2532), stroke: edge);
      c.drawPath(dashPath(Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(858, y + 4, 56, 14), const Radius.circular(7))), const [3, 4], offset: dir * 7 * loop(.5)), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..color = const Color(0xFF93A3B5));
    }

    // Saw: spins and dips into the pipe every few seconds.
    final cut = loop(3.2) * 100;
    final dy = kf(cut, const [(0, -14), (60, -14), (72, 12), (82, 12), (100, -14)]);
    c.save();
    c.translate(0, dy);
    strokePath(c, 'M951 82V98', edge, 3);
    c.save();
    c.translate(951, 116);
    c.rotate(2 * math.pi * loop(.6));
    c.translate(-951, -116);
    circle(c, 951, 116, 17, const Color(0xFF2B3747));
    c.drawPath(dashPath(Path()..addOval(Rect.fromCircle(center: const Offset(951, 116), radius: 17)), const [3, 2.4]), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = const Color(0xFFC9D3DF));
    circle(c, 951, 116, 4, const Color(0xFF93A3B5));
    c.restore();
    c.restore();
  }
}
