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

  /// Catalogue order first, then chemical needs in the order they were added (same as sortNeeds on the web).
  List<String> _sorted(Content c, Iterable<String> keys) {
    final set = keys.toSet();
    return [for (final n in c.needs) if (set.contains(n.key)) n.key, ...keys.where(Content.isChemNeed).toSet()];
  }

  /// off -> must -> nice to have -> off
  void _cycle(Content c, String key) {
    final needs = _needs!, nice = _nice!;
    if (!needs.contains(key)) {
      _needs = _sorted(c, [...needs, key]);
    } else if (!nice.contains(key)) {
      _nice = [...nice, key];
    } else {
      _needs = needs.where((x) => x != key).toList();
      _nice = nice.where((x) => x != key).toList();
    }
  }

  void _setQuery(Content c, String text) {
    _ctrl.text = text;
    _parse(c, text);
  }

  /// All needs and chemicals in one sheet; ticking adds a need as "must", unticking removes it.
  Future<void> _pickNeeds(Content c, String locale) async {
    final s = context.s;
    void toggle(String key, bool on) => setState(() {
          if (on) {
            _needs = _sorted(c, [..._needs!, key]);
          } else {
            _needs = _needs!.where((x) => x != key).toList();
            _nice = _nice!.where((x) => x != key).toList();
          }
        });
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) {
          Widget tile(String key, String title) => CheckboxListTile(
                dense: true,
                value: _needs!.contains(key),
                title: Text(title),
                onChanged: (v) {
                  toggle(key, v ?? false);
                  setSheet(() {});
                },
              );
          final head = Theme.of(ctx).textTheme.labelLarge?.copyWith(fontWeight: FontWeight.w700);
          return DraggableScrollableSheet(
            expand: false,
            initialChildSize: 0.75,
            maxChildSize: 0.95,
            builder: (ctx, scroll) => ListView(controller: scroll, children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
                child: Text(s('recommend.addNeed'), style: Theme.of(ctx).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
              ),
              for (final n in c.needs) tile(n.key, n.label.of(locale)),
              Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0), child: Text(s('recommend.chemTitle'), style: Theme.of(ctx).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
              for (final g in c.chemGroups) ...[
                Padding(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, 0), child: Text(g.name.of(locale), style: head)),
                for (final ch in c.chemicals.where((ch) => ch.group == g.slug)) tile('${Content.chemPrefix}${ch.slug}', ch.name.of(locale)),
              ],
            ]),
          );
        },
      ),
    );
  }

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
          _needs = _sorted(c, set);
          _nice = _nice!.where((k) => !set.contains(k)).toList();
        }
        final needs = _needs!;
        final nice = _nice!;
        final parsed = c.parseQuery(_ctrl.text);
        final results = c.recommend(needs, nice: nice);
        final groups = [(RecGroup.all, s('recommend.groupAll')), (RecGroup.grades, s('recommend.groupGrades')), (RecGroup.partial, s('recommend.groupPartial')), (RecGroup.conflict, s('recommend.groupConflict'))];
        final compare = results.take(4).map((r) => r.slug).toList();
        String label(String k) => c.needLabel(k).of(locale);
        String fitShort(String k, Fit? f) {
          final lv = f?.name ?? 'none';
          if (Content.isChemNeed(k)) return s('recommend.chemFit.$lv');
          return s(k == 'no_drying' ? 'recommend.dryFit.$lv' : 'recommend.fitShort.$lv');
        }
        final chemNeeds = needs.where(Content.isChemNeed).toList();
        Widget needChip(String key, String text) => FilterChip(
              label: Text(needs.contains(key) ? '$text · ${nice.contains(key) ? s('recommend.niceLabel') : s('recommend.mustLabel')}' : text),
              selected: needs.contains(key) && !nice.contains(key),
              side: nice.contains(key) ? BorderSide(color: theme.colorScheme.secondary) : null,
              onSelected: (_) => setState(() => _cycle(c, key)),
            );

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
                        if (e.app != null && e.app != 'chemical') TextSpan(text: ' (${c.presets.firstWhere((a) => a.key == e.app).label.of(locale)})', style: TextStyle(color: Colors.white.withValues(alpha: 0.6))),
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
                          onTap: () => setState(() => _setQuery(c, e.of(locale))),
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
          // Picked needs only; the full list opens in a sheet.
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Wrap(spacing: Space.s2, runSpacing: Space.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
              if (needs.isNotEmpty) Text(s('recommend.picked'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
              for (final k in needs) needChip(k, label(k)),
              ActionChip(avatar: const Icon(Icons.add, size: 18), label: Text(s('recommend.addNeed')), onPressed: () => _pickNeeds(c, locale)),
            ]),
          ),
          if (needs.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Row(children: [
                Expanded(child: Text(s('recommend.chipHelp'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant))),
                TextButton(
                  onPressed: () => setState(() {
                    _ctrl.clear();
                    _needs = [];
                    _nice = [];
                  }),
                  child: Text(s('recommend.clear')),
                ),
              ]),
            ),
          if (needs.isEmpty)
            _Start(c: c, locale: locale, onPreset: (text) => setState(() => _setQuery(c, text)), onChemical: (slug) => setState(() => _needs = _sorted(c, [...needs, '${Content.chemPrefix}$slug'])))
          else if (results.isEmpty)
            Padding(padding: const EdgeInsets.all(Space.s8), child: Text(s('recommend.none'), textAlign: TextAlign.center))
          else ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
              child: Row(children: [
                Expanded(child: Text(s('recommend.topTitle'), style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
                if (compare.length >= 2) FilledButton.tonal(onPressed: () => context.go('/compare?p=${compare.join(',')}'), child: Text(s('recommend.compareTop'))),
              ]),
            ),
            for (final (i, r) in results.take(3).indexed)
              Container(
                margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
                padding: const EdgeInsets.fromLTRB(Space.s3, Space.s3, Space.s3, 0),
                decoration: BoxDecoration(color: theme.colorScheme.surface, border: Border.all(color: theme.colorScheme.outline), borderRadius: BorderRadius.circular(Radii.md)),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  InkWell(
                    onTap: () => context.go('/materials/${r.slug}'),
                    child: Row(children: [
                      PolymerBadge(polymer: c.polymer(r.slug)!, size: 42),
                      const SizedBox(width: Space.s3),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text('0${i + 1}', style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.primary, fontWeight: FontWeight.w700)),
                          Text(c.polymer(r.slug)!.name.of(locale), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                          Text(groups.firstWhere((g) => g.$1 == r.group).$2, style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                        ]),
                      ),
                    ]),
                  ),
                  const SizedBox(height: Space.s2),
                  for (final k in needs)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 4),
                      child: Row(children: [
                        SizedBox(width: 20, child: Text(r.fits[k] == null ? '–' : fitMark[r.fits[k]]!, style: TextStyle(color: r.fits[k] == null ? theme.colorScheme.onSurfaceVariant : fitColor[r.fits[k]]))),
                        Expanded(
                          child: Text.rich(TextSpan(children: [
                            TextSpan(text: label(k)),
                            TextSpan(text: ' · ${fitShort(k, r.fits[k])}', style: TextStyle(color: theme.colorScheme.onSurfaceVariant)),
                          ]), style: theme.textTheme.bodySmall),
                        ),
                      ]),
                    ),
                  _Why(c: c, slug: r.slug, needs: needs, nice: nice, label: label, initiallyOpen: false, fitColor: fitColor, fitMark: fitMark),
                ]),
              ),
            if (results.length > 3)
              ExpansionTile(
                title: Text('${s('recommend.othersTitle')} (${results.length - 3})', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                children: [
                  for (final r in results.skip(3).take(_expanded.isEmpty ? 20 : 1 << 20))
                    ListTile(
                      dense: true,
                      onTap: () => context.go('/materials/${r.slug}'),
                      title: Text.rich(TextSpan(children: [
                        TextSpan(text: c.polymer(r.slug)!.abbreviation, style: const TextStyle(fontWeight: FontWeight.w700)),
                        TextSpan(text: '  ${c.polymer(r.slug)!.name.of(locale)}', style: TextStyle(color: theme.colorScheme.onSurfaceVariant)),
                      ])),
                      subtitle: Wrap(spacing: 4, runSpacing: 4, children: [
                        for (final k in needs)
                          Pill('${r.fits[k] == null ? '–' : fitMark[r.fits[k]]} ${label(k)}', color: r.fits[k] == null ? theme.colorScheme.onSurfaceVariant : fitColor[r.fits[k]]!),
                      ]),
                    ),
                  if (_expanded.isEmpty && results.length - 3 > 20)
                    TextButton(onPressed: () => setState(() => _expanded.add(RecGroup.partial)), child: Text(s('recommend.showMore', {'n': results.length - 23}))),
                ],
              ),
          ],
          Container(
            margin: const EdgeInsets.all(Space.s4),
            decoration: BoxDecoration(color: theme.colorScheme.surfaceContainerHighest, borderRadius: BorderRadius.circular(Radii.md)),
            child: ExpansionTile(
              shape: const Border(),
              collapsedShape: const Border(),
              title: Text(s('recommend.notesTitle'), style: const TextStyle(fontWeight: FontWeight.w800)),
              childrenPadding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s4),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                for (final n in c.needs.where((n) => needs.contains(n.key) && n.caveat != null))
                  Padding(padding: const EdgeInsets.only(bottom: Space.s2), child: Text('${n.label.of(locale)}: ${n.caveat!.of(locale)}', style: theme.textTheme.bodySmall)),
                if (chemNeeds.isNotEmpty && c.chemCaveat != null)
                  Padding(padding: const EdgeInsets.only(bottom: Space.s2), child: Text('${s('recommend.chemTitle')}: ${c.chemCaveat!.of(locale)}', style: theme.textTheme.bodySmall)),
                Text(s('recommend.howBody'), style: theme.textTheme.bodySmall),
                const SizedBox(height: Space.s2),
                Text(s('recommend.numericNote'), style: theme.textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w600)),
                const SizedBox(height: Space.s2),
                Text(s('recommend.draft'), style: theme.textTheme.labelSmall),
              ],
            ),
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
    const verdict = {'resistant': 'strong', 'limited': 'grades', 'not': 'weak'};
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
          for (final k in needs.where(Content.isChemNeed))
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                SizedBox(
                  width: 18,
                  child: Text(c.chemFit(slug, k) == null ? '–' : fitMark[c.chemFit(slug, k)!.level]!, style: small?.copyWith(color: c.chemFit(slug, k) == null ? muted : fitColor[c.chemFit(slug, k)!.level])),
                ),
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      TextSpan(text: '${label(k)}${nice.contains(k) ? ' (${s('recommend.niceLabel')})' : ''}: ', style: const TextStyle(fontWeight: FontWeight.w700)),
                      if (c.chemFit(slug, k) == null)
                        TextSpan(text: s('recommend.chemFit.none'), style: TextStyle(color: muted))
                      else ...[
                        TextSpan(text: s('recommend.chemFit.${c.chemFit(slug, k)!.level.name}'), style: const TextStyle(fontWeight: FontWeight.w600)),
                        TextSpan(text: '. ${c.chemFit(slug, k)!.rows.map((r) => '${r.who}: ${s('recommend.chemFit.${verdict[r.level]}').toLowerCase()}').join(' · ')}'),
                        TextSpan(text: ' · ${s('recommend.src.table')}', style: TextStyle(color: muted)),
                      ],
                    ]),
                    style: small,
                  ),
                ),
              ]),
            ),
          for (final k in needs.where((k) => !Content.isChemNeed(k)))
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
                        TextSpan(text: s(k == 'no_drying' ? 'recommend.dryFit.none' : 'recommend.fit.none'), style: TextStyle(color: muted))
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

