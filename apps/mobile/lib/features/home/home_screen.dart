import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    const pillars = ['learn', 'discover', 'calculate', 'engineer'];
    return Scaffold(
      appBar: AppBar(
        title: const Text('POLYWA', style: TextStyle(fontWeight: FontWeight.w600, letterSpacing: 0.5)),
        actions: [IconButton(tooltip: s('nav.settings'), icon: const Icon(Icons.settings_outlined), onPressed: () => context.push('/settings'))],
      ),
      body: ListView(
        padding: const EdgeInsets.all(Space.s4),
        children: [
          Text(s('home.tagline'), style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w600)),
          const SizedBox(height: Space.s2),
          Text(s('home.intro'), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          const SizedBox(height: Space.s4),
          Row(children: [
            FilledButton(onPressed: () => context.go('/calculate'), child: Text(s('home.openCalculators'))),
            const SizedBox(width: Space.s2),
            OutlinedButton(onPressed: () => context.go('/discover'), child: Text(s('home.browsePolymers'))),
          ]),
          const SizedBox(height: Space.s6),
          for (final p in pillars)
            Padding(
              padding: const EdgeInsets.only(bottom: Space.s3),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(Space.s4),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(s('home.pillars.$p.title').toUpperCase(),
                        style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.primary, fontWeight: FontWeight.w600)),
                    const SizedBox(height: Space.s1),
                    Text(s('home.pillars.$p.body'), style: theme.textTheme.bodyMedium),
                  ]),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
