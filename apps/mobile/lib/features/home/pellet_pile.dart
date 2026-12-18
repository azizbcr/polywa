import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';

/// The home hero's brand word "polywa." with a heap of plastic pellets (granül) in
/// front of its lower half: orange, natural and black, the form plastic arrives in.
/// Same seeded heap as the web (components/home/PelletPile.tsx); the upper pellets
/// drop in once when the screen opens. Purely decorative.
class PelletWordmark extends StatefulWidget {
  const PelletWordmark({super.key});

  @override
  State<PelletWordmark> createState() => _PelletWordmarkState();
}

class _PelletWordmarkState extends State<PelletWordmark> with SingleTickerProviderStateMixin {
  late final AnimationController _drop = AnimationController(vsync: this, duration: const Duration(milliseconds: 1600))..forward();

  @override
  void dispose() {
    _drop.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final fg = Theme.of(context).colorScheme.onSurface;
    return ExcludeSemantics(
      child: LayoutBuilder(builder: (context, box) {
        final w = box.maxWidth;
        final h = w * 0.46;
        return SizedBox(
          height: h,
          child: ClipRect(
            child: Stack(clipBehavior: Clip.none, children: [
              Positioned(
                left: 0,
                right: 0,
                bottom: h * 0.22,
                child: Text.rich(
                  const TextSpan(text: 'polywa', children: [TextSpan(text: '.', style: TextStyle(color: BrandColors.teal))]),
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  style: TextStyle(fontFamily: AppFonts.display, fontWeight: FontWeight.w700, fontSize: w * 0.31, height: 0.75, letterSpacing: -w * 0.009, color: fg),
                ),
              ),
              Positioned.fill(child: CustomPaint(painter: _PilePainter(_drop))),
            ]),
          ),
        );
      }),
    );
  }
}

class _Pellet {
  const _Pellet(this.x, this.y, this.rx, this.ry, this.rot, this.kind, this.drop);
  final double x, y, rx, ry, rot;
  final int kind;
  final int drop; // ms delay before it falls in, or -1 if it sits still
}

const double _vw = 1440, _vh = 240;

// [light, dark] per pellet kind, same as the web.
const _kinds = [
  [Color(0xFFFF9A52), Color(0xFFB94207)],
  [Color(0xFFFBF8F1), Color(0xFFB9B1A2)],
  [Color(0xFF3A3F46), Color(0xFF0B0C0E)],
  [Color(0xFFF7782A), Color(0xFF8F3305)],
];

final List<_Pellet> _pellets = () {
  var s = 7;
  double r() => (s = (s * 16807) % 2147483647) / 2147483647;
  double sq(double v) => v * v;
  final out = <_Pellet>[];
  for (var i = 0; i < 1100; i++) {
    final x = r();
    final peak = math.max(math.exp(-sq((x - 0.64) / 0.24)), 0.55 * math.exp(-sq((x - 0.22) / 0.2)));
    final lift = math.pow(r(), 2.2) * 165 * peak + r() * 14;
    final y = _vh - 12 - lift;
    final size = 11 + r() * 6 * (y / _vh);
    final rot = (r() * 180).roundToDouble();
    final kind = (r() * _kinds.length).floor();
    final drop = lift > 60 ? (r() * 900).round() : -1;
    out.add(_Pellet(x * _vw, y, size * 0.62, size * 0.5, rot, kind, drop));
  }
  out.sort((a, b) => a.y.compareTo(b.y));
  return out;
}();

class _PilePainter extends CustomPainter {
  _PilePainter(this.drop) : super(repaint: drop);
  final Animation<double> drop;

  @override
  void paint(Canvas canvas, Size size) {
    // Same framing as the web on phones: the heap is 2.5x the screen wide, shifted so the
    // higher mound sits right of centre, and sunk a little below the bottom edge.
    final scale = size.width * 2.5 / _vw;
    final x0 = -size.width * 0.9;
    final y0 = size.height + 32 - _vh * scale;
    final ms = drop.value * 1600;
    final shadow = Paint()..color = const Color(0x33000000);
    for (final p in _pellets) {
      final cx = x0 + p.x * scale;
      if (cx < -30 || cx > size.width + 30) continue;
      var dy = 0.0;
      var alpha = 1.0;
      if (p.drop >= 0) {
        final t = ((ms - p.drop) / 700).clamp(0.0, 1.0);
        if (t == 0) continue;
        dy = -160 * scale * (1 - Curves.easeIn.transform(t));
        alpha = (t / 0.6).clamp(0.0, 1.0);
      }
      final cy = y0 + p.y * scale + dy;
      final rx = p.rx * scale, ry = p.ry * scale;
      canvas.save();
      canvas.translate(cx, cy);
      canvas.drawOval(Rect.fromCenter(center: Offset(0, ry * 0.5), width: rx * 2, height: ry * 1.6), shadow..color = Color.fromRGBO(0, 0, 0, 0.2 * alpha));
      canvas.rotate(p.rot * math.pi / 180);
      final rect = Rect.fromCenter(center: Offset.zero, width: rx * 2, height: ry * 2);
      final k = _kinds[p.kind];
      final paint = Paint()
        ..shader = RadialGradient(
          radius: 0.6,
          focal: const Alignment(-0.28, -0.4),
          colors: [Colors.white.withValues(alpha: 0.85 * alpha), k[0].withValues(alpha: alpha), k[0].withValues(alpha: alpha), k[1].withValues(alpha: alpha)],
          stops: const [0, 0.16, 0.72, 1],
        ).createShader(rect);
      canvas.drawOval(rect, paint);
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_PilePainter old) => false;
}
