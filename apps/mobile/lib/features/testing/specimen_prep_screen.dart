import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';
import 'standards_widgets.dart';

/// Specimen preparation and conditioning guide shared by all tests.
class SpecimenPrepScreen extends StatelessWidget {
  const SpecimenPrepScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('testing.prepGuide'))),
      body: ContentGate(builder: (context, c) {
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s2),
            child: Text(s('specimenPrep.title'), style: theme.textTheme.headlineMedium?.copyWith(height: 1.05)),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4),
            child: Text(s('specimenPrep.subtitle'), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          for (final (i, step) in c.specimenPrep.indexed) ...[
            SectionTitle('${i + 1}. ${step.title.of(locale)}', padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3)),
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(step.body.of(locale))),
            if (step.standards.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, Space.s2, Space.s4, 0),
                child: Column(children: [for (final st in step.standards) StandardCard(st, locale: locale)]),
              ),
          ],
          SectionTitle(s('specimenPrep.mapTitle'), padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3)),
          for (final row in c.specimenMap) ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s2),
              child: Text(row.specimen.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Wrap(spacing: 6, runSpacing: 6, children: [
                for (final slug in row.tests)
                  if (c.testMethod(slug) case final m?)
                    ActionChip(label: Text(m.name.of(locale)), onPressed: () => context.go('/testing/$slug')),
              ]),
            ),
          ],
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, 0),
            child: Text(s('testing.standardsNote'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
        ]);
      }),
    );
  }
}
