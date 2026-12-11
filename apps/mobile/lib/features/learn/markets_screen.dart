import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/market_scenes.dart';
import '../common/ui.dart';
import 'process_deep_screen.dart';

/// Photo tile for one application area: stock photo, ink gradient, name and polymer count.
class MarketTile extends StatelessWidget {
  const MarketTile({
    super.key,
    required this.market,
    required this.locale,
    required this.count,
    this.showBlurb = false,
    this.height = 150,
  });
  final Market market;
  final String locale;
  final String count;
  final bool showBlurb;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: height,
      child: Material(
        color: BrandColors.navy,
        borderRadius: BorderRadius.circular(Radii.lg),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => context.push('/markets/${market.slug}'),
          child: Stack(
            fit: StackFit.expand,
            children: [
              MarketPhoto(market),
              const DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Color(0x0D0E131A), Color(0xEB0E131A)],
                    stops: [0.2, 1],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(Space.s3),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      market.name.of(locale),
                      style: const TextStyle(
                        fontFamily: AppFonts.display,
                        color: Colors.white,
                        fontSize: 16.5,
                        fontWeight: FontWeight.w700,
                        height: 1.15,
                      ),
                    ),
                    if (showBlurb) ...[
                      const SizedBox(height: 4),
                      Text(
                        market.blurb.of(locale),
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.78),
                          fontSize: 13,
                          height: 1.3,
                        ),
                      ),
                    ],
                    const SizedBox(height: 4),
                    Text(
                      '$count  →',
                      style: const TextStyle(
                        color: BrandColors.teal,
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class MarketsScreen extends StatelessWidget {
  const MarketsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    return Scaffold(
      appBar: AppBar(title: Text(s('markets.title'))),
      body: ContentGate(
        builder: (context, c) {
          return ListView(
            padding: const EdgeInsets.fromLTRB(
              Space.s4,
              Space.s3,
              Space.s4,
              Space.s12,
            ),
            children: [
              Text(
                s('markets.lead'),
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                  height: 1.45,
                ),
              ),
              const SizedBox(height: Space.s4),
              for (final m in c.markets)
                Padding(
                  padding: const EdgeInsets.only(bottom: Space.s3),
                  child: MarketTile(
                    market: m,
                    locale: locale,
                    count: s('markets.count', {'count': m.polymers.length}),
                    showBlurb: true,
                    height: 170,
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}

class MarketScreen extends StatelessWidget {
  const MarketScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      body: ContentGate(
        builder: (context, c) {
          final m = c.markets.where((x) => x.slug == slug).firstOrNull;
          if (m == null) return Center(child: Text(s('notFound.title')));
          final rows = [
            for (final p in m.polymers)
              if (c.polymer(p.slug) != null)
                (entry: c.polymer(p.slug)!, apps: p.applications.of(locale)),
          ];
          return CustomScrollView(
            slivers: [
              SliverAppBar(
                pinned: true,
                expandedHeight: 220,
                backgroundColor: BrandColors.navy,
                flexibleSpace: FlexibleSpaceBar(
                  titlePadding: const EdgeInsetsDirectional.only(
                    start: 56,
                    bottom: 14,
                    end: 16,
                  ),
                  title: Text(
                    m.name.of(locale),
                    style: const TextStyle(
                      fontFamily: AppFonts.display,
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                    ),
                  ),
                  background: Stack(
                    fit: StackFit.expand,
                    children: [
                      MarketPhoto(m),
                      const DecoratedBox(
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            begin: Alignment.topCenter,
                            end: Alignment.bottomCenter,
                            colors: [Color(0x660E131A), Color(0xF20E131A)],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(
                    Space.s4,
                    Space.s4,
                    Space.s4,
                    0,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        m.blurb.of(locale),
                        style: theme.textTheme.bodyLarge,
                      ),
                      const SizedBox(height: Space.s2),
                      Text(
                        s('markets.count', {'count': rows.length}),
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: theme.colorScheme.secondary,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              SliverList.list(
                children: [
                  if (c.marketScenes[m.slug] case final scene?) MarketSceneSection(scene: scene, content: c, locale: locale, art: marketArtFor(m.slug)),
                  ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
                  const SizedBox(height: Space.s2),
                  if (c.marketScenes.containsKey(m.slug))
                    Padding(
                      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
                      child: Text(s('markets.car.listTitle'), style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
                    ),
                  for (final r in rows)
                    RuledRow(
                      title:
                          '${r.entry.abbreviation} · ${r.entry.name.of(locale)}',
                      subtitle: r.apps.join(' · '),
                      onTap: () => context.go('/materials/${r.entry.slug}'),
                    ),
                  const SizedBox(height: Space.s12),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Market photo from the CDN, falling back to the bundled image while offline.
class MarketPhoto extends StatelessWidget {
  const MarketPhoto(this.market, {super.key});
  final Market market;

  @override
  Widget build(BuildContext context) {
    final fallback = Image.asset(market.image, fit: BoxFit.cover);
    final url = market.photo;
    if (url == null) return fallback;
    return Image.network(url, fit: BoxFit.cover, errorBuilder: (_, _, _) => fallback);
  }
}
