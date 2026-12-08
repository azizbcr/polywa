import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/content/content.dart';
import '../../core/theme/tokens.g.dart';

/// Structure-class hue (same values as the web: thermoplastic / thermoset / elastomer / TPE).
Color classColor(String structureClass, Brightness b) {
  final dark = b == Brightness.dark;
  switch (structureClass) {
    case 'thermoset':
      return dark ? const Color(0xFFE0A84A) : const Color(0xFFA86B00);
    case 'elastomer':
      return dark ? const Color(0xFFE8899A) : const Color(0xFFB5475B);
    case 'thermoplastic_elastomer':
      return dark ? const Color(0xFF5CC4BE) : const Color(0xFF2B8A85);
    default:
      return dark ? const Color(0xFF6FA3DD) : BrandColors.blue;
  }
}

/// Loads the bundled content once and hands it to [builder].
class ContentGate extends ConsumerWidget {
  const ContentGate({super.key, required this.builder});
  final Widget Function(BuildContext context, Content content) builder;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ref.watch(contentProvider).when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, _) => Center(child: Padding(padding: const EdgeInsets.all(Space.s4), child: Text('$e'))),
          data: (c) => builder(context, c),
        );
  }
}

/// Rounded tile with a polymer abbreviation, coloured by structure class.
class PolymerBadge extends StatelessWidget {
  const PolymerBadge({super.key, required this.polymer, this.size = 52});
  final PolymerEntry polymer;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(color: classColor(polymer.structureClass, Theme.of(context).brightness), borderRadius: BorderRadius.circular(14)),
      child: FittedBox(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 4),
          child: Text(polymer.abbreviation, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 15)),
        ),
      ),
    );
  }
}

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.icon});
  final String text;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3),
      child: Row(children: [
        if (icon != null) ...[Icon(icon, size: 20, color: BrandColors.teal), const SizedBox(width: Space.s2)],
        Expanded(child: Text(text, style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
      ]),
    );
  }
}

/// Small rounded label.
class Pill extends StatelessWidget {
  const Pill(this.text, {super.key, required this.color});
  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(color: color.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(99)),
      child: Text(text, style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 0.4)),
    );
  }
}

/// Bulleted list of strings.
class Bullets extends StatelessWidget {
  const Bullets(this.items, {super.key, this.color});
  final List<String> items;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final c = color ?? Theme.of(context).colorScheme.primary;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      for (final i in items)
        Padding(
          padding: const EdgeInsets.only(bottom: 6),
          child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(padding: const EdgeInsets.only(top: 7, right: 10), child: Container(width: 6, height: 6, decoration: BoxDecoration(color: c, shape: BoxShape.circle))),
            Expanded(child: Text(i)),
          ]),
        ),
    ]);
  }
}

/// "Draft content" note shown under editorial content.
class DraftNote extends StatelessWidget {
  const DraftNote(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
      child: Text(text, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
    );
  }
}
