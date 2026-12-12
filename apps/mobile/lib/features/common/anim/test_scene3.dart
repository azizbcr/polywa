import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'scene.dart';
import 'test_scene.dart';
import 'test_scene2.dart';

/// FTIR, rotational rheometry, colour measurement and SEM (port of the web TestAnimation3).
void paintTest3(Canvas c, String test, double p, double sec, Lbl L) {
  switch (test) {
    case 'ftir':
      _ftir(c, p, L);
    case 'rheology':
      _rheo(c, p, L);
    case 'color-measurement':
      _colour(c, p, L);
    case 'sem':
      _sem(c, p, L);
  }
}

double _curve(double p) => kf(p, const [(36, 0), (66, 1), (96, 1), (100, 0)], linear: true);
double _l2(double p) => fade(p, 66, 70, 96, 100);

void _ftir(Canvas c, double p, Lbl L) {
  rect(c, 40, 226, 290, 40, r: 6, grad: steel, stroke: edge);
  fillPath(c, 'M120 226l20-30h90l20 30z', color: const Color(0xFF1E3A5F));
  strokePath(c, 'M120 226l20-30h90l20 30z', const Color(0xFF8FB3D1), 1, opacity: .6);
  label(c, L('crystal'), 185, 252, size: 11);
  c.save();
  c.translate(0, kf(p, const [(6, -24), (16, 0), (92, 0), (100, -24)]));
  rect(c, 170, 70, 30, 116, color: const Color(0xFF8FA3BA));
  rect(c, 150, 56, 70, 16, r: 3, grad: steel, stroke: edge);
  c.restore();
  rect(c, 150, 186, 70, 10, r: 2, color: const Color(0xFF34D399));
  whiteText(c, L('sample'), 226, 176);
  strokePath(c, 'M60 214H124L146 196L168 214L190 196L212 214L234 196L250 214H312', const Color(0xFFF87171), 2.5, join: StrokeJoin.round, drawn: kf(p, const [(16, 0), (36, 1), (94, 1), (100, 0)], linear: true));
  rect(c, 40, 204, 22, 20, r: 3, color: const Color(0xFF7F1D1D), stroke: const Color(0xFFF87171));
  label(c, L('source'), 40, 198, size: 11, align: TextAlign.left);
  rect(c, 306, 204, 22, 20, r: 3, color: const Color(0xFF0E151F), stroke: const Color(0xFF93A3B5));
  label(c, L('detector'), 330, 198, size: 11, align: TextAlign.right);
  chart2(c, 392, 30, 232, 230, L('wavenumber'), L('transmittance'));
  strokePath(c, 'M418 64H440L446 120L452 66H478L482 96L486 66H508L512 150L516 70L522 66H540L544 108L548 66H566L570 90L574 66H612', const Color(0xFFF7782A), 2.5, join: StrokeJoin.round, drawn: _curve(p));
  final l1 = fade(p, 50, 56, 96, 100), l2 = _l2(p);
  strokePath(c, 'M512 160v14', amber, 1, opacity: l1);
  tagText(c, L('peaks'), 512, 190, align: TextAlign.center, opacity: l1);
  final w = math.max(196.0, textWidth(L('match'), 12) + 24);
  rect(c, 512 - w / 2, 200, w, 26, r: 13, color: amber, opacity: l2);
  tagText(c, L('match'), 512, 217, align: TextAlign.center, color: const Color(0xFF0A0F16), opacity: l2);
}

