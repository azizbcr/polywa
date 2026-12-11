import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/figures.dart';
import '../common/ui.dart';

const _groups = ['reinforcement', 'filler', 'impact_modifier', 'compatibilizer', 'stabilizer', 'flame_retardant', 'processing', 'plasticizer', 'colour'];
const _cardAreas = ['stiffness', 'impact', 'heat', 'processing'];

/// Neutral trend marker: "up" is not always good (density), "down" not always bad.
class TrendMark extends StatelessWidget {
  const TrendMark(this.trend, {super.key, this.size = 28});
  final String trend;
  final double size;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final (mark, color) = switch (trend) {
      'up' => ('↑', theme.colorScheme.primary),
      'down' => ('↓', theme.colorScheme.onSurface),
      'mixed' => ('↕', const Color(0xFFC98A1B)),
      _ => ('·', theme.colorScheme.onSurfaceVariant),
    };
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(Radii.sm), color: color.withValues(alpha: 0.1), border: Border.all(color: color.withValues(alpha: 0.3))),
      child: Text(mark, style: TextStyle(color: color, fontWeight: FontWeight.w800, fontSize: size * 0.55, height: 1)),
    );
  }
}

class AdditivesScreen extends StatelessWidget {
  const AdditivesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('additives.title'))),
      body: ContentGate(builder: (context, c) {
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(s('additives.subtitle'))),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          DraftNote(s('additives.caveat')),
          for (final g in _groups)
            if (c.additives.any((a) => a.group == g)) ...[
              SectionTitle(s('additives.groups.$g')),
              for (final a in c.additives.where((a) => a.group == g))
                InkWell(
                  onTap: () => context.push('/additives/${a.slug}'),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: Space.s3),
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: theme.colorScheme.outline))),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(a.name.of(locale), style: theme.textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.w600)),
                        const SizedBox(height: 2),
                        Text(a.summary.of(locale), maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontSize: 13)),
                        const SizedBox(height: Space.s2),
                        Row(children: [
                          for (final area in _cardAreas)
                            Expanded(
                              child: Row(children: [
                                TrendMark(a.effects.firstWhere((e) => e.area == area).trend, size: 22),
                                const SizedBox(width: 6),
                                Flexible(child: Text(s('additives.areas.$area'), overflow: TextOverflow.ellipsis, style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant))),
                              ]),
                            ),
                        ]),
                      ]),
                    ),
                  ),
                ),
            ],
        ]);
      }),
    );
  }
}

class AdditiveDetailScreen extends StatelessWidget {
  const AdditiveDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('additives.title'))),
      body: ContentGate(builder: (context, c) {
        final a = c.additives.where((x) => x.slug == slug).firstOrNull;
        if (a == null) return const SizedBox.shrink();
        Widget heading(String t) => Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s2),
              child: Text(t, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
            );
        Widget bullets(List<String> items, [Color? color]) =>
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(items, color: color));
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Pill(s('additives.groups.${a.group}'), color: BrandColors.teal),
              const SizedBox(height: Space.s2),
              Text(a.name.of(locale), style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: Space.s2),
              Text(a.summary.of(locale), style: theme.textTheme.bodyLarge),
              const SizedBox(height: Space.s4),
              EffectCompass(
                center: s('additives.basePolymer'),
                title: a.name.of(locale),
                subtitle: s('additives.compassTitle'),
                effects: [for (final e in a.effects) (s('additives.areas.${e.area}'), e.trend, s('additives.trends.${e.trend}'))],
              ),
            ]),
          ),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          heading(s('additives.whyUsed')),
          bullets(a.whyUsed.of(locale)),
          heading(s('additives.effects')),
          DraftNote(s('additives.caveat')),
          const SizedBox(height: Space.s2),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Card(
              child: Column(children: [
                for (final e in a.effects)
                  ListTile(
                    leading: TrendMark(e.trend),
                    title: Text('${s('additives.areas.${e.area}')} · ${s('additives.trends.${e.trend}')}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text(e.note.of(locale)),
                  ),
              ]),
            ),
          ),
          heading(s('additives.dependsOn')),
          bullets(a.dependsOn.of(locale), BrandColors.teal),
          heading(s('additives.watchOut')),
          bullets(a.watchOut.of(locale), theme.colorScheme.error),
          heading(s('additives.polymers')),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
              for (final p in a.typicalPolymers)
                ActionChip(label: Text(c.polymer(p)?.abbreviation ?? p.toUpperCase()), onPressed: () => context.go('/materials/$p')),
            ]),
          ),
          if (a.relatedTests.isNotEmpty) ...[
            heading(s('additives.tests')),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                for (final t in a.relatedTests)
                  ActionChip(label: Text(c.testMethod(t)?.name.of(locale) ?? t), onPressed: () => context.go('/testing/$t')),
              ]),
            ),
          ],
        ]);
      }),
    );
  }
}
