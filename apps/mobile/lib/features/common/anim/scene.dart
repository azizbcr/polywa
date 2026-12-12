import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'svg_path.dart';

/// A drawn, looping animation: paints one frame of its cycle at [t] (0..1) into a [viewBox]-sized canvas.
/// The drawings mirror the web SVG animations (same coordinates and path strings).
abstract class Scene {
  const Scene();
  Size get viewBox;

  /// Where each caption step starts, as fractions of the cycle (first is 0).
  List<double> get stepStarts;
  Duration get cycle;
  void paint(Canvas c, double t);

  /// The frame shown when the user has reduced motion on (the end state).
  double get stillT => stepStarts.last + (1 - stepStarts.last) * 0.7;
}

class ScenePainter extends CustomPainter {
  ScenePainter(this.scene, this.t);
  final Scene scene;
  final double t;

  @override
  void paint(Canvas canvas, Size size) {
    final vb = scene.viewBox;
    final s = math.min(size.width / vb.width, size.height / vb.height);
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    canvas.translate((size.width - vb.width * s) / 2, (size.height - vb.height * s) / 2);
    canvas.scale(s);
    scene.paint(canvas, t);
    canvas.restore();
  }

  @override
  bool shouldRepaint(ScenePainter old) => old.t != t || old.scene != scene;
}

// ---- keyframes ---------------------------------------------------------------------------------

double _ease(double x) {
  // cubic-bezier(.45,0,.25,1) is close to a smooth in-out.
  return x < 0.5 ? 4 * x * x * x : 1 - math.pow(-2 * x + 2, 3) / 2;
}

/// CSS-like keyframes: [stops] are (percent, value) pairs; [p] is the cycle position in percent.
double kf(double p, List<(double, double)> stops, {bool linear = false}) {
  if (p <= stops.first.$1) return stops.first.$2;
  for (var i = 1; i < stops.length; i++) {
    final a = stops[i - 1], b = stops[i];
    if (p <= b.$1) {
      if (b.$1 == a.$1) return b.$2;
      final f = (p - a.$1) / (b.$1 - a.$1);
      return a.$2 + (b.$2 - a.$2) * (linear ? f : _ease(f));
    }
  }
  return stops.last.$2;
}

/// Shorthand for keyframes where the value holds between pairs, e.g. hold(p, [0, 48], 0, [57, 100], 1).
double fade(double p, double inStart, double inEnd, double outStart, double outEnd) =>
    kf(p, [(inStart, 0), (inEnd, 1), (outStart, 1), (outEnd, 0)]);

// ---- painting helpers --------------------------------------------------------------------------

Color _a(Color c, double o) => c.withValues(alpha: c.a * o.clamp(0.0, 1.0));

/// Fills an SVG path with a solid colour or a gradient spread over its bounds (like SVG objectBoundingBox).
void fillPath(Canvas c, String d, {Color? color, List<Color>? grad, List<double>? stops, Alignment begin = Alignment.topCenter, Alignment end = Alignment.bottomCenter, double opacity = 1, double blur = 0}) {
  if (opacity <= 0.001) return;
  final path = svgPath(d);
  final paint = Paint()..isAntiAlias = true;
  if (grad != null) {
    paint.shader = LinearGradient(begin: begin, end: end, colors: [for (final g in grad) _a(g, opacity)], stops: stops).createShader(path.getBounds());
  } else {
    paint.color = _a(color!, opacity);
  }
  if (blur > 0) paint.maskFilter = MaskFilter.blur(BlurStyle.normal, blur);
  c.drawPath(path, paint);
}

void strokePath(Canvas c, String d, Color color, double width, {double opacity = 1, List<double>? dash, StrokeCap cap = StrokeCap.butt, StrokeJoin join = StrokeJoin.miter, double blur = 0, List<Color>? grad, double drawn = 1}) {
  if (opacity <= 0.001 || drawn <= 0) return;
  var path = svgPath(d);
  if (drawn < 1) path = _partial(path, drawn);
  if (dash != null) path = _dashed(path, dash);
  final paint = Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = cap
    ..strokeJoin = join
    ..isAntiAlias = true;
  if (grad != null) {
    final b = svgPath(d).getBounds().inflate(width / 2);
    paint.shader = LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [for (final g in grad) _a(g, opacity)]).createShader(b);
  } else {
    paint.color = _a(color, opacity);
  }
  if (blur > 0) paint.maskFilter = MaskFilter.blur(BlurStyle.normal, blur);
  c.drawPath(path, paint);
}

