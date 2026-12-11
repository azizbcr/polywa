import 'dart:math' as math;
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/machines.dart';
import '../common/anim/market_scenes.dart';
import '../common/ui.dart';

const _stageTones = [Color(0xFF5B9BFF), Color(0xFFF0A030), Color(0xFFFF7A3C), Color(0xFF22D3EE), Color(0xFF93A3B5), Color(0xFF34D399)];
const _amber = Color(0xFFF5B544);

/// Mobile counterpart of the web deep-dive page: machine parts to tap through, a looping cycle strip,
/// stages, settings, products, start-up order and the comparison.
class ProcessDeepScreen extends StatelessWidget {
  const ProcessDeepScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      body: ContentGate(builder: (context, c) {
        final guide = c.processes.where((p) => p.slug == slug).firstOrNull;
        final deep = c.processDeep[slug];
        if (guide == null || deep == null) return Center(child: Text(s('notFound.title')));
        String h(String k) => deep.headings[k]?.of(locale) ?? s('processes.deep.$k');
        final hasDefects = c.defects.any((d) => d.process == slug);
        Widget heading(String t, [String? lead]) => Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s3),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(t, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 24, fontWeight: FontWeight.w700, height: 1.1)),
                if (lead != null) ...[
                  const SizedBox(height: Space.s2),
                  Text(lead, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ],
              ]),
            );
        Widget card({required Widget child, Color? top}) => Container(
              margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
              padding: const EdgeInsets.all(Space.s4),
              decoration: BoxDecoration(
                color: theme.colorScheme.surface,
                borderRadius: BorderRadius.circular(Radii.md),
                border: Border(
                  top: BorderSide(color: top ?? theme.dividerColor, width: top == null ? 1 : 3),
                  left: BorderSide(color: theme.dividerColor),
                  right: BorderSide(color: theme.dividerColor),
                  bottom: BorderSide(color: theme.dividerColor),
                ),
              ),
              child: child,
            );
        final label = theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.secondary, fontWeight: FontWeight.w700);

        return CustomScrollView(slivers: [
          SliverAppBar(
            pinned: true,
            expandedHeight: 120,
            backgroundColor: BrandColors.navy,
            foregroundColor: Colors.white,
            flexibleSpace: FlexibleSpaceBar(
              titlePadding: const EdgeInsetsDirectional.only(start: 56, bottom: 14, end: 16),
              title: Text(guide.name.of(locale), style: const TextStyle(fontFamily: AppFonts.display, fontWeight: FontWeight.w700, color: Colors.white)),
              background: const DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(colors: [Color(0xFF0E131A), Color(0xFF13243A)], begin: Alignment.topLeft, end: Alignment.bottomRight),
                ),
              ),
            ),
          ),
          SliverList.list(children: [
            Container(
              color: BrandColors.navy,
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, Space.s6),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(deep.lead.of(locale), style: const TextStyle(color: Color(0xFFC9D3DF), fontSize: 16, height: 1.5)),
                const SizedBox(height: Space.s3),
                Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                  for (final g in guide.goodFor.of(locale))
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(99), border: Border.all(color: Colors.white24)),
                      child: Text(g, style: const TextStyle(color: Colors.white70, fontSize: 13)),
                    ),
                ]),
              ]),
            ),

            heading(h('line'), deep.lineLead?.of(locale) ?? s('processes.deep.lineLead')),
            if (machineFor(slug, [for (final z in deep.stages) z.name.of(locale)]) case final m?)
              PartExplorer(parts: [for (final x in deep.parts) (key: x.key, name: x.name.of(locale), does: x.does.of(locale), watch: x.watch.of(locale))], does: s('processes.deep.does'), watch: s('processes.deep.watch'), machine: m)
            else ...[
              _CycleStrip(stages: [for (final z in deep.stages) z.name.of(locale)]),
              PartExplorer(parts: [for (final x in deep.parts) (key: x.key, name: x.name.of(locale), does: x.does.of(locale), watch: x.watch.of(locale))], does: s('processes.deep.does'), watch: s('processes.deep.watch')),
            ],
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Text(h('lineHint'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            ),

            heading(deep.stagesTitle?.of(locale) ?? s('processes.deep.zones'), deep.stagesLead?.of(locale) ?? s('processes.deep.zonesLead')),
            for (final (i, z) in deep.stages.indexed)
              card(
                top: _stageTones[i % _stageTones.length],
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${i + 1} / ${deep.stages.length}', style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                  const SizedBox(height: 2),
                  Text(z.name.of(locale), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 17, fontWeight: FontWeight.w700)),
                  const SizedBox(height: Space.s1),
                  Text(z.does.of(locale)),
                ]),
              ),

            heading(s('processes.deep.settings'), s('processes.deep.settingsLead')),
            for (final x in deep.settings)
              card(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(x.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                  const SizedBox(height: Space.s2),
                  Text(s('processes.deep.affects'), style: label),
                  Text(x.affects.of(locale)),
                  const SizedBox(height: Space.s2),
                  _Row(icon: Icons.arrow_upward, color: const Color(0xFFFF7A3C), title: s('processes.deep.tooHigh'), body: x.tooHigh.of(locale)),
                  const SizedBox(height: Space.s2),
                  _Row(icon: Icons.arrow_downward, color: const Color(0xFF5B9BFF), title: s('processes.deep.tooLow'), body: x.tooLow.of(locale)),
                ]),
              ),

            heading(s('processes.deep.products'), deep.productsLead?.of(locale) ?? s('processes.deep.productsLead')),
            for (final x in deep.products)
              card(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(x.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                  const SizedBox(height: Space.s1),
                  Text(x.how.of(locale)),
                  const SizedBox(height: Space.s2),
                  Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                    for (final p in x.polymers)
                      if (c.polymer(p) case final e?)
                        ActionChip(
                          label: Text(e.abbreviation, style: const TextStyle(fontWeight: FontWeight.w700)),
                          tooltip: e.name.of(locale),
                          onPressed: () => context.push('/materials/${e.slug}'),
                        ),
                  ]),
                ]),
              ),

            heading(h('startup'), s('processes.deep.startupLead')),
            for (final (i, step) in deep.startup.of(locale).indexed)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Container(
                    width: 28,
                    height: 28,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: theme.colorScheme.secondary.withValues(alpha: 0.15), shape: BoxShape.circle),
                    child: Text('${i + 1}', style: TextStyle(color: theme.colorScheme.secondary, fontWeight: FontWeight.w800)),
                  ),
                  const SizedBox(width: Space.s3),
                  Expanded(child: Padding(padding: const EdgeInsets.only(top: 3), child: Text(step))),
                ]),
              ),

            heading(h('compare')),
            for (final x in deep.compare)
              card(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(x.aspect.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
                  const SizedBox(height: Space.s2),
                  Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(child: _Side(head: deep.compareA.of(locale), body: x.a.of(locale), color: const Color(0xFF5B9BFF))),
                    const SizedBox(width: Space.s3),
                    Expanded(child: _Side(head: deep.compareB.of(locale), body: x.b.of(locale), color: BrandColors.teal)),
                  ]),
                ]),
              ),

            if (hasDefects) ...[
              heading(h('defects'), s('processes.deep.defectsLead')),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                child: FilledButton.icon(
                  onPressed: () => context.push('/processes/troubleshooting'),
                  icon: const Icon(Icons.build_outlined),
                  label: Text(s('processes.troubleshootingCta')),
                ),
              ),
            ],
            ReviewNote(label: s(c.isReviewed('processDeep', slug) ? 'content.reviewed' : 'content.inReview'), note: s(c.isReviewed('processDeep', slug) ? 'content.reviewedNote' : 'content.inReviewNote'), reviewed: c.isReviewed('processDeep', slug)),
            const SizedBox(height: Space.s12),
          ]),
        ]);
      }),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({required this.icon, required this.color, required this.title, required this.body});
  final IconData icon;
  final Color color;
  final String title;
  final String body;

  @override
  Widget build(BuildContext context) => Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(icon, size: 18, color: color),
        const SizedBox(width: Space.s2),
        Expanded(
          child: Text.rich(TextSpan(children: [
            TextSpan(text: '$title: ', style: TextStyle(color: color, fontWeight: FontWeight.w700)),
            TextSpan(text: body),
          ])),
        ),
      ]);
}

