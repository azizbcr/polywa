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
          ('find', '/materials', c.polymers.length, Icons.hexagon_outlined, false),
          ('compare', '/compare', 0, Icons.compare_arrows, false),
          ('recommend', '/recommend', 0, Icons.auto_awesome_outlined, false),
          ('fix', '/processes/troubleshooting', defects > 3 ? defects - 3 : 0, Icons.build_outlined, true),
        ];
        final tools = [
          ('quality', '/quality'),
          ('markets', '/markets'),
          ('tradeNames', '/trade-names'),
          ('calculators', '/calculate'),
          ('additives', '/additives'),
          ('recycling', '/recycling'),
          ('processes', '/processes'),
          ('glossary', '/glossary'),
        ];
        final stats = [
          (c.polymers.length, s('home2.statLabels.polymers')),
          (c.testMethods.length, s('home2.statLabels.tests')),
          (defects, s('home2.statLabels.defects')),
          (c.glossary.length, s('home2.statLabels.terms')),
        ];
        return ListView(
          padding: EdgeInsets.zero,
          children: [
            _Hero(count: c.polymers.length),
            // Three reference areas as photo cards.
            SizedBox(
              height: 262,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, 0),
                children: [
                  for (final (key, route, photo, icon) in const [
                    ('testing', '/testing', 'photo-1764835711461-117d67799a7d', Icons.science_outlined),
                    ('processes', '/processes', 'photo-1730705788367-dbd288c40ee7', Icons.precision_manufacturing_outlined),
                    ('quality', '/quality', 'photo-1716191300020-b52dec5b70a8', Icons.verified_outlined),
                  ]) ...[
                    _ServiceCard(
                      title: s('home3.services.$key.title'),
                      body: s('home3.services.$key.body'),
                      photo: photo,
                      icon: icon,
                      onTap: () => route == '/testing' ? context.go(route) : context.push(route),
                    ),
                    const SizedBox(width: 12),
                  ],
                ],
              ),
            ),
            // Orange split: why the values can be trusted.
            Container(
              margin: const EdgeInsets.only(top: Space.s8),
              color: theme.colorScheme.primary,
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s8),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(s('home2.trustTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 32, fontWeight: FontWeight.w700, height: 1.05)),
                const SizedBox(height: Space.s2),
                Text(s('home2.trustLead'), style: const TextStyle(color: Colors.white, fontSize: 15.5, height: 1.45)),
                const SizedBox(height: Space.s4),
                for (final k in const ['sourced', 'noGuess', 'shopfloor'])
                  Padding(
                    padding: const EdgeInsets.only(top: Space.s3),
                    child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Container(
                        width: 26,
                        height: 26,
                        decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle),
                        child: Icon(Icons.check, size: 16, color: theme.colorScheme.primary),
                      ),
                      const SizedBox(width: Space.s3),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(s('home2.trust.$k.title'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 19, fontWeight: FontWeight.w700)),
                          Text(s('home2.trust.$k.body'), style: TextStyle(color: Colors.white.withValues(alpha: 0.92), fontSize: 14, height: 1.4)),
                        ]),
                      ),
                    ]),
                  ),
              ]),
            ),
            // The four jobs in the order they arise, as numbered tiles on ink.
            Container(
              color: BrandColors.navy,
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s8, Space.s4, Space.s8),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(s('home3.stepsTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 30, fontWeight: FontWeight.w700, height: 1.05)),
                const SizedBox(height: Space.s2),
                Text(s('home3.stepsLead'), style: TextStyle(color: Colors.white.withValues(alpha: 0.75), fontSize: 14.5, height: 1.45)),
                const SizedBox(height: Space.s4),
                GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: 0.82,
                  children: [
                    for (var i = 0; i < tasks.length; i++)
                      _StepTile(
                        n: i + 1,
                        title: s('home2.task.${tasks[i].$1}.title'),
                        body: s('home2.task.${tasks[i].$1}.body', {'count': tasks[i].$3}),
                        icon: tasks[i].$4,
                        highlight: i == 0,
                        onTap: () => tasks[i].$5 ? context.push(tasks[i].$2) : context.go(tasks[i].$2),
                      ),
                  ],
                ),
              ]),
            ),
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
            // Orange figures box.
            Container(
              margin: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, 0),
              color: theme.colorScheme.primary,
              padding: const EdgeInsets.all(Space.s6),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(s('home3.statsTitle'), style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 26, fontWeight: FontWeight.w700, height: 1.05)),
                const SizedBox(height: Space.s4),
                GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 14,
                  crossAxisSpacing: 14,
                  childAspectRatio: 1.9,
                  children: [
                    for (final (v, label) in stats)
                      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text('$v', style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 38, fontWeight: FontWeight.w700, height: 1)),
                        const SizedBox(height: 4),
                        Container(height: 1, color: Colors.white.withValues(alpha: 0.35)),
                        const SizedBox(height: 4),
                        Text(label, style: const TextStyle(color: Colors.white, fontSize: 13.5, fontWeight: FontWeight.w500)),
                      ]),
                  ],
                ),
              ]),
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

