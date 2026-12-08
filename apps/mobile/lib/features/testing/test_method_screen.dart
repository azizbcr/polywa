import 'package:flutter/material.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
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
        Widget h(String t) => Padding(
              padding: const EdgeInsets.fromLTRB(Space.s4, Space.s6, Space.s4, Space.s2),
              child: Text(t, style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
            );
        return ListView(padding: const EdgeInsets.only(bottom: Space.s8), children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(Space.s4, Space.s4, Space.s4, Space.s3),
            child: Text(m.name.of(locale), style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
          ),
          Container(
            margin: const EdgeInsets.symmetric(horizontal: Space.s4),
            padding: const EdgeInsets.all(Space.s4),
            decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(18)),
            child: Row(children: [
              const Icon(Icons.science_outlined, color: BrandColors.teal, size: 32),
              const SizedBox(width: Space.s3),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${s('testing2.instrument')} · ${s('testing2.categories.${m.category}')}'.toUpperCase(),
                      style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 11, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 4),
                  Text(m.instrument.of(locale), style: const TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.w800)),
                ]),
              ),
            ]),
          ),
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
