import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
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
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s1),
              child: Text(s('calc.groups.${group.key}').toUpperCase(),
                  style: theme.textTheme.labelSmall?.copyWith(fontWeight: FontWeight.w600, color: theme.colorScheme.onSurfaceVariant)),
            ),
            for (final key in group.value)
              mobileForms.containsKey(key)
                  ? ListTile(
                      title: Text(s('calc.items.$key.title')),
                      subtitle: Text(s('calc.items.$key.description')),
                      trailing: const Icon(Icons.chevron_right),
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
