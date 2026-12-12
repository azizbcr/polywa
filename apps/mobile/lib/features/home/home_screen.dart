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
                childAspectRatio: 1.05,
                children: [
                  for (final (key, route, count, icon, push) in tasks)
                    _TaskTile(
                      title: s('home2.task.$key.title'),
                      body: s('home2.task.$key.body', {'count': count}),
                      icon: icon,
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
                    label: Text(text),
                    onPressed: () => push ? context.push(route) : context.go(route),
                    shape: const StadiumBorder(),
                    side: BorderSide(color: BrandColors.teal.withValues(alpha: 0.4)),
                    backgroundColor: BrandColors.teal.withValues(alpha: 0.12),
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
            SectionTitle(s('home2.insightsTitle')),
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
  const _TaskTile({required this.title, required this.body, required this.icon, required this.onTap});
  final String title;
  final String body;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Material(
      color: theme.colorScheme.surface,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.lg), side: BorderSide(color: theme.colorScheme.outline)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s3, Space.s2),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(gradient: brandGradient, borderRadius: BorderRadius.circular(Radii.md)),
              child: Icon(icon, size: 20, color: const Color(0xFF06111F)),
            ),
            const SizedBox(height: Space.s3),
            Text(title, style: const TextStyle(fontFamily: AppFonts.display, fontSize: 17, fontWeight: FontWeight.w700, height: 1.1)),
            const SizedBox(height: Space.s1),
            Expanded(child: Text(body, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, height: 1.35), overflow: TextOverflow.fade)),
          ]),
        ),
      ),
    );
  }
}

/// Signature blue-to-cyan gradient, shared with the web (.bg-gradient-brand / .text-gradient).
const brandGradient = LinearGradient(colors: [BrandColors.blue, BrandColors.teal], begin: Alignment.topLeft, end: Alignment.bottomRight);

/// Ink band with the one-line answer to "what is Polywa for?".
class _Hero extends StatelessWidget {
  const _Hero();

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final white70 = Colors.white.withValues(alpha: 0.72);
    // The headline is two clauses; the second (the outcome) carries the brand gradient, as on the web.
    final title = s('home2.heroTitle');
    final cut = title.indexOf(', ');
    final lead = cut > 0 ? title.substring(0, cut + 1) : title;
    final outcome = cut > 0 ? title.substring(cut + 2) : '';
    const titleStyle = TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 31, height: 1.08, fontWeight: FontWeight.w700, letterSpacing: -0.8);
    return Stack(children: [
      // Chemical plant at night by waa towaw (Unsplash License); falls back to the bundled image offline.
      Positioned.fill(
        child: Image.network(
          'https://images.unsplash.com/photo-1768128834332-7d3479c8d634?w=1400&q=80&fm=jpg&fit=crop',
          fit: BoxFit.cover,
          alignment: const Alignment(0.3, 0.1),
          errorBuilder: (_, _, _) => Image.asset('assets/img/hero-pellets.jpg', fit: BoxFit.cover, alignment: const Alignment(0.6, 0)),
        ),
      ),
      const Positioned.fill(
        child: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0xB30E131A), Color(0xF20E131A)], stops: [0, 0.6]),
            border: Border(bottom: BorderSide(color: Color(0x1AFFFFFF))),
          ),
        ),
      ),
      Padding(
      padding: EdgeInsets.fromLTRB(Space.s4, MediaQuery.paddingOf(context).top + Space.s1, Space.s4, Space.s6),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Text.rich(TextSpan(text: 'polywa', children: [TextSpan(text: '.', style: TextStyle(color: BrandColors.teal))]),
              style: TextStyle(fontFamily: AppFonts.display, color: Colors.white, fontSize: 21, fontWeight: FontWeight.w700, letterSpacing: -0.4)),
          const Spacer(),
          IconButton(tooltip: s('search.title'), icon: const Icon(Icons.search, color: Colors.white), onPressed: () => context.push('/search')),
          IconButton(tooltip: s('nav.settings'), icon: const Icon(Icons.settings_outlined, color: Colors.white), onPressed: () => context.push('/settings')),
        ]),
        const SizedBox(height: Space.s4),
        Text(lead, style: titleStyle),
        if (outcome.isNotEmpty)
          ShaderMask(
            blendMode: BlendMode.srcIn,
            shaderCallback: (r) => brandGradient.createShader(r),
            child: Text(outcome, style: titleStyle),
          ),
        const SizedBox(height: Space.s3),
        Text(s('home2.heroLead'), style: TextStyle(color: white70, fontSize: 14.5, height: 1.45)),
        const SizedBox(height: Space.s4),
        // Product finder: opens global search.
        Material(
          color: const Color(0x66000000),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: const BorderSide(color: Color(0x33FFFFFF))),
          clipBehavior: Clip.antiAlias,
          child: InkWell(
            onTap: () => context.push('/search'),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(Space.s3, 6, 6, 6),
              child: Row(children: [
                Icon(Icons.search, color: white70, size: 20),
                const SizedBox(width: Space.s2),
                Expanded(child: Text(s('home2.searchHint'), maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(color: Colors.white.withValues(alpha: 0.55), fontSize: 14))),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                  decoration: BoxDecoration(gradient: brandGradient, borderRadius: BorderRadius.circular(Radii.sm)),
                  child: Text(s('home2.searchButton'), style: const TextStyle(color: Color(0xFF06111F), fontWeight: FontWeight.w700, fontSize: 13.5)),
                ),
              ]),
            ),
          ),
        ),
        const SizedBox(height: Space.s3),
        Wrap(spacing: 8, runSpacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
          Text('${s('home2.popular')}:', style: TextStyle(color: white70, fontSize: 13)),
          for (final p in const [('pp', 'PP'), ('pa6', 'PA6'), ('abs', 'ABS'), ('pc', 'PC'), ('peek', 'PEEK')])
            InkWell(
              onTap: () => context.go('/materials/${p.$1}'),
              borderRadius: BorderRadius.circular(Radii.sm),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(color: const Color(0x4D000000), border: Border.all(color: const Color(0x33FFFFFF)), borderRadius: BorderRadius.circular(Radii.sm)),
                child: Text(p.$2, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w600, fontSize: 13)),
              ),
            ),
        ]),
      ]),
      ),
    ]);
  }
}
