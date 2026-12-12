import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/content/content.dart';
import '../../core/theme/tokens.g.dart';

/// Structure-class hue (same values as the web: thermoplastic / thermoset / elastomer / TPE).
Color classColor(String structureClass, Brightness b) {
  final dark = b == Brightness.dark;
  switch (structureClass) {
    case 'thermoset':
      return dark ? const Color(0xFFB8843A) : const Color(0xFF80561A);
    case 'elastomer':
      return dark ? const Color(0xFFC0697D) : const Color(0xFF8E3E52);
    case 'thermoplastic_elastomer':
      return dark ? const Color(0xFF4FA096) : const Color(0xFF2C6E67);
    default:
      return dark ? const Color(0xFF5B8CC2) : const Color(0xFF2B5C8F);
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

/// Natural (uncoloured) look of a moulded plaque, for the home sample case.
enum PlaqueFinish { clear, milky, ivory, tan }

/// Polywa's mark for a polymer: a moulded colour-sample plaque, tinted by structure class.
/// Like the stepped sample chips a compounder keeps in a case, the lower part is a thinner,
/// lighter step; the abbreviation sits on the thick part as if moulded in. Same as the web Plaque.
class Plaque extends StatelessWidget {
  const Plaque({super.key, required this.abbreviation, required this.structureClass, this.width = 40, this.finish});
  final String abbreviation;
  final String structureClass;
  final double width;
  final PlaqueFinish? finish;

  @override
  Widget build(BuildContext context) {
    final h = width * 1.12;
    final (Color bg, Color fg) = switch (finish) {
      PlaqueFinish.clear => (Colors.white.withValues(alpha: 0.16), Colors.white),
      PlaqueFinish.milky => (const Color(0xFFE6EAE8), LightColors.text),
      PlaqueFinish.ivory => (const Color(0xFFE9DFC6), LightColors.text),
      PlaqueFinish.tan => (const Color(0xFFB99A6B), Colors.white),
      null => (classColor(structureClass, Theme.of(context).brightness), Colors.white),
    };
    final len = abbreviation.length;
    final fs = width * 0.32 * (len > 4 ? 0.78 : len > 3 ? 0.88 : 1);
    return Container(
      width: width,
      height: h,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(Radii.sm),
        border: finish == PlaqueFinish.clear ? Border.all(color: Colors.white.withValues(alpha: 0.35)) : null,
      ),
      child: Column(children: [
        Expanded(
          child: Center(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 2),
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(abbreviation, style: TextStyle(fontFamily: 'BarlowCondensed', fontWeight: FontWeight.w700, fontSize: fs, color: fg, letterSpacing: -0.2)),
              ),
            ),
          ),
        ),
        Container(
          height: h * 0.22,
          decoration: BoxDecoration(
            color: Colors.white.withValues(alpha: 0.18),
            border: Border(top: BorderSide(color: Colors.black.withValues(alpha: 0.15))),
          ),
        ),
      ]),
    );
  }
}

/// Plaque for a [PolymerEntry]; kept under the old name so existing screens keep working.
class PolymerBadge extends StatelessWidget {
  const PolymerBadge({super.key, required this.polymer, this.size = 44});
  final PolymerEntry polymer;
  final double size;

  @override
  Widget build(BuildContext context) => Plaque(abbreviation: polymer.abbreviation, structureClass: polymer.structureClass, width: size * 0.9);
}

/// Section heading with a rule under it, like the web's ruled indexes.
class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.icon, this.padding = const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, 0)});
  final String text;
  // Kept for call-site compatibility; the industrial style does not show icons.
  final IconData? icon;
  final EdgeInsets padding;

  /// Heavy condensed heading with a short orange rule beneath (the web's section style).
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: padding,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(text, style: theme.textTheme.titleLarge?.copyWith(fontSize: 25, height: 1.1)),
        const SizedBox(height: 6),
        Container(width: 40, height: 3, color: BrandColors.teal),
      ]),
    );
  }
}

/// A ruled index row: title, optional subtitle and leading widget, chevron. Used instead of cards.
class RuledRow extends StatelessWidget {
  const RuledRow({super.key, required this.title, this.subtitle, this.leading, this.trailing, this.onTap, this.padding = const EdgeInsets.symmetric(horizontal: Space.s4)});
  final String title;
  final String? subtitle;
  final Widget? leading;
  final Widget? trailing;
  final VoidCallback? onTap;
  final EdgeInsets padding;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: padding,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: Space.s3),
          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: theme.colorScheme.outline))),
          child: Row(children: [
            if (leading != null) ...[leading!, const SizedBox(width: Space.s3)],
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w600)),
                if (subtitle != null && subtitle!.isNotEmpty) ...[
                  const SizedBox(height: 2),
                  Text(subtitle!, maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontSize: 13)),
                ],
              ]),
            ),
            trailing ?? (onTap == null ? const SizedBox.shrink() : Icon(Icons.chevron_right, color: theme.colorScheme.onSurfaceVariant)),
          ]),
        ),
      ),
    );
  }
}

/// Left-ruled callout for notes and calls to action.
class RuledNote extends StatelessWidget {
  const RuledNote({super.key, required this.child, this.color, this.onTap});
  final Widget child;
  final Color? color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = color ?? Theme.of(context).colorScheme.primary;
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.fromLTRB(Space.s3, Space.s1, 0, Space.s1),
        decoration: BoxDecoration(border: Border(left: BorderSide(color: c, width: 2))),
        child: child,
      ),
    );
  }
}

/// Small square label.
class Pill extends StatelessWidget {
  const Pill(this.text, {super.key, required this.color});
  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(border: Border.all(color: color.withValues(alpha: 0.5)), borderRadius: BorderRadius.circular(Radii.sm)),
      child: Text(text, style: TextStyle(color: color, fontSize: 11.5, fontWeight: FontWeight.w600)),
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
/// Editorial status of starter text: a quiet pill ("editor review in progress" / "reviewed by an editor")
/// plus one line. Not a warning: the text is guidance without property values.
class ReviewNote extends StatelessWidget {
  const ReviewNote({required this.label, required this.note, this.reviewed = false, super.key});
  final String label;
  final String note;
  final bool reviewed;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final dark = theme.brightness == Brightness.dark;
    final ok = dark ? DarkColors.success : LightColors.success;
    final muted = theme.colorScheme.onSurfaceVariant;
    final dot = reviewed ? ok : theme.colorScheme.secondary;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
      child: Wrap(spacing: Space.s2, runSpacing: Space.s1, crossAxisAlignment: WrapCrossAlignment.center, children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(999),
            border: Border.all(color: reviewed ? ok.withValues(alpha: 0.45) : theme.colorScheme.outlineVariant),
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Container(width: 6, height: 6, decoration: BoxDecoration(color: dot, shape: BoxShape.circle)),
            const SizedBox(width: 6),
            Text(label, style: theme.textTheme.labelSmall?.copyWith(color: reviewed ? ok : muted, fontWeight: FontWeight.w600)),
          ]),
        ),
        Text(note, style: theme.textTheme.bodySmall?.copyWith(color: muted)),
      ]),
    );
  }
}

class DraftNote extends StatelessWidget {
  const DraftNote(this.text, {super.key});
  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final warn = theme.brightness == Brightness.dark ? DarkColors.warning : LightColors.warning;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
      child: RuledNote(
        color: warn,
        child: Text(text, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
      ),
    );
  }
}
