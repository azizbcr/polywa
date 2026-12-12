import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Material recommender: free text -> needs -> qualitative candidate groups (no numeric ranking).
class RecommendScreen extends StatefulWidget {
  const RecommendScreen({super.key, this.initialQuery = '', this.initialNeeds = const []});
  final String initialQuery;
  /// Needs ticked on the home page's quick form (?need=impact,heat).
  final List<String> initialNeeds;

  @override
  State<RecommendScreen> createState() => _RecommendScreenState();
}

class _RecommendScreenState extends State<RecommendScreen> {
  late final TextEditingController _ctrl = TextEditingController(text: widget.initialQuery);
  List<String>? _needs;
  List<String>? _nice;
  final Set<RecGroup> _expanded = {};
  static const _limit = 8;

  void _parse(Content c, String text) {
    final q = c.parseQuery(text);
    _needs = q.needs;
    _nice = q.nice;
    _expanded.clear();
  }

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
    final dark = theme.brightness == Brightness.dark;
    final fitColor = {
      Fit.strong: dark ? DarkColors.success : LightColors.success,
      Fit.grades: theme.colorScheme.primary,
      Fit.weak: theme.colorScheme.error,
    };
    const fitMark = {Fit.strong: '●', Fit.grades: '○', Fit.weak: '✕'};