void _rheo(Canvas c, double p, Lbl L) {
  rect(c, 60, 246, 260, 20, r: 4, grad: steel, stroke: edge);
  rect(c, 80, 110, 220, 136, r: 10, color: const Color(0xFF0E151F), stroke: const Color(0xFF263244));
  rect(c, 88, 118, 204, 120, r: 8, color: Color.lerp(const Color(0xFF0E1C2E), const Color(0xFF3A1A0C), kf(p, const [(14, 0), (92, 1), (100, 0)], linear: true))!);
  label(c, L('oven'), 96, 136, size: 11, align: TextAlign.left);
  rect(c, 182, 30, 16, 140, color: const Color(0xFF8FA3BA));
  rect(c, 120, 170, 140, 10, r: 2, color: const Color(0xFFB8C4D3));
  rect(c, 120, 190, 140, 10, r: 2, color: const Color(0xFFB8C4D3));
  rect(c, 126, 180, 128, 10, grad: taHot);
  whiteText(c, L('melt'), 268, 190);
  // Marks on the upper plate run faster and faster (accelerating spin).
  final f = ((p - 14) / 86).clamp(0.0, 1.0);
  final sx = -480 * math.pow(f, 2.2).toDouble();
  c.save();
  c.clipRect(const Rect.fromLTWH(120, 170, 140, 10));
  for (var i = 0; i < 32; i++) {
    rect(c, 100 + i * 24 + sx, 171, 8, 8, r: 1, color: const Color(0xFF4B5B70));
  }
  c.restore();
  c.drawArc(const Rect.fromLTWH(150, 68, 80, 24), math.pi, -math.pi, false, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2
    ..color = amber);
  strokePath(c, 'M226 74l4 6-7 2', amber, 2);
  tagText(c, L('torque'), 240, 70);
  chart2(c, 392, 30, 232, 230, L('rate'), L('viscosity'));
  strokePath(c, 'M420 80H486C530 80 548 140 604 214', const Color(0xFFF7782A), 3, join: StrokeJoin.round, drawn: _curve(p));
  final l1 = fade(p, 40, 44, 96, 100), l2 = _l2(p);
  tagText(c, L('plateau'), 424, 70, opacity: l1);
  strokePath(c, 'M552 174l26-8', amber, 1, opacity: l2);
  tagText(c, L('thinning'), 548, 184, align: TextAlign.right, opacity: l2);
}

const _bands = [Color(0xFF7C3AED), Color(0xFF5B87AD), Color(0xFF06B6D4), Color(0xFF22C55E), Color(0xFFEAB308), Color(0xFFF97316), Color(0xFFEF4444)];
const _bandH = [.2, .55, .75, .5, .35, .25, .2];

