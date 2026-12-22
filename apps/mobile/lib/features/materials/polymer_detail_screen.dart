import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';
import 'processing_sheets.dart';

/// Qualitative overview of one polymer (draft editorial text, no property values), plus where it is used,
/// how it is processed and shop-floor processing notes (same content as the web polymer page).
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
          ],
          if (c.processingData[slug] case final d?) ProcessingSheets(d),
          if (c.tradeNamesFor(slug) case final brands when brands.isNotEmpty) ...[
            SectionTitle(s('polymers.tradeNames')),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                for (final b in brands)
                  ActionChip(
                    avatar: const Icon(Icons.sell_outlined, size: 18),
                    label: Text(b.name),
                    tooltip: b.owner,
                    onPressed: () => context.push(Uri(path: '/trade-names', queryParameters: {'q': b.name}).toString()),
                  ),
              ]),
            ),
          ],
          ..._deepSections(context, c, locale),
          if (o != null || c.polymerProcessing[slug] != null) ...[
            const SizedBox(height: Space.s4),
            ReviewNote(label: s(c.isReviewed('overviews', slug) ? 'content.reviewed' : 'content.inReview'), note: s(c.isReviewed('overviews', slug) ? 'content.reviewedNote' : 'content.inReviewNote'), reviewed: c.isReviewed('overviews', slug)),
          ],
        ]);
      }),
    );
  }

  List<Widget> _deepSections(BuildContext context, Content c, String l) {
    final s = context.s;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    final scenes = c.scenesFor(slug);
    final made = c.processesFor(slug);
    final proc = c.polymerProcessing[slug];
    Widget title(String t, [String? lead]) => Padding(
          padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(t, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 22, fontWeight: FontWeight.w700, height: 1.15)),
            if (lead != null) ...[const SizedBox(height: Space.s1), Text(lead, style: theme.textTheme.bodyMedium?.copyWith(color: muted))],
          ]),
        );
    final card = BoxDecoration(color: theme.colorScheme.surfaceContainer, borderRadius: BorderRadius.circular(Radii.md), border: Border.all(color: theme.colorScheme.outlineVariant));
    final dryColor = switch (proc?.drying) { 'must' => const Color(0xFFFF9A62), 'recommended' => const Color(0xFFF5B544), _ => const Color(0xFF34D399) };
    return [
      if (scenes.isNotEmpty) ...[
        title(s('polymers.deep.whereUsed'), s('polymers.deep.whereUsedLead')),
        for (final e in scenes.entries)
          Container(
            margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
            padding: const EdgeInsets.all(Space.s3),
            decoration: card,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              InkWell(
                onTap: () => context.push('/markets/${e.key}'),
                child: Row(children: [
                  Expanded(child: Text(c.markets.where((m) => m.slug == e.key).firstOrNull?.name.of(l) ?? e.key, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 16, fontWeight: FontWeight.w700))),
                  Icon(Icons.chevron_right, color: muted),
                ]),
              ),
              const SizedBox(height: Space.s2),
              Wrap(spacing: 6, runSpacing: 6, children: [
                for (final p in e.value) ActionChip(label: Text(p.name.of(l)), onPressed: () => context.push('/markets/${e.key}')),
              ]),
            ]),
          ),
      ],
      if (made.isNotEmpty) ...[
        title(s('polymers.deep.processedBy'), s('polymers.deep.processedByLead')),
        Container(
          margin: const EdgeInsets.symmetric(horizontal: Space.s4),
          decoration: card,
          child: Column(children: [
            for (final (i, m) in made.indexed) ...[
              if (i > 0) Divider(height: 1, color: theme.colorScheme.outlineVariant),
              ListTile(
                dense: true,
                title: Text(m.name.of(l), style: const TextStyle(fontWeight: FontWeight.w600)),
                subtitle: Text(c.processes.where((p) => p.slug == m.process).firstOrNull?.name.of(l) ?? m.process, style: TextStyle(color: theme.colorScheme.primary)),
                trailing: Icon(Icons.chevron_right, color: muted),
                onTap: () => context.push('/processes/${m.process}'),
              ),
            ],
          ]),
        ),
      ],
      if (proc != null) ...[
        title(s('polymers.deep.processing')),
        Container(
          margin: const EdgeInsets.symmetric(horizontal: Space.s4),
          padding: const EdgeInsets.all(Space.s4),
          decoration: card,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('polymers.deep.drying'), style: TextStyle(color: muted, fontSize: 12, fontWeight: FontWeight.w700)),
            const SizedBox(height: Space.s2),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(99), border: Border.all(color: dryColor)),
              child: Text(s('polymers.deep.dryingNeed.${proc.drying}'), style: TextStyle(color: dryColor, fontWeight: FontWeight.w700, fontSize: 13)),
            ),
            const SizedBox(height: Space.s2),
            Text(proc.dryingNote.of(l), style: theme.textTheme.bodyMedium?.copyWith(height: 1.45)),
            const SizedBox(height: Space.s1),
            Text(s('polymers.deep.datasheet'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
          ]),
        ),
        title(s('polymers.deep.tips')),
        Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(proc.tips.of(l), color: theme.colorScheme.primary)),
        if (proc.prone.isNotEmpty) ...[
          title(s('polymers.deep.prone'), s('polymers.deep.proneLead')),
          for (final x in proc.prone)
            Container(
              margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
              decoration: card,
              child: ListTile(
                title: Text(c.defects.where((d) => d.slug == x.defect).firstOrNull?.name.of(l) ?? x.defect, style: const TextStyle(fontWeight: FontWeight.w700)),
                subtitle: Text(x.why.of(l)),
                trailing: Icon(Icons.chevron_right, color: muted),
                onTap: () => context.push('/processes/troubleshooting'),
              ),
            ),
        ],
      ],
    ];
  }
}
