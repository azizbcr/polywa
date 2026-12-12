import 'package:flutter/material.dart';

import '../../core/theme/tokens.g.dart';
import 'anim/scene.dart';

/// Looping step-by-step card: segmented progress bar plus the current step's caption.
/// Mobile counterpart of the web SVG animations (same captions). Tap to pause or resume.
/// With reduced motion it shows all steps as a numbered list instead.
/// With a [scene] it also draws the animation above the captions, timed by the scene's own step starts.
class StepLoop extends StatefulWidget {
  const StepLoop({super.key, required this.title, required this.steps, this.tag, this.margin = const EdgeInsets.symmetric(horizontal: Space.s4), this.stepDuration = const Duration(milliseconds: 2800), this.scene});
  final Scene? scene;
  final String title;
  final List<String> steps;
  final String? tag;
  final EdgeInsets margin;
  final Duration stepDuration;

  @override
  State<StepLoop> createState() => _StepLoopState();
}

class _StepLoopState extends State<StepLoop> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: widget.scene?.cycle ?? widget.stepDuration * widget.steps.length);

  List<double> get _starts => widget.scene?.stepStarts ?? [for (var i = 0; i < widget.steps.length; i++) i / widget.steps.length];

  /// Position in step units: 1.5 = half way through the second step.
  double _pos(double v) {
    final st = _starts;
    for (var i = st.length - 1; i >= 0; i--) {
      if (v >= st[i]) {
        final end = i + 1 < st.length ? st[i + 1] : 1.0;
        return i + (v - st[i]) / (end - st[i]);
      }
    }
    return 0;
  }
  bool _paused = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.of(context).disableAnimations) {
      _c.stop();
    } else if (!_paused && !_c.isAnimating) {
      _c.repeat();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  void _toggle() {
    setState(() {
      _paused = !_paused;
      if (_paused) {
        _c.stop();
      } else {
        _c.repeat();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final n = widget.steps.length;
    final reduced = MediaQuery.of(context).disableAnimations;
    const gradient = LinearGradient(colors: [BrandColors.blue, BrandColors.teal]);
    Widget badge(int i) => Container(
          width: 24,
          height: 24,
          alignment: Alignment.center,
          decoration: const BoxDecoration(shape: BoxShape.circle, gradient: gradient),
          child: Text('${i + 1}', style: const TextStyle(color: Color(0xFF06111F), fontSize: 11, fontWeight: FontWeight.w800)),
        );

    return Semantics(
      label: '${widget.title}: ${widget.steps.join(', ')}',
      child: GestureDetector(
        onTap: reduced ? null : _toggle,
        child: Container(
          margin: widget.margin,
          padding: const EdgeInsets.all(Space.s4),
          decoration: BoxDecoration(
            gradient: const RadialGradient(center: Alignment(-0.4, -0.6), radius: 1.4, colors: [Color(0xFF132033), Color(0xFF0A0F16)]),
            borderRadius: BorderRadius.circular(Radii.lg),
            border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
          ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Expanded(
                child: Text(widget.title, style: const TextStyle(fontFamily: 'BarlowCondensed', color: Colors.white, fontSize: 16, fontWeight: FontWeight.w700)),
              ),
              if (widget.tag != null)
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                  decoration: BoxDecoration(color: const Color(0xFFFBBF24), borderRadius: BorderRadius.circular(99)),
                  child: Text(widget.tag!, style: const TextStyle(color: Color(0xFF0A0F16), fontSize: 12, fontWeight: FontWeight.w800)),
                ),
              if (!reduced) ...[
                const SizedBox(width: 8),
                AnimatedBuilder(
                  animation: _c,
                  builder: (_, __) => Icon(_paused ? Icons.play_arrow_rounded : Icons.pause_rounded, color: Colors.white54, size: 20),
                ),
              ],
            ]),
            const SizedBox(height: Space.s3),
            if (widget.scene case final sc?) ...[
              AspectRatio(
                aspectRatio: sc.viewBox.width / sc.viewBox.height,
                child: reduced
                    ? CustomPaint(painter: ScenePainter(sc, sc.stillT))
                    : AnimatedBuilder(animation: _c, builder: (_, __) => CustomPaint(painter: ScenePainter(sc, _c.value))),
              ),
              const SizedBox(height: Space.s3),
            ],
            if (reduced)
              for (var i = 0; i < n; i++)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    badge(i),
                    const SizedBox(width: 10),
                    Expanded(child: Text(widget.steps[i], style: const TextStyle(color: Colors.white, height: 1.35))),
                  ]),
                )
            else
              AnimatedBuilder(
                animation: _c,
                builder: (context, _) {
                  final t = _pos(_c.value);
                  final cur = t.floor().clamp(0, n - 1);
                  return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      for (var i = 0; i < n; i++) ...[
                        if (i > 0) const SizedBox(width: 4),
                        Expanded(
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(2),
                            child: LinearProgressIndicator(
                              value: (t - i).clamp(0.0, 1.0),
                              minHeight: 4,
                              backgroundColor: Colors.white.withValues(alpha: 0.12),
                              valueColor: const AlwaysStoppedAnimation(BrandColors.teal),
                            ),
                          ),
                        ),
                      ],
                    ]),
                    const SizedBox(height: Space.s3),
                    ConstrainedBox(
                      constraints: const BoxConstraints(minHeight: 64),
                      child: AnimatedSwitcher(
                      duration: const Duration(milliseconds: 300),
                      transitionBuilder: (child, a) => FadeTransition(
                        opacity: a,
                        child: SlideTransition(position: Tween(begin: const Offset(0, 0.15), end: Offset.zero).animate(a), child: child),
                      ),
                      layoutBuilder: (current, previous) => Stack(alignment: Alignment.topLeft, children: [...previous, if (current != null) current]),
                      child: Row(
                        key: ValueKey(cur),
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          badge(cur),
                          const SizedBox(width: 10),
                          Expanded(child: Text(widget.steps[cur], style: const TextStyle(color: Colors.white, fontSize: 15, height: 1.35))),
                        ],
                      ),
                    ),
                    ),
                  ]);
                },
              ),
          ]),
        ),
      ),
    );
  }
}
