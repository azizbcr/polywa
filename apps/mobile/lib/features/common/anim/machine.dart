import 'package:flutter/material.dart';

import 'scene.dart';

/// Where a machine part sits on the drawing: highlight box and numbered dot (viewBox units).
typedef Spot = ({Rect box, Offset dot});

/// An animated machine drawing with tappable parts (mobile port of the web MachineExplorer art).
abstract class MachineScene extends Scene {
  const MachineScene(this.stages);

  /// Phase names drawn in the corner (the process stages, in order).
  final List<String> stages;
  Map<String, Spot> get spots;

  /// Phase windows in % of the loop, one per stage.
  List<(double, double)> get windows;
  Offset get captionAt;

  @override
  List<double> get stepStarts => [for (final w in windows) w.$1 / 100];

  /// Current phase name plus a row of ticks, as the web PhaseCaption.
  void phaseCaption(Canvas c, double p) {
    final at = captionAt;
    var cur = windows.length - 1;
    for (var i = 0; i < windows.length; i++) {
      if (p >= windows[i].$1 && p < windows[i].$2) cur = i;
    }
    if (cur < stages.length) label(c, stages[cur], at.dx, at.dy, size: 17, color: const Color(0xFFE8EEF5), weight: FontWeight.w700, family: 'BarlowCondensed', align: TextAlign.left);
    for (var i = 0; i < windows.length; i++) {
      rect(c, at.dx + i * 19, at.dy + 12, 15, 4, r: 2, color: i == cur ? const Color(0xFFF7782A) : const Color(0xFF263244));
    }
  }

  /// Highlight box of the active part and the numbered dots of all parts (drawn over the art).
  void paintSpots(Canvas c, List<String> keys, String active, double sec, {double dotScale = 1}) {
    if (spots[active] case final s?) {
      final rr = RRect.fromRectAndRadius(s.box, const Radius.circular(8));
      c.drawRRect(rr, Paint()..color = const Color(0xFFF7782A).withValues(alpha: .08));
      c.drawPath(dashPath(Path()..addRRect(rr), const [6, 4]), Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFFF7782A));
    }
    final ping = (sec % 2.4) / 2.4;
    for (final (i, k) in keys.indexed) {
      final s = spots[k];
      if (s == null) continue;
      final on = k == active;
      final r = 11 * dotScale;
      if (!on && ping < .7) circle(c, s.dot.dx, s.dot.dy, 15 * dotScale * (.7 + .8 * ping / .7), const Color(0xFFF7782A), opacity: .35 * (1 - ping / .7));
      circle(c, s.dot.dx, s.dot.dy, r, on ? const Color(0xFFF7782A) : const Color(0xFF16191D), stroke: const Color(0xFFF7782A), strokeWidth: 1.6 * dotScale);
      label(c, '${i + 1}', s.dot.dx, s.dot.dy + 4 * dotScale, size: 11 * dotScale, weight: FontWeight.w700, color: on ? const Color(0xFF06111F) : const Color(0xFFF7782A));
    }
  }
}