String _photo(String id, int w) => 'https://images.unsplash.com/$id?w=$w&q=75&fm=jpg&fit=crop&auto=format';

/// Photo card with an orange icon square, like the web's three reference-area cards.
class _ServiceCard extends StatelessWidget {
  const _ServiceCard({required this.title, required this.body, required this.photo, required this.icon, required this.onTap});
  final String title;
  final String body;
  final String photo;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return SizedBox(
      width: 250,
      child: Material(
        color: theme.colorScheme.surface,
        shape: RoundedRectangleBorder(side: BorderSide(color: theme.colorScheme.outline)),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(
              height: 104,
              child: Stack(clipBehavior: Clip.none, fit: StackFit.expand, children: [
                Image.network(_photo(photo, 600), fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: BrandColors.navy)),
                Positioned(
                  left: Space.s4,
                  bottom: -22,
                  child: Container(width: 46, height: 46, color: theme.colorScheme.primary, child: Icon(icon, color: Colors.white, size: 24)),
                ),
              ]),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, 30, Space.s4, Space.s3),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(title, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 21, fontWeight: FontWeight.w700, height: 1.05)),
                const SizedBox(height: 4),
                Text(body, maxLines: 3, overflow: TextOverflow.ellipsis, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, height: 1.35)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

/// Numbered step tile on ink; the first one is orange.
class _StepTile extends StatelessWidget {
  const _StepTile({required this.n, required this.title, required this.body, required this.icon, required this.highlight, required this.onTap});
  final int n;
  final String title;
  final String body;
  final IconData icon;
  final bool highlight;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: highlight ? Theme.of(context).colorScheme.primary : const Color(0xFF242930),
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(Space.s4),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(n.toString().padLeft(2, '0'), style: TextStyle(fontFamily: AppFonts.display, fontSize: 40, height: 1, fontWeight: FontWeight.w700, color: Colors.white.withValues(alpha: 0.9))),
            const Spacer(),
            Icon(icon, color: Colors.white, size: 24),
            const SizedBox(height: 6),
            Text(title, style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 20, fontWeight: FontWeight.w700, height: 1.05)),
            const SizedBox(height: 3),
            Text(body, maxLines: 3, overflow: TextOverflow.ellipsis, style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 12.5, height: 1.3)),
          ]),
        ),
      ),
    );
  }
}

/// Signature orange, shared with the web (.bg-gradient-brand is a solid orange there).
const brandGradient = LinearGradient(colors: [BrandColors.blue, BrandColors.teal], begin: Alignment.topLeft, end: Alignment.bottomRight);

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
          child: Column(children: [
            Text(s('home2.heroBadge', {'count': count}), textAlign: TextAlign.center, style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontSize: 13.5, fontWeight: FontWeight.w600)),
            const SizedBox(height: Space.s3),
            Text(s('home2.heroTitle'), textAlign: TextAlign.center, style: const TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 40, height: 1.02, fontWeight: FontWeight.w700)),
            const SizedBox(height: Space.s3),
            Text(s('home2.heroLead'), textAlign: TextAlign.center, style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 14.5, height: 1.45)),
            const SizedBox(height: Space.s4),
            Row(mainAxisAlignment: MainAxisAlignment.center, children: [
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
            Wrap(spacing: 8, runSpacing: 8, alignment: WrapAlignment.center, crossAxisAlignment: WrapCrossAlignment.center, children: [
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
