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
        Widget block(String title, List<String> items, Color color) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              SectionTitle(title, padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3)),
              Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(items, color: color)),
            ]);
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s4),
            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
              Plaque(abbreviation: p.abbreviation, structureClass: p.structureClass, width: 76),
              const SizedBox(width: Space.s4),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(p.name.of(locale), style: theme.textTheme.headlineMedium?.copyWith(height: 1.05)),
                  const SizedBox(height: Space.s2),
                  Text([s('polymers.structureClass.${p.structureClass}'), c.categories[p.category]?.of(locale) ?? '', if (p.morphology != null) s('polymers.morphologyValues.${p.morphology}')].where((x) => x.isNotEmpty).join(', '),
                      style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ]),
              ),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Divider(height: 2, thickness: 2, color: theme.colorScheme.onSurface),
          ),
          const SizedBox(height: Space.s4),
          if (o != null) ...[
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(o.summary.of(locale), style: theme.textTheme.bodyLarge?.copyWith(height: 1.5))),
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
