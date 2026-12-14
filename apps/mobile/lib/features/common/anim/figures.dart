import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../motion.dart';
import 'market_art.dart';
import 'scene.dart';

/// A looping drawing in its own rounded dark panel, sized to [viewBox] and fitted to the width.
class FigurePanel extends StatefulWidget {
  const FigurePanel({super.key, required this.viewBox, required this.painter, this.period = 30, this.caption});
  final Rect viewBox;
  final void Function(Canvas c, double sec) painter;
  final double period;
  final String? caption;

  @override
  State<FigurePanel> createState() => _FigurePanelState();
}

class _FigurePanelState extends State<FigurePanel> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: Duration(milliseconds: (widget.period * 1000).round()));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (teachingMotionOff(context)) {
      _c.stop();
    } else if (!_c.isAnimating) {
      _c.repeat();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final vb = widget.viewBox;
    return Container(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white12),
        gradient: const RadialGradient(colors: [Color(0xFF132033), Color(0xFF0A0F16)], radius: 1.1, center: Alignment(0, -0.1)),
      ),
      padding: const EdgeInsets.all(12),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        AspectRatio(
          aspectRatio: vb.width / vb.height,
          child: AnimatedBuilder(
            animation: _c,
            builder: (_, __) => CustomPaint(painter: _FigurePainter(vb, widget.painter, _c.value * widget.period)),
          ),
        ),
        if (widget.caption != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 4, 4, 0),
            child: Text(widget.caption!, style: const TextStyle(fontSize: 13, color: Colors.white60, height: 1.4)),
          ),
      ]),
    );
  }
}

class _FigurePainter extends CustomPainter {
  _FigurePainter(this.vb, this.draw, this.sec);
  final Rect vb;
  final void Function(Canvas c, double sec) draw;
  final double sec;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / vb.width);
    canvas.translate(-vb.left, -vb.top);
    draw(canvas, sec);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_FigurePainter old) => old.sec != sec;
}

// ---- additive effect compass (web additives/EffectCompass) -------------------------------------

const _trendColor = {'up': Color(0xFF8FB3D1), 'down': Color(0xFFFF9A62), 'mixed': Color(0xFFF5B544), 'little': Color(0xFF5B6B80)};

/// One spoke per property area around the base polymer: arrows out when the area tends to rise, in when it
/// tends to fall, both ways when it depends, a dot when it barely changes. Directions only.
class EffectCompass extends StatelessWidget {
  const EffectCompass({super.key, required this.effects, required this.center, required this.title, this.subtitle});

  /// The additive's name, drawn inside the figure so a screenshot of it stands alone.
  final String title;
  final String? subtitle;

  /// (area name, trend key, trend name)
  final List<(String, String, String)> effects;
  final String center;

  @override
  Widget build(BuildContext context) => FigurePanel(
        viewBox: const Rect.fromLTWH(0, -40, 520, 420),
        period: 2.4 * 10,
        painter: (c, sec) {
          const cx = 260.0, cy = 190.0, r0 = 48.0, r1 = 104.0;
          label(c, title, 14, -12, size: 24, weight: FontWeight.w700, color: hex(0xE8EEF5), family: 'BarlowCondensed', align: TextAlign.left);
          if (subtitle != null) label(c, subtitle!, 14, 10, size: 15, color: hex(0x93A3B5), align: TextAlign.left);
          sc(c, cx, cy, r1 + 14, stroke: Colors.white.withValues(alpha: .06));
          final core = Path()..addOval(Rect.fromCircle(center: const Offset(cx, cy), radius: r0 + 26));
          c.drawPath(core, Paint()..shader = RadialGradient(colors: [hex(0x22D3EE, .35), hex(0x22D3EE, 0)]).createShader(core.getBounds()));
          sc(c, cx, cy, r0, fill: hex(0x0E1C2E), stroke: hex(0x22D3EE, .5));
          label(c, center, cx, cy + 5, size: 15, weight: FontWeight.w700, color: hex(0xE8EEF5), family: 'BarlowCondensed');
          final n = effects.length;
          for (final (i, (name, trend, trendName)) in effects.indexed) {
            final a = -math.pi / 2 + 2 * math.pi * i / n;
            final ux = math.cos(a), uy = math.sin(a);
            Offset p(double r) => Offset(cx + ux * r, cy + uy * r);
            final p0 = p(r0 + 8), p1 = p(r1), l = p(r1 + 26);
            final col = _trendColor[trend] ?? _trendColor['little']!;
            String head(Offset at, int dir) {
              final bx = at.dx - ux * 10 * dir, by = at.dy - uy * 10 * dir;
              return 'M${at.dx} ${at.dy}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z';
            }

            c.drawLine(p0, p1, Paint()
              ..color = Colors.white.withValues(alpha: .08)
              ..strokeWidth = 8
              ..strokeCap = StrokeCap.round);
            if (trend == 'little') {
              sc(c, (p0.dx + p1.dx) / 2, (p0.dy + p1.dy) / 2, 4, fill: col);
            } else {
              final op = .75 + .25 * pulse(sec, 2.4, delay: i * .15);
              c.drawLine(p0, p1, Paint()
                ..color = col.withValues(alpha: op)
                ..strokeWidth = 3
                ..strokeCap = StrokeCap.round);
              if (trend == 'up' || trend == 'mixed') sp(c, head(p1, 1), fill: col, op: op);
              if (trend == 'down' || trend == 'mixed') sp(c, head(p0, -1), fill: col, op: op);
            }
            final align = ux.abs() < .25 ? TextAlign.center : ux > 0 ? TextAlign.left : TextAlign.right;
            // long names go on two lines so they fit a phone-width drawing
            final lines = _split(name);
            final top = l.dy - 4 - (lines.length - 1) * 19;
            for (final (k, line) in lines.indexed) {
              label(c, line, l.dx, top + k * 19, size: 17, weight: FontWeight.w600, color: hex(0xE8EEF5), align: align);
            }
            label(c, trendName, l.dx, l.dy + 15, size: 15, color: col, align: align);
          }
        },
      );
}

