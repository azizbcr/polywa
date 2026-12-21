import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

/// Melt, mould, drying and shrinkage figures of one polymer: one card per source, never merged.
class ProcessingSheets extends StatelessWidget {
  const ProcessingSheets(this.data, {super.key});
  final ProcessingData data;

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final l = s.locale.languageCode;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    final reactive = data.route != 'injection';
    final nf = NumberFormat('0.###', l);

    Widget row(String label, SheetValue? v, String unit, {String? need}) {
      final notes = [?need, ?v?.note?.of(l)];
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: Space.s2),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(flex: 4, child: Text(label, style: theme.textTheme.bodyMedium)),
          const SizedBox(width: Space.s3),
          Expanded(
            flex: 5,
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              if (v != null) Text('${v.text(nf.format)} $unit', style: const TextStyle(fontFamily: AppFonts.display, fontSize: 18, fontWeight: FontWeight.w700, height: 1.15)),
              for (final n in notes) Text(n, style: v == null ? theme.textTheme.bodyMedium : theme.textTheme.bodySmall?.copyWith(color: muted)),
              if (v == null && need == null) Text(s('polymers.sheet.notGiven'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
            ]),
          ),
        ]),
      );
    }

    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      SectionTitle(s('polymers.sheet.title')),
      Padding(
        padding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
        child: Text(s(reactive ? 'polymers.sheet.reactiveLead' : 'polymers.sheet.lead'), style: theme.textTheme.bodyMedium?.copyWith(color: muted)),
      ),
      for (final x in data.sheets)
        Container(
          margin: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s3),
          padding: const EdgeInsets.all(Space.s4),
          decoration: BoxDecoration(color: theme.colorScheme.surfaceContainer, borderRadius: BorderRadius.circular(Radii.md), border: Border.all(color: theme.colorScheme.outlineVariant)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s('polymers.sheet.${x.kind}'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
            Text(x.name.of(l), style: const TextStyle(fontFamily: AppFonts.display, fontSize: 18, fontWeight: FontWeight.w700, height: 1.2)),
            const SizedBox(height: Space.s2),
            Divider(height: 1, color: theme.colorScheme.outlineVariant),
            row(s(reactive ? 'polymers.sheet.materialTemp' : 'polymers.sheet.melt'), x.melt, '°C'),
            row(s('polymers.sheet.mould'), x.mould, '°C'),
            if (!reactive) row(s('polymers.sheet.dryTemp'), x.dryTemp, '°C', need: x.dryingNeed == null || x.dryingNeed == 'yes' ? null : s('polymers.sheet.need.${x.dryingNeed}')),
            if (x.dryTime != null) row(s('polymers.sheet.dryTime'), x.dryTime, s('polymers.sheet.hours')),
            if (x.moisture != null) row(s('polymers.sheet.moisture'), x.moisture, '%'),
            row(s('polymers.sheet.shrinkage'), x.shrinkage, '%'),
            Divider(height: Space.s4, color: theme.colorScheme.outlineVariant),
            Text('${s('polymers.sheet.source')}: ${x.publisher}${x.converted ? ' (${s('polymers.sheet.converted')})' : ''}', style: theme.textTheme.bodySmall),
            SelectableText(x.url, style: theme.textTheme.bodySmall?.copyWith(color: muted)),
          ]),
        ),
      Padding(
        padding: const EdgeInsets.symmetric(horizontal: Space.s4),
        child: Text(s('polymers.sheet.unreviewed'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
      ),
    ]);
  }
}
