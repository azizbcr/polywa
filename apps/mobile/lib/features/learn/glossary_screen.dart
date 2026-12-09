import 'package:flutter/material.dart';

import '../../core/i18n/strings.dart';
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
              children: [Text(t.definition.of(locale))],
            ),
          DraftNote(s('content.draftNote')),
          const SizedBox(height: 32),
        ]);
      }),
    );
  }
}