    return Scaffold(
      appBar: AppBar(title: Text(s('recommend.title'))),
      body: ContentGate(builder: (context, c) {
        if (_needs == null) {
          _parse(c, widget.initialQuery);
          final set = {...widget.initialNeeds, ..._needs!};
          _needs = [for (final n in c.needs) if (set.contains(n.key)) n.key];
          _nice = _nice!.where((k) => !set.contains(k)).toList();
        }
        final needs = _needs!;
        final nice = _nice!;
        final parsed = c.parseQuery(_ctrl.text);
        final results = c.recommend(needs, nice: nice);
        var openWhy = 3;
        final groups = [(RecGroup.all, s('recommend.groupAll')), (RecGroup.grades, s('recommend.groupGrades')), (RecGroup.partial, s('recommend.groupPartial')), (RecGroup.conflict, s('recommend.groupConflict'))];
        final firstGroup = results.isEmpty ? null : results.first.group;
        final compare = results.take(4).map((r) => r.slug).toList();
        String label(String k) => c.needs.firstWhere((n) => n.key == k).label.of(locale);

        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Container(
            margin: const EdgeInsets.all(Space.s4),
            padding: const EdgeInsets.all(Space.s4),
            decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(Radii.md)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(s('recommend.inputLabel'), style: TextStyle(color: Colors.white.withValues(alpha: 0.8), fontWeight: FontWeight.w600)),
              const SizedBox(height: Space.s2),
              TextField(
                controller: _ctrl,
                minLines: 2,
                maxLines: 3,
                style: const TextStyle(color: LightColors.text),
                onChanged: (v) => setState(() => _parse(c, v)),
                decoration: InputDecoration(fillColor: Colors.white, hintText: s('recommend.placeholder'), hintStyle: const TextStyle(color: LightColors.textMuted)),
              ),
              if (parsed.terms.isNotEmpty) ...[
                const SizedBox(height: Space.s3),
                Text(s('recommend.readAs'), style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 12, fontWeight: FontWeight.w600)),
                const SizedBox(height: 4),
                for (final e in _readAs(parsed))
                  Padding(
                    padding: const EdgeInsets.only(bottom: 2),
                    child: Text.rich(
                      TextSpan(children: [
                        TextSpan(text: e.term, style: const TextStyle(color: BrandColors.teal, fontWeight: FontWeight.w600)),
                        if (e.app != null) TextSpan(text: ' (${c.presets.firstWhere((a) => a.key == e.app).label.of(locale)})', style: TextStyle(color: Colors.white.withValues(alpha: 0.6))),
                        TextSpan(text: '  →  ${e.needs.map((n) => nice.contains(n) ? '${label(n)} (${s('recommend.niceLabel')})' : label(n)).join(', ')}'),
                      ]),
                      style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 12),
                    ),
                  ),
                if (parsed.skipped.isNotEmpty)
                  Text(s('recommend.skipped', {'needs': parsed.skipped.map(label).join(', ')}), style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 12)),
              ],
              const SizedBox(height: Space.s3),
              SizedBox(
                height: 34,
                child: ListView(scrollDirection: Axis.horizontal, children: [
                  for (final e in c.examples)
                    Padding(
                      padding: const EdgeInsets.only(right: Space.s2),
                      child: Material(
                        color: Colors.white.withValues(alpha: 0.12),
                        shape: const StadiumBorder(),
                        child: InkWell(
                          customBorder: const StadiumBorder(),
                          onTap: () => setState(() {
                            _ctrl.text = e.of(locale);
                            _parse(c, _ctrl.text);
                          }),
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                            child: Text(e.of(locale), style: const TextStyle(color: Colors.white, fontSize: 12)),
                          ),
                        ),
                      ),
                    ),
                ]),
              ),
            ]),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Text(s('recommend.needsHint'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          SizedBox(
            height: 48,
            child: ListView(scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s1), children: [
              for (final n in c.needs)
                Padding(
                  padding: const EdgeInsets.only(right: Space.s2),
                  child: FilterChip(
                    label: Text(needs.contains(n.key) ? '${n.label.of(locale)} · ${nice.contains(n.key) ? s('recommend.niceLabel') : s('recommend.mustLabel')}' : n.label.of(locale)),
                    selected: needs.contains(n.key) && !nice.contains(n.key),
                    side: nice.contains(n.key) ? BorderSide(color: theme.colorScheme.secondary) : null,
                    // off -> must -> nice to have -> off
                    onSelected: (_) => setState(() {
                      if (!needs.contains(n.key)) {
                        _needs = [for (final x in c.needs) if (needs.contains(x.key) || x.key == n.key) x.key];
                      } else if (!nice.contains(n.key)) {
                        _nice = [...nice, n.key];
                      } else {
                        _needs = needs.where((x) => x != n.key).toList();
                        _nice = nice.where((x) => x != n.key).toList();
                      }
                    }),
                  ),
                ),
            ]),
          ),
          if (needs.isEmpty)
            Padding(padding: const EdgeInsets.all(Space.s8), child: Text(s('recommend.noNeeds'), textAlign: TextAlign.center))
          else ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
              child: Row(children: [
                Expanded(child: Text('${s('recommend.results')} (${results.length})', style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
                if (compare.length >= 2) FilledButton.tonal(onPressed: () => context.go('/compare?p=${compare.join(',')}'), child: Text(s('recommend.compareTop'))),
              ]),
            ),
            if (c.unmatchedWords(_ctrl.text).isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
                child: Text(s('recommend.unknownWords', {'words': c.unmatchedWords(_ctrl.text).join(', ')}), style: theme.textTheme.bodySmall),
              ),
            for (final n in c.needs.where((n) => needs.contains(n.key) && n.caveat != null))
              Container(
                margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
                padding: const EdgeInsets.all(Space.s3),
                decoration: BoxDecoration(color: LightColors.warning.withValues(alpha: 0.1), borderRadius: BorderRadius.circular(Radii.md)),
                child: Text('${n.label.of(locale)}: ${n.caveat!.of(locale)}', style: theme.textTheme.bodySmall),
              ),
            for (final (g, title) in groups)
              if (results.any((r) => r.group == g))
                ExpansionTile(
                  initiallyExpanded: g == firstGroup || (g == RecGroup.grades && firstGroup == RecGroup.all),
                  title: Text('$title (${results.where((r) => r.group == g).length})', style: theme.textTheme.labelLarge?.copyWith(fontWeight: FontWeight.w700)),
                  children: [
                    for (final r in results.where((r) => r.group == g).take(_expanded.contains(g) ? 1 << 20 : _limit))
                      Padding(
                        padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
                        child: DecoratedBox(
                          decoration: BoxDecoration(border: Border(bottom: BorderSide(color: theme.colorScheme.outline))),
                          child: InkWell(
                            borderRadius: BorderRadius.circular(Radii.md),
                            onTap: () => context.go('/materials/${r.slug}'),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(vertical: Space.s3),
                              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                PolymerBadge(polymer: c.polymer(r.slug)!, size: 46),
                                const SizedBox(width: Space.s3),
                                Expanded(
                                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                    Text(c.polymer(r.slug)!.name.of(locale), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                                    Text(s('recommend.metOf', {'met': r.met, 'total': needs.length}), style: theme.textTheme.labelSmall),
                                    const SizedBox(height: Space.s1),
                                    Wrap(spacing: 4, runSpacing: 4, children: [
                                      for (final k in needs)
                                        Pill('${r.fits[k] == null ? '–' : fitMark[r.fits[k]]} ${label(k)}', color: r.fits[k] == null ? theme.colorScheme.onSurfaceVariant : fitColor[r.fits[k]]!),
                                    ]),
                                    _Why(
                                      c: c,
                                      slug: r.slug,
                                      needs: needs,
                                      nice: nice,
                                      label: label,
                                      initiallyOpen: g == firstGroup && openWhy-- > 0,
                                      fitColor: fitColor,
                                      fitMark: fitMark,
                                    ),
                                  ]),
                                ),
                              ]),
                            ),
                          ),
                        ),
                      ),
                    if (!_expanded.contains(g) && results.where((r) => r.group == g).length > _limit)
                      TextButton(
                        onPressed: () => setState(() => _expanded.add(g)),
                        child: Text(s('recommend.showMore', {'n': results.where((r) => r.group == g).length - _limit})),
                      ),
                  ],
                ),
          ],
          Container(
            margin: const EdgeInsets.all(Space.s4),
            padding: const EdgeInsets.all(Space.s4),
            decoration: BoxDecoration(color: theme.colorScheme.surfaceContainerHighest, borderRadius: BorderRadius.circular(Radii.md)),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(s('recommend.how'), style: const TextStyle(fontWeight: FontWeight.w800)),
              const SizedBox(height: 4),
              Text(s('recommend.howBody'), style: theme.textTheme.bodySmall),
              const SizedBox(height: Space.s2),
              Text(s('recommend.numericNote'), style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w600)),
              const SizedBox(height: Space.s2),
              Text(s('recommend.draft'), style: theme.textTheme.labelSmall),
            ]),
          ),
        ]);
      }),
    );
  }

  List<({String term, String? app, List<String> needs})> _readAs(ParsedQuery q) {
    final m = <String, ({String term, String? app, List<String> needs})>{};
    for (final t in q.terms) {
      final e = m.putIfAbsent(t.term, () => (term: t.term, app: t.via == 'keyword' ? null : t.via, needs: <String>[]));
      e.needs.add(t.need);
    }
    return m.values.toList();
  }
}

