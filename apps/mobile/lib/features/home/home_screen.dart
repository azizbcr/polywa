import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/extrusion_scene.dart';
import '../common/anim/moulding_scene.dart';
import '../common/anim/scene.dart';
import '../common/anim/scene_card.dart';
import '../common/anim/test_scene.dart';
import '../common/ui.dart';
import '../learn/markets_screen.dart';

/// Home: search, every section grouped, the production methods, animations, markets, quick recommend, tips, term of the day.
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
        // Every section of the app, grouped the way the web menu groups them.
        final groups = [
          ('materials', [
            ('polymers', '/materials', c.polymers.length, Icons.hexagon_outlined),
            ('markets', '/markets', 0, Icons.factory_outlined),
            ('tradeNames', '/trade-names', 0, Icons.sell_outlined),
            ('additives', '/additives', 0, Icons.science_outlined),
            ('recycling', '/recycling', 0, Icons.recycling),
          ]),
          ('production', [
            ('processes', '/processes', 0, Icons.precision_manufacturing_outlined),
            ('troubleshooting', '/processes/troubleshooting', defects, Icons.build_outlined),
            ('testing', '/testing', c.testMethods.length, Icons.straighten),
            ('quality', '/quality', 0, Icons.verified_outlined),
          ]),
          ('tools', [
            ('compare', '/compare', 0, Icons.compare_arrows),
            ('recommend', '/recommend', 0, Icons.tune),
            ('calculators', '/calculate', 0, Icons.calculate_outlined),
            ('glossary', '/glossary', c.glossary.length, Icons.menu_book_outlined),
          ]),
        ];
        const tabs = {'/materials', '/testing', '/compare', '/recommend'};
        void open(String route) => tabs.contains(route) ? context.go(route) : context.push(route);
        return ListView(
          padding: EdgeInsets.zero,
          children: [
            _Hero(count: c.polymers.length),
            SectionTitle(s('home4.indexTitle')),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
              child: Text(s('home4.indexLead'), style: theme.textTheme.bodyMedium?.copyWith(color: muted, height: 1.45)),
            ),
            for (final (group, items) in groups) ...[
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s1),
                child: Container(
                  padding: const EdgeInsets.only(bottom: 6),
                  decoration: BoxDecoration(border: Border(bottom: BorderSide(color: theme.colorScheme.onSurface, width: 2))),
                  child: Text(s('sections.groups.$group'), style: theme.textTheme.titleMedium?.copyWith(fontFamily: AppFonts.display, fontSize: 19, fontWeight: FontWeight.w700)),
                ),
              ),
              for (final (key, route, count, icon) in items)
                RuledRow(
                  leading: Icon(icon, size: 22, color: theme.colorScheme.primary),
                  title: s('sections.items.$key.title'),
                  subtitle: s('sections.items.$key.body', {'count': count}),
                  onTap: () => open(route),
                ),
            ],
            _Processes(processes: c.processes),
            SectionTitle(s('home2.watch.title')),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
              child: Text(s('home2.watch.lead'), style: theme.textTheme.bodyMedium?.copyWith(color: muted, height: 1.4)),
            ),
            SizedBox(
              height: 196,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
                children: [
                  for (final (title, scene, route) in [
                    (s('home2.watch.test'), TestScene('tensile', (k) => s('testAnim.tensile.$k')) as Scene, '/testing/tensile'),
                    (s('home2.watch.defect'), MouldingScene('short-shot', tag: s('defectAnim.short-shot.tag'), pressure: s('defectAnim.common.pressure')), '/processes/troubleshooting'),
                    (s('home2.watch.extrusion'), ExtrusionScene('melt-fracture', tag: s('extrusionAnim.melt-fracture.tag'), pressure: s('defectAnim.common.pressure'), cue: s('extrusionAnim.melt-fracture.cue')), '/processes/troubleshooting'),
                  ]) ...[
                    SceneCard(
                      scene: scene,
                      title: title,
                      open: s('home2.watch.open'),
                      width: 290,
                      onTap: () => route.startsWith('/testing') ? context.go(route) : context.push(route),
                    ),
                    const SizedBox(width: 10),
                  ],
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
              child: Wrap(spacing: 8, runSpacing: 8, children: [
                for (final (text, route, push) in [
                  (s('home2.watch.allDefects', {'count': MouldingScene.variants.length + ExtrusionScene.variants.length}), '/processes/troubleshooting', true),
                  (s('home2.watch.allTests', {'count': TestScene.tests.length}), '/testing', false),
                ])
                  ActionChip(
                    avatar: Icon(Icons.play_arrow, size: 16, color: theme.colorScheme.primary),
                    label: Text(text),
                    onPressed: () => push ? context.push(route) : context.go(route),
                  ),
              ]),
            ),
            SectionTitle(s('markets.homeTitle')),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
              child: Text(s('markets.homeLead'), style: theme.textTheme.bodyMedium?.copyWith(color: muted, height: 1.4)),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
              child: Column(children: [
                MarketTile(market: c.markets.first, locale: locale, count: s('markets.count', {'count': c.markets.first.polymers.length}), showBlurb: true, height: 190),
                const SizedBox(height: 10),
                for (var i = 1; i < c.markets.length; i += 2)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: Row(children: [
                      for (final m in c.markets.skip(i).take(2)) ...[
                        if (m != c.markets[i]) const SizedBox(width: 10),
                        Expanded(child: MarketTile(market: m, locale: locale, count: s('markets.count', {'count': m.polymers.length}))),
                      ],
                    ]),
                  ),
              ]),
            ),
            Align(
              alignment: Alignment.centerLeft,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: Space.s2),
                child: TextButton(onPressed: () => context.push('/markets'), child: Text(s('markets.back'))),
              ),
            ),
            _QuickRecommend(needs: c.needs),
            SectionTitle(s('home2.insightsTitle')),
            for (final t in tips)
              Builder(builder: (context) {
                final route = tipRoute(t);
                return Padding(
                  padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0),
                  child: Material(
                    color: theme.colorScheme.surface,
                    shape: RoundedRectangleBorder(side: BorderSide(color: theme.colorScheme.outline)),
                    child: InkWell(
                      onTap: route == null ? null : () => route.startsWith('/glossary') || route.startsWith('/processes') ? context.push(route) : context.go(route),
                      child: Padding(
                        padding: const EdgeInsets.all(Space.s4),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            color: t.kind == 'fact' ? BrandColors.navy : theme.colorScheme.primary,
                            child: Text(s('home2.tipKind.${t.kind}'), style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                          ),
                          const SizedBox(height: Space.s2),
                          Text(t.title.of(locale), style: theme.textTheme.titleMedium?.copyWith(fontSize: 19)),
                          const SizedBox(height: Space.s1),
                          Text(t.body.of(locale), style: theme.textTheme.bodyMedium?.copyWith(color: muted, height: 1.45)),
                        ]),
                      ),
                    ),
                  ),
                );
              }),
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