class _Side extends StatelessWidget {
  const _Side({required this.head, required this.body, required this.color});
  final String head;
  final String body;
  final Color color;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.only(left: Space.s2),
        decoration: BoxDecoration(border: Border(left: BorderSide(color: color, width: 3))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(head, style: Theme.of(context).textTheme.labelSmall?.copyWith(color: color, fontWeight: FontWeight.w700)),
          const SizedBox(height: 2),
          Text(body),
        ]),
      );
}

/// Dark panel that names the current cycle stage and steps through them on a loop, like the web drawing's caption.
class _CycleStrip extends StatefulWidget {
  const _CycleStrip({required this.stages});
  final List<String> stages;

  @override
  State<_CycleStrip> createState() => _CycleStripState();
}

class _CycleStripState extends State<_CycleStrip> {
  int _i = 0;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(milliseconds: 2200), (_) {
      if (mounted) setState(() => _i = (_i + 1) % widget.stages.length);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reduce = MediaQuery.of(context).disableAnimations;
    return Container(
      margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
      padding: const EdgeInsets.all(Space.s4),
      decoration: BoxDecoration(
        gradient: const RadialGradient(colors: [Color(0xFF142235), Color(0xFF0A0F16)], radius: 1.4, center: Alignment(0, -0.4)),
        borderRadius: BorderRadius.circular(Radii.lg),
        border: Border.all(color: Colors.white12),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        AnimatedSwitcher(
          duration: reduce ? Duration.zero : const Duration(milliseconds: 350),
          transitionBuilder: (child, a) => FadeTransition(
            opacity: a,
            child: SlideTransition(position: Tween(begin: const Offset(0, 0.25), end: Offset.zero).animate(a), child: child),
          ),
          child: Text(
            widget.stages[_i],
            key: ValueKey(_i),
            style: const TextStyle(fontFamily: AppFonts.display, fontSize: 20, fontWeight: FontWeight.w700, color: Colors.white),
          ),
        ),
        const SizedBox(height: Space.s3),
        Row(children: [
          for (var k = 0; k < widget.stages.length; k++)
            Expanded(
              child: GestureDetector(
                onTap: () => setState(() => _i = k),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  height: 5,
                  margin: const EdgeInsets.only(right: 4),
                  decoration: BoxDecoration(
                    color: k == _i ? BrandColors.teal : (k < _i ? BrandColors.teal.withValues(alpha: 0.35) : const Color(0xFF263244)),
                    borderRadius: BorderRadius.circular(3),
                  ),
                ),
              ),
            ),
        ]),
      ]),
    );
  }
}

