import 'package:flutter/material.dart';

import '../../core/i18n/strings.dart';
import '../common/ui.dart';

class ProcessesScreen extends StatelessWidget {
  const ProcessesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(s('processes.title'))),
      body: ContentGate(builder: (context, c) {
        return ListView(children: [
          for (final p in c.processes)
            ExpansionTile(
              title: Text(p.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w700)),
              subtitle: Text(p.summary.of(locale), maxLines: 2, overflow: TextOverflow.ellipsis),
              childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              expandedCrossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(p.summary.of(locale)),
                const SizedBox(height: 12),
                Text(s('processes.steps'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Bullets(p.steps.of(locale)),
                const SizedBox(height: 8),
                Text(s('processes.watchOut'), style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                const SizedBox(height: 6),
                Bullets(p.watchOut.of(locale), color: theme.colorScheme.error),
              ],
            ),
          DraftNote(s('content.draftNote')),
          const SizedBox(height: 32),
        ]);
      }),
    );
  }
}
