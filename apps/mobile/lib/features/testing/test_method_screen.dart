import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/anim_widgets.dart';
import '../common/ui.dart';
import 'standards_widgets.dart';

class TestMethodScreen extends StatelessWidget {
  const TestMethodScreen({super.key, required this.slug});
  final String slug;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(),
      body: ContentGate(builder: (context, c) {
        final m = c.testMethods.where((x) => x.slug == slug).firstOrNull;
        if (m == null) return const SizedBox.shrink();
        Widget h(String t) => SectionTitle(t, padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s3));
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s4),
            child: Text(m.name.of(locale), style: theme.textTheme.headlineMedium?.copyWith(height: 1.05)),
          ),
          Container(
            margin: const EdgeInsets.symmetric(horizontal: Space.s4),
            padding: const EdgeInsets.all(Space.s4),
            decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(Radii.md)),
            child: Row(children: [
                            Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${s('testing2.instrument')} · ${s('testing2.categories.${m.category}')}',
                      style: TextStyle(color: Colors.white.withValues(alpha: 0.7), fontSize: 12.5)),
                  const SizedBox(height: 4),
                  Text(m.instrument.of(locale), style: const TextStyle(fontFamily: 'BarlowCondensed', color: Colors.white, fontSize: 19, fontWeight: FontWeight.w700)),
                ]),
              ),
            ]),
          ),
          if (s('testAnim.$slug.s0') != 'testAnim.$slug.s0') ...[
            h(s('testing2.howItRuns')),
            testLoop(s, slug),
          ],
          h(s('testing.measures')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(m.measures.of(locale))),
          h(s('testing.principle')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(m.principle.of(locale))),
          h(s('testing.useItFor')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(m.useItFor.of(locale))),
          h(s('testing.report')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(m.report.of(locale), color: BrandColors.teal)),
          if (c.testStandards[slug] case final std?) ...[
            h(s('testing.standards')),
            if (std.noStandardNote != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
                child: Text(std.noStandardNote!.of(locale), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
              ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: Space.s4),
              child: Column(children: [for (final st in std.standards) StandardCard(st, locale: locale)]),
            ),
            h(s('testing.specimen')),
            Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(std.specimen.of(locale))),
            NoteBox(title: s('testing.conditioning'), lines: std.conditioning.of(locale), color: BrandColors.teal),
            NoteBox(title: s('testing.pitfalls'), lines: std.pitfalls.of(locale), color: const Color(0xFFF59E0B), mark: '!'),
            Padding(
              padding: const EdgeInsets.fromLTRB(Space.s2, Space.s3, Space.s4, 0),
              child: Align(
                alignment: Alignment.centerLeft,
                child: TextButton(onPressed: () => context.go('/testing/specimen-preparation'), child: Text('${s('testing.prepGuide')} →')),
              ),
            ),
          ],
          const SizedBox(height: Space.s4),
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
            child: Text(s('testing.standardsNote'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          ),
          ReviewNote(label: s(c.isReviewed('testMethods', slug) ? 'content.reviewed' : 'content.inReview'), note: s(c.isReviewed('testMethods', slug) ? 'content.reviewedNote' : 'content.inReviewNote'), reviewed: c.isReviewed('testMethods', slug)),
        ]);
      }),
    );
  }
}
