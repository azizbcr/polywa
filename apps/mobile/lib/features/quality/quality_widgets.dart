import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';

/// Shared colours for the quality widgets (same meaning as on the web).
class QColors {
  QColors(BuildContext context) : dark = Theme.of(context).brightness == Brightness.dark;
  final bool dark;
  Color get good => dark ? DarkColors.success : LightColors.success;
  Color get warn => dark ? DarkColors.warning : LightColors.warning;
  Color get bad => dark ? DarkColors.danger : LightColors.danger;
  Color get primary => dark ? DarkColors.primary : LightColors.primary;
  Color get accent => dark ? DarkColors.accent : LightColors.accent;
  Color get muted => dark ? DarkColors.textMuted : LightColors.textMuted;
  Color get border => dark ? DarkColors.border : LightColors.border;
  Color get surface => dark ? DarkColors.surface : LightColors.surface;
  Color get surfaceMuted => dark ? DarkColors.surfaceMuted : LightColors.surfaceMuted;
  Color get text => dark ? DarkColors.text : LightColors.text;
  Color status(String s) => switch (s) { 'root' => bad, 'contributor' => warn, _ => muted };
}

/// Rounded panel used around every interactive figure.
class QPanel extends StatelessWidget {
  const QPanel({super.key, required this.child, this.title, this.lead, this.padding = const EdgeInsets.all(Space.s4)});
  final Widget child;
  final String? title;
  final String? lead;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final q = QColors(context);
    final theme = Theme.of(context);
    return Container(
      margin: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
      padding: padding,
      decoration: BoxDecoration(color: q.surface, border: Border.all(color: q.border), borderRadius: BorderRadius.circular(Radii.lg)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (title != null) Text(title!, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
        if (lead != null) ...[const SizedBox(height: 4), Text(lead!, style: theme.textTheme.bodySmall?.copyWith(color: q.muted))],
        if (title != null || lead != null) const SizedBox(height: Space.s3),
        child,
      ]),
    );
  }
}

/// A content table: horizontally scrollable, header row tinted, rows fade in once.
class QTableView extends StatefulWidget {
  const QTableView(this.table, {super.key, required this.locale, this.showCaption = true});
  final QTable table;
  final String locale;
  final bool showCaption;

  @override
  State<QTableView> createState() => _QTableViewState();
}

class _QTableViewState extends State<QTableView> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 700))..forward();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final q = QColors(context);
    final theme = Theme.of(context);
    final head = widget.table.head.of(widget.locale);
    final rows = widget.table.rows(widget.locale);
    final wide = head.length > 2;
    final colW = head.length <= 2 ? null : (head.length >= 5 ? 150.0 : 170.0);
    Widget cell(String t, {bool header = false, bool first = false, double? w}) => Container(
          width: w,
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
          child: Text(t,
              style: header
                  ? theme.textTheme.labelMedium?.copyWith(fontWeight: FontWeight.w700, color: q.accent)
                  : theme.textTheme.bodySmall?.copyWith(fontSize: 13.5, height: 1.35, fontWeight: first ? FontWeight.w600 : null, color: q.text)),
        );
    Widget row(List<String> r, int i, {bool header = false}) {
      final children = [
        for (var k = 0; k < r.length; k++)
          wide
              ? cell(r[k], header: header, first: k == 0, w: k == 0 ? 120 : colW)
              : Expanded(flex: k == 0 ? 2 : 3, child: cell(r[k], header: header, first: k == 0)),
      ];
      final body = Container(
        decoration: BoxDecoration(
          color: header ? q.accent.withValues(alpha: 0.10) : (i.isOdd ? q.surfaceMuted.withValues(alpha: 0.45) : null),
          border: Border(bottom: BorderSide(color: q.border)),
        ),
        child: IntrinsicHeight(child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: children)),
      );
      if (header) return body;
      final start = (i * 0.08).clamp(0.0, 0.6);
      final anim = CurvedAnimation(parent: _c, curve: Interval(start, (start + 0.4).clamp(0.0, 1.0), curve: Curves.easeOut));
      return FadeTransition(opacity: anim, child: body);
    }

    final table = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      row(head, -1, header: true),
      for (var i = 0; i < rows.length; i++) row(rows[i], i),
    ]);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      if (widget.showCaption) ...[
        Text(widget.table.caption.of(widget.locale), style: theme.textTheme.bodySmall?.copyWith(color: q.muted, fontStyle: FontStyle.italic)),
        const SizedBox(height: Space.s2),
      ],
      ClipRRect(
        borderRadius: BorderRadius.circular(Radii.md),
        child: DecoratedBox(
          decoration: BoxDecoration(border: Border.all(color: q.border), borderRadius: BorderRadius.circular(Radii.md)),
          child: wide ? SingleChildScrollView(scrollDirection: Axis.horizontal, child: table) : table,
        ),
      ),
    ]);
  }
}