/// Numbered machine parts as chips; the picked one is explained below with its "watch out" note.
/// A localized machine part / line station for [PartExplorer].
typedef ExplorerPart = ({String key, String name, String does, String watch});

/// Animated machine drawing with numbered parts, part chips and the picked part's "does" / "watch out" card.
class PartExplorer extends StatefulWidget {
  const PartExplorer({super.key, required this.parts, required this.does, required this.watch, this.machine});
  final MachineScene? machine;
  final List<ExplorerPart> parts;
  final String does;
  final String watch;

  @override
  State<PartExplorer> createState() => _PartExplorerState();
}

class _PartExplorerState extends State<PartExplorer> with SingleTickerProviderStateMixin {
  int _i = 0;
  late final AnimationController _c = AnimationController(vsync: this, duration: widget.machine?.cycle ?? const Duration(seconds: 8));
  final _scroll = ScrollController();
  static const _drawH = 176.0;

  double get _zoom => widget.machine == null ? 1 : _drawH / widget.machine!.viewBox.height;

  @override
  void initState() {
    super.initState();
    if (widget.machine != null) WidgetsBinding.instance.addPostFrameCallback((_) => _pick(_i));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (widget.machine == null) return;
    if (MediaQuery.of(context).disableAnimations) {
      _c.value = .5;
      _c.stop();
    } else if (!_c.isAnimating) {
      _c.repeat();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _pick(int k) {
    if (!mounted) return;
    setState(() => _i = k);
    final m = widget.machine;
    if (m == null || !_scroll.hasClients) return;
    final spot = m.spots[widget.parts[k].key];
    if (spot == null) return;
    final view = _scroll.position.viewportDimension;
    final target = (spot.box.center.dx * _zoom - view / 2).clamp(0.0, _scroll.position.maxScrollExtent);
    _scroll.animateTo(target, duration: const Duration(milliseconds: 400), curve: Curves.easeOutCubic);
  }

  void _tapAt(Offset local) {
    final m = widget.machine!;
    final pt = local / _zoom;
    var best = -1;
    var bestD = 34.0;
    for (final (k, part) in widget.parts.indexed) {
      final s = m.spots[part.key];
      if (s == null) continue;
      final d = (s.dot - pt).distance;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    if (best < 0) {
      for (final (k, part) in widget.parts.indexed) {
        if (m.spots[part.key]?.box.contains(pt) ?? false) best = k;
      }
    }
    if (best >= 0) _pick(best);
  }

  Widget _drawing() {
    final m = widget.machine!;
    final keys = [for (final p in widget.parts) p.key];
    final w = m.viewBox.width * _zoom;
    return SizedBox(
      height: _drawH,
      child: SingleChildScrollView(
        controller: _scroll,
        scrollDirection: Axis.horizontal,
        child: GestureDetector(
          onTapUp: (d) => _tapAt(d.localPosition),
          child: SizedBox(
            width: w,
            height: _drawH,
            child: AnimatedBuilder(
              animation: _c,
              builder: (_, __) => CustomPaint(painter: _MachinePainter(m, _c.value, keys, keys[_i])),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final parts = widget.parts;
    final p = parts[_i];
    return Container(
      margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
      decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(Radii.lg), border: Border.all(color: Colors.white12)),
      clipBehavior: Clip.antiAlias,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        if (widget.machine != null)
          DecoratedBox(
            decoration: const BoxDecoration(
              gradient: RadialGradient(colors: [Color(0xFF142235), Color(0xFF0A0F16)], radius: 1.3, center: Alignment(0, -0.4)),
              border: Border(bottom: BorderSide(color: Colors.white12)),
            ),
            child: Padding(padding: const EdgeInsets.symmetric(vertical: Space.s2), child: _drawing()),
          ),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, 0),
          child: Row(children: [
            for (final (k, part) in parts.indexed)
              Padding(
                padding: const EdgeInsets.only(right: 6),
                child: _NumChip(n: k + 1, label: part.name, on: k == _i, onTap: () => _pick(k)),
              ),
          ]),
        ),
        AnimatedSwitcher(
          duration: const Duration(milliseconds: 250),
          child: Padding(
            key: ValueKey(_i),
            padding: const EdgeInsets.all(Space.s4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text.rich(TextSpan(children: [
                TextSpan(text: '${_i + 1}  ', style: const TextStyle(color: BrandColors.teal, fontWeight: FontWeight.w700)),
                TextSpan(text: p.name),
              ]), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 19, fontWeight: FontWeight.w700, color: Colors.white)),
              const SizedBox(height: Space.s2),
              Text(widget.does, style: const TextStyle(color: BrandColors.teal, fontSize: 12, fontWeight: FontWeight.w700)),
              const SizedBox(height: 2),
              Text(p.does, style: const TextStyle(color: Color(0xE6FFFFFF), height: 1.45)),
              const SizedBox(height: Space.s3),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(Space.s3),
                decoration: BoxDecoration(
                  color: const Color(0x12F0A030),
                  borderRadius: BorderRadius.circular(Radii.md),
                  border: Border.all(color: const Color(0x4DF0A030)),
                ),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(widget.watch, style: const TextStyle(color: _amber, fontSize: 12, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 2),
                  Text(p.watch, style: const TextStyle(color: Color(0xE6FFFFFF), height: 1.45)),
                ]),
              ),
            ]),
          ),
        ),
      ]),
    );
  }
}

