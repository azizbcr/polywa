import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Home: search-style entry into the recommender, "Did you know?" cards, main areas and other tools.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  static String? tipRoute(Tip t) => switch (t.linkType) {
        'polymer' => '/materials/${t.linkSlug}',
        'test' => '/testing/${t.linkSlug}',
        'term' => '/glossary',
        'process' => '/processes',
        _ => null,
      };

  static const _case = ['pp', 'pe', 'pvc', 'ps', 'abs', 'pet', 'pa6', 'pa66', 'pc', 'pmma', 'pom', 'peek'];
  static const _natural = {
    'pp': PlaqueFinish.milky, 'pe': PlaqueFinish.milky, 'pvc': PlaqueFinish.clear, 'ps': PlaqueFinish.clear,
    'abs': PlaqueFinish.ivory, 'pet': PlaqueFinish.clear, 'pa6': PlaqueFinish.milky, 'pa66': PlaqueFinish.milky,
    'pc': PlaqueFinish.clear, 'pmma': PlaqueFinish.clear, 'pom': PlaqueFinish.milky, 'peek': PlaqueFinish.tan,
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
        final sample = [for (final slug in _case) if (c.polymer(slug) case final p?) p];
        final quick = [
          ('materials', '/materials', c.polymers.length),
          ('testing', '/testing', c.testMethods.length),
          ('compare', '/compare', 0),
          ('recommend', '/recommend', 0),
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
            _Hero(
              polymers: c.polymers.length,
              tests: c.testMethods.length,
              onSearch: (q) => context.go(Uri(path: '/recommend', queryParameters: q.trim().isEmpty ? null : {'q': q}).toString()),
              sample: [
                for (final p in sample)
                  GestureDetector(
                    onTap: () => context.go('/materials/${p.slug}'),
                    child: Plaque(abbreviation: p.abbreviation, structureClass: p.structureClass, finish: _natural[p.slug], width: 50),
                  ),
              ],
            ),
            SectionTitle(s('home2.quickTitle')),
            for (final (key, route, count) in quick)
              RuledRow(title: s('home2.quick.$key.title'), subtitle: s('home2.quick.$key.body', {'count': count}), onTap: () => context.go(route)),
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

class _Hero extends StatefulWidget {
  const _Hero({required this.onSearch, required this.polymers, required this.tests, required this.sample});
  final ValueChanged<String> onSearch;
  final int polymers;
  final int tests;
  final List<Widget> sample;

  @override
  State<_Hero> createState() => _HeroState();
}

class _HeroState extends State<_Hero> {
  final _ctrl = TextEditingController();

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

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
        const SizedBox(height: Space.s6),
        Text(s('home2.heroTitle'),
            style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 34, height: 1.02, fontWeight: FontWeight.w700, letterSpacing: -0.5)),
        const SizedBox(height: Space.s3),
        Text(s('home2.heroLead', {'polymers': widget.polymers, 'tests': widget.tests}), style: TextStyle(color: white70, fontSize: 15, height: 1.45)),
        const SizedBox(height: Space.s6),
        Text(s('home2.recommendLabel'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
        const SizedBox(height: Space.s2),
        Container(
          padding: const EdgeInsets.only(left: Space.s3),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(Radii.md)),
          child: Row(children: [
            Expanded(
              child: TextField(
                controller: _ctrl,
                style: const TextStyle(color: LightColors.text),
                textInputAction: TextInputAction.search,
                onSubmitted: widget.onSearch,
                decoration: InputDecoration(
                  hintText: s('home2.searchPlaceholder'),
                  hintStyle: const TextStyle(color: LightColors.textMuted, fontSize: 14),
                  filled: false,
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(vertical: 14),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(5),
              child: FilledButton(onPressed: () => widget.onSearch(_ctrl.text), child: Text(s('home2.searchCta'))),
            ),
          ]),
        ),
        const SizedBox(height: Space.s8),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.only(top: Space.s3),
          decoration: BoxDecoration(border: Border(top: BorderSide(color: Colors.white.withValues(alpha: 0.18)))),
          child: Text(s('home2.sampleCase'), style: TextStyle(color: white70, fontSize: 13)),
        ),
        const SizedBox(height: Space.s3),
        Wrap(spacing: 8, runSpacing: 10, children: widget.sample),
      ]),
    );
  }
}
