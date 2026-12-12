import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/recycling_line.dart';
import '../common/anim/figures.dart';
import 'process_deep_screen.dart' show PartExplorer;
import '../common/ui.dart';

Widget _sub(BuildContext context, String t) => Padding(
      padding: const EdgeInsets.only(top: Space.s3, bottom: 6),
      child: Text(t, style: Theme.of(context).textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
    );

Color _success(BuildContext context) => Theme.of(context).brightness == Brightness.dark ? DarkColors.success : LightColors.success;

Widget _testChips(BuildContext context, Content c, List<String> slugs) {
  final locale = context.s.locale.languageCode;
  return Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
    for (final t in slugs) ActionChip(label: Text(c.testMethod(t)?.name.of(locale) ?? t), onPressed: () => context.go('/testing/$t')),
  ]);
}

/// Recycling hub: routes, the mechanical recycling chain, recycled polymer guides, link to troubleshooting.
class RecyclingScreen extends StatelessWidget {
  const RecyclingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('recycling.title'))),
      body: ContentGate(builder: (context, c) {
        final routes = c.recyclingTopics.where((t) => t.kind == 'route');
        final steps = c.recyclingTopics.where((t) => t.kind == 'step').toList();
        Widget tile(RecyclingTopic t, {Widget? leading}) => ExpansionTile(
              leading: leading,
              title: Text(t.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(t.summary.of(locale), maxLines: 2, overflow: TextOverflow.ellipsis),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t.summary.of(locale)),
                _sub(context, s('recycling.points')),
                Bullets(t.points.of(locale), color: _success(context)),
                _sub(context, s('recycling.watchOut')),
                Bullets(t.watchOut.of(locale), color: theme.colorScheme.error),
              ],
            );
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(s('recycling.subtitle'))),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          SectionTitle(s('recycling.routes')),
          for (final r in routes) tile(r),
          SectionTitle(s('recycling.chain')),
          PartExplorer(
            machine: const RecyclingLineScene(),
            does: s('recycling.lineDoes'),
            watch: s('recycling.watchOut'),
            parts: [
              for (final t in steps) (key: t.slug, name: t.name.of(locale), does: [t.summary.of(locale), for (final p in t.points.of(locale)) '• $p'].join('\n'), watch: t.watchOut.of(locale).map((w) => '$w.').join(' ')),
            ],
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, 0),
            child: Text(s('recycling.lineHint'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          SectionTitle(s('recycling.polymers')),
          for (final r in c.recycledPolymers)
            RuledRow(
              leading: SizedBox(
                width: 56,
                child: Text('r${r.slug.substring(1).toUpperCase()}', style: const TextStyle(fontFamily: 'BarlowCondensed', fontWeight: FontWeight.w700, fontSize: 18, color: BrandColors.teal)),
              ),
              title: r.name.of(locale),
              onTap: () => context.push('/recycling/${r.slug}'),
            ),
          const SizedBox(height: Space.s6),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Material(
              color: BrandColors.navy,
              borderRadius: BorderRadius.circular(Radii.md),
              child: InkWell(
                borderRadius: BorderRadius.circular(Radii.md),
                onTap: () => context.push('/recycling/troubleshooting'),
                child: Padding(
                  padding: const EdgeInsets.all(Space.s4),
                  child: Row(children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(s('recycling.troubleshooting'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16)),
                        const SizedBox(height: 4),
                        Text(s('recycling.troubleshootingLead'), style: TextStyle(color: Colors.white.withValues(alpha: 0.75))),
                      ]),
                    ),
                    const Icon(Icons.arrow_forward, color: Colors.white),
                  ]),
                ),
              ),
            ),
          ),
        ]);
      }),
    );
  }
}

class RecycledPolymerScreen extends StatelessWidget {
  const RecycledPolymerScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('recycling.title'))),
      body: ContentGate(builder: (context, c) {
        final r = c.recycledPolymers.where((x) => x.slug == slug).firstOrNull;
        if (r == null) return const SizedBox.shrink();
        final blocks = [
          ('sources', r.sources, theme.colorScheme.primary),
          ('challenges', r.challenges, theme.colorScheme.error),
          ('tips', r.processingTips, _success(context)),
          ('qcFocus', r.qcFocus, BrandColors.teal),
        ];
        return ListView(padding: const EdgeInsets.all(Space.s4), children: [
          Text(r.name.of(locale), style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
          const SizedBox(height: Space.s2),
          Text(r.summary.of(locale), style: theme.textTheme.bodyLarge),
          const SizedBox(height: Space.s4),
          RecycleLoop(
            center: 'r${r.slug.substring(1).toUpperCase()}',
            stations: [for (var i = 0; i < 5; i++) s('recycling.loop.s$i')],
            note: s('recycling.loopNote'),
          ),
          for (final (key, list, color) in blocks) ...[_sub(context, s('recycling.$key')), Bullets(list.of(locale), color: color)],
          _sub(context, s('recycling.appliesTo')),
          Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
            for (final p in r.polymers) ActionChip(label: Text(c.polymer(p)?.abbreviation ?? p.toUpperCase()), onPressed: () => context.go('/materials/$p')),
          ]),
          _sub(context, s('recycling.tests')),
          _testChips(context, c, r.relatedTests),
          const SizedBox(height: Space.s3),
          Text(s('content.inReviewNote'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
        ]);
      }),
    );
  }
}