class _MachinePainter extends CustomPainter {
  _MachinePainter(this.m, this.t, this.keys, this.active);
  final MachineScene m;
  final double t;
  final List<String> keys;
  final String active;

  @override
  void paint(Canvas canvas, Size size) {
    final z = size.height / m.viewBox.height;
    canvas.save();
    canvas.scale(z);
    m.paint(canvas, t);
    m.paintSpots(canvas, keys, active, t * m.cycle.inMilliseconds / 1000, dotScale: 1.45);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_MachinePainter old) => old.t != t || old.active != active;
}

class _MarketPainter extends CustomPainter {
  _MarketPainter(this.art, this.sec, this.xray, this.areaNames, this.keys, this.visible, this.active);
  final MarketArt art;
  final double sec;
  final double xray;
  final Map<String, String> areaNames;
  final List<String> keys;
  final Set<String> visible;
  final String active;

  @override
  void paint(Canvas canvas, Size size) {
    final z = size.width / art.view.width;
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    canvas.scale(z);
    canvas.translate(-art.view.left, -art.view.top);
    art.paint(canvas, sec, xray, areaNames);
    // numbered buttons, bigger than on the web so they stay tappable on a phone
    final ds = (0.75 / z).clamp(1.0, 1.6);
    final ping = (sec % 2.4) / 2.4;
    final ring = .5 - .5 * math.cos(sec / 1.6 * 2 * math.pi);
    for (final (i, k) in keys.indexed) {
      final o = art.dots[k];
      if (o == null || !visible.contains(k)) continue;
      final on = k == active;
      if (on) {
        circle(canvas, o.dx, o.dy, 19 * ds * (1 + .15 * ring), Colors.transparent, stroke: const Color(0xFF22D3EE), strokeWidth: 2 * ds, opacity: 1 - .4 * ring);
      } else if (ping < .7) {
        circle(canvas, o.dx, o.dy, 14 * ds * (.7 + .9 * ping / .7), const Color(0xFF22D3EE), opacity: .35 * (1 - ping / .7));
      }
      circle(canvas, o.dx, o.dy, 11 * ds, on ? const Color(0xFF22D3EE) : const Color(0xFF0E131A), stroke: const Color(0xFF22D3EE), strokeWidth: 1.6 * ds);
      label(canvas, '${i + 1}', o.dx, o.dy + 4 * ds, size: 11 * ds, weight: FontWeight.w700, color: on ? const Color(0xFF06111F) : const Color(0xFF22D3EE));
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_MarketPainter old) => old.sec != sec || old.xray != xray || old.active != active || old.visible.length != visible.length || old.art != art;
}

class _NumChip extends StatelessWidget {
  const _NumChip({required this.n, required this.label, required this.on, required this.onTap});
  final int n;
  final String label;
  final bool on;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => InkWell(
        borderRadius: BorderRadius.circular(99),
        onTap: onTap,
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
          decoration: BoxDecoration(
            color: on ? BrandColors.teal.withValues(alpha: 0.15) : Colors.transparent,
            borderRadius: BorderRadius.circular(99),
            border: Border.all(color: on ? BrandColors.teal : Colors.white24),
          ),
          child: Text.rich(
            TextSpan(children: [
              TextSpan(text: '$n  ', style: TextStyle(color: on ? BrandColors.teal : Colors.white54, fontSize: 12, fontWeight: FontWeight.w700)),
              TextSpan(text: label),
            ]),
            style: TextStyle(color: on ? BrandColors.teal : Colors.white70, fontSize: 14),
          ),
        ),
      );
}

