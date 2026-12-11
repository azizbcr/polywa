import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'scene.dart';
import 'svg_path.dart';

/// A sector scene (car, kitchen shelf, house...) drawn like the web `SceneExplorer` art: same viewBox
/// coordinates and path strings, numbered buttons at [dots]. Areas in [xrayAreas] fade the body and reveal
/// the hidden parts ([xray] goes 0..1).
abstract class MarketArt {
  const MarketArt();
  Rect get view;
  Map<String, Offset> get dots;
  Set<String> get xrayAreas => const {};

  /// Paints the art at [sec] seconds of a free-running clock.
  void paint(Canvas c, double sec, double xray, Map<String, String> areaNames);
}

/// Repeating 0..1 phase of a [period]-second CSS animation, optionally delayed.
double loop(double sec, double period, {double delay = 0}) {
  final v = ((sec - delay) % period) / period;
  return v < 0 ? v + 1 : v;
}

/// Ease-in-out 0..1..0 pulse used for `0%,100%{a}50%{b}` keyframes.
double pulse(double sec, double period, {double delay = 0}) {
  final p = loop(sec, period, delay: delay);
  return .5 - .5 * math.cos(p * 2 * math.pi);
}

Color hex(int rgb, [double o = 1]) => Color(0xFF000000 | rgb).withValues(alpha: o.clamp(0.0, 1.0));

Paint _fillPaint(Rect bounds, Color? fill, List<Color>? grad, Alignment begin, Alignment end, List<double>? stops, double op) {
  final p = Paint()..isAntiAlias = true;
  if (grad != null) {
    p.shader = LinearGradient(begin: begin, end: end, stops: stops, colors: [for (final g in grad) g.withValues(alpha: g.a * op)]).createShader(bounds);
  } else {
    p.color = fill!.withValues(alpha: fill.a * op);
  }
  return p;
}

Paint _strokePaint(Color s, double w, double op, {StrokeCap cap = StrokeCap.butt, StrokeJoin join = StrokeJoin.miter}) => Paint()
  ..style = PaintingStyle.stroke
  ..strokeWidth = w
  ..strokeCap = cap
  ..strokeJoin = join
  ..isAntiAlias = true
  ..color = s.withValues(alpha: s.a * op);

/// Fill and/or stroke a [Path], like an SVG element with fill + stroke attributes.
void drawShape(Canvas c, Path path, {Color? fill, List<Color>? grad, List<double>? stops, Alignment begin = Alignment.topCenter, Alignment end = Alignment.bottomCenter, Color? stroke, double sw = 1, double op = 1, List<double>? dash, double dashOffset = 0, StrokeCap cap = StrokeCap.butt, StrokeJoin join = StrokeJoin.miter}) {
  if (op <= .001) return;
  if (fill != null || grad != null) c.drawPath(path, _fillPaint(path.getBounds(), fill, grad, begin, end, stops, op));
  if (stroke != null) {
    c.drawPath(dash == null ? path : dashPath(path, dash, offset: dashOffset), _strokePaint(stroke, sw, op, cap: cap, join: join));
  }
}

/// SVG `<path>`: fill and/or stroke.
void sp(Canvas c, String d, {Color? fill, List<Color>? grad, List<double>? stops, Alignment begin = Alignment.topCenter, Alignment end = Alignment.bottomCenter, Color? stroke, double sw = 1, double op = 1, List<double>? dash, double dashOffset = 0, StrokeCap cap = StrokeCap.butt, StrokeJoin join = StrokeJoin.miter}) =>
    drawShape(c, svgPath(d), fill: fill, grad: grad, stops: stops, begin: begin, end: end, stroke: stroke, sw: sw, op: op, dash: dash, dashOffset: dashOffset, cap: cap, join: join);

/// SVG `<rect>`.
void sr(Canvas c, double x, double y, double w, double h, {double rx = 0, Color? fill, List<Color>? grad, List<double>? stops, Alignment begin = Alignment.topCenter, Alignment end = Alignment.bottomCenter, Color? stroke, double sw = 1, double op = 1}) =>
    drawShape(c, Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(rx))), fill: fill, grad: grad, stops: stops, begin: begin, end: end, stroke: stroke, sw: sw, op: op);

/// SVG `<circle>` / `<ellipse>`.
void se(Canvas c, double cx, double cy, double rx, [double? ry, Color? fill, Color? stroke, double sw = 1, double op = 1]) =>
    drawShape(c, Path()..addOval(Rect.fromCenter(center: Offset(cx, cy), width: rx * 2, height: (ry ?? rx) * 2)), fill: fill, stroke: stroke, sw: sw, op: op);

void sc(Canvas c, double cx, double cy, double r, {Color? fill, Color? stroke, double sw = 1, double op = 1, List<Color>? grad}) =>
    drawShape(c, Path()..addOval(Rect.fromCircle(center: Offset(cx, cy), radius: r)), fill: fill, grad: grad, stroke: stroke, sw: sw, op: op);

/// Fills [clip] with a repeating [tile]-sized pattern (SVG `<pattern patternUnits="userSpaceOnUse">`).
void patternFill(Canvas c, Path clip, double tile, void Function(Canvas c) drawTile, {double tileH = 0}) {
  final th = tileH > 0 ? tileH : tile;
  final b = clip.getBounds();
  c.save();
  c.clipPath(clip);
  for (var y = (b.top / th).floor() * th; y < b.bottom; y += th) {
    for (var x = (b.left / tile).floor() * tile; x < b.right; x += tile) {
      c.save();
      c.translate(x, y);
      drawTile(c);
      c.restore();
    }
  }
  c.restore();
}

Path rectPath(double x, double y, double w, double h, [double rx = 0]) => Path()..addRRect(RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(rx)));

/// Runs [draw] clipped to [clip].
void clipped(Canvas c, Path clip, void Function() draw) {
  c.save();
  c.clipPath(clip);
  draw();
  c.restore();
}

/// SVG `transform="rotate(a cx cy)"`.
void rotated(Canvas c, double deg, double cx, double cy, void Function() draw) => around(c, cx, cy, draw, rotateDeg: deg);

/// Moves the canvas by ([dx], [dy]) for [draw].
void shifted(Canvas c, double dx, double dy, void Function() draw) {
  c.save();
  c.translate(dx, dy);
  draw();
  c.restore();
}

/// Text like the web scene labels (start-anchored by default).
void stext(Canvas c, String t, double x, double y, {double size = 13, Color color = const Color(0xFF93A3B5), FontWeight weight = FontWeight.w600, TextAlign align = TextAlign.left, double op = 1}) =>
    label(c, t, x, y, size: size, color: color, weight: weight, align: align, opacity: op);
