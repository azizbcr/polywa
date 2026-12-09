import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';
import 'forms.dart';

class CalculatorsScreen extends StatelessWidget {
  const CalculatorsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('calc.title'))),
      body: ListView(
        padding: const EdgeInsets.symmetric(vertical: Space.s2),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, Space.s2),
            child: Text(s('calc.subtitle'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          for (final group in calculatorGroups.entries) ...[
            SectionTitle(s('calc.groups.${group.key}'), padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, 0)),
            for (final key in group.value)
              mobileForms.containsKey(key)
                  ? RuledRow(
                      title: s('calc.items.$key.title'),
                      subtitle: s('calc.items.$key.description'),
                      onTap: () => context.push('/calculate/$key'),
                    )
                  // Component-list calculators are web-only in this milestone: shown, clearly labelled, not tappable.
                  : ListTile(
                      enabled: false,
                      title: Text(s('calc.items.$key.title')),
                      subtitle: Text('${s('calc.items.$key.description')}\n${s('nav.plannedPhase', {'phase': 1})}'),
                      isThreeLine: true,
                    ),
          ],
        ],
      ),
    );
  }
}