/// PDCA wheel: the active quarter cycles and a wedge ("standard") stops it rolling back.
class PdcaWheel extends StatefulWidget {
  const PdcaWheel({super.key, this.size = 200});
  final double size;

  @override
  State<PdcaWheel> createState() => _PdcaWheelState();
}

class _PdcaWheelState extends State<PdcaWheel> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(seconds: 8))..repeat();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final labels = [s('quality.pdca.plan'), s('quality.pdca.do'), s('quality.pdca.check'), s('quality.pdca.act')];
    return Column(mainAxisSize: MainAxisSize.min, children: [
      SizedBox(
        width: widget.size,
        height: widget.size,
        child: AnimatedBuilder(
          animation: _c,
          builder: (_, __) => CustomPaint(painter: _PdcaPainter(_c.value, labels, q, s('quality.pdca.wedge'))),
        ),
      ),
      const SizedBox(height: 6),
      Text(s('quality.pdca.caption'), textAlign: TextAlign.center, style: Theme.of(context).textTheme.bodySmall?.copyWith(color: q.muted)),
    ]);
  }
}

class _PdcaPainter extends CustomPainter {
  _PdcaPainter(this.t, this.labels, this.q, this.wedge);
  final double t;
  final List<String> labels;
  final QColors q;
  final String wedge;

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2 - 8);
    final r = size.width * 0.38;
    final active = (t * 4).floor() % 4;
    final colors = [q.primary, BrandColors.teal, q.warn, q.good];
    // Slope + wedge.
    final ground = Paint()..color = q.border..strokeWidth = 2;
    final y0 = c.dy + r + 2;
    canvas.drawLine(Offset(0, y0 + 18), Offset(size.width, y0 - 10), ground);
    final wx = c.dx - r * 0.7;
    final wy = y0 + 18 - (wx / size.width) * 28;
    final wp = Path()
      ..moveTo(wx - 18, wy + 1)
      ..lineTo(wx + 8, wy - 2)
      ..lineTo(wx + 8, wy - 22)
      ..close();
    canvas.drawPath(wp, Paint()..color = q.accent.withValues(alpha: 0.85));
    final tp = TextPainter(text: TextSpan(text: wedge, style: TextStyle(color: q.muted, fontSize: 10.5, fontWeight: FontWeight.w600)), textDirection: TextDirection.ltr)..layout();
    tp.paint(canvas, Offset(wx - tp.width - 18, wy - 16));
    // Quarters (rotate slowly).
    final spin = t * 2 * math.pi * 0.25;
    for (var i = 0; i < 4; i++) {
      final start = -math.pi / 2 + i * math.pi / 2 + spin * 0;
      final on = i == active;
      final paint = Paint()..color = colors[i].withValues(alpha: on ? 0.9 : 0.22);
      canvas.drawArc(Rect.fromCircle(center: c, radius: on ? r + 4 : r), start + 0.03, math.pi / 2 - 0.06, true, paint);
      final mid = start + math.pi / 4;
      final lp = TextPainter(
        text: TextSpan(text: labels[i], style: TextStyle(color: on ? Colors.white : q.text, fontSize: 12.5, fontWeight: FontWeight.w700)),
        textDirection: TextDirection.ltr,
        textAlign: TextAlign.center,
      )..layout(maxWidth: r * 0.9);
      final p = c + Offset(math.cos(mid), math.sin(mid)) * r * 0.58;
      lp.paint(canvas, p - Offset(lp.width / 2, lp.height / 2));
    }
    // Rotating ring with arrow head.
    final ring = Paint()
      ..color = q.accent
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5;
    final a0 = spin * 4;
    canvas.drawArc(Rect.fromCircle(center: c, radius: r + 12), a0, math.pi * 1.6, false, ring);
    final tip = c + Offset(math.cos(a0 + math.pi * 1.6), math.sin(a0 + math.pi * 1.6)) * (r + 12);
    canvas.drawCircle(tip, 4, Paint()..color = q.accent);
    canvas.drawCircle(c, r * 0.16, Paint()..color = q.surface);
  }

  @override
  bool shouldRepaint(_PdcaPainter old) => old.t != t;
}