/// Sector scene as a list: area filter chips, numbered parts, why those polymers are used.
class MarketSceneSection extends StatefulWidget {
  const MarketSceneSection({super.key, required this.scene, required this.content, required this.locale, this.art});
  final MarketScene scene;
  final MarketArt? art;
  final Content content;
  final String locale;

  @override
  State<MarketSceneSection> createState() => _MarketSceneSectionState();
}

class _MarketSceneSectionState extends State<MarketSceneSection> with SingleTickerProviderStateMixin {
  String _area = 'all';
  String? _key;
  // Free-running clock for the drawing's loops (water flow, fan, rain...).
  late final AnimationController _clock = AnimationController(vsync: this, duration: const Duration(seconds: 60));

  @override
  void initState() {
    super.initState();
    if (widget.art != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _select(widget.scene.parts.first.key);
      });
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (widget.art == null) return;
    if (MediaQuery.of(context).disableAnimations) {
      _clock.stop();
    } else if (!_clock.isAnimating) {
      _clock.repeat();
    }
  }

  @override
  void dispose() {
    _clock.dispose();
    _scroll.dispose();
    super.dispose();
  }

  final _scroll = ScrollController();
  static const _drawH = 220.0;

  /// Picks a part and scrolls the drawing so its button is in view.
  void _select(String key) {
    setState(() => _key = key);
    final art = widget.art;
    final o = art?.dots[key];
    if (art == null || o == null || !_scroll.hasClients) return;
    final z = _drawH / art.view.height;
    final target = ((o.dx - art.view.left) * z - _scroll.position.viewportDimension / 2).clamp(0.0, _scroll.position.maxScrollExtent);
    _scroll.animateTo(target, duration: const Duration(milliseconds: 400), curve: Curves.easeOutCubic);
  }

  Widget _drawing(MarketArt art, List<String> visibleKeys, String active, Map<String, String> areaNames) {
    final scene = widget.scene;
    final allKeys = [for (final p in scene.parts) p.key];
    final xrayOn = art.xrayAreas.contains(_area);
    final z = _drawH / art.view.height;
    return SizedBox(
      height: _drawH,
      child: SingleChildScrollView(
        controller: _scroll,
        scrollDirection: Axis.horizontal,
        child: GestureDetector(
          onTapUp: (d) {
            final pt = d.localPosition / z + art.view.topLeft;
            String? best;
            var bestD = 34.0;
            for (final k in visibleKeys) {
              final o = art.dots[k];
              if (o == null) continue;
              final dd = (o - pt).distance;
              if (dd < bestD) {
                bestD = dd;
                best = k;
              }
            }
            if (best != null) _select(best);
          },
          child: SizedBox(
            width: art.view.width * z,
            height: _drawH,
            child: TweenAnimationBuilder<double>(
              tween: Tween(end: xrayOn ? 1 : 0),
              duration: const Duration(milliseconds: 500),
              builder: (_, xray, __) => AnimatedBuilder(
                animation: _clock,
                builder: (_, __) => CustomPaint(
                  painter: _MarketPainter(art, _clock.value * 60, xray, areaNames, allKeys, visibleKeys.toSet(), active),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final l = widget.locale;
    final theme = Theme.of(context);
    final scene = widget.scene;
    final visible = scene.parts.where((p) => _area == 'all' || p.area == _area).toList();
    final part = visible.where((p) => p.key == _key).firstOrNull ?? visible.first;
    final num = scene.parts.indexOf(part) + 1;
    final areaName = scene.areas.where((a) => a.key == part.area).firstOrNull?.name.of(l) ?? '';
    final areaNames = {for (final a in scene.areas) a.key: a.name.of(l)};
    final art = widget.art;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s2),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(scene.title.of(l), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 22, fontWeight: FontWeight.w700, height: 1.15)),
          const SizedBox(height: Space.s2),
          Text(scene.lead.of(l), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        ]),
      ),
      Container(
        margin: const EdgeInsets.symmetric(horizontal: Space.s4),
        decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(Radii.lg), border: Border.all(color: Colors.white12)),
        clipBehavior: Clip.antiAlias,
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, 0),
            child: Row(children: [
              for (final a in [(key: 'all', name: Bi(s('markets.car.all'), s('markets.car.all'))), ...scene.areas])
                Padding(
                  padding: const EdgeInsets.only(right: 6),
                  child: ChoiceChip(
                    label: Text(a.name.of(l)),
                    selected: _area == a.key,
                    onSelected: (_) {
                      setState(() {
                        _area = a.key;
                        _key = null;
                      });
                      final first = scene.parts.where((p) => a.key == 'all' || p.area == a.key).firstOrNull;
                      if (first != null) _select(first.key);
                    },
                  ),
                ),
            ]),
          ),
          if (art != null)
            Container(
              margin: const EdgeInsets.only(top: Space.s3),
              decoration: const BoxDecoration(
                gradient: RadialGradient(colors: [Color(0xFF15243A), Color(0xFF0A0F16)], radius: 1.2, center: Alignment(0, -0.6)),
                border: Border.symmetric(horizontal: BorderSide(color: Colors.white12)),
              ),
              child: _drawing(art, [for (final p in visible) p.key], part.key, areaNames),
            ),
          if (art != null)
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, 0),
              child: Row(children: [
                for (final p in visible)
                  Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: _NumChip(n: scene.parts.indexOf(p) + 1, label: p.name.of(l), on: p.key == part.key, onTap: () => _select(p.key)),
                  ),
              ]),
            )
          else
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, 0),
              child: Wrap(spacing: 6, runSpacing: 6, children: [
                for (final p in visible)
                  _NumChip(n: scene.parts.indexOf(p) + 1, label: p.name.of(l), on: p.key == part.key, onTap: () => _select(p.key)),
              ]),
            ),
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 250),
            child: Padding(
              key: ValueKey(part.key),
              padding: const EdgeInsets.all(Space.s4),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(areaName, style: const TextStyle(color: Colors.white54, fontSize: 12)),
                const SizedBox(height: 2),
                Text.rich(TextSpan(children: [
                  TextSpan(text: '$num  ', style: const TextStyle(color: BrandColors.teal)),
                  TextSpan(text: part.name.of(l)),
                ]), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 19, fontWeight: FontWeight.w700, color: Colors.white)),
                const SizedBox(height: Space.s2),
                Text(s('markets.car.why'), style: const TextStyle(color: BrandColors.teal, fontSize: 12, fontWeight: FontWeight.w700)),
                const SizedBox(height: 2),
                Text(part.why.of(l), style: const TextStyle(color: Color(0xE6FFFFFF), height: 1.45)),
                const SizedBox(height: Space.s3),
                Text(s('markets.car.polymers'), style: const TextStyle(color: Colors.white54, fontSize: 12, fontWeight: FontWeight.w700)),
                const SizedBox(height: Space.s2),
                Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                  for (final slug in part.polymers)
                    if (widget.content.polymer(slug) case final e?)
                      ActionChip(
                        label: Text('${e.abbreviation} · ${e.name.of(l)}'),
                        onPressed: () => context.push('/materials/${e.slug}'),
                      ),
                ]),
              ]),
            ),
          ),
        ]),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
        child: Text(s('markets.car.hint'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
      ),
    ]);
  }
}
