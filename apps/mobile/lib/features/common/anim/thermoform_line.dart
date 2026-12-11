import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';
import 'svg_path.dart';

const _steel = [Color(0xFF5A6B81), Color(0xFF3A4859), Color(0xFF222D3B)];
const _sy = 150.0;
const _cups = [436.0, 482.0, 528.0];
const _shift = 238.0;
String _cup(double x) => 'M${x - 20} ${_sy}L${x - 15} ${_sy + 54}Q${x - 14} ${_sy + 60} ${x - 8} ${_sy + 60}H${x + 8}Q${x + 14} ${_sy + 60} ${x + 15} ${_sy + 54}L${x + 20} $_sy';

/// Inline thin-gauge thermoforming line (port of the web ThermoformLine). One forming cycle is 7 s; the
/// loop runs four cycles so the rolls turn without a jump.
class ThermoformLineScene extends MachineScene {
  const ThermoformLineScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 270);
  @override
  Duration get cycle => const Duration(seconds: 28);
  @override
  List<(double, double)> get windows => const [(0, 16), (16, 28), (28, 42), (42, 62), (62, 72), (72, 100)];
  @override
  Offset get captionAt => const Offset(30, 30);
  @override
  Map<String, Spot> get spots => const {
        'roll': (box: Rect.fromLTWH(24, 84, 92, 80), dot: Offset(70, 70)),
        'oven': (box: Rect.fromLTWH(146, 92, 220, 116), dot: Offset(256, 80)),
        'plug': (box: Rect.fromLTWH(404, 70, 156, 76), dot: Offset(578, 84)),
        'mould': (box: Rect.fromLTWH(404, 150, 156, 96), dot: Offset(578, 214)),
        'trim': (box: Rect.fromLTWH(612, 70, 176, 176), dot: Offset(700, 56)),
        'stacker': (box: Rect.fromLTWH(818, 160, 96, 92), dot: Offset(912, 200)),
        'skeleton': (box: Rect.fromLTWH(920, 100, 70, 80), dot: Offset(956, 84)),
      };

  @override
  bool operator ==(Object other) => other is ThermoformLineScene && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('tf', stages.join());

  void _roll(Canvas c, double cx, double cy, double r, double inner, double angle, {bool cross = false}) {
    c.save();
    c.translate(cx, cy);
    c.rotate(angle);
    circle(c, 0, 0, r, const Color(0xFF22344B), stroke: const Color(0xFF6B8CB3), strokeWidth: 1.5);
    if (inner > 0) {
      c.drawPath(dashPath(Path()..addOval(Rect.fromCircle(center: Offset.zero, radius: inner)), const [4, 5]), Paint()
        ..style = PaintingStyle.stroke
        ..color = const Color(0xFF6B8CB3).withValues(alpha: .5));
    }
    if (cross) strokePath(c, 'M0 -18V18M-18 0H18', const Color(0xFF6B8CB3), 1, opacity: .5);
    circle(c, 0, 0, cross ? 5 : 6, const Color(0xFF8DA0B6));
    c.restore();
  }

  @override
  void paint(Canvas c, double t) {
    final sec = t * 28;
    final p = (sec % 7) / 7 * 100;
    double loop(double period, [double delay = 0]) => ((sec - delay) % period) / period;
    void st(double x, double y, double w, double h, {double r = 0}) => rect(c, x, y, w, h, r: r, grad: _steel, stroke: edge);

    phaseCaption(c, p);
    strokePath(c, 'M14 256H990', const Color(0xFF263244), 1);

    final spin = 2 * math.pi * loop(4);
    _roll(c, 70, 120, 32, 22, spin);

    // Sheet (heated orange in the oven) and the chain that indexes it.
    c.drawPath(svgPath('M70 ${_sy + 2}H150Q256 ${_sy + 14} 362 ${_sy}H990'), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..shader = ui.Gradient.linear(const Offset(40, 0), const Offset(1000, 0), const [Color(0xFF9CB6D3), Color(0xFFB7A089), Color(0xFFFF8A2A), Color(0xFFF59A4A), Color(0xFF9CB6D3), Color(0xFF9CB6D3)], const [0, .14, .36, .42, .56, 1]));
    c.drawPath(dashPath(Path()
      ..moveTo(70, _sy + 6)
      ..lineTo(990, _sy + 6), const [3, 7], offset: kf(p, const [(0, 0), (16, 40)], linear: true)), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..color = const Color(0xFF5B6B80));

    // Oven: top and bottom heaters.
    for (final y in const [96.0, 184.0]) {
      rect(c, 150, y, 212, 22, r: 4, color: const Color(0xFF2B3747), stroke: edge);
      for (var i = 0; i < 9; i++) {
        final f = loop(3.2, (i % 3) * .3);
        final h = f < .5 ? f * 2 : 2 - f * 2;
        rect(c, 160.0 + i * 22, y == 96 ? y + 14 : y + 2, 16, 6, r: 2, color: Color.lerp(const Color(0xFFB4461A), const Color(0xFFFFB020), h)!);
      }
    }
    for (var k = 0; k < 4; k++) {
      c.drawPath(dashPath(Path()
        ..moveTo(190.0 + k * 44, 124)
        ..lineTo(190.0 + k * 44, 138), const [2, 4], offset: 12 * loop(1.2, k * .4)), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFFFFB020).withValues(alpha: .5));
    }

    // Forming station: plugs from above.
    st(404, 58, 156, 14, r: 3);
    strokePath(c, 'M412 72V150M552 72V150', const Color(0xFF3A4859), 3);
    c.save();
    c.translate(0, kf(p, const [(16, -34), (26, 16), (62, 16), (70, -34)], linear: true));
    for (final x in _cups) {
      rect(c, x - 3, 72, 6, 40, color: const Color(0xFF8DA0B6));
      rect(c, x - 12, 110, 24, 26, r: 5, color: const Color(0xFFC9D3DF), stroke: edge);
    }
    c.restore();

    // Mould from below with cavities, cooling and vacuum.
    final cool = Color.lerp(const Color(0xFF1C3A52), const Color(0xFF38BDF8), kf(p, const [(40, 0), (46, 1), (62, 1), (68, 0)], linear: true))!;
    final vac = kf(p, const [(28, 0), (30, 1), (44, 1), (46, 0)], linear: true);
    c.save();
    c.translate(0, kf(p, const [(16, 40), (24, 0), (62, 0), (72, 40)], linear: true));
    st(404, _sy + 4, 156, 74, r: 4);
    c.save();
    c.translate(0, 4);
    for (final x in _cups) {
      fillPath(c, '${_cup(x)}Z', color: const Color(0xFF0A0F16));
    }
    c.restore();
    for (final x in const [418.0, 459.0, 505.0, 546.0]) {
      circle(c, x, _sy + 56, 4, cool, stroke: const Color(0xFF3B82F6));
    }
    for (final x in _cups) {
      c.drawPath(dashPath(Path()
        ..moveTo(x, _sy + 66)
        ..lineTo(x, _sy + 76), const [2, 3], offset: 10 * vac), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = const Color(0xFF7DD3FC).withValues(alpha: vac));
    }
    c.restore();

    // Cups formed at the forming station (index to the trim press at the start of the next cycle).
    final double fx, fs, fo;
    if (p < 16) {
      fx = _shift * p / 16;
      fs = 1;
      fo = 1;
    } else if (p < 26) {
      fx = 0;
      fs = 0;
      fo = 0;
    } else {
      fx = 0;
      fs = kf(p, const [(26, 0), (28, .4), (40, 1)], linear: true);
      fo = kf(p, const [(26, 0), (28, 1)], linear: true);
    }
    final fcol = p < 16 ? const Color(0xFF9CB6D3) : (p < 40 ? const Color(0xFFFF8A2A) : Color.lerp(const Color(0xFFFF8A2A), const Color(0xFF9CB6D3), ((p - 40) / 22).clamp(0, 1))!);
    if (fo > 0 && fs > 0) {
      around(c, 482, _sy, () {
        for (final x in _cups) {
          strokePath(c, _cup(x), fcol, 3.5, join: StrokeJoin.round, opacity: fo);
        }
      }, dx: fx, sy: fs);
    }

    // Cups waiting in the trim press, punched and dropped.
    final to = p < 16 ? 0.0 : kf(p, const [(16, 1), (80, 1), (92, 0)], linear: true);
    if (to > 0) {
      c.save();
      c.translate(0, kf(p, const [(80, 0), (92, 46)], linear: true));
      for (final x in _cups) {
        strokePath(c, _cup(x + _shift), const Color(0xFF9CB6D3), 3.5, join: StrokeJoin.round, opacity: to);
      }
      c.restore();
    }

    // Trim press.
    st(616, 58, 168, 14, r: 3);
    strokePath(c, 'M624 72V246M776 72V246', const Color(0xFF3A4859), 3);
    c.save();
    c.translate(0, kf(p, const [(72, 0), (77, 12), (82, 0)], linear: true));
    rect(c, 644, 72, 112, 8, color: const Color(0xFF8DA0B6));
    for (final x in _cups) {
      strokePath(c, 'M${x + _shift - 24} 80V${_sy - 6}M${x + _shift + 24} 80V${_sy - 6}', const Color(0xFFE8EEF5), 2.5);
    }
    c.restore();

    // Stack of nested cups and skeleton winder.
    for (var i = 0; i < 6; i++) {
      strokePath(c, 'M846 ${190 + i * 8}L850 ${236 + i * 3}H882L886 ${190 + i * 8}', const Color(0xFF9CB6D3), 2.5, opacity: .4 + i * .1);
    }
    rect(c, 830, 248, 72, 6, r: 3, color: const Color(0xFF2B3747));
    _roll(c, 956, 130, 22, 0, spin, cross: true);
  }
}
