import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'machine.dart';
import 'scene.dart';
import 'svg_path.dart';

const _steel = [Color(0xFF6A7B91), Color(0xFF2A3545)];
const _wet = Color(0xFFF0A030);
const _cured = Color(0xFF5B9BFF);
const _layers = [199.0, 189.0, 179.0, 169.0];
const _feed = 'M88 200V120Q88 104 104 104H210Q232 104 232 126V143';
const _vac1 = 'M768 143V126Q768 110 784 110H858';
const _vac2 = 'M910 136H946V206';

Path? _weave;
Path _weavePath() => _weave ??= () {
      final p = Path();
      for (final y0 in _layers) {
        for (var y = (y0 / 6).ceil() * 6 + 3.0; y < y0 + 9; y += 6) {
          p
            ..moveTo(218, y)
            ..lineTo(782, y);
        }
        for (var x = 218.0; x < 782; x += 4) {
          if (x % 8 == 2 || x % 8 == 6) {
            p
              ..moveTo(x, y0)
              ..lineTo(x, y0 + 9);
          }
        }
      }
      return p;
    }();

/// Vacuum infusion in section, 12 s cycle (port of the web InfusionSetup).
class InfusionSetupScene extends MachineScene {
  const InfusionSetupScene(super.stages);

  @override
  Size get viewBox => const Size(1000, 280);
  @override
  Duration get cycle => const Duration(seconds: 12);
  @override
  List<(double, double)> get windows => const [(0, 20), (20, 34), (34, 64), (64, 84), (84, 100)];
  @override
  Offset get captionAt => const Offset(30, 30);
  @override
  Map<String, Spot> get spots => const {
        'mould': (box: Rect.fromLTWH(196, 207, 608, 30), dot: Offset(500, 248)),
        'fibre': (box: Rect.fromLTWH(216, 167, 568, 42), dot: Offset(330, 189)),
        'peel': (box: Rect.fromLTWH(216, 156, 568, 12), dot: Offset(420, 128)),
        'bag': (box: Rect.fromLTWH(200, 126, 600, 86), dot: Offset(580, 128)),
        'inlet': (box: Rect.fromLTWH(30, 110, 214, 150), dot: Offset(86, 152)),
        'outlet': (box: Rect.fromLTWH(758, 96, 234, 164), dot: Offset(964, 108)),
        'cure': (box: Rect.fromLTWH(366, 82, 268, 30), dot: Offset(652, 92)),
      };

  @override
  bool operator ==(Object other) => other is InfusionSetupScene && other.stages.join() == stages.join();
  @override
  int get hashCode => Object.hash('vi', stages.join());

  void _flow(Canvas c, String d, Color col, double width, List<double> dash, double offset, double opacity) {
    if (opacity <= 0) return;
    c.drawPath(dashPath(svgPath(d), dash, offset: offset), Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width
      ..strokeCap = StrokeCap.round
      ..color = col.withValues(alpha: opacity));
  }

