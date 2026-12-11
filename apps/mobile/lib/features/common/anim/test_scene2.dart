import 'package:flutter/material.dart';

import 'scene.dart';
import 'test_scene.dart';

/// Flexural, Shore A/D, density, TGA and ash content (port of the web TestAnimation2).
void paintTest2(Canvas c, String test, double p, double sec, Lbl L) {
  switch (test) {
    case 'flexural':
      _flexural(c, p, L);
    case 'shore-a':
    case 'shore-d':
      _shore(c, p, L, test == 'shore-d');
    case 'density':
      _density(c, p, L);
    case 'tga':
      _tga(c, p, sec, L);
    case 'ash-content':
      _ash(c, p, L);
  }
}

const _white = Color(0xFFE8EEF5);

void whiteText(Canvas c, String s, double x, double y, {TextAlign align = TextAlign.left, Color color = _white}) =>
    label(c, s, x, y, size: 12, color: color, weight: FontWeight.w600, align: align);

void steelShape(Canvas c, String d) {
  fillPath(c, d, grad: steel, stops: const [0, .5, 1]);
  strokePath(c, d, edge, 1);
}

/// Chart with the y label written across the top (the web Chart2).
void chart2(Canvas c, double x, double y, double w, double h, String xLabel, String yLabel) {
  rect(c, x, y, w, h, r: 8, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  for (final f in const [.25, .5, .75]) {
    strokePath(c, 'M${x + 24} ${y + 14 + (h - 44) * f}H${x + w - 12}', Colors.white, 1, opacity: .05);
  }
  strokePath(c, 'M${x + 24} ${y + 12}V${y + h - 30}H${x + w - 12}', const Color(0xFF4B5B70), 1.5);
  label(c, xLabel, x + w - 12, y + h - 12, size: 12, align: TextAlign.right);
  label(c, yLabel, x + 30, y + 24, size: 12, align: TextAlign.left);
}

double _curve(double p) => kf(p, const [(15, 0), (75, 1), (96, 1), (100, 0)], linear: true);
double _arrow(double p) => fade(p, 14, 18, 60, 66);

void _flexural(Canvas c, double p, Lbl L) {
  rect(c, 70, 250, 270, 16, r: 3, grad: steel, stroke: edge);
  for (final x in const [110, 300]) {
    steelShape(c, 'M${x - 14} 250l14-34l14 34z');
  }
  coldRect(c, 80, 204, 250, 12, r: 2, opacity: kf(p, const [(30, 1), (36, 0), (96, 0), (100, 1)]));
  fillPath(c, 'M80 208Q205 224 330 208v12Q205 236 80 220z', grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: fade(p, 30, 36, 52, 58));
  fillPath(c, 'M80 200Q205 244 330 200v12Q205 256 80 212z', grad: cold, begin: Alignment.topLeft, end: Alignment.bottomRight, opacity: fade(p, 52, 58, 96, 100));
  c.save();
  c.translate(0, kf(p, const [(15, 0), (75, 22), (92, 22), (100, 0)]));
  rect(c, 190, 40, 30, 120, color: const Color(0xFF8FA3BA));
  rect(c, 150, 26, 110, 20, r: 4, grad: steel, stroke: edge);
  fillPath(c, 'M190 160h30l-15 40z', color: const Color(0xFFB8C4D3));
  c.restore();
  strokePath(c, 'M205 18v-10M199 12l6 7 6-7', amber, 2, opacity: _arrow(p));
  chart2(c, 392, 30, 232, 230, L('deflection'), L('force'));
  strokePath(c, 'M416 230L470 120Q500 84 540 76L596 72', const Color(0xFF22D3EE), 3, join: StrokeJoin.round, drawn: _curve(p));
  final l1 = fade(p, 34, 38, 96, 100), l2 = fade(p, 66, 70, 96, 100);
  strokePath(c, 'M436 196l-14-6', amber, 1, opacity: l1);
  tagText(c, L('modulus'), 444, 206, opacity: l1);
  circle(c, 560, 74, 4, amber, opacity: l2);
  tagText(c, L('strength'), 556, 62, align: TextAlign.right, opacity: l2);
}

void _shore(Canvas c, double p, Lbl L, bool sharp) {
  rect(c, 60, 250, 300, 16, r: 3, grad: steel, stroke: edge);
  if (sharp) {
    coldRect(c, 110, 200, 200, 50, r: 4, opacity: .9);
  } else {
    rect(c, 110, 200, 200, 50, r: 4, color: const Color(0xFF34D399), opacity: .9);
  }
  whiteText(c, L('sample'), 210, 232, align: TextAlign.center, color: const Color(0xFF0A0F16));
  fillPath(c, 'M200 200q10 10 20 0z', color: const Color(0xFF0A0F16), opacity: .6 * fade(p, 34, 40, 92, 96));
  final target = sharp ? 40.0 : -10.0;
  c.save();
  c.translate(0, kf(p, const [(14, -30), (34, 0), (92, 0), (100, -30)]));
  rect(c, 150, 70, 120, 96, r: 12, grad: steel, stroke: edge);
  rect(c, 160, 166, 100, 10, r: 2, color: const Color(0xFF8FA3BA));
  fillPath(c, sharp ? 'M206 176h8l-4 18z' : 'M204 176h12l-3 14h-6z', color: _white);
  circle(c, 210, 110, 30, const Color(0xFF0E151F), stroke: const Color(0xFF4B5B70), strokeWidth: 2);
  for (var i = 0; i < 11; i++) {
    around(c, 210, 110, () => strokePath(c, 'M210 84v5', const Color(0xFF4B5B70), 1.5), rotateDeg: -135.0 + i * 27);
  }
  around(c, 210, 110, () => fillPath(c, 'M210 112l-2-2 2-22 2 22z', color: amber), rotateDeg: kf(p, [(34, -135), (60, target), (92, target), (100, -135)]));
  circle(c, 210, 110, 3, _white);
  label(c, L('dial'), 210, 158, size: 11);
  c.restore();
  strokePath(c, 'M210 62v-14M204 56l6 7 6-7', amber, 2, opacity: _arrow(p));
  c.save();
  c.translate(420, 70);
  rect(c, 0, 0, 200, 150, r: 10, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  whiteText(c, L('scale'), 16, 28);
  rect(c, 16, 44, 168, 10, r: 5, color: const Color(0xFF1B2430));
  final m = sharp ? .75 : .45;
  around(c, 16, 49, () => coldRect(c, 16, 44, 168, 10, r: 5), sx: kf(p, [(34, .02), (60, m), (92, m), (100, .02)]));
  label(c, L('soft'), 16, 74, size: 11, align: TextAlign.left);
  label(c, L('hard'), 184, 74, size: 11, align: TextAlign.right);
  tagText(c, L('tip'), 16, 104);
  label(c, L('time'), 16, 124, size: 11, align: TextAlign.left);
  c.restore();
}

/// Balance read-outs shared by density and ash: first weighing, then the second one.
void _readouts(Canvas c, double p, double x, double y, double w1, double w2, Color c2) {
  final o1 = kf(p, const [(44, 1), (48, 0)], linear: true);
  around(c, x, y + 4, () => rect(c, x, y, w1, 8, r: 2, color: const Color(0xFF22D3EE), opacity: o1), sx: kf(p, const [(12, .05), (32, 1)]));
  final o2 = kf(p, const [(46, 0), (50, 1), (96, 1), (100, 0)], linear: true);
  around(c, x, y + 4, () => rect(c, x, y, w2, 8, r: 2, color: c2, opacity: o2), sx: kf(p, const [(50, .05), (66, 1)]));
}

void _density(Canvas c, double p, Lbl L) {
  rect(c, 60, 230, 280, 36, r: 6, grad: steel, stroke: edge);
  rect(c, 84, 240, 110, 18, r: 3, color: const Color(0xFF0A0F16));
  _readouts(c, p, 88, 245, 70, 52, amber);
  strokePath(c, 'M200 230V86M150 86h100', const Color(0xFF8FA3BA), 4, cap: StrokeCap.round);
  strokePath(c, 'M220 86v24M210 110h20', const Color(0xFFB8C4D3), 2);
  rect(c, 212, 98 + kf(p, const [(10, -16), (18, 0)]), 16, 12, r: 2, color: const Color(0xFF5B9BFF), opacity: kf(p, const [(10, 0), (18, 1), (44, 1), (48, 0)]));
  strokePath(c, 'M170 86v86', const Color(0xFFB8C4D3), 1.5);
  rect(c, 162, 172 + kf(p, const [(46, -40), (56, 0)]), 16, 12, r: 2, color: const Color(0xFF5B9BFF), opacity: fade(p, 46, 56, 96, 100));
  strokePath(c, 'M120 150v74h100v-74', const Color(0xFFC9D3DF), 2);
  rect(c, 122, 160, 96, 62, color: const Color(0xFF1E4E8C), opacity: .55);
  strokePath(c, 'M122 160h96', const Color(0xFF93C5FD), 1, opacity: .7);
  strokePath(c, 'M170 210v-16M164 200l6-7 6 7', const Color(0xFF22D3EE), 2, opacity: fade(p, 58, 64, 94, 98));
  whiteText(c, L('air'), 236, 104);
  whiteText(c, L('liquid'), 230, 196);
  c.save();
  c.translate(400, 60);
  rect(c, 0, 0, 220, 170, r: 10, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  label(c, L('air'), 16, 30, size: 12, align: TextAlign.left);
  around(c, 16, 47, () => rect(c, 16, 40, 160, 14, r: 3, color: const Color(0xFF22D3EE)), sx: kf(p, const [(14, 0), (32, 1), (96, 1), (100, 0)]));
  label(c, L('liquid'), 16, 78, size: 12, align: TextAlign.left);
  around(c, 16, 95, () => rect(c, 16, 88, 118, 14, r: 3, color: amber), sx: kf(p, const [(50, 0), (66, 1), (96, 1), (100, 0)]));
  final d = fade(p, 70, 74, 96, 100);
  strokePath(c, 'M134 95h42', const Color(0xFF22D3EE), 2, dash: const [4, 3], opacity: d);
  tagText(c, L('buoyancy'), 16, 132, opacity: d);
  label(c, L('ratio'), 16, 152, size: 11, align: TextAlign.left, opacity: d);
  c.restore();
}

void _tga(Canvas c, double p, double sec, Lbl L) {
  c.save();
  c.translate(30, 0);
  rect(c, 60, 30, 200, 40, r: 6, grad: steel, stroke: edge);
  whiteText(c, L('balance'), 160, 55, align: TextAlign.center);
  strokePath(c, 'M160 70v86', const Color(0xFFB8C4D3), 1.5);
  rect(c, 70, 110, 180, 140, r: 14, grad: steel, stroke: edge);
  rect(c, 86, 126, 148, 108, r: 10, color: Color.lerp(const Color(0xFF0E1C2E), const Color(0xFF3A1A0C), kf(p, const [(14, 0), (92, 1), (100, 0)], linear: true))!);
  fillPath(c, 'M140 160h40l-4 10h-32z', color: const Color(0xFFB8C4D3));
  around(c, 160, 160, () => rect(c, 146, 150, 28, 10, r: 2, color: const Color(0xFF5B9BFF)), sy: kf(p, const [(44, 1), (62, .25), (96, .25), (100, 1)]));
  rect(c, 148, 156, 24, 4, r: 1, color: const Color(0xFF93A3B5));
  for (var i = 0; i < 2; i++) {
    final f = ((sec - i * .45) % 1.4) / 1.4 * 100;
    c.save();
    c.translate(0, kf(f, const [(0, 8), (100, -16)]));
    strokePath(c, 'M${120 + i * 80} 228c-5-7 5-12 0-19s5-12 0-19', const Color(0xFFFF8A2A), 2, opacity: kf(f, const [(0, 0), (40, .8), (100, 0)]));
    c.restore();
  }
  final g = (sec % 1.4) / 1.4;
  strokePath(c, 'M76 200h-30M50 194l-6 6 6 6', const Color(0xFF93C5FD), 2, opacity: .4 + .6 * (g < .5 ? g * 2 : 2 - g * 2));
  rect(c, 70, 262, 180, 8, r: 4, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  around(c, 72, 266, () => rect(c, 72, 264, 176, 4, r: 2, grad: taHot, horizontal: true), sx: kf(p, const [(14, .04), (92, 1), (96, 1), (100, .04)], linear: true));
  c.restore();
  label(c, L('gas'), 4, 204, size: 10, align: TextAlign.left);
  chart2(c, 340, 30, 284, 230, L('temperature'), L('mass'));
  strokePath(c, 'M368 60H470C500 60 504 190 540 190H608', const Color(0xFF22D3EE), 3, join: StrokeJoin.round, drawn: _curve(p));
  final l1 = fade(p, 34, 38, 96, 100), l2 = fade(p, 66, 70, 96, 100);
  strokePath(c, 'M508 120h22', amber, 1, opacity: l1);
  tagText(c, L('decomp'), 534, 124, opacity: l1);
  strokePath(c, 'M560 190v-18', amber, 1, opacity: l2);
  tagText(c, L('residue'), 566, 168, opacity: l2);
}

void _ash(Canvas c, double p, Lbl L) {
  void crucible(bool sample, double o) {
    fillPath(c, 'M-22 -18h44l-6 30h-32z', color: _white, opacity: o);
    strokePath(c, 'M-22 -18h44l-6 30h-32z', const Color(0xFFC9D3DF), 1, opacity: o);
    if (sample) {
      fillPath(c, 'M-17 -10h34l-2 12h-30z', color: const Color(0xFF5B9BFF), opacity: o);
    } else {
      fillPath(c, 'M-10 4h20l-1 6h-18z', color: const Color(0xFF93A3B5), opacity: o);
    }
  }

  rect(c, 30, 222, 150, 40, r: 6, grad: steel, stroke: edge);
  rect(c, 44, 232, 80, 18, r: 3, color: const Color(0xFF0A0F16));
  _readouts(c, p, 48, 237, 70, 16, const Color(0xFF94A3B8));
  strokePath(c, 'M60 222h90', const Color(0xFFB8C4D3), 4);
  rect(c, 250, 80, 180, 170, r: 12, grad: steel, stroke: edge);
  rect(c, 270, 104, 140, 110, r: 8, color: Color.lerp(const Color(0xFF2A1208), const Color(0xFF9A3412), kf(p, const [(30, 0), (40, 1), (64, 1), (74, 0)]))!);
  rect(c, 270, 222, 140, 16, r: 3, color: const Color(0xFF1B2430));
  whiteText(c, L('furnace'), 340, 72, align: TextAlign.center);
  final fo = kf(p, const [(36, 0), (42, 1), (50, .8), (58, 1), (64, 0)]);
  final fs = kf(p, const [(36, .3), (42, 1.1), (50, .8), (58, 1), (64, .3)]);
  for (var i = 0; i < 3; i++) {
    final x = 318.0 + i * 22;
    around(c, x, 196, () => fillPath(c, 'M$x 196q-8-14 0-26q8 12 0 26z', color: const Color(0xFFFF8A2A), opacity: fo), sy: fs);
  }
  final a = kf(p, const [(20, 0), (32, 1), (50, 1), (100, 0)]);
  final ao = kf(p, const [(32, 1), (50, 0)]);
  if (ao > 0) {
    c.save();
    c.translate(105 + 235 * a, 202 - 12 * a);
    crucible(true, ao);
    c.restore();
  }
  final b = kf(p, const [(64, 1), (76, 0)]);
  final bo = kf(p, const [(50, 0), (52, 1), (96, 1), (100, 0)]);
  if (bo > 0) {
    c.save();
    c.translate(105 + 235 * b, 202 - 12 * b);
    crucible(false, bo);
    c.restore();
  }
  c.save();
  c.translate(470, 60);
  rect(c, 0, 0, 150, 160, r: 10, color: const Color(0xFF0A0F16), stroke: const Color(0xFF263244));
  label(c, L('before'), 14, 28, size: 12, align: TextAlign.left);
  rect(c, 14, 38, 120, 14, r: 3, color: const Color(0xFF22D3EE));
  label(c, L('after'), 14, 78, size: 12, align: TextAlign.left);
  final af = fade(p, 76, 80, 96, 100);
  rect(c, 14, 88, 26, 14, r: 3, color: const Color(0xFF94A3B8), opacity: af);
  tagText(c, L('ashRatio'), 14, 130, opacity: af);
  c.restore();
}
