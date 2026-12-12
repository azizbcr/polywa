import 'package:flutter/material.dart';

import '../../../core/theme/tokens.g.dart';
import 'scene.dart';

/// Small looping preview of a drawn animation with a title and an "open" cue; the whole card is a link.
class SceneCard extends StatefulWidget {
  const SceneCard({super.key, required this.scene, required this.title, required this.open, required this.onTap, this.width = 300});
  final Scene scene;
  final String title;
  final String open;
  final VoidCallback onTap;
  final double width;

  @override
  State<SceneCard> createState() => _SceneCardState();
}

class _SceneCardState extends State<SceneCard> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(vsync: this, duration: widget.scene.cycle);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.of(context).disableAnimations) {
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
    final sc = widget.scene;
    final reduced = MediaQuery.of(context).disableAnimations;
    return SizedBox(
      width: widget.width,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: widget.onTap,
          borderRadius: BorderRadius.circular(Radii.lg),
          child: Ink(
            decoration: BoxDecoration(
              gradient: const RadialGradient(center: Alignment(-0.4, -0.6), radius: 1.4, colors: [Color(0xFF132033), Color(0xFF0A0F16)]),
              borderRadius: BorderRadius.circular(Radii.lg),
              border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
            ),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(8, 10, 8, 0),
                child: AspectRatio(
                  aspectRatio: sc.viewBox.width / sc.viewBox.height,
                  child: reduced
                      ? CustomPaint(painter: ScenePainter(sc, sc.stillT))
                      : AnimatedBuilder(animation: _c, builder: (_, __) => CustomPaint(painter: ScenePainter(sc, _c.value))),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 8, 14, 12),
                child: Row(children: [
                  Expanded(
                    child: Text(widget.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontFamily: 'BarlowCondensed', color: Colors.white, fontSize: 15, fontWeight: FontWeight.w700)),
                  ),
                  Text('${widget.open} ›', style: const TextStyle(color: BrandColors.teal, fontSize: 13, fontWeight: FontWeight.w600)),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
