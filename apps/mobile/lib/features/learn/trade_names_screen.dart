import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Trade-name library: brand → owner, polymer families, ownership note. Same data as /trade-names on the web
/// (the web also lists the sourced grades from the database).
class TradeNamesScreen extends StatefulWidget {
  const TradeNamesScreen({super.key, this.initialQuery = ''});
  final String initialQuery;

  @override
  State<TradeNamesScreen> createState() => _TradeNamesScreenState();
}

class _TradeNamesScreenState extends State<TradeNamesScreen> {
  late String _q = widget.initialQuery;
  late final _ctrl = TextEditingController(text: widget.initialQuery);
  bool _shapes = false;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    return Scaffold(
      appBar: AppBar(title: Text(s('tradeNames.title'))),
      body: ContentGate(builder: (context, c) {
        String text(TradeName t) =>
            foldSearch([t.name, t.owner, t.kind.en, t.kind.tr, for (final p in t.polymers) ...[c.polymer(p)?.abbreviation ?? p, c.polymer(p)?.name.of(locale) ?? '']].join(' '));
        final fq = foldSearch(_q);
        final items = [
          for (final t in c.tradeNames)
            if ((!_shapes || t.stockShapes) && (fq.isEmpty || fq.split(' ').every(text(t).contains))) t,
        ]..sort((a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()));
        return ListView(padding: const EdgeInsets.only(bottom: Space.s12), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
            child: Text(s('tradeNames.lead'), style: theme.textTheme.bodyMedium?.copyWith(color: muted)),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: TextField(
              controller: _ctrl,
              onChanged: (v) => setState(() => _q = v),
              decoration: InputDecoration(prefixIcon: const Icon(Icons.search), hintText: s('tradeNames.placeholder')),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s2),
            child: Row(children: [
              FilterChip(label: Text(s('tradeNames.filters.shapes')), selected: _shapes, onSelected: (v) => setState(() => _shapes = v)),
              const Spacer(),
              Text(s('tradeNames.count').replaceAll('{count}', '${items.length}'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
            ]),
          ),
          if (items.isEmpty)
            Padding(padding: const EdgeInsets.all(Space.s4), child: Text(s('tradeNames.none'), style: TextStyle(color: muted)))
          else
            for (final t in items) _card(context, c, t, locale),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
            child: Text(s('tradeNames.disclaimer'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
          ),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
        ]);
      }),
    );
  }

  Widget _card(BuildContext context, Content c, TradeName t, String locale) {
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    return Card(
      margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
      child: Padding(
        padding: const EdgeInsets.all(Space.s4),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
            Expanded(child: Text(t.name, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700))),
            Text(t.owner, style: theme.textTheme.bodySmall?.copyWith(color: muted)),
          ]),
          const SizedBox(height: 4),
          Text(t.kind.of(locale), style: theme.textTheme.bodyMedium?.copyWith(color: muted)),
          const SizedBox(height: Space.s2),
          Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
            for (final p in t.polymers)
              ActionChip(label: Text(c.polymer(p)?.abbreviation ?? p.toUpperCase()), onPressed: () => context.push('/materials/$p')),
          ]),
          if (t.note != null) ...[
            const SizedBox(height: Space.s2),
            Text(t.note!.of(locale), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
          ],
        ]),
      ),
    );
  }
}