/// Stroke with a soft glow under it (the web's feGaussianBlur glow filter).
void glowStroke(Canvas c, String d, double width, {List<Color> grad = hot, double opacity = 1, double drawn = 1, StrokeCap cap = StrokeCap.butt}) {
  strokePath(c, d, grad.first, width + 2, grad: grad, opacity: opacity * 0.7, drawn: drawn, blur: 4, cap: cap);
  strokePath(c, d, grad.first, width, grad: grad, opacity: opacity, drawn: drawn, cap: cap);
}

Path _partial(Path p, double f) {
  final out = Path();
  final metrics = p.computeMetrics().toList();
  final total = metrics.fold<double>(0, (s, m) => s + m.length);
  var left = total * f;
  for (final m in metrics) {
    if (left <= 0) break;
    out.addPath(m.extractPath(0, math.min(left, m.length)), Offset.zero);
    left -= m.length;
  }
  return out;
}

Path _dashed(Path p, List<double> dash) => dashPath(p, dash);

/// Dashes a path; a positive [offset] shifts the pattern forwards along it (like a negative SVG stroke-dashoffset).
Path dashPath(Path p, List<double> dash, {double offset = 0}) {
  final out = Path();
  final period = dash.fold<double>(0, (a, b) => a + b);
  for (final m in p.computeMetrics()) {
    var d = (offset % period) - period;
    var i = 0;
    while (d < m.length) {
      final len = dash[i % dash.length];
      if (i.isEven && d + len > 0) out.addPath(m.extractPath(math.max(d, 0), math.min(d + len, m.length)), Offset.zero);
      d += len;
      i++;
    }
  }
  return out;
}

void circle(Canvas c, double x, double y, double r, Color color, {double opacity = 1, double blur = 0, Color? stroke, double strokeWidth = 1}) {
  if (opacity <= 0.001) return;
  final p = Paint()..color = _a(color, opacity);
  if (blur > 0) p.maskFilter = MaskFilter.blur(BlurStyle.normal, blur);
  c.drawCircle(Offset(x, y), r, p);
  if (stroke != null) {
    c.drawCircle(Offset(x, y), r, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..color = _a(stroke, opacity));
  }
}

void rect(Canvas c, double x, double y, double w, double h, {Color? color, List<Color>? grad, bool horizontal = false, double r = 0, Color? stroke, double opacity = 1, double blur = 0}) {
  if (opacity <= 0.001) return;
  final rr = RRect.fromRectAndRadius(Rect.fromLTWH(x, y, w, h), Radius.circular(r));
  final p = Paint();
  if (grad != null) {
    p.shader = LinearGradient(
      begin: horizontal ? Alignment.centerLeft : Alignment.topCenter,
      end: horizontal ? Alignment.centerRight : Alignment.bottomCenter,
      colors: [for (final g in grad) _a(g, opacity)],
    ).createShader(rr.outerRect);
  } else {
    p.color = _a(color!, opacity);
  }
  if (blur > 0) p.maskFilter = MaskFilter.blur(BlurStyle.normal, blur);
  c.drawRRect(rr, p);
  if (stroke != null) {
    c.drawRRect(rr, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = _a(stroke, opacity));
  }
}

/// Small rounded label pill (the web's cue badges), [y] is its top.
void pill(Canvas c, String text, double x, double y, double w, Color color, {double opacity = 1}) {
  if (opacity <= 0.001) return;
  final cx = x + w / 2;
  final ww = math.max(w, textWidth(text, 12) + 20);
  rect(c, cx - ww / 2, y, ww, 24, color: color, r: 12, opacity: opacity);
  label(c, text, cx, y + 16, size: 12, color: const Color(0xFF0A0F16), weight: FontWeight.w700, family: 'BarlowCondensed', opacity: opacity);
}

