import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Qualitative overview of one polymer (draft editorial text, no property values).
class PolymerDetailScreen extends StatelessWidget {
  const PolymerDetailScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(),
      body: ContentGate(builder: (context, c) {
        final p = c.polymer(slug);
        if (p == null) return Center(child: Text(s('polymers.notFound')));
        final o = c.overviews[slug];
        Widget block(String title, List<String> items, Color color) => Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                const SizedBox(height: Space.s2),
                Bullets(items, color: color),
              ]),
            );
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.all(Space.s4),
            child: Row(children: [
              PolymerBadge(polymer: p, size: 64),
              const SizedBox(width: Space.s4),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(p.name.of(locale), style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
                  Text('${s('polymers.structureClass.${p.structureClass}')} · ${c.categories[p.category]?.of(locale) ?? ''}',
                      style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ]),
              ),
            ]),
          ),
          if (o != null) ...[
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(o.summary.of(locale), style: theme.textTheme.bodyLarge)),
            block(s('polymersExtra.strengths'), o.strengths.of(locale), theme.brightness == Brightness.dark ? DarkColors.success : LightColors.success),
            block(s('polymersExtra.limitations'), o.limitations.of(locale), theme.colorScheme.error),
            block(s('polymersExtra.applications'), o.applications.of(locale), theme.colorScheme.primary),
            if (c.additivesFor(slug).isNotEmpty || c.recyclingFor(slug) != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
                child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                  for (final a in c.additivesFor(slug))
                    ActionChip(avatar: const Icon(Icons.bubble_chart_outlined, size: 18), label: Text(a.name.of(locale)), onPressed: () => context.push('/additives/${a.slug}')),
                  if (c.recyclingFor(slug) case final r?)
                    ActionChip(avatar: const Icon(Icons.recycling, size: 18), label: Text(r.name.of(locale)), onPressed: () => context.push('/recycling/${r.slug}')),
                ]),
              ),
            const SizedBox(height: Space.s4),
            DraftNote(s('content.draftNote')),
          ],
        ]);
      }),
    );
  }
}
