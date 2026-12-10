import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Home: what Polywa is for, the four main jobs, then "Did you know?", other tools and the term of the day.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  static String? tipRoute(Tip t) => switch (t.linkType) {
        'polymer' => '/materials/${t.linkSlug}',
        'test' => '/testing/${t.linkSlug}',
        'term' => '/glossary',
        'process' => '/processes',
        _ => null,
      };


  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    return Scaffold(
      body: ContentGate(builder: (context, c) {
        final day = DateTime.now().millisecondsSinceEpoch ~/ 86400000;
        final start = day % c.tips.length;
        final tips = [...c.tips.sublist(start), ...c.tips.sublist(0, start)].take(6).toList();
        final term = c.glossary[day % c.glossary.length];
        final defects = c.defects.length;
        // The four jobs people come here for: pick, weigh up, shortlist, fix.
        final tasks = [
          ('find', '/materials', c.polymers.length, BrandColors.blue, false),
          ('compare', '/compare', 0, BrandColors.navy, false),
          ('recommend', '/recommend', 0, BrandColors.navy, false),
          ('fix', '/processes/troubleshooting', defects > 3 ? defects - 3 : 0, const Color(0xFFB5562B), true),
        ];
        final tools = [
          ('calculators', '/calculate'),
          ('additives', '/additives'),
          ('recycling', '/recycling'),
          ('processes', '/processes'),
          ('glossary', '/glossary'),
        ];
        return ListView(
          padding: EdgeInsets.zero,
          children: [
            const _Hero(),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, 0),
              child: Text(s('home2.tasksTitle'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w600)),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
              child: GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                childAspectRatio: 1.45,
                children: [
                  for (final (key, route, count, accent, push) in tasks)
                    _TaskTile(
                      title: s('home2.task.$key.title'),
                      body: s('home2.task.$key.body', {'count': count}),
                      accent: accent,
                      onTap: () => push ? context.push(route) : context.go(route),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
              child: Text(s('home2.stats', {'polymers': c.polymers.length, 'tests': c.testMethods.length, 'defects': defects}),
                  style: theme.textTheme.bodySmall?.copyWith(color: muted)),
            ),
            SectionTitle(s('home2.tipsTitle')),
            for (final t in tips)
              Builder(builder: (context) {
                final route = tipRoute(t);
                return InkWell(
                  onTap: route == null ? null : () => route.startsWith('/glossary') || route.startsWith('/processes') ? context.push(route) : context.go(route),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                    child: Container(
                      padding: const EdgeInsets.symmetric(vertical: Space.s4),
                      decoration: BoxDecoration(border: Border(bottom: BorderSide(color: theme.colorScheme.outline))),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(s('home2.tipKind.${t.kind}'), style: theme.textTheme.labelMedium?.copyWith(color: t.kind == 'fact' ? theme.colorScheme.primary : theme.colorScheme.secondary, fontWeight: FontWeight.w600)),
                        const SizedBox(height: 2),
                        Text(t.title.of(locale), style: theme.textTheme.titleMedium),
                        const SizedBox(height: Space.s1),
                        Text(t.body.of(locale), style: theme.textTheme.bodyMedium?.copyWith(color: muted, height: 1.45)),
                      ]),
                    ),
                  ),
                );
              }),
            DraftNote(s('home2.draftNote')),
            SectionTitle(s('home2.toolsTitle')),
            for (final (key, route) in tools) RuledRow(title: s('home2.tools.$key'), onTap: () => context.push(route)),
            SectionTitle(s('home2.termTitle')),
            InkWell(
              onTap: () => context.push('/glossary?q=${Uri.encodeComponent(term.term.of(locale))}'),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s12),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(term.term.of(locale), style: theme.textTheme.headlineSmall),
                  Text(term.term.of(locale == 'tr' ? 'en' : 'tr'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
                  const SizedBox(height: Space.s2),
                  Text(term.definition.of(locale), style: theme.textTheme.bodyMedium?.copyWith(height: 1.5)),
                ]),
              ),
            ),
          ],
        );
      }),
    );
  }
}

class _TaskTile extends StatelessWidget {
  const _TaskTile({required this.title, required this.body, required this.accent, required this.onTap});
  final String title;
  final String body;
  final Color accent;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Material(
      color: theme.colorScheme.surfaceContainerLowest,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.sm), side: BorderSide(color: theme.colorScheme.outline)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Container(
          decoration: BoxDecoration(border: Border(top: BorderSide(color: accent, width: 4))),
          padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, Space.s2),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(title, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 17, fontWeight: FontWeight.w700, height: 1.1)),
            const SizedBox(height: Space.s1),
            Expanded(child: Text(body, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, height: 1.35), overflow: TextOverflow.fade)),
          ]),
        ),
      ),
    );
  }
}

/// Ink band with the one-line answer to "what is Polywa for?".
class _Hero extends StatelessWidget {
  const _Hero();

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final white70 = Colors.white.withValues(alpha: 0.72);
    return Container(
      color: BrandColors.navy,
      padding: EdgeInsets.fromLTRB(Space.s4, MediaQuery.paddingOf(context).top + Space.s1, Space.s4, Space.s6),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Text('Polywa', style: TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 20, fontWeight: FontWeight.w700)),
          const Spacer(),
          IconButton(tooltip: s('search.title'), icon: const Icon(Icons.search, color: Colors.white), onPressed: () => context.push('/search')),
          IconButton(tooltip: s('nav.settings'), icon: const Icon(Icons.settings_outlined, color: Colors.white), onPressed: () => context.push('/settings')),
        ]),
        const SizedBox(height: Space.s4),
        Text(s('home2.heroTitle'),
            style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 31, height: 1.06, fontWeight: FontWeight.w700, letterSpacing: -0.4)),
        const SizedBox(height: Space.s3),
        Text(s('home2.heroLead'), style: TextStyle(color: white70, fontSize: 14.5, height: 1.45)),
      ]),
    );
  }
}
