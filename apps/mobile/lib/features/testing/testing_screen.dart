import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

const testCategoryOrder = ['mechanical', 'rheological', 'thermal', 'flammability', 'physical', 'analytical', 'optical'];

/// Test equipment tab: instruments grouped by category, each opening its test method.
class TestingScreen extends StatelessWidget {
  const TestingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('testing2.title'))),
      body: ContentGate(builder: (context, c) {
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
            child: Text(s('testing2.subtitle'), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, 0),
            child: Material(
              color: BrandColors.teal.withValues(alpha: 0.08),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: BrandColors.teal.withValues(alpha: 0.4))),
              child: InkWell(
                borderRadius: BorderRadius.circular(Radii.md),
                onTap: () => context.go('/testing/specimen-preparation'),
                child: Padding(
                  padding: const EdgeInsets.all(Space.s4),
                  child: Row(children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(s('testing.prepGuide'), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                        const SizedBox(height: 4),
                        Text(s('testing.prepGuideLead'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                      ]),
                    ),
                    const Icon(Icons.arrow_forward, color: BrandColors.teal),
                  ]),
                ),
              ),
            ),
          ),
          for (final cat in testCategoryOrder)
            if (c.testMethods.any((m) => m.category == cat)) ...[
              SectionTitle(s('testing2.categories.$cat')),
              for (final m in c.testMethods.where((m) => m.category == cat))
                RuledRow(
                  title: m.name.of(locale),
                  subtitle: [m.instrument.of(locale), ...?c.testStandards[m.slug]?.standards.map((x) => x.code)].join(' · '),
                  onTap: () => context.go('/testing/${m.slug}'),
                ),
            ],
        ]);
      }),
    );
  }
}