/// "Why this candidate?": the overview line or editor's note behind each fit, grade tips and trade-offs.
class _Why extends StatelessWidget {
  const _Why({required this.c, required this.slug, required this.needs, required this.nice, required this.label, required this.initiallyOpen, required this.fitColor, required this.fitMark});
  final Content c;
  final String slug;
  final List<String> needs;
  final List<String> nice;
  final String Function(String) label;
  final bool initiallyOpen;
  final Map<Fit, Color> fitColor;
  final Map<Fit, String> fitMark;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    final small = theme.textTheme.bodySmall;
    final muted = theme.colorScheme.onSurfaceVariant;
    final reasons = c.fitReasons[slug] ?? const {};
    final offs = c.tradeOffs(slug, needs).take(2).toList();
    return Theme(
      data: theme.copyWith(dividerColor: Colors.transparent),
      child: ExpansionTile(
        initiallyExpanded: initiallyOpen,
        tilePadding: EdgeInsets.zero,
        childrenPadding: const EdgeInsets.only(bottom: Space.s2),
        dense: true,
        visualDensity: VisualDensity.compact,
        expandedCrossAxisAlignment: CrossAxisAlignment.start,
        title: Text(s('recommend.why'), style: theme.textTheme.labelMedium?.copyWith(color: muted, fontWeight: FontWeight.w700)),
        children: [
          for (final k in needs)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                SizedBox(
                  width: 18,
                  child: Text(reasons[k] == null ? '–' : fitMark[reasons[k]!.level]!, style: small?.copyWith(color: reasons[k] == null ? muted : fitColor[reasons[k]!.level])),
                ),
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      TextSpan(text: '${label(k)}${nice.contains(k) ? ' (${s('recommend.niceLabel')})' : ''}: ', style: const TextStyle(fontWeight: FontWeight.w700)),
                      if (reasons[k] == null)
                        TextSpan(text: s('recommend.fit.none'), style: TextStyle(color: muted))
                      else ...[
                        TextSpan(text: reasons[k]!.why.isEmpty ? s('recommend.fit.${reasons[k]!.level.name}') : reasons[k]!.why.map((w) => w.of(locale)).join(' · ')),
                        TextSpan(text: ' · ${s('recommend.src.${reasons[k]!.source}')}', style: TextStyle(color: muted)),
                        if (reasons[k]!.hint != null)
                          TextSpan(
                            text: '\n${s('recommend.gradeHint')}: ${reasons[k]!.hint!.of(locale)}'
                                '${reasons[k]!.hintSee != null && c.polymer(reasons[k]!.hintSee!) != null ? ' (${s('recommend.seeAlso')} ${c.polymer(reasons[k]!.hintSee!)!.abbreviation})' : ''}',
                            style: TextStyle(color: theme.colorScheme.primary),
                          ),
                      ],
                    ]),
                    style: small,
                  ),
                ),
              ]),
            ),
          if (offs.isNotEmpty)
            Text.rich(
              TextSpan(children: [
                TextSpan(text: '${s('recommend.tradeOffs')}: ', style: TextStyle(color: theme.colorScheme.tertiary, fontWeight: FontWeight.w700)),
                TextSpan(text: offs.map((o) => o.of(locale)).join(' · ')),
              ]),
              style: small?.copyWith(color: muted),
            ),
        ],
      ),
    );
  }
}