/// Empty state: application presets with their first candidates, and common chemicals.
class _Start extends StatelessWidget {
  const _Start({required this.c, required this.locale, required this.onPreset, required this.onChemical});
  final Content c;
  final String locale;
  final ValueChanged<String> onPreset;
  final ValueChanged<String> onChemical;
  static const _starters = ['acetone', 'petrol', 'motor-oil', 'sulfuric-acid', 'sodium-hydroxide', 'sodium-hypochlorite', 'ethanol', 'sea-water'];

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    return Padding(
      padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SectionTitle(s('recommend.startTitle'), padding: const EdgeInsets.only(bottom: Space.s1)),
        Text(s('recommend.startLead'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
        const SizedBox(height: Space.s3),
        for (final p in c.presets)
          Container(
            margin: const EdgeInsets.only(bottom: Space.s2),
            decoration: BoxDecoration(color: theme.colorScheme.surface, border: Border.all(color: theme.colorScheme.outline), borderRadius: BorderRadius.circular(Radii.md)),
            child: InkWell(
              borderRadius: BorderRadius.circular(Radii.md),
              onTap: () => onPreset(p.label.of(locale)),
              child: Padding(
                padding: const EdgeInsets.all(Space.s3),
                child: Row(children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(p.label.of(locale), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                      const SizedBox(height: 2),
                      Text(p.needs.map((n) => c.needLabel(n).of(locale)).join(' · '), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
                      const SizedBox(height: 4),
                      Text.rich(
                        TextSpan(children: [
                          TextSpan(text: '${s('recommend.firstCandidates')}: ', style: TextStyle(color: muted)),
                          TextSpan(
                            text: c.recommend(p.needs).take(3).map((r) => c.polymer(r.slug)!.abbreviation).join(' · '),
                            style: const TextStyle(fontWeight: FontWeight.w700, fontFamily: 'monospace'),
                          ),
                        ]),
                        style: theme.textTheme.labelSmall,
                      ),
                    ]),
                  ),
                  Icon(Icons.chevron_right, color: muted),
                ]),
              ),
            ),
          ),
        const SizedBox(height: Space.s4),
        SectionTitle(s('recommend.chemStartTitle'), padding: const EdgeInsets.only(bottom: Space.s1)),
        Text(s('recommend.chemStartLead'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
        const SizedBox(height: Space.s2),
        Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
          for (final slug in _starters)
            if (c.chemicals.any((ch) => ch.slug == slug))
              ActionChip(label: Text(c.chemicals.firstWhere((ch) => ch.slug == slug).short.of(locale)), onPressed: () => onChemical(slug)),
        ]),
      ]),
    );
  }
}
