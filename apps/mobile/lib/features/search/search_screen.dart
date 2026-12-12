import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../calculators/forms.dart';
import '../common/ui.dart';

class SearchEntry {
  const SearchEntry(this.kind, this.title, this.subtitle, this.route, this.search);
  final String kind;
  final String title;
  final String subtitle;
  final String route;
  final String search;
}

String _clip(String s, [int n = 110]) => s.length > n ? '${s.substring(0, n - 1).replaceAll(RegExp(r'[\s,;:.]+\S*$'), '')}…' : s;
String _both(Bi b) => foldSearch('${b.en} ${b.tr}');

/// Same index as the web's buildSearchIndex(): static content only, mobile routes.
List<SearchEntry> buildSearchIndex(Content c, String locale, String Function(String key) calcTitle, String Function(String key) calcDescription) => [
      for (final t in c.tradeNames)
        SearchEntry('tradeName', '${t.name} · ${t.owner}', _clip(t.kind.of(locale)),
            Uri(path: '/trade-names', queryParameters: {'q': t.name}).toString(), foldSearch('${t.name} ${t.owner}')),
      for (final p in c.polymers)
        SearchEntry('polymer', '${p.abbreviation} · ${p.name.of(locale)}', _clip(c.overviews[p.slug]?.summary.of(locale) ?? ''), '/materials/${p.slug}', c.polymerSearchText(p.slug)),
      for (final key in calculatorGroups.values.expand((k) => k))
        SearchEntry('calculator', calcTitle(key), _clip(calcDescription(key)), '/calculate/$key', foldSearch(calcTitle(key))),
      for (final m in c.testMethods) SearchEntry('test', m.name.of(locale), _clip(m.measures.of(locale)), '/testing/${m.slug}', _both(m.name)),
      for (final p in c.processes) SearchEntry('process', p.name.of(locale), _clip(p.summary.of(locale)), '/processes', _both(p.name)),
      for (final d in c.defects) SearchEntry('defect', d.name.of(locale), _clip(d.symptoms.of(locale).first), '/processes/troubleshooting', _both(d.name)),
      for (final a in c.additives) SearchEntry('additive', a.name.of(locale), _clip(a.summary.of(locale)), '/additives/${a.slug}', _both(a.name)),
      for (final r in c.recycledPolymers) SearchEntry('recycling', r.name.of(locale), _clip(r.summary.of(locale)), '/recycling/${r.slug}', _both(r.name)),
      for (final st in c.quality?.standards ?? const <QStandard>[])
        SearchEntry('quality', '${st.code} · ${st.name.of(locale)}', _clip(st.tagline.of(locale)), '/quality/${st.slug}', foldSearch('${st.code} ${st.name.en} ${st.name.tr}')),
      for (final t in c.quality?.tools ?? const <QTool>[])
        SearchEntry('quality', '${t.abbr} · ${t.name.of(locale)}', _clip(t.tagline.of(locale)), '/quality/${t.slug}', foldSearch('${t.abbr} ${t.name.en} ${t.name.tr}')),
      for (final g in c.glossary)
        SearchEntry('term', g.term.of(locale), _clip(g.definition.of(locale)), Uri(path: '/glossary', queryParameters: {'q': g.term.of(locale)}).toString(), _both(g.term)),
    ];

const _kindOrder = ['polymer', 'tradeName', 'calculator', 'test', 'process', 'defect', 'additive', 'recycling', 'quality', 'term'];
const _maxPerKind = 8;

/// Results grouped by kind; titles that start with the query come first within each kind.
List<MapEntry<String, List<SearchEntry>>> searchGroups(List<SearchEntry> entries, String query) {
  final fq = foldSearch(query);
  if (fq.isEmpty) return const [];
  final hits = entries.where((e) => matchesSearch(query, e.search)).toList();
  int starts(SearchEntry e) => foldSearch(e.title).startsWith(fq) ? 0 : 1;
  return [
    for (final kind in _kindOrder)
      if (hits.where((e) => e.kind == kind).toList() case final items when items.isNotEmpty)
        MapEntry(kind, items..sort((a, b) => starts(a) - starts(b))),
  ];
}

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key, this.initialQuery = ''});
  final String initialQuery;

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  late final _ctrl = TextEditingController(text: widget.initialQuery);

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
      appBar: AppBar(title: Text(s('search.title'))),
      body: ContentGate(builder: (context, c) {
        final entries = buildSearchIndex(c, locale, (k) => s('calc.items.$k.title'), (k) => s('calc.items.$k.description'));
        final q = _ctrl.text;
        final groups = searchGroups(entries, q);
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
            child: TextField(
              controller: _ctrl,
              autofocus: widget.initialQuery.isEmpty,
              textInputAction: TextInputAction.search,
              onChanged: (_) => setState(() {}),
              decoration: InputDecoration(prefixIcon: const Icon(Icons.search), hintText: s('search.placeholder')),
            ),
          ),
          if (foldSearch(q).isEmpty)
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(s('search.hint'), style: theme.textTheme.bodySmall?.copyWith(color: muted)))
          else if (groups.isEmpty)
            Padding(padding: const EdgeInsets.all(Space.s4), child: Text(s('search.none', {'q': q}))),
          for (final g in groups) ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s1),
              child: Text('${s('search.kinds.${g.key}')} (${g.value.length})',
                  style: theme.textTheme.labelSmall?.copyWith(fontWeight: FontWeight.w700, color: muted)),
            ),
            for (final e in g.value.take(_maxPerKind))
              ListTile(
                title: Text(e.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                subtitle: e.subtitle.isEmpty ? null : Text(e.subtitle, maxLines: 2, overflow: TextOverflow.ellipsis),
                trailing: const Icon(Icons.chevron_right),
                onTap: () => context.push(e.route),
              ),
            if (g.value.length > _maxPerKind)
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                child: Text(s('search.more', {'count': g.value.length - _maxPerKind}), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
              ),
          ],
        ]);
      }),
    );
  }
}