void _colour(Canvas c, double p, Lbl L) {
  rect(c, 60, 236, 260, 30, r: 6, grad: steel, stroke: edge);
  rect(c, 130, 214, 120, 22, r: 3, color: const Color(0xFF2F7FD8));
  label(c, L('sample'), 190, 229, size: 11, color: const Color(0xFFE8EEF5), weight: FontWeight.w600);
  c.save();
  c.translate(0, kf(p, const [(10, -20), (20, 0), (92, 0), (100, -20)]));
  steelShape(c, 'M120 60h140v100l-30 40h-80l-30-40z');
  circle(c, 190, 112, 16, const Color(0xFF0E151F), stroke: const Color(0xFF4B5B70));
  label(c, L('instrument'), 190, 84, size: 11);
  c.restore();
  final fl = kf(p, const [(20, 0), (22, 1), (26, 1), (30, .3), (34, .3), (36, 1), (40, 1), (44, 0)]);
  strokePath(c, 'M170 200l20-12 20 12', const Color(0xFFFFF7D6), 2, opacity: fl);
  strokePath(c, 'M162 212l-14 14M218 212l14 14', const Color(0xFFFFF7D6), 1.5, opacity: fl);
  c.save();
  c.translate(392, 30);
  rect(c, 0, 0, 232, 230, r: 8, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  label(c, L('spectrum'), 14, 22, size: 12, align: TextAlign.left);
  for (var i = 0; i < 7; i++) {
    final s = kf(p - i, [(24, .05), (100, _bandH[i])]);
    final x = 16.0 + i * 29;
    around(c, x, 92, () => rect(c, x, 34, 22, 58, r: 3, color: _bands[i]), sy: s);
  }
  strokePath(c, 'M14 96H218', const Color(0xFF263244), 1);
  label(c, L('plane'), 14, 120, size: 12, align: TextAlign.left);
  strokePath(c, 'M116 130V218M60 174H172', const Color(0xFF4B5B70), 1);
  c.drawCircle(const Offset(108, 166), 6, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2
    ..color = const Color(0xFFE8EEF5));
  label(c, L('standard'), 96, 160, size: 11, align: TextAlign.right);
  final l1 = fade(p, 50, 56, 96, 100), l2 = _l2(p);
  circle(c, 128, 184, 6, const Color(0xFFF7782A), opacity: l1);
  label(c, L('batch'), 140, 198, size: 11, align: TextAlign.left, opacity: l1);
  strokePath(c, 'M112 170L124 180', amber, 2, opacity: l2);
  tagText(c, L('deltaE'), 136, 168, opacity: l2);
  c.restore();
}

void _sem(Canvas c, double p, Lbl L) {
  steelShape(c, 'M150 24h80v40l-14 70h-52l-14-70z');
  label(c, L('column'), 240, 60, size: 11, align: TextAlign.left);
  rect(c, 70, 140, 240, 126, r: 10, color: const Color(0xFF0E151F), stroke: const Color(0xFF263244));
  label(c, L('vacuum'), 82, 160, size: 11, align: TextAlign.left);
  rect(c, 130, 226, 120, 16, r: 3, color: const Color(0xFF8FA3BA));
  fillPath(c, 'M140 226l10-14 12 8 14-12 12 10 14-8 12 10 16-6v22H140z', color: const Color(0xFF3B6EA8));
  strokePath(c, 'M140 226l10-14 12 8 14-12 12 10 14-8 12 10 16-6', amber, 2, opacity: fade(p, 4, 12, 96, 100));
  label(c, L('coating'), 258, 222, size: 11, color: amber, weight: FontWeight.w700, family: 'BarlowCondensed', align: TextAlign.left);
  final zig = <(double, double)>[(16, -40)];
  for (var k = 0; k < 12; k++) {
    zig.add((22.0 + k * 4, k.isEven ? 40 : -40));
  }
  final so = kf(p, const [(16, 0), (18, 1), (62, 1), (66, 0)], linear: true);
  if (so > 0) {
    c.save();
    c.translate(kf(p, zig, linear: true), 0);
    rect(c, 186, 134, 8, 78, color: const Color(0xFF60A5FA), opacity: .25 * so);
    rect(c, 189, 134, 2, 78, color: const Color(0xFF93C5FD), opacity: so);
    c.restore();
  }
  rect(c, 262, 166, 30, 20, r: 3, color: const Color(0xFF0A0F16), stroke: const Color(0xFF93A3B5));
  label(c, L('detector'), 277, 200, size: 11);
  c.save();
  c.translate(392, 30);
  rect(c, 0, 0, 232, 230, r: 8, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  label(c, L('screen'), 14, 22, size: 12, align: TextAlign.left);
  c.save();
  c.clipRect(const Rect.fromLTWH(14, 32, 204, 184));
  final img = kf(p, const [(18, 0), (64, 1), (96, 1), (100, 0)], linear: true);
  if (img > 0) {
    around(c, 116, 32, () {
      rect(c, 14, 32, 204, 184, color: const Color(0xFF2A3442));
      for (final (x, y, a) in const [(40.0, 70.0, 30.0), (120.0, 60.0, -20.0), (170.0, 120.0, 40.0), (70.0, 160.0, -35.0), (150.0, 190.0, 10.0)]) {
        around(c, x, y, () {
          rect(c, x - 26, y - 6, 52, 12, r: 6, color: const Color(0xFFB8C4D3));
          rect(c, x - 26, y - 6, 52, 4, r: 2, color: const Color(0xFFE8EEF5));
        }, rotateDeg: a);
      }
      for (final (x, y, r) in const [(96.0, 110.0, 7.0), (56.0, 118.0, 5.0), (190.0, 70.0, 6.0), (112.0, 196.0, 5.0)]) {
        circle(c, x, y, r, const Color(0xFF0E151F));
      }
    }, sy: img);
  }
  rect(c, 14, 32 + kf(p, const [(18, 0), (64, 182)], linear: true), 204, 2, color: const Color(0xFF60A5FA), opacity: kf(p, const [(64, 1), (66, 0), (99.9, 0), (100, 1)], linear: true));
  c.restore();
  final l2 = _l2(p);
  strokePath(c, 'M120 60l26-20', amber, 1.5, opacity: l2);
  final w = math.max(98.0, textWidth(L('fibre'), 11) + 20);
  rect(c, 169 - w / 2, 26, w, 22, r: 11, color: amber, opacity: l2);
  label(c, L('fibre'), 169, 41, size: 11, color: const Color(0xFF0A0F16), weight: FontWeight.w700, family: 'BarlowCondensed', opacity: l2);
  c.restore();
}
