import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Material recommender: free text -> needs -> qualitative candidate groups (no numeric ranking).
class RecommendScreen extends StatefulWidget {
  const RecommendScreen({super.key, this.initialQuery = ''});
  final String initialQuery;

  @override
  State<RecommendScreen> createState() => _RecommendScreenState();
}

class _RecommendScreenState extends State<RecommendScreen> {
  late final TextEditingController _ctrl = TextEditingController(text: widget.initialQuery);
  List<String>? _needs;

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
        final needs = _needs ??= c.parseNeeds(widget.initialQuery);
        final results = c.recommend(needs);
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
                onChanged: (v) => setState(() => _needs = c.parseNeeds(v)),
                decoration: InputDecoration(fillColor: Colors.white, hintText: s('recommend.placeholder'), hintStyle: const TextStyle(color: LightColors.textMuted)),
              ),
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
                            _needs = c.parseNeeds(_ctrl.text);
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
                    label: Text(n.label.of(locale)),
                    selected: needs.contains(n.key),
                    onSelected: (on) => setState(() {
                      final set = {...needs};
                      on ? set.add(n.key) : set.remove(n.key);
                      _needs = [for (final x in c.needs) if (set.contains(x.key)) x.key];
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
                    for (final r in results.where((r) => r.group == g))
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
                                  ]),
                                ),
                              ]),
                            ),
                          ),
                        ),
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
}
