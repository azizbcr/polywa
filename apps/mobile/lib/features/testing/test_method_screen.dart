import 'package:flutter/material.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/test_scene.dart';
import '../common/step_loop.dart';
import '../common/ui.dart';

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
                  Text(m.instrument.of(locale), style: const TextStyle(fontFamily: 'SpaceGrotesk', color: Colors.white, fontSize: 19, fontWeight: FontWeight.w700)),
                ]),
              ),
            ]),
          ),
          if (s('testAnim.$slug.s0') != 'testAnim.$slug.s0') ...[
            h(s('testing2.howItRuns')),
            StepLoop(
              title: s('testAnim.$slug.title'),
              scene: TestScene.tests.contains(slug) ? TestScene(slug, (k) => s('testAnim.$slug.$k')) : null,
              steps: [for (var i = 0; i < 4; i++) s('testAnim.$slug.s$i')]),
          ],
          h(s('testing.measures')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(m.measures.of(locale))),
          h(s('testing.principle')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Text(m.principle.of(locale))),
          h(s('testing.useItFor')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(m.useItFor.of(locale))),
          h(s('testing.report')),
          Padding(padding: const EdgeInsets.symmetric(horizontal: Space.s4), child: Bullets(m.report.of(locale), color: BrandColors.teal)),
          const SizedBox(height: Space.s4),
          DraftNote(s('content.draftNote')),
        ]);
      }),
    );
  }
}