double _phi(double z) {
  // Abramowitz–Stegun approximation of the normal CDF.
  final t = 1 / (1 + 0.2316419 * z.abs());
  final d = 0.3989423 * math.exp(-z * z / 2);
  final p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/// Cp/Cpk simulator (arbitrary units; LSL 0, USL 12, target 6). Thresholds as on the web (PPAP manual).
class CpkExplorer extends StatefulWidget {
  const CpkExplorer({super.key});
  @override
  State<CpkExplorer> createState() => _CpkExplorerState();
}

class _CpkExplorerState extends State<CpkExplorer> {
  double mean = 7.4;
  double sigma = 1.4;
  static const lsl = 0.0, usl = 12.0, target = 6.0;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final cp = (usl - lsl) / (6 * sigma);
    final cpk = math.min(usl - mean, mean - lsl) / (3 * sigma);
    final ppm = ((1 - _phi((usl - mean) / sigma)) + _phi((lsl - mean) / sigma)) * 1e6;
    final tone = cpk >= 1.67 ? q.good : cpk >= 1.33 ? q.warn : q.bad;
    final verdict = cpk >= 1.67 ? s('quality.cpk.verdictGood') : cpk >= 1.33 ? s('quality.cpk.verdictMid') : s('quality.cpk.verdictBad');
    String ppmText(double v) => v < 1 ? '<1 ppm' : v >= 10000 ? '${(v / 10000).toStringAsFixed(1)} %' : '${v.round()} ppm';
    Widget stat(String k, String v, Color c) => Expanded(
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
            decoration: BoxDecoration(color: c.withValues(alpha: 0.10), borderRadius: BorderRadius.circular(Radii.md), border: Border.all(color: c.withValues(alpha: 0.35))),
            child: Column(children: [
              Text(k, style: theme.textTheme.labelSmall?.copyWith(color: q.muted)),
              const SizedBox(height: 2),
              Text(v, style: TextStyle(fontFamily: 'monospace', fontSize: 18, fontWeight: FontWeight.w700, color: c)),
            ]),
          ),
        );
    return QPanel(
      title: s('quality.cpk.title'),
      lead: s('quality.cpk.lead'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        AspectRatio(
          aspectRatio: 1.9,
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: mean),
            duration: const Duration(milliseconds: 250),
            builder: (_, m, __) => TweenAnimationBuilder<double>(
              tween: Tween(end: sigma),
              duration: const Duration(milliseconds: 250),
              builder: (_, sg, __) => CustomPaint(painter: _BellPainter(m, sg, q, tone, s('quality.cpk.lsl'), s('quality.cpk.usl'), s('quality.cpk.target'))),
            ),
          ),
        ),
        const SizedBox(height: Space.s3),
        Row(children: [
          stat('Cp', cp.toStringAsFixed(2), q.primary),
          const SizedBox(width: 8),
          stat('Cpk', cpk.toStringAsFixed(2), tone),
          const SizedBox(width: 8),
          stat(s('quality.cpk.outside'), ppmText(ppm), q.muted),
        ]),
        const SizedBox(height: Space.s2),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 250),
          child: Text(verdict, key: ValueKey(verdict), style: TextStyle(color: tone, fontWeight: FontWeight.w700)),
        ),
        const SizedBox(height: Space.s2),
        Text('${s('quality.cpk.mean')}: ${mean.toStringAsFixed(1)}', style: theme.textTheme.labelMedium),
        Slider(value: mean, min: 2, max: 10, divisions: 80, onChanged: (v) => setState(() => mean = v)),
        Text('${s('quality.cpk.sigma')}: ${sigma.toStringAsFixed(2)}', style: theme.textTheme.labelMedium),
        Slider(value: sigma, min: 0.5, max: 2.6, divisions: 42, onChanged: (v) => setState(() => sigma = v)),
        Row(children: [
          OutlinedButton.icon(onPressed: () => setState(() => mean = target), icon: const Icon(Icons.center_focus_strong, size: 18), label: Text(s('quality.cpk.centre'))),
        ]),
        const SizedBox(height: Space.s2),
        Text(s('quality.cpk.note'), style: theme.textTheme.bodySmall?.copyWith(color: q.muted)),
      ]),
    );
  }
}

class _BellPainter extends CustomPainter {
  _BellPainter(this.mean, this.sigma, this.q, this.tone, this.lslL, this.uslL, this.targetL);
  final double mean, sigma;
  final QColors q;
  final Color tone;
  final String lslL, uslL, targetL;