class RecyclingTroubleshootingScreen extends StatelessWidget {
  const RecyclingTroubleshootingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    return Scaffold(
      appBar: AppBar(title: Text(s('recycling.troubleshooting'))),
      body: ContentGate(builder: (context, c) {
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(s('recycling.troubleshootingLead'))),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          const SizedBox(height: Space.s2),
          for (final p in c.recyclingProblems)
            ExpansionTile(
              title: Text(p.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(p.symptoms.of(locale).join(' · '), maxLines: 2, overflow: TextOverflow.ellipsis),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _sub(context, s('recycling.symptoms')),
                Bullets(p.symptoms.of(locale)),
                _sub(context, s('recycling.causes')),
                Bullets(p.causes.of(locale), color: const Color(0xFFC98A1B)),
                _sub(context, s('recycling.actions')),
                Bullets(p.actions.of(locale), color: _success(context)),
                _sub(context, s('recycling.tests')),
                _testChips(context, c, p.relatedTests),
              ],
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
            child: RuledNote(
              onTap: () => context.push('/recycling/mfi-guide'),
              child: Row(children: [
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(s('mfiGuide.cta'), style: Theme.of(context).textTheme.titleMedium),
                    Text(s('mfiGuide.ctaBody'), style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 13)),
                  ]),
                ),
                Icon(Icons.chevron_right, color: Theme.of(context).colorScheme.onSurfaceVariant),
              ]),
            ),
          ),
          SectionTitle(s('recycling.qc')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(s('recycling.qcLead'))),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
            child: RuledNote(
              onTap: () => context.push('/recycling/qc-form'),
              child: Row(children: [
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(s('qcForm.cta'), style: Theme.of(context).textTheme.titleMedium),
                    Text(s('qcForm.ctaBodyApp'), style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 13)),
                  ]),
                ),
                Icon(Icons.chevron_right, color: Theme.of(context).colorScheme.onSurfaceVariant),
              ]),
            ),
          ),
          for (final q in c.recyclingQc)
            ListTile(
              leading: const Icon(Icons.check_box_outlined, color: BrandColors.teal),
              title: Text(q.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(q.why.of(locale)),
              trailing: q.testMethod == null ? null : const Icon(Icons.chevron_right),
              onTap: q.testMethod == null ? null : () => context.go('/testing/${q.testMethod}'),
            ),
        ]);
      }),
    );
  }
}

/// Recycled MFI shift guide: likely causes when MFI is higher or lower than the virgin reference, per family.
class MfiGuideScreen extends StatelessWidget {
  const MfiGuideScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    const warn = Color(0xFFC98A1B);
    return Scaffold(
      appBar: AppBar(title: Text(s('mfiGuide.title'))),
      body: ContentGate(builder: (context, c) {
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(s('mfiGuide.lead'))),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
            child: Text(s('mfiGuide.noNumbers'), style: Theme.of(context).textTheme.bodySmall),
          ),
          SectionTitle(s('mfiGuide.rules')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(c.mfiRules.of(locale), color: _success(context))),
          const SizedBox(height: Space.s3),
          for (final g in c.mfiShifts)
            ExpansionTile(
              title: Text(g.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _sub(context, '↑ ${s('mfiGuide.up')}'),
                Text(s('mfiGuide.upHint'), style: Theme.of(context).textTheme.bodySmall),
                Bullets(g.up.of(locale), color: warn),
                _sub(context, '↓ ${s('mfiGuide.down')}'),
                Text(s('mfiGuide.downHint'), style: Theme.of(context).textTheme.bodySmall),
                Bullets(g.down.of(locale), color: warn),
                _sub(context, s('mfiGuide.checks')),
                Bullets(g.checks.of(locale), color: _success(context)),
                _sub(context, s('mfiGuide.tests')),
                _testChips(context, c, g.relatedTests),
              ],
            ),
        ]);
      }),
    );
  }
}
