import 'package:flutter/material.dart';

import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/anim/anim_widgets.dart';
import '../common/ui.dart';

class GlossaryScreen extends StatefulWidget {
  const GlossaryScreen({super.key, this.initialQuery = ''});
  final String initialQuery;

  @override
  State<GlossaryScreen> createState() => _GlossaryScreenState();
}

class _GlossaryScreenState extends State<GlossaryScreen> {
  late String _q = widget.initialQuery;
  late final _ctrl = TextEditingController(text: widget.initialQuery);

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final other = locale == 'tr' ? 'en' : 'tr';
    return Scaffold(
      appBar: AppBar(title: Text(s('glossary.title'))),
      body: ContentGate(builder: (context, c) {
        final q = _q.trim().toLowerCase();
        final terms = c.glossary
            .where((t) => q.isEmpty || t.term.en.toLowerCase().contains(q) || t.term.tr.toLowerCase().contains(q))
            .toList()
          ..sort((a, b) => a.term.of(locale).toLowerCase().compareTo(b.term.of(locale).toLowerCase()));
        return ListView(children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: TextField(controller: _ctrl, onChanged: (v) => setState(() => _q = v), decoration: InputDecoration(prefixIcon: const Icon(Icons.search), hintText: s('glossary.searchPlaceholder'))),
          ),
          for (final t in terms)
            ExpansionTile(
              initiallyExpanded: terms.length == 1,
              title: Text(t.term.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(t.term.of(other)),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(t.definition.of(locale)),
                if (glossaryLoop(s, t.slug) case final a?) ...[
                  const SizedBox(height: 14),
                  Text(s('glossary.inAction'), style: const TextStyle(fontWeight: FontWeight.w700, color: BrandColors.teal)),
                  const SizedBox(height: 8),
                  a,
                ],
              ],
            ),
          ReviewNote(label: s('content.inReview'), note: s('content.inReviewNote')),
          const SizedBox(height: 32),
        ]);
      }),
    );
  }
}