/// Ink band: every production method by name, so the section is visible without opening a menu.
class _Processes extends StatelessWidget {
  const _Processes({required this.processes});
  final List<Process> processes;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    return Container(
      margin: const EdgeInsets.only(top: Space.s8),
      color: BrandColors.navy,
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s6),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(s('home4.procTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 32, fontWeight: FontWeight.w700, height: 1.05)),
        const SizedBox(height: 6),
        Container(width: 40, height: 3, color: BrandColors.teal),
        const SizedBox(height: Space.s3),
        Text(s('home4.procLead', {'count': processes.length}), style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 14.5, height: 1.45)),
        const SizedBox(height: Space.s3),
        for (final p in processes)
          InkWell(
            onTap: () => context.push('/processes/${p.slug}'),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: Space.s3),
              decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Color(0x33FFFFFF)))),
              child: Row(children: [
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(p.name.of(locale), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 21, fontWeight: FontWeight.w700, height: 1.1)),
                    const SizedBox(height: 2),
                    Text(p.summary.of(locale), maxLines: 2, overflow: TextOverflow.ellipsis, style: TextStyle(color: Colors.white.withValues(alpha: 0.75), fontSize: 13.5, height: 1.4)),
                  ]),
                ),
                const SizedBox(width: Space.s2),
                const Icon(Icons.chevron_right, color: BrandColors.teal),
              ]),
            ),
          ),
        const SizedBox(height: Space.s3),
        TextButton(
          style: TextButton.styleFrom(foregroundColor: Colors.white, padding: EdgeInsets.zero),
          onPressed: () => context.push('/processes'),
          child: Text('${s('home4.procAll')} →', style: const TextStyle(fontWeight: FontWeight.w700, decoration: TextDecoration.underline, decorationColor: BrandColors.teal)),
        ),
      ]),
    );
  }
}