  @override
  void paint(Canvas canvas, Size size) {
    const lo = -3.0, hi = 15.0;
    final w = size.width, h = size.height - 18;
    double x(double v) => (v - lo) / (hi - lo) * w;
    final peak = 1 / (0.5 * math.sqrt(2 * math.pi));
    double y(double v) {
      final d = math.exp(-0.5 * math.pow((v - mean) / sigma, 2)) / (sigma * math.sqrt(2 * math.pi));
      return h - d / peak * (h - 8);
    }

    // Spec band.
    canvas.drawRect(Rect.fromLTRB(x(0), 0, x(12), h), Paint()..color = q.good.withValues(alpha: 0.06));
    final curve = Path()..moveTo(x(lo), h);
    final out = Path();
    for (var i = 0; i <= 240; i++) {
      final v = lo + (hi - lo) * i / 240;
      curve.lineTo(x(v), y(v));
    }
    curve
      ..lineTo(x(hi), h)
      ..close();
    canvas.drawPath(curve, Paint()..color = tone.withValues(alpha: 0.22));
    // Tails outside spec in red.
    for (final range in [(lo, 0.0), (12.0, hi)]) {
      out.reset();
      out.moveTo(x(range.$1), h);
      for (var i = 0; i <= 60; i++) {
        final v = range.$1 + (range.$2 - range.$1) * i / 60;
        out.lineTo(x(v), y(v));
      }
      out
        ..lineTo(x(range.$2), h)
        ..close();
      canvas.drawPath(out, Paint()..color = q.bad.withValues(alpha: 0.55));
    }
    final line = Path();
    for (var i = 0; i <= 240; i++) {
      final v = lo + (hi - lo) * i / 240;
      i == 0 ? line.moveTo(x(v), y(v)) : line.lineTo(x(v), y(v));
    }
    canvas.drawPath(line, Paint()
      ..color = tone
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.2);
    canvas.drawLine(Offset(0, h), Offset(w, h), Paint()..color = q.border);
    void mark(double v, String label, Color c, {bool dashed = false}) {
      final p = Paint()
        ..color = c
        ..strokeWidth = 1.6;
      if (dashed) {
        for (double yy = 0; yy < h; yy += 7) {
          canvas.drawLine(Offset(x(v), yy), Offset(x(v), math.min(yy + 4, h)), p);
        }
      } else {
        canvas.drawLine(Offset(x(v), 0), Offset(x(v), h), p);
      }
      final tp = TextPainter(text: TextSpan(text: label, style: TextStyle(color: c, fontSize: 11.5, fontWeight: FontWeight.w700)), textDirection: TextDirection.ltr)..layout();
      tp.paint(canvas, Offset((x(v) - tp.width / 2).clamp(0, w - tp.width), h + 3));
    }

    mark(0, lslL, q.bad);
    mark(12, uslL, q.bad);
    mark(6, targetL, q.muted, dashed: true);
    canvas.drawCircle(Offset(x(mean), h), 4, Paint()..color = tone);
  }

  @override
  bool shouldRepaint(_BellPainter o) => o.mean != mean || o.sigma != sigma || o.tone != tone;
}

/// Control chart: points appear one by one; the out-of-limit point and the run are flagged.
class ControlChartView extends StatefulWidget {
  const ControlChartView({super.key});
  @override
  State<ControlChartView> createState() => _ControlChartViewState();
}

class _ControlChartViewState extends State<ControlChartView> {
  static const data = [
    0.3, -0.6, 0.9, -0.2, 0.5, -1.1, 0.2, 0.8, -0.4, 1.2, -0.7, 0.1, //
    -0.5, -0.9, -0.3, -1.2, -0.6, -0.8, -0.4, -1.0,
    0.6, -0.2, 0.4, 3.6, 0.7, -0.3, 0.2, 0.5, -0.6, 0.1,
  ];
  int shown = 0;
  Timer? _t;

  @override
  void initState() {
    super.initState();
    _play();
  }

  void _play() {
    _t?.cancel();
    setState(() => shown = 0);
    _t = Timer.periodic(const Duration(milliseconds: 260), (t) {
      if (!mounted) return t.cancel();
      setState(() => shown++);
      if (shown >= data.length) t.cancel();
    });
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final status = shown > 23 ? (s('quality.chart.signal'), q.bad) : shown > 19 ? (s('quality.chart.run'), q.warn) : (s('quality.chart.common'), q.good);
    return QPanel(
      title: s('quality.chart.title'),
      lead: s('quality.chart.lead'),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        AspectRatio(
          aspectRatio: 1.7,
          child: CustomPaint(painter: _ChartPainter(data, shown, q, s('quality.chart.ucl'), s('quality.chart.cl'), s('quality.chart.lcl'))),
        ),
        const SizedBox(height: Space.s2),
        AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
          decoration: BoxDecoration(color: status.$2.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(999)),
          child: Text(status.$1, style: TextStyle(color: status.$2, fontWeight: FontWeight.w700, fontSize: 13)),
        ),
        const SizedBox(height: Space.s2),
        Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, spacing: 8, children: [
          TextButton.icon(onPressed: _play, icon: const Icon(Icons.replay, size: 18), label: Text(s('quality.chart.replay'))),
          Text(s('quality.chart.caption'), style: theme.textTheme.bodySmall?.copyWith(color: q.muted)),
        ]),
      ]),
    );
  }
}

class _ChartPainter extends CustomPainter {
  _ChartPainter(this.data, this.shown, this.q, this.ucl, this.cl, this.lcl);
  final List<double> data;
  final int shown;
  final QColors q;
  final String ucl, cl, lcl;