/// Text anchored like SVG text-anchor (start / middle / end) with [y] as the baseline.
void label(Canvas c, String text, double x, double y, {double size = 11, Color color = const Color(0xFF93A3B5), FontWeight weight = FontWeight.w500, TextAlign align = TextAlign.center, String family = 'Barlow', double opacity = 1, double rotate = 0}) {
  if (opacity <= 0.001 || text.isEmpty) return;
  if (rotate != 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rotate * math.pi / 180);
    label(c, text, 0, 0, size: size, color: color, weight: weight, align: align, family: family, opacity: opacity);
    c.restore();
    return;
  }
  final tp = TextPainter(
    text: TextSpan(text: text, style: TextStyle(fontSize: size, color: _a(color, opacity), fontWeight: weight, fontFamily: family)),
    textDirection: TextDirection.ltr,
  )..layout();
  final dx = switch (align) { TextAlign.center => -tp.width / 2, TextAlign.right || TextAlign.end => -tp.width, _ => 0.0 };
  tp.paint(c, Offset(x + dx, y - tp.computeDistanceToActualBaseline(TextBaseline.alphabetic)));
}

double textWidth(String text, double size, {FontWeight weight = FontWeight.w700, String family = 'BarlowCondensed'}) {
  final tp = TextPainter(text: TextSpan(text: text, style: TextStyle(fontSize: size, fontWeight: weight, fontFamily: family)), textDirection: TextDirection.ltr)..layout();
  return tp.width;
}

/// Yellow lens: a magnified close-up with a pulsing ring and a tag pill, drawn by [content] inside the circle.
void lens(Canvas c, {required double cx, required double cy, required double r, required double opacity, required double scale, required double ringT, required String tag, required void Function(Canvas) content, double tagY = 0, Offset? tagAt, bool ring = true}) {
  if (opacity <= 0.001) return;
  c.saveLayer(null, Paint()..color = Color.fromRGBO(0, 0, 0, opacity));
  c.translate(cx, cy);
  c.scale(scale);
  c.translate(-cx, -cy);
  circle(c, cx, cy, r, const Color(0xFF0A0F16));
  c.save();
  c.clipPath(Path()..addOval(Rect.fromCircle(center: Offset(cx, cy), radius: r)));
  content(c);
  c.restore();
  c.drawCircle(Offset(cx, cy), r, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2.5
    ..color = amber);
  final rs = 1 + 0.25 * ringT;
  if (ring) c.drawCircle(Offset(cx, cy), r * rs, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = 2
    ..color = amber.withValues(alpha: 0.8 * (1 - ringT)));
  final w = math.max(68.0, textWidth(tag, 13) + 24);
  final ty = tagAt != null ? tagAt.dy - 11 : (tagY == 0 ? cy + r + 10 : tagY);
  final tx = tagAt?.dx ?? cx;
  rect(c, tx - w / 2, ty, w, 22, color: amber, r: 11);
  label(c, tag, tx, ty + 15.5, size: 13, color: const Color(0xFF0A0F16), weight: FontWeight.w700, family: 'BarlowCondensed');
  c.restore();
}

// ---- shared palette ----------------------------------------------------------------------------

const steel = [Color(0xFF56677D), Color(0xFF3A4859), Color(0xFF263241)];
const steelH = [Color(0xFF2B3747), Color(0xFF4A5A6E), Color(0xFF2B3747)];
const hot = [Color(0xFFFF6A1A), Color(0xFFFFB020), Color(0xFFFFE27A)];
const cold = [Color(0xFF8FB3D1), Color(0xFFF7782A)];
const edge = Color(0xFF6B7C92);
const amber = Color(0xFFFBBF24);
const ink = Color(0xFF070B10);

/// Rotates about ([ox], [oy]) and runs [draw]; used for CSS transforms with a transform-origin.
void around(Canvas c, double ox, double oy, void Function() draw, {double rotateDeg = 0, double sx = 1, double sy = 1, double dx = 0, double dy = 0}) {
  c.save();
  c.translate(ox + dx, oy + dy);
  if (rotateDeg != 0) c.rotate(rotateDeg * math.pi / 180);
  if (sx != 1 || sy != 1) c.scale(sx, sy);
  c.translate(-ox, -oy);
  draw();
  c.restore();
}

/// Draws an arc of a circle centred on the origin, angles in degrees clockwise from +x (screen coordinates).
void arcDeg(Canvas c, double r, double startDeg, double sweepDeg, Color col, double width, {double drawn = 1, StrokeCap cap = StrokeCap.butt, double opacity = 1}) {
  if (drawn <= 0 || opacity <= 0) return;
  c.drawArc(Rect.fromCircle(center: Offset.zero, radius: r), startDeg * math.pi / 180, sweepDeg * drawn * math.pi / 180, false, Paint()
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = cap
    ..color = col.withValues(alpha: col.a * opacity));
}
