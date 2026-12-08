import 'package:flutter/material.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Qualitative side-by-side comparison of 2–4 polymers (overview text + recommender fits).
/// Numeric property columns arrive with verified data, as on the web.
class CompareScreen extends StatefulWidget {
  const CompareScreen({super.key, this.initial = const []});
  final List<String> initial;

  @override
  State<CompareScreen> createState() => _CompareScreenState();
}

class _CompareScreenState extends State<CompareScreen> {
  late List<String> _sel = widget.initial.take(4).toList();

  @override
  void didUpdateWidget(CompareScreen old) {
    super.didUpdateWidget(old);
    if (old.initial.join(',') != widget.initial.join(',') && widget.initial.isNotEmpty) _sel = widget.initial.take(4).toList();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('tabs.compare'))),
      body: ContentGate(
        builder: (context, c) {
          final picked = [
            for (final slug in _sel)
              if (c.polymer(slug) case final p?) p,
          ];
          final n = picked.isEmpty ? 1 : picked.length;
          final fitW = (MediaQuery.sizeOf(context).width - 2 * Space.s4 - Space.s3 * (n - 1)) / n;
          final colW = fitW < 150 ? 150.0 : fitW;
          // One horizontal scroller for the whole table, so the polymer columns stay aligned.
          Widget row(String title, List<Widget> cells) => Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (title.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: Space.s4, bottom: Space.s2),
                  child: Text(title, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                ),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final (i, cell) in cells.indexed)
                    Container(
                      width: colW,
                      margin: EdgeInsets.only(left: i == 0 ? 0 : Space.s3),
                      child: cell,
                    ),
                ],
              ),
            ],
          );
          final fitNeeds = c.needs.where((n) => picked.any((p) => c.fits[p.slug]?[n.key] != null)).toList();
          return ListView(
            padding: const EdgeInsets.only(bottom: Space.s8),
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
                child: Text(s('compareMobile.pick'), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
              ),
              SizedBox(
                height: 48,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s1),
                  children: [
                    for (final p in c.polymers)
                      Padding(
                        padding: const EdgeInsets.only(right: Space.s2),
                        child: FilterChip(
                          label: Text(p.abbreviation),
                          selected: _sel.contains(p.slug),
                          onSelected: (on) => setState(() {
                            if (on && _sel.length < 4) _sel = [..._sel, p.slug];
                            if (!on) _sel = _sel.where((x) => x != p.slug).toList();
                          }),
                        ),
                      ),
                  ],
                ),
              ),
              if (picked.length < 2)
                Padding(
                  padding: const EdgeInsets.all(Space.s8),
                  child: Text(s('compareMobile.hint'), textAlign: TextAlign.center),
                )
              else
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      row('', [
                        for (final p in picked)
                          Row(
                            children: [
                              PolymerBadge(polymer: p, size: 44),
                              const SizedBox(width: Space.s2),
                              Expanded(
                                child: Text(p.name.of(locale), maxLines: 3, style: const TextStyle(fontWeight: FontWeight.w700)),
                              ),
                            ],
                          ),
                      ]),
                      row(s('polymers.class'), [for (final p in picked) Text(s('polymers.structureClass.${p.structureClass}'))]),
                      row(s('polymersExtra.strengths'), [
                        for (final p in picked)
                          Bullets(
                            c.overviews[p.slug]?.strengths.of(locale) ?? const [],
                            color: theme.brightness == Brightness.dark ? DarkColors.success : LightColors.success,
                          ),
                      ]),
                      row(s('polymersExtra.limitations'), [
                        for (final p in picked) Bullets(c.overviews[p.slug]?.limitations.of(locale) ?? const [], color: theme.colorScheme.error),
                      ]),
                      row(s('polymersExtra.applications'), [for (final p in picked) Bullets(c.overviews[p.slug]?.applications.of(locale) ?? const [])]),
                      if (fitNeeds.isNotEmpty)
                        row(s('compareMobile.fits'), [
                          for (final p in picked)
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                for (final n in fitNeeds)
                                  Padding(
                                    padding: const EdgeInsets.only(bottom: 4),
                                    child: Text(
                                      '${switch (c.fits[p.slug]?[n.key]) {
                                        Fit.strong => '●',
                                        Fit.grades => '○',
                                        Fit.weak => '✕',
                                        null => '–',
                                      }} ${n.label.of(locale)}',
                                      style: theme.textTheme.bodySmall,
                                    ),
                                  ),
                              ],
                            ),
                        ]),
                    ],
                  ),
                ),
              if (picked.length >= 2) DraftNote(s('compareMobile.note')),
            ],
          );
        },
      ),
    );
  }
}