  @override
  void paint(Canvas canvas, Size size) {
    const left = 34.0;
    final w = size.width - left - 6, h = size.height;
    double y(double v) => h / 2 - v / 4.4 * (h / 2);
    double x(int i) => left + i / (data.length - 1) * w;
    // 1σ/2σ zones.
    canvas.drawRect(Rect.fromLTRB(left, y(3), size.width - 6, y(-3)), Paint()..color = q.good.withValues(alpha: 0.05));
    void hline(double v, String label, Color c, {bool dash = false}) {
      final p = Paint()
        ..color = c
        ..strokeWidth = 1.4;
      if (dash) {
        for (var xx = left; xx < size.width - 6; xx += 8) {
          canvas.drawLine(Offset(xx, y(v)), Offset(math.min(xx + 4, size.width - 6), y(v)), p);
        }
      } else {
        canvas.drawLine(Offset(left, y(v)), Offset(size.width - 6, y(v)), p);
      }
      final tp = TextPainter(text: TextSpan(text: label, style: TextStyle(color: c, fontSize: 11, fontWeight: FontWeight.w700)), textDirection: TextDirection.ltr)..layout();
      tp.paint(canvas, Offset(0, y(v) - tp.height / 2));
    }

    hline(3, ucl, q.bad, dash: true);
    hline(0, cl, q.muted);
    hline(-3, lcl, q.bad, dash: true);
    final n = math.min(shown, data.length);
    if (n == 0) return;
    if (n > 19) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(x(12) - 6, y(0) + 2, x(19) + 6, y(-1.5)), const Radius.circular(6)),
        Paint()..color = q.warn.withValues(alpha: 0.16),
      );
    }
    final path = Path()..moveTo(x(0), y(data[0]));
    for (var i = 1; i < n; i++) {
      path.lineTo(x(i), y(data[i]));
    }
    canvas.drawPath(path, Paint()
      ..color = q.primary
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8);
    for (var i = 0; i < n; i++) {
      final out = data[i].abs() > 3;
      final run = i >= 12 && i <= 19 && n > 19;
      final c = out ? q.bad : run ? q.warn : q.primary;
      canvas.drawCircle(Offset(x(i), y(data[i])), out ? 5.5 : 3.6, Paint()..color = c);
      if (out) {
        canvas.drawCircle(Offset(x(i), y(data[i])), 10, Paint()
          ..color = q.bad.withValues(alpha: 0.5)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5);
      }
    }
  }

  @override
  bool shouldRepaint(_ChartPainter o) => o.shown != shown || o.q.dark != q.dark;
}

/// Pareto: sorted bars + cumulative line; tap the first bar to drill down.
class ParetoView extends StatefulWidget {
  const ParetoView(this.data, {super.key, required this.locale});
  final QPareto data;
  final String locale;
  @override
  State<ParetoView> createState() => _ParetoViewState();
}

class _ParetoViewState extends State<ParetoView> {
  bool drilled = false;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final d = widget.data;
    final items = [...(drilled ? d.drill! : d.items)]..sort((a, b) => b.count.compareTo(a.count));
    final total = items.fold<int>(0, (a, b) => a + b.count);
    final title = drilled ? d.drillTitle!.of(widget.locale) : d.title.of(widget.locale);
    var cum = 0;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(title, style: theme.textTheme.bodySmall?.copyWith(color: q.muted, fontStyle: FontStyle.italic)),
      const SizedBox(height: Space.s3),
      for (var i = 0; i < items.length; i++)
        Builder(builder: (_) {
          final it = items[i];
          cum += it.count;
          final share = it.count / items.first.count;
          final cumPct = cum / total * 100;
          final top = i == 0;
          return InkWell(
            onTap: top && !drilled && d.drill != null ? () => setState(() => drilled = true) : null,
            child: Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(children: [
                SizedBox(width: 92, child: Text(it.label.of(widget.locale), style: TextStyle(fontSize: 13, fontWeight: top ? FontWeight.w700 : FontWeight.w500))),
                Expanded(
                  child: LayoutBuilder(
                    builder: (_, c) => Stack(alignment: Alignment.centerLeft, children: [
                      Container(height: 22, decoration: BoxDecoration(color: q.surfaceMuted.withValues(alpha: 0.6), borderRadius: BorderRadius.circular(4))),
                      TweenAnimationBuilder<double>(
                        key: ValueKey('$drilled-$i'),
                        tween: Tween(begin: 0, end: share),
                        duration: Duration(milliseconds: 450 + i * 90),
                        curve: Curves.easeOutCubic,
                        builder: (_, v, __) => Container(
                          width: c.maxWidth * v,
                          height: 22,
                          decoration: BoxDecoration(color: (top ? q.bad : q.primary).withValues(alpha: top ? 0.85 : 0.55), borderRadius: BorderRadius.circular(4)),
                        ),
                      ),
                      Padding(padding: const EdgeInsets.only(left: 6), child: Text('${it.count}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white))),
                    ]),
                  ),
                ),
                SizedBox(width: 50, child: Text('${cumPct.round()} %', textAlign: TextAlign.right, style: TextStyle(fontSize: 12, color: cumPct <= 80.5 ? q.accent : q.muted, fontFamily: 'monospace'))),
              ]),
            ),
          );
        }),
      Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, spacing: 8, children: [
        Text('${s('quality.case.count')} · ${s('quality.case.cumulative')} %', style: theme.textTheme.labelSmall?.copyWith(color: q.muted)),
        if (d.drill != null)
          TextButton.icon(
            onPressed: () => setState(() => drilled = !drilled),
            icon: Icon(drilled ? Icons.arrow_back : Icons.zoom_in, size: 18),
            label: Text(drilled ? s('quality.case.back') : s('quality.case.drill')),
          ),
      ]),
    ]);
  }
}

