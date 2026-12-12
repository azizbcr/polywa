import 'package:flutter/material.dart';

import '../../core/content/content.dart';
import '../../core/theme/tokens.g.dart';

/// One verified standard: body badge, code, official title, our one-line note, catalogue URL.
class StandardCard extends StatelessWidget {
  const StandardCard(this.s, {super.key, required this.locale});
  final StandardRef s;
  final String locale;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    final accent = s.body == 'ASTM' ? BrandColors.teal : theme.colorScheme.primary;
    return Container(
      margin: const EdgeInsets.only(bottom: Space.s3),
      padding: const EdgeInsets.all(Space.s4),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        border: Border.all(color: theme.dividerColor),
        borderRadius: BorderRadius.circular(Radii.md),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
            decoration: BoxDecoration(color: accent.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(3)),
            child: Text(s.body, style: TextStyle(color: accent, fontSize: 11, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(width: 8),
          Expanded(child: Text(s.code, style: const TextStyle(fontFamily: 'monospace', fontSize: 15, fontWeight: FontWeight.w600))),
        ]),
        const SizedBox(height: 6),
        Text(s.title, style: TextStyle(color: muted, fontSize: 12.5, height: 1.3)),
        const SizedBox(height: 6),
        Text(s.covers.of(locale), style: const TextStyle(fontSize: 14.5, height: 1.35)),
        const SizedBox(height: 6),
        SelectableText(s.url, style: TextStyle(color: muted, fontSize: 11.5)),
      ]),
    );
  }
}

/// A tinted box with a heading and bullet lines (conditioning, pitfalls).
class NoteBox extends StatelessWidget {
  const NoteBox({super.key, required this.title, required this.lines, required this.color, this.mark = '•'});
  final String title;
  final List<String> lines;
  final Color color;
  final String mark;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
      padding: const EdgeInsets.all(Space.s4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.07),
        border: Border.all(color: color.withValues(alpha: 0.4)),
        borderRadius: BorderRadius.circular(Radii.md),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
        const SizedBox(height: 6),
        for (final l in lines)
          Padding(
            padding: const EdgeInsets.only(bottom: 5),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              SizedBox(width: 16, child: Text(mark, style: TextStyle(color: color, fontWeight: FontWeight.w700))),
              Expanded(child: Text(l, style: const TextStyle(height: 1.35))),
            ]),
          ),
      ]),
    );
  }
}