  @override
  void paint(Canvas c, double t) {
    final p = t * 100;
    final sec = t * 12;

    phaseCaption(c, p);
    strokePath(c, 'M14 264H990', const Color(0xFF263244), 1);

    // Heater above the bag.
    rect(c, 370, 86, 260, 20, r: 4, color: const Color(0xFF1A2330), stroke: edge);
    final lamp = kf(p, const [(64, 0), (68, 1), (82, 1), (86, 0)], linear: true);
    rect(c, 378, 94, 244, 5, r: 2, color: Color.lerp(const Color(0xFF3A2418), const Color(0xFFFFB020), lamp)!);
    strokePath(c, 'M500 60V86', const Color(0xFF3A4859), 4);
    for (var k = 0; k < 4; k++) {
      strokePath(c, 'M${410 + k * 60} 112q5 8 0 16q-5 8 0 14', const Color(0xFFFFB020), 2, opacity: .6 * lamp);
    }

    // Mould table.
    strokePath(c, 'M240 234V262M760 234V262', const Color(0xFF3A4859), 6);
    rect(c, 200, 213, 600, 21, r: 3, grad: _steel, stroke: edge);

    // Part: gelcoat, fibre layers, resin front that cures.
    final partO = kf(p, const [(97, 1), (100, 0)], linear: true);
    c.save();
    c.translate(0, kf(p, const [(92, 0), (97, -22)]));
    rect(c, 218, 208, 564, 5, color: const Color(0xFFE8EEF5), opacity: .85 * partO);
    final weave = _weavePath();
    for (final (i, y) in _layers.indexed) {
      final a = 2 + i * 3.5;
      final o = kf(p, [(a, 0), (a + 3, 1)]) * partO;
      if (o <= 0) continue;
      c.save();
      c.translate(0, kf(p, [(a, -40), (a + 3, 0)]));
      rect(c, 218, y, 564, 9, color: const Color(0xFF64748B), opacity: .45 * o);
      c.save();
      c.clipRect(Rect.fromLTWH(218, y, 564, 9));
      c.drawPath(weave, Paint()
        ..style = PaintingStyle.stroke
        ..color = const Color(0xFFE8EEF5).withValues(alpha: .35 * o));
      c.restore();
      c.restore();
    }
    c.save();
    c.clipRect(const Rect.fromLTWH(218, 156, 564, 53));
    c.translate(kf(p, const [(35, -560), (62, 70)], linear: true), 0);
    fillPath(c, 'M-400 158H770L726 209H-400Z', color: Color.lerp(_wet, _cured, kf(p, const [(66, 0), (80, 1)], linear: true))!, opacity: .8 * partO);
    c.restore();
    c.restore();

    // Consumables: peel ply, flow mesh, ports, bag, tape (stripped at the end).
    final co = kf(p, const [(86, 1), (93, 0)]);
    if (co > 0) {
      c.save();
      c.translate(0, kf(p, const [(86, 0), (93, -46)]));
      final ply = kf(p, const [(16, 0), (19, 1)]);
      c.save();
      c.translate(0, -30 * (1 - ply));
      strokePath(c, 'M218 165H782', const Color(0xFFF5F5F4), 3, dash: const [10, 4], opacity: ply * co);
      c.restore();
      final mesh = kf(p, const [(18, 0), (21, 1)]);
      c.save();
      c.translate(0, -30 * (1 - mesh));
      strokePath(c, 'M218 162${List.filled(47, 'l6 -4l6 4').join()}', const Color(0xFF86EFAC), 1.2, opacity: .8 * mesh * co);
      c.restore();
      for (final x in const [232.0, 768.0]) {
        circle(c, x, 150, 7, const Color(0xFF0E131A), stroke: const Color(0xFFC9D3DF), strokeWidth: 1.5, opacity: co);
        final ic = Paint()
          ..style = PaintingStyle.stroke
          ..color = const Color(0xFFC9D3DF).withValues(alpha: co);
        c.drawArc(Rect.fromCircle(center: Offset(x, 150), radius: 4), math.pi, math.pi, false, ic);
        c.drawArc(Rect.fromCircle(center: Offset(x + 1.5, 150), radius: 2.5), 0, math.pi, false, ic);
      }
      final bo = kf(p, const [(20, 0), (23, 1)]) * co;
      if (bo > 0) {
        around(c, 500, 209, () {
          fillPath(c, 'M206 209L214 152Q500 136 786 152L794 209', color: const Color(0xFF7DD3FC), opacity: .07 * bo);
          strokePath(c, 'M206 209L214 152Q500 136 786 152L794 209', const Color(0xFF7DD3FC), 2, opacity: .85 * bo);
        }, sy: kf(p, const [(23, 1.7), (30, 1)]));
      }
      rect(c, 200, 203, 12, 8, r: 3, color: const Color(0xFFFCD34D), opacity: co);
      rect(c, 788, 203, 12, 8, r: 3, color: const Color(0xFFFCD34D), opacity: co);
      c.restore();
    }

    // Resin bucket and inlet hose with clamp.
    fillPath(c, 'M44 178H132L124 254H52Z', color: const Color(0xFF1A2330));
    strokePath(c, 'M44 178H132L124 254H52Z', edge, 1.5);
    c.save();
    c.clipPath(svgPath('M46 180H130L123 253H53Z'));
    rect(c, 48, 196 + kf(p, const [(34, 0), (62, 34), (96, 34), (100, 0)], linear: true), 80, 58, color: _wet, opacity: .85);
    c.restore();
    strokePath(c, _feed, const Color(0xFF3A4859), 6, cap: StrokeCap.round);
    _flow(c, _feed, _wet, 3, const [6, 6], kf(p, const [(35, 0), (62, 240)], linear: true), kf(p, const [(34, 0), (35, 1), (62, 1), (64, 0)], linear: true));
    around(c, 160, 104, () => rect(c, 152, 94, 16, 20, r: 3, color: const Color(0xFF22D3EE)), rotateDeg: kf(p, const [(33, 0), (35, 90), (62, 90), (64, 0)], linear: true));

    // Vacuum line, resin trap, gauge and pump.
    final air = kf(p, const [(22, 0), (24, 1), (84, 1), (86, 0)], linear: true);
    final airOff = kf(p, const [(24, 0), (84, 300)], linear: true);
    strokePath(c, _vac1, const Color(0xFF3A4859), 6, cap: StrokeCap.round);
    _flow(c, _vac1, const Color(0xFF7DD3FC), 2.5, const [2, 8], airOff, air);
    rect(c, 858, 98, 52, 78, r: 8, color: const Color(0xFF1A2330), stroke: edge);
    final trap = kf(p, const [(60, 0), (64, .5), (96, .5), (100, 0)], linear: true);
    if (trap > 0) rect(c, 862, 172 - 16 * trap, 44, 16 * trap, r: 4, color: _wet, opacity: .8);
    circle(c, 884, 88, 12, const Color(0xFF0E131A), stroke: edge);
    around(c, 884, 88, () => strokePath(c, 'M884 88L876 94', const Color(0xFF22D3EE), 2, cap: StrokeCap.round), rotateDeg: kf(p, const [(22, 0), (30, 200), (84, 200), (90, 0)]));
    strokePath(c, _vac2, const Color(0xFF3A4859), 6, cap: StrokeCap.round);
    _flow(c, _vac2, const Color(0xFF7DD3FC), 2.5, const [2, 8], airOff, air);
    rect(c, 908, 206, 76, 46, r: 6, grad: _steel, stroke: edge);
    circle(c, 946, 229, 14, const Color(0xFF0E131A), stroke: const Color(0xFF8DA0B6));
    around(c, 946, 229, () => strokePath(c, 'M946 217V241M934 229H958', const Color(0xFF8DA0B6), 2.5), rotateDeg: 360 * ((sec % .5) / .5));
  }
}