/// Fishbone (6M): a drawn spine with six bones; tap a bone to list its causes with status + evidence.
class FishboneView extends StatefulWidget {
  const FishboneView(this.data, {super.key, required this.locale});
  final QFishbone data;
  final String locale;
  @override
  State<FishboneView> createState() => _FishboneViewState();
}

class _FishboneViewState extends State<FishboneView> {
  static const order = ['man', 'machine', 'method', 'material', 'measurement', 'environment'];
  String? open;

  @override
  void initState() {
    super.initState();
    open = widget.data.bones.where((b) => b.causes.any((c) => c.status == 'root')).firstOrNull?.cat;
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final bones = {for (final b in widget.data.bones) b.cat: b.causes};
    final cats = [for (final c in order) if (bones.containsKey(c)) c];
    final bone = open == null ? null : bones[open];
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      AspectRatio(
        aspectRatio: 1.6,
        child: LayoutBuilder(builder: (context, c) {
          final w = c.maxWidth, h = c.maxHeight;
          final headW = w * 0.24;
          final spineEnd = w - headW;
          final positions = <String, Offset>{};
          final cols = (cats.length / 2).ceil();
          final chipW = (spineEnd - 4) / cols - 6;
          for (var i = 0; i < cats.length; i++) {
            final topRow = i.isEven;
            final col = i ~/ 2;
            positions[cats[i]] = Offset(4 + col * (chipW + 6), topRow ? 0 : h - 38);
          }
          return Stack(children: [
            Positioned.fill(child: CustomPaint(painter: _FishPainter(cats, positions, open, spineEnd, q, bones, chipW))),
            Positioned(
              right: 0,
              top: h / 2 - 34,
              width: headW - 4,
              height: 68,
              child: Container(
                padding: const EdgeInsets.all(6),
                alignment: Alignment.center,
                decoration: BoxDecoration(color: q.bad.withValues(alpha: 0.12), border: Border.all(color: q.bad.withValues(alpha: 0.6)), borderRadius: BorderRadius.circular(Radii.md)),
                child: Text(widget.data.problem.of(widget.locale), maxLines: 4, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: TextStyle(fontSize: 10.5, height: 1.2, fontWeight: FontWeight.w700, color: q.text)),
              ),
            ),
            for (final cat in cats)
              Positioned(
                left: positions[cat]!.dx,
                top: positions[cat]!.dy,
                width: chipW,
                child: GestureDetector(
                  onTap: () => setState(() => open = cat),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    height: 38,
                    alignment: Alignment.center,
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    decoration: BoxDecoration(
                      color: open == cat ? q.accent.withValues(alpha: 0.22) : q.surfaceMuted,
                      border: Border.all(color: open == cat ? q.accent : q.border),
                      borderRadius: BorderRadius.circular(Radii.md),
                    ),
                    child: FittedBox(
                      fit: BoxFit.scaleDown,
                      child: Row(mainAxisSize: MainAxisSize.min, children: [
                        Text(s('quality.case.cats.$cat').replaceAll(' / ', ' /\n'), softWrap: false, textAlign: TextAlign.center, style: TextStyle(fontSize: 11.5, height: 1.15, fontWeight: FontWeight.w700, color: q.text)),
                        if (bones[cat]!.any((x) => x.status == 'root')) ...[const SizedBox(width: 4), Icon(Icons.circle, size: 7, color: q.bad)],
                      ]),
                    ),
                  ),
                ),
              ),
          ]);
        }),
      ),
      const SizedBox(height: Space.s2),
      if (bone == null)
        Text(s('quality.case.pickBone'), style: theme.textTheme.bodySmall?.copyWith(color: q.muted))
      else
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 250),
          child: Column(key: ValueKey(open), crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('quality.case.cats.$open'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            for (final cause in bone)
              Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  border: Border(left: BorderSide(color: q.status(cause.status), width: 3)),
                  color: q.status(cause.status).withValues(alpha: 0.07),
                  borderRadius: BorderRadius.circular(Radii.sm),
                ),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(s('quality.case.status.${cause.status}'), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: q.status(cause.status))),
                  const SizedBox(height: 2),
                  Text(cause.text.of(widget.locale),
                      style: TextStyle(fontWeight: FontWeight.w600, decoration: cause.status == 'ruled-out' ? TextDecoration.lineThrough : null, color: cause.status == 'ruled-out' ? q.muted : q.text)),
                  const SizedBox(height: 4),
                  Text('${s('quality.case.evidence')}: ${cause.evidence.of(widget.locale)}', style: theme.textTheme.bodySmall?.copyWith(color: q.muted)),
                ]),
              ),
          ]),
        ),
      Wrap(spacing: 12, runSpacing: 4, children: [
        for (final st in ['root', 'contributor', 'ruled-out'])
          Row(mainAxisSize: MainAxisSize.min, children: [
            Container(width: 10, height: 10, decoration: BoxDecoration(color: q.status(st), borderRadius: BorderRadius.circular(2))),
            const SizedBox(width: 4),
            Text(s('quality.case.status.$st'), style: theme.textTheme.labelSmall?.copyWith(color: q.muted)),
          ]),
      ]),
    ]);
  }
}

