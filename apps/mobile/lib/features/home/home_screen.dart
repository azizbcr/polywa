import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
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

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      body: ContentGate(builder: (context, c) {
        final day = DateTime.now().millisecondsSinceEpoch ~/ 86400000;
        final start = day % c.tips.length;
        final tips = [...c.tips.sublist(start), ...c.tips.sublist(0, start)];
        final term = c.glossary[day % c.glossary.length];
        final quick = [
          ('materials', Icons.hexagon_outlined, '/materials', BrandColors.blue, c.polymers.length),
          ('testing', Icons.science_outlined, '/testing', BrandColors.teal, c.testMethods.length),
          ('compare', Icons.compare_arrows, '/compare', BrandColors.navy, 0),
          ('recommend', Icons.auto_awesome_outlined, '/recommend', const Color(0xFFC98A1B), 0),
        ];
        final tools = [
          ('calculators', Icons.calculate_outlined, '/calculate'),
          ('additives', Icons.bubble_chart_outlined, '/additives'),
          ('recycling', Icons.recycling, '/recycling'),
          ('processes', Icons.precision_manufacturing_outlined, '/processes'),
          ('glossary', Icons.menu_book_outlined, '/glossary'),
        ];
        return ListView(
          padding: EdgeInsets.zero,
          children: [
            _Hero(onSearch: (q) => context.go(Uri(path: '/recommend', queryParameters: q.trim().isEmpty ? null : {'q': q}).toString())),
            SectionTitle(s('home2.tipsTitle'), icon: Icons.lightbulb_outline),
            SizedBox(
              height: 230,
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                scrollDirection: Axis.horizontal,
                itemCount: tips.length,
                separatorBuilder: (_, __) => const SizedBox(width: Space.s3),
                itemBuilder: (context, i) {
                  final t = tips[i];
                  final route = tipRoute(t);
                  return SizedBox(
                    width: MediaQuery.sizeOf(context).width * 0.78,
                    child: Card(
                      child: InkWell(
                        borderRadius: BorderRadius.circular(18),
                        onTap: route == null ? null : () => route.startsWith('/glossary') || route.startsWith('/processes') ? context.push(route) : context.go(route),
                        child: Padding(
                          padding: const EdgeInsets.all(Space.s4),
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Pill(s('home2.tipKind.${t.kind}').toUpperCase(), color: t.kind == 'fact' ? theme.colorScheme.primary : BrandColors.teal),
                            const SizedBox(height: Space.s2),
                            Text(t.title.of(locale), style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                            const SizedBox(height: Space.s1),
                            Expanded(
                              child: Text(t.body.of(locale),
                                  overflow: TextOverflow.fade, style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                            ),
                            if (route != null)
                              Text('${s('home2.readMore')} →', style: TextStyle(color: theme.colorScheme.primary, fontWeight: FontWeight.w700)),
                          ]),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
            DraftNote(s('home2.draftNote')),
            SectionTitle(s('home2.quickTitle')),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: Space.s3,
                crossAxisSpacing: Space.s3,
                childAspectRatio: 0.95,
                children: [
                  for (final (key, icon, route, color, count) in quick)
                    Material(
                      color: color.withValues(alpha: theme.brightness == Brightness.dark ? 0.22 : 0.09),
                      borderRadius: BorderRadius.circular(18),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(18),
                        onTap: () => context.go(route),
                        child: Padding(
                          padding: const EdgeInsets.all(Space.s4),
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: BoxDecoration(color: theme.colorScheme.surface, borderRadius: BorderRadius.circular(12)),
                              child: Icon(icon, color: theme.brightness == Brightness.dark && color == BrandColors.navy ? Colors.white : color),
                            ),
                            const Spacer(),
                            Text(s('home2.quick.$key.title'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                            const SizedBox(height: 2),
                            Text(s('home2.quick.$key.body', {'count': count}),
                                maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                          ]),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            SectionTitle(s('home2.toolsTitle')),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
                for (final (key, icon, route) in tools)
                  ActionChip(avatar: Icon(icon, size: 18), label: Text(s('home2.tools.$key')), onPressed: () => context.push(route)),
              ]),
            ),
            SectionTitle(s('home2.termTitle')),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s8),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(Space.s4),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(term.term.of(locale), style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
                    Text(term.term.of(locale == 'tr' ? 'en' : 'tr'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                    const SizedBox(height: Space.s2),
                    Text(term.definition.of(locale)),
                  ]),
                ),
              ),
            ),
          ],
        );
      }),
    );
  }
}

class _Hero extends StatefulWidget {
  const _Hero({required this.onSearch});
  final ValueChanged<String> onSearch;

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
    return Container(
      decoration: const BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.vertical(bottom: Radius.circular(28))),
      padding: EdgeInsets.fromLTRB(Space.s4, MediaQuery.paddingOf(context).top + Space.s3, Space.s4, Space.s6),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Icon(Icons.timeline, color: BrandColors.teal),
          const SizedBox(width: Space.s2),
          const Text('Polywa', style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w800)),
          const Spacer(),
          IconButton(
            tooltip: s('search.title'),
            icon: const Icon(Icons.search, color: Colors.white),
            onPressed: () => context.push('/search'),
          ),
          IconButton(
            tooltip: s('nav.settings'),
            icon: const Icon(Icons.settings_outlined, color: Colors.white),
            onPressed: () => context.push('/settings'),
          ),
        ]),
        const SizedBox(height: Space.s4),
        Text(s('home2.greeting'), style: const TextStyle(color: Colors.white, fontSize: 28, height: 1.15, fontWeight: FontWeight.w800)),
        const SizedBox(height: Space.s2),
        Text(s('home2.lead'), style: TextStyle(color: Colors.white.withValues(alpha: 0.75))),
        const SizedBox(height: Space.s4),
        Container(
          padding: const EdgeInsets.only(left: Space.s3),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16)),
          child: Row(children: [
            const Icon(Icons.search, color: LightColors.textMuted),
            Expanded(
              child: TextField(
                controller: _ctrl,
                style: const TextStyle(color: LightColors.text),
                textInputAction: TextInputAction.search,
                onSubmitted: widget.onSearch,
                decoration: InputDecoration(
                  hintText: s('home2.searchPlaceholder'),
                  hintStyle: const TextStyle(color: LightColors.textMuted),
                  filled: false,
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: 14),
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(6),
              child: FilledButton(onPressed: () => widget.onSearch(_ctrl.text), child: Text(s('home2.searchCta'))),
            ),
          ]),
        ),
      ]),
    );
  }
}