/// White brand bar, then the full-bleed plant photo with the centred headline, two actions and the search box.
class _Hero extends StatelessWidget {
  const _Hero({required this.count});
  final int count;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    final fg = theme.colorScheme.onSurface;
    return Column(children: [
      Container(
        color: theme.colorScheme.surface,
        padding: EdgeInsets.fromLTRB(Space.s4, MediaQuery.paddingOf(context).top + 6, Space.s2, 6),
        child: Row(children: [
          Container(
            width: 34,
            height: 34,
            color: BrandColors.navy,
            alignment: Alignment.center,
            child: const Text('P', style: TextStyle(fontFamily: AppFonts.display, color: BrandColors.teal, fontSize: 22, fontWeight: FontWeight.w700)),
          ),
          const SizedBox(width: 10),
          Text.rich(const TextSpan(text: 'polywa', children: [TextSpan(text: '.', style: TextStyle(color: BrandColors.teal))]),
              style: TextStyle(fontFamily: AppFonts.display, color: fg, fontSize: 26, fontWeight: FontWeight.w700)),
          const Spacer(),
          IconButton(tooltip: s('search.title'), icon: Icon(Icons.search, color: fg), onPressed: () => context.push('/search')),
          IconButton(tooltip: s('nav.settings'), icon: Icon(Icons.settings_outlined, color: fg), onPressed: () => context.push('/settings')),
        ]),
      ),
      Container(height: 6, color: theme.colorScheme.primary),
      Stack(children: [
        // Chemical plant at night by waa towaw (Unsplash License); falls back to the bundled image offline.
        Positioned.fill(
          child: Image.network(
            'https://images.unsplash.com/photo-1768128834332-7d3479c8d634?w=1400&q=80&fm=jpg&fit=crop',
            fit: BoxFit.cover,
            alignment: const Alignment(0.3, 0.1),
            errorBuilder: (_, _, _) => Image.asset('assets/img/hero-pellets.jpg', fit: BoxFit.cover, alignment: const Alignment(0.6, 0)),
          ),
        ),
        const Positioned.fill(child: ColoredBox(color: Color(0xB016191D))),
        Padding(
          padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s8),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('home2.heroBadge', {'count': count}), style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 13.5, fontWeight: FontWeight.w600)),
            const SizedBox(height: Space.s3),
            Text(s('home2.heroTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 40, height: 1.02, fontWeight: FontWeight.w700)),
            const SizedBox(height: Space.s3),
            Text(s('home2.heroLead'), style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 14.5, height: 1.45)),
            const SizedBox(height: Space.s4),
            Row(children: [
              Flexible(child: FilledButton(onPressed: () => context.go('/materials'), child: Text(s('home2.heroCta'), maxLines: 1, overflow: TextOverflow.ellipsis))),
              const SizedBox(width: 10),
              Flexible(
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: Colors.white, foregroundColor: BrandColors.navy),
                  onPressed: () => context.push('/processes/troubleshooting'),
                  child: Text(s('home3.heroCtaFix'), maxLines: 1, overflow: TextOverflow.ellipsis),
                ),
              ),
            ]),
            const SizedBox(height: Space.s4),
            Material(
              color: Colors.white,
              child: InkWell(
                onTap: () => context.push('/search'),
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(Space.s3, 6, 6, 6),
                  child: Row(children: [
                    const Icon(Icons.search, color: Color(0xFF6B7480), size: 20),
                    const SizedBox(width: Space.s2),
                    Expanded(child: Text(s('home2.searchHint'), maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(color: Color(0xFF6B7480), fontSize: 14))),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                      color: BrandColors.navy,
                      child: Text(s('home2.searchButton'), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 13.5)),
                    ),
                  ]),
                ),
              ),
            ),
            const SizedBox(height: Space.s3),
            Wrap(spacing: 8, runSpacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
              Text('${s('home2.popular')}:', style: TextStyle(color: Colors.white.withValues(alpha: 0.75), fontSize: 13)),
              for (final p in const [('pp', 'PP'), ('pa6', 'PA6'), ('abs', 'ABS'), ('pc', 'PC'), ('peek', 'PEEK')])
                InkWell(
                  onTap: () => context.go('/materials/${p.$1}'),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(border: Border.all(color: const Color(0x55FFFFFF))),
                    child: Text(p.$2, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),
                  ),
                ),
            ]),
          ]),
        ),
      ]),
    ]);
  }
}

/// Orange band with a white card: tick what the part needs, open the recommender with those needs.
class _QuickRecommend extends StatefulWidget {
  const _QuickRecommend({required this.needs});
  final List<Need> needs;
  @override
  State<_QuickRecommend> createState() => _QuickRecommendState();
}

class _QuickRecommendState extends State<_QuickRecommend> {
  static const _keys = ['impact', 'heat', 'chemical', 'transparency', 'flexibility', 'weathering', 'food_contact', 'low_cost'];
  final _on = <String>{};

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    final locale = s.locale.languageCode;
    final needs = widget.needs;
    return Container(
      margin: const EdgeInsets.only(top: Space.s8),
      color: theme.colorScheme.primary,
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(s('home3.quickTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 30, fontWeight: FontWeight.w700, height: 1.05)),
        const SizedBox(height: Space.s2),
        Text(s('home3.quickLead'), style: const TextStyle(color: Colors.white, fontSize: 14.5, height: 1.45)),
        const SizedBox(height: Space.s4),
        Container(
          color: theme.colorScheme.surface,
          padding: const EdgeInsets.all(Space.s4),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('home3.quickFormTitle'), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 21, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Container(width: 40, height: 3, color: BrandColors.teal),
            const SizedBox(height: Space.s3),
            Wrap(spacing: 8, runSpacing: 8, children: [
              for (final k in _keys)
                if (needs.where((n) => n.key == k).firstOrNull case final n?)
                  FilterChip(
                    label: Text(n.label.of(locale)),
                    selected: _on.contains(k),
                    onSelected: (v) => setState(() => v ? _on.add(k) : _on.remove(k)),
                  ),
            ]),
            const SizedBox(height: Space.s4),
            SizedBox(
              width: double.infinity,
              child: FilledButton(
                style: FilledButton.styleFrom(backgroundColor: BrandColors.navy, foregroundColor: Colors.white),
                onPressed: () => context.go(Uri(path: '/recommend', queryParameters: _on.isEmpty ? null : {'need': _keys.where(_on.contains).join(',')}).toString()),
                child: Text(s('home3.quickSubmit')),
              ),
            ),
          ]),
        ),
      ]),
    );
  }
}