class _FishPainter extends CustomPainter {
  _FishPainter(this.cats, this.pos, this.open, this.spineEnd, this.q, this.bones, this.chipW);
  final double chipW;
  final List<String> cats;
  final Map<String, Offset> pos;
  final String? open;
  final double spineEnd;
  final QColors q;
  final Map<String, List<QCause>> bones;

  @override
  void paint(Canvas canvas, Size size) {
    final mid = size.height / 2;
    final spine = Paint()
      ..color = q.muted
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(6, mid), Offset(spineEnd, mid), spine);
    final arrow = Path()
      ..moveTo(spineEnd + 2, mid)
      ..lineTo(spineEnd - 10, mid - 7)
      ..lineTo(spineEnd - 10, mid + 7)
      ..close();
    canvas.drawPath(arrow, Paint()..color = q.muted);
    for (var i = 0; i < cats.length; i++) {
      final cat = cats[i];
      final top = i.isEven;
      final p = pos[cat]!;
      final from = Offset(p.dx + chipW / 2, top ? p.dy + 38 : p.dy);
      final to = Offset(from.dx + 30, mid);
      final on = cat == open;
      final hasRoot = bones[cat]!.any((c) => c.status == 'root');
      canvas.drawLine(from, to, Paint()
        ..color = on ? q.accent : (hasRoot ? q.bad.withValues(alpha: 0.7) : q.border)
        ..strokeWidth = on ? 3 : 2);
      // Small ribs: one per cause.
      final n = bones[cat]!.length;
      for (var k = 0; k < n; k++) {
        final t = (k + 1) / (n + 1);
        final pt = Offset.lerp(from, to, t)!;
        canvas.drawLine(pt, pt + const Offset(-14, 0), Paint()
          ..color = q.status(bones[cat]![k].status).withValues(alpha: on ? 0.95 : 0.5)
          ..strokeWidth = 2);
      }
    }
  }

  @override
  bool shouldRepaint(_FishPainter o) => o.open != open || o.q.dark != q.dark;
}

/// 5 Why: one tab per chain; reveal one "why" at a time.
class FiveWhyView extends StatefulWidget {
  const FiveWhyView(this.chains, {super.key, required this.locale});
  final List<QWhyChain> chains;
  final String locale;
  @override
  State<FiveWhyView> createState() => _FiveWhyViewState();
}

class _FiveWhyViewState extends State<FiveWhyView> {
  int chain = 0;
  int shown = 1;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final c = widget.chains[chain];
    final whys = c.whys.of(widget.locale);
    final done = shown >= whys.length;
    final kindColor = switch (c.kind) { 'occurrence' => q.bad, 'escape' => q.warn, _ => q.primary };
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(children: [
          for (var i = 0; i < widget.chains.length; i++)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(s('quality.case.kinds.${widget.chains[i].kind}')),
                selected: i == chain,
                onSelected: (_) => setState(() {
                  chain = i;
                  shown = 1;
                }),
              ),
            ),
        ]),
      ),
      const SizedBox(height: Space.s3),
      Text(c.question.of(widget.locale), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
      const SizedBox(height: Space.s2),
      for (var i = 0; i < whys.length && i < shown; i++)
        TweenAnimationBuilder<double>(
          key: ValueKey('$chain-$i'),
          tween: Tween(begin: 0, end: 1),
          duration: const Duration(milliseconds: 350),
          builder: (_, v, child) => Opacity(opacity: v, child: Transform.translate(offset: Offset(0, (1 - v) * 10), child: child)),
          child: Padding(
            padding: EdgeInsets.only(left: math.min(i * 10.0, 40), bottom: 8),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Container(
                width: 26,
                height: 26,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: kindColor.withValues(alpha: 0.15), shape: BoxShape.circle, border: Border.all(color: kindColor.withValues(alpha: 0.6))),
                child: Text('${i + 1}', style: TextStyle(color: kindColor, fontWeight: FontWeight.w800, fontSize: 12)),
              ),
              const SizedBox(width: 10),
              Expanded(child: Padding(padding: const EdgeInsets.only(top: 3), child: Text(whys[i]))),
            ]),
          ),
        ),
      if (done)
        Container(
          margin: const EdgeInsets.only(top: 4),
          padding: const EdgeInsets.all(10),
          decoration: BoxDecoration(color: q.good.withValues(alpha: 0.10), borderRadius: BorderRadius.circular(Radii.md), border: Border.all(color: q.good.withValues(alpha: 0.4))),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('quality.case.action'), style: TextStyle(color: q.good, fontWeight: FontWeight.w700, fontSize: 12)),
            const SizedBox(height: 2),
            Text(c.action.of(widget.locale)),
          ]),
        ),
      const SizedBox(height: Space.s2),
      Wrap(spacing: 8, runSpacing: 4, children: [
        if (!done) FilledButton.tonal(onPressed: () => setState(() => shown++), child: Text(s('quality.case.askWhy'))),
        if (!done) TextButton(onPressed: () => setState(() => shown = whys.length), child: Text(s('quality.case.showAll'))),
        if (done) TextButton.icon(onPressed: () => setState(() => shown = 1), icon: const Icon(Icons.replay, size: 18), label: Text(s('quality.case.reset'))),
      ]),
    ]);
  }
}