List<String> _split(String t) {
  if (t.length <= 12 || !t.contains(' ')) return [t];
  final mid = t.length ~/ 2;
  var best = -1;
  for (var i = 0; i < t.length; i++) {
    if (t[i] == ' ' && (best < 0 || (i - mid).abs() < (best - mid).abs())) best = i;
  }
  return [t.substring(0, best), t.substring(best + 1)];
}

// ---- recycle loop (web recycling/RecycleLoop) --------------------------------------------------

/// Pellets, part, use, collection, reprocessing, back to pellets; the marker warms each lap (heat history).
class RecycleLoop extends StatelessWidget {
  const RecycleLoop({super.key, required this.center, required this.stations, required this.note});
  final String center;
  final List<String> stations;
  final String note;

  static void _icon(Canvas c, int i) {
    switch (i) {
      case 0:
        for (final (x, y) in const [(-6.0, -3.0), (4.0, -5.0), (-2.0, 5.0), (7.0, 4.0)]) {
          se(c, x, y, 4.5, 3.2, hex(0x22D3EE));
        }
      case 1:
        sp(c, 'M-5 10v-11q0-4 3-6v-4h4v4q3 2 3 6v11z', fill: hex(0x5B9BFF));
      case 2:
        sp(c, 'M-8-4h16l-2 12h-12z M8-1h3q2 3-1 5h-2', stroke: hex(0xE8EEF5), sw: 2, join: StrokeJoin.round);
      case 3:
        sp(c, 'M-8-4h16l-2 14h-12z', fill: hex(0x34D399));
        sp(c, 'M-10-7h20', stroke: hex(0x34D399), sw: 2.5);
        sp(c, 'M-3-1v8M3-1v8', stroke: hex(0x0A0F16), sw: 1.5);
      default:
        sr(c, -10, -6, 20, 12, rx: 3, fill: hex(0x8FA3BA));
        sp(c, 'M-6-6l4 12M0-6l4 12M6-6l2 6', stroke: hex(0x1B2430), sw: 1.5);
        sc(c, 12, 0, 2.5, fill: hex(0xFF8A2A));
    }
  }

  @override
  Widget build(BuildContext context) => FigurePanel(
        viewBox: const Rect.fromLTWH(-60, 0, 540, 330),
        period: 30,
        caption: note,
        painter: (c, sec) {
          const cx = 210.0, cy = 170.0, r = 112.0;
          sc(c, cx, cy, r, stroke: Colors.white.withValues(alpha: .07), sw: 16);
          final ring = Path()..addOval(Rect.fromCircle(center: const Offset(cx, cy), radius: r));
          // the web rotates the dashed circle by -90°, so its dashes start at the top
          rotated(c, -90, cx, cy, () {
            c.drawPath(dashPath(ring, const [10, 8], offset: 36 * loop(sec, 3)), Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = 3
              ..shader = const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [Color(0xFFF7782A), Color(0xFF8FB3D1)]).createShader(ring.getBounds()));
          });
          final heat = kf(loop(sec, 30) * 100, const [(0, 0), (33, 1), (66, 2), (100, 3)], linear: true);
          const temps = [Color(0xFFF7782A), Color(0xFFA3E635), Color(0xFFFBBF24), Color(0xFFFB923C)];
          final hi = heat.floor().clamp(0, 2);
          final dotCol = Color.lerp(temps[hi], temps[hi + 1], heat - hi)!;
          rotated(c, 360 * loop(sec, 10), cx, cy, () {
            sc(c, cx, cy - r, 9, fill: dotCol);
            sc(c, cx, cy - r, 15, stroke: hex(0x22D3EE, .35));
          });
          sc(c, cx, cy, 46, fill: hex(0x0E1C2E), stroke: hex(0x22D3EE, .45));
          label(c, center, cx, cy + 8, size: 24, weight: FontWeight.w700, color: hex(0xE8EEF5), family: 'BarlowCondensed');
          for (final (i, s) in stations.indexed) {
            final a = -math.pi / 2 + 2 * math.pi * i / 5;
            final x = cx + r * math.cos(a), y = cy + r * math.sin(a), cos = math.cos(a);
            final mid = cos.abs() < .3;
            final lx = x + (mid ? 0 : cos > 0 ? 26 : -26);
            final ly = mid ? (y < cy ? y - 30 : y + 40) : y + 5;
            sc(c, x, y, 21, fill: hex(0x0A0F16), stroke: hex(0x263244), sw: 2);
            shifted(c, x, y, () => _icon(c, i));
            label(c, s, lx, ly, size: 18, weight: FontWeight.w600, color: hex(0xC9D3DF), align: mid ? TextAlign.center : cos > 0 ? TextAlign.left : TextAlign.right);
          }
        },
      );
}
