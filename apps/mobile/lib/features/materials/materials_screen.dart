import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Materials tab: search + category chips + polymer cards (identities from the bundled index).
class MaterialsScreen extends StatefulWidget {
  const MaterialsScreen({super.key});

  @override
  State<MaterialsScreen> createState() => _MaterialsScreenState();
}

class _MaterialsScreenState extends State<MaterialsScreen> {
  String _q = '';
  String? _cat;
  String? _morph;
  static const _morphOrder = ['amorphous', 'semi_crystalline', 'variable'];

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('materials.title'))),
      body: ContentGate(builder: (context, c) {
        final q = _q.trim().toLowerCase();
        final shown = c.polymers
            .where((p) => (_cat == null || p.category == _cat) && (_morph == null || p.morphology == _morph) && (q.isEmpty || p.abbreviation.toLowerCase().contains(q) || p.name.of(locale).toLowerCase().contains(q)))
            .toList();
        return ListView(
          padding: const EdgeInsets.only(bottom: Space.s8),
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s2),
              child: TextField(
                onChanged: (v) => setState(() => _q = v),
                decoration: InputDecoration(prefixIcon: const Icon(Icons.search), hintText: s('materials.search')),
              ),
            ),
            SizedBox(
              height: 48,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s1),
                children: [
                  for (final entry in [MapEntry<String?, String>(null, s('materials.all')), ...c.categories.entries.map((e) => MapEntry<String?, String>(e.key, e.value.of(locale)))])
                    Padding(
                      padding: const EdgeInsets.only(right: Space.s2),
                      child: ChoiceChip(label: Text(entry.value), selected: _cat == entry.key, onSelected: (_) => setState(() => _cat = entry.key)),
                    ),
                ],
              ),
            ),
            SizedBox(
              height: 44,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: Space.s4),
                children: [
                  Center(
                    child: Padding(
                      padding: const EdgeInsets.only(right: Space.s2),
                      child: Text(s('polymers.morphology'), style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant, fontWeight: FontWeight.w700)),
                    ),
                  ),
                  for (final m in _morphOrder.where((m) => c.polymers.any((p) => p.morphology == m)))
                    Padding(
                      padding: const EdgeInsets.only(right: Space.s2),
                      child: FilterChip(
                        label: Text(s('polymers.morphologyValues.$m')),
                        selected: _morph == m,
                        onSelected: (_) => setState(() => _morph = _morph == m ? null : m),
                      ),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, Space.s2),
              child: Text(s('materials.count', {'count': shown.length}), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
            ),
            if (shown.isEmpty) Padding(padding: const EdgeInsets.all(Space.s8), child: Center(child: Text(s('materials.empty')))),
            for (final p in shown)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s2),
                child: Card(
                  child: InkWell(
                    borderRadius: BorderRadius.circular(18),
                    onTap: () => context.go('/materials/${p.slug}'),
                    child: Padding(
                      padding: const EdgeInsets.all(Space.s3),
                      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        PolymerBadge(polymer: p),
                        const SizedBox(width: Space.s3),
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(p.name.of(locale), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                            Text(
                              [s('polymers.structureClass.${p.structureClass}'), if (p.morphology != null) s('polymers.morphologyValues.${p.morphology}')].join(' · '),
                              style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                            if (c.overviews[p.slug] case final o?)
                              Padding(
                                padding: const EdgeInsets.only(top: 4),
                                child: Text(o.strengths.of(locale).take(2).join(' · '),
                                    maxLines: 2, overflow: TextOverflow.ellipsis, style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                              ),
                          ]),
                        ),
                      ]),
                    ),
                  ),
                ),
              ),
          ],
        );
      }),
    );
  }
}