/// 8D stepper: D0–D8 track, auto-play, D3/D4 highlighted.
class EightDView extends StatefulWidget {
  const EightDView(this.steps, {super.key, required this.locale});
  final List<({String step, BiList points})> steps;
  final String locale;
  @override
  State<EightDView> createState() => _EightDViewState();
}

class _EightDViewState extends State<EightDView> {
  int i = 0;
  Timer? _t;

  void _toggle() {
    if (_t != null) {
      _t!.cancel();
      setState(() => _t = null);
      return;
    }
    setState(() => _t = Timer.periodic(const Duration(milliseconds: 3200), (t) {
          if (!mounted) return t.cancel();
          setState(() => i = (i + 1) % widget.steps.length);
        }));
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final q = QColors(context);
    final theme = Theme.of(context);
    final st = widget.steps[i];
    final key = st.step == 'D3' || st.step == 'D4';
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SizedBox(
        height: 46,
        child: Row(children: [
          for (var k = 0; k < widget.steps.length; k++) ...[
            if (k > 0) Expanded(child: Container(height: 2, color: k <= i ? q.accent : q.border)),
            GestureDetector(
              onTap: () => setState(() => i = k),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 250),
                width: k == i ? 34 : 26,
                height: k == i ? 34 : 26,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: k == i ? q.accent : (k < i ? q.accent.withValues(alpha: 0.25) : q.surfaceMuted),
                  border: Border.all(color: (widget.steps[k].step == 'D3' || widget.steps[k].step == 'D4') ? q.bad.withValues(alpha: 0.7) : q.border, width: 1.5),
                ),
                child: Text(widget.steps[k].step, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: k == i ? (q.dark ? DarkColors.primaryText : Colors.white) : q.text)),
              ),
            ),
          ],
        ]),
      ),
      const SizedBox(height: Space.s3),
      AnimatedSwitcher(
        duration: const Duration(milliseconds: 300),
        transitionBuilder: (child, a) => FadeTransition(opacity: a, child: SlideTransition(position: Tween(begin: const Offset(0.05, 0), end: Offset.zero).animate(a), child: child)),
        child: Container(
          key: ValueKey(i),
          width: double.infinity,
          padding: const EdgeInsets.all(Space.s3),
          decoration: BoxDecoration(
            color: (key ? q.bad : q.accent).withValues(alpha: 0.07),
            borderRadius: BorderRadius.circular(Radii.md),
            border: Border.all(color: (key ? q.bad : q.accent).withValues(alpha: 0.35)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('${st.step} · ${s('quality.case.steps.${st.step}')}', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800, color: key ? q.bad : q.accent)),
            const SizedBox(height: 6),
            for (final p in st.points.of(widget.locale))
              Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Padding(padding: const EdgeInsets.only(top: 7, right: 8), child: Container(width: 5, height: 5, decoration: BoxDecoration(color: q.muted, shape: BoxShape.circle))),
                  Expanded(child: Text(p, style: const TextStyle(fontSize: 14, height: 1.35))),
                ]),
              ),
          ]),
        ),
      ),
      const SizedBox(height: Space.s2),
      Row(children: [
        IconButton(onPressed: i > 0 ? () => setState(() => i--) : null, icon: const Icon(Icons.chevron_left), tooltip: s('quality.case.prev')),
        IconButton(onPressed: _toggle, icon: Icon(_t == null ? Icons.play_arrow : Icons.pause), tooltip: _t == null ? s('quality.case.play') : s('quality.case.pause')),
        IconButton(onPressed: i < widget.steps.length - 1 ? () => setState(() => i++) : null, icon: const Icon(Icons.chevron_right), tooltip: s('quality.case.next')),
      ]),
    ]);
  }
}
