import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';

import '../../core/calc/engine.dart';
import '../../core/i18n/strings.dart';
import '../../core/theme/tokens.g.dart';
import 'forms.dart';
import '../common/ui.dart';

class CalculatorScreen extends StatefulWidget {
  const CalculatorScreen({super.key, required this.calcKey});
  final String calcKey;

  @override
  State<CalculatorScreen> createState() => _CalculatorScreenState();
}

class _CalculatorScreenState extends State<CalculatorScreen> {
  late final CalculatorForm? form = mobileForms[widget.calcKey];
  late String mode = form?.modes?.first ?? '';
  late Map<String, String> values = Map.of(form?.defaults ?? const {});
  final controllers = <String, TextEditingController>{};
  bool submitted = false;

  TextEditingController _ctl(String name) =>
      controllers.putIfAbsent(name, () => TextEditingController(text: values[name] ?? '')..addListener(() => setState(() => values[name] = controllers[name]!.text)));

  @override
  void dispose() {
    for (final c in controllers.values) {
      c.dispose();
    }
    super.dispose();
  }

  void _reset() {
    setState(() {
      values = Map.of(form!.defaults);
      submitted = false;
      for (final e in controllers.entries) {
        e.value.text = values[e.key] ?? '';
      }
    });
  }

  void _set(String name, String value) {
    setState(() {
      values[name] = value;
      if (widget.calcKey == 'units' && name == 'quantity') {
        final opts = unitsFor(value);
        values['from'] = opts.first;
        values['to'] = opts.length > 1 ? opts[1] : opts.first;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final theme = Theme.of(context);
    final f = form;
    if (f == null) {
      return Scaffold(appBar: AppBar(), body: Center(child: Text(s('errors.unknown_unit'))));
    }
    final nf = NumberFormat.decimalPatternDigits(locale: s.locale.languageCode, decimalDigits: 6);
    String fmtNum(double? v) {
      if (v == null || !v.isFinite) return '—';
      // 6 significant digits, localized separators
      final sig = double.parse(v.toStringAsPrecision(6));
      return nf.format(sig).replaceFirstMapped(RegExp(r'([.,]\d*?)0+$'), (m) => m[1]!).replaceFirst(RegExp(r'[.,]$'), '');
    }

    final run = f.run(values, mode);
    final result = run.result;
    final outputs = result is CalcOk ? run.outputs(result.value) : const <OutputRow>[];
    final errors = <String, String>{};
    final general = <String>[];
    if (submitted && result is CalcFail) {
      for (final e in result.errors) {
        final id = e.field == 'known.mass' ? 'knownMass' : e.field.startsWith('cutMasses') ? 'cutMasses' : e.field;
        if (f.fields.any((x) => x.name == id && x.visibleIn(mode, values))) {
          errors.putIfAbsent(id, () => s('errors.${e.code}'));
        } else {
          general.add(s('errors.${e.code}'));
        }
      }
    }

    String copyText() => [
          s('calc.items.${f.key}.title'),
          for (final o in outputs) '${s(o.label)}: ${fmtNum(o.value)} ${o.unit ?? ''}'.trim(),
          '',
          '${s('common.steps')}:',
          if (result is CalcOk)
            for (final st in result.steps) '${s(st.label.replaceFirst('calc.', 'calc.steps.'))}: ${st.expression} = ${fmtNum(st.value)} ${st.unit ?? ''}'.trim(),
        ].join('\n');

    return Scaffold(
      appBar: AppBar(title: Text(s('calc.items.${f.key}.title'))),
      body: ListView(
        padding: const EdgeInsets.all(Space.s4),
        children: [
          Text(s('calc.items.${f.key}.description'), style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
          const SizedBox(height: Space.s4),
          if (f.modes != null) ...[
            Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
              for (final m in f.modes!)
                ChoiceChip(label: Text(s('calc.modes.$m')), selected: mode == m, onSelected: (_) => setState(() => mode = m)),
            ]),
            const SizedBox(height: Space.s4),
          ],
          for (final field in f.fields.where((x) => x.visibleIn(mode, values)))
            Padding(padding: const EdgeInsets.only(bottom: Space.s3), child: _field(context, field, errors[field.name])),
          for (final g in general) Text(g, style: TextStyle(color: theme.colorScheme.error)),
          const SizedBox(height: Space.s2),
          Row(children: [
            FilledButton(onPressed: () => setState(() => submitted = true), child: Text(s('calc.fields.calculate'))),
            const SizedBox(width: Space.s2),
            OutlinedButton(onPressed: _reset, child: Text(s('common.reset'))),
          ]),
          const SizedBox(height: Space.s6),
          Container(
            decoration: BoxDecoration(color: BrandColors.navy, borderRadius: BorderRadius.circular(Radii.lg)),
            child: Padding(
              padding: const EdgeInsets.all(Space.s4),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  Expanded(child: Text(s('common.result'), style: const TextStyle(fontFamily: 'BarlowCondensed', color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700))),
                  TextButton.icon(
                    onPressed: result is CalcOk
                        ? () async {
                            await Clipboard.setData(ClipboardData(text: copyText()));
                            await HapticFeedback.lightImpact();
                            if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(s('common.copied'))));
                          }
                        : null,
                    style: TextButton.styleFrom(foregroundColor: Colors.white, disabledForegroundColor: Colors.white38),
                    icon: const Icon(Icons.copy, size: 16),
                    label: Text(s('common.copy')),
                  ),
                ]),
                Divider(color: Colors.white.withValues(alpha: 0.15)),
                if (outputs.isEmpty) const Text('—', style: TextStyle(color: Colors.white60)),
                for (final o in outputs)
                  Padding(
                    padding: const EdgeInsets.symmetric(vertical: Space.s1),
                    child: Row(children: [
                      Expanded(child: Text(s(o.label), style: TextStyle(color: Colors.white.withValues(alpha: 0.72)))),
                      Text('${fmtNum(o.value)} ${o.unit ?? ''}',
                          style: const TextStyle(fontFamily: 'BarlowCondensed', color: Colors.white, fontSize: 22, fontWeight: FontWeight.w600, fontFeatures: [FontFeature.tabularFigures()])),
                    ]),
                  ),
              ]),
            ),
          ),
          if (result is CalcOk && result.steps.isNotEmpty) ...[
            const SizedBox(height: Space.s3),
            Card(
              child: ExpansionTile(
                initiallyExpanded: true,
                title: Text(s('common.steps')),
                childrenPadding: const EdgeInsets.fromLTRB(Space.s4, 0, Space.s4, Space.s4),
                expandedCrossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final st in result.steps)
                    Padding(
                      padding: const EdgeInsets.only(bottom: Space.s2),
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        Text(s(st.label.replaceFirst('calc.', 'calc.steps.')), style: theme.textTheme.bodySmall),
                        Text('${st.expression} = ${fmtNum(st.value)} ${st.unit ?? ''}', style: const TextStyle(fontFamily: 'monospace', fontSize: 12)),
                      ]),
                    ),
                ],
              ),
            ),
          ],
          const SizedBox(height: Space.s3),
          RuledNote(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: Space.s1),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(s('common.formula'), style: theme.textTheme.titleMedium),
                const SizedBox(height: Space.s1),
                Text(s('calc.items.${f.key}.formula')),
                if (calculatorsWithNote.contains(f.key)) ...[
                  const SizedBox(height: Space.s2),
                  Text(s('calc.items.${f.key}.note'), style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant)),
                ],
              ]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _field(BuildContext context, FieldDef field, String? error) {
    final s = context.s;
    switch (field) {
      case BasisField():
        return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(s('basis.label'), style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: Space.s1),
          SegmentedButton<String>(
            segments: [
              ButtonSegment(value: 'percent_of_total', label: Text(s('basis.percent_of_total'))),
              ButtonSegment(value: 'phr', label: Text(s('basis.phr'))),
            ],
            selected: {values[field.name] ?? 'percent_of_total'},
            onSelectionChanged: (v) => _set(field.name, v.first),
          ),
          const SizedBox(height: Space.s1),
          Text(s('basis.help'), style: Theme.of(context).textTheme.bodySmall),
        ]);
      case SelectField():
        final opts = field.options(values);
        final current = opts.any((o) => o.value == values[field.name]) ? values[field.name] : opts.firstOrNull?.value;
        return DropdownButtonFormField<String>(
          key: ValueKey('${field.name}-${values['quantity']}'),
          initialValue: current,
          decoration: InputDecoration(labelText: s(field.label)),
          items: [for (final o in opts) DropdownMenuItem(value: o.value, child: Text(o.raw ? o.label : s(o.label)))],
          onChanged: (v) => _set(field.name, v ?? ''),
        );
      case NumberField():
        final unit = field.unit ?? (field.unitFrom != null ? '${values[field.unitFrom!] ?? ''}${field.unitSuffix}' : null);
        return TextField(
          controller: _ctl(field.name),
          keyboardType: field.isText ? TextInputType.text : const TextInputType.numberWithOptions(decimal: true, signed: true),
          decoration: InputDecoration(
            labelText: field.optional ? '${s(field.label)} (${s('common.optional')})' : s(field.label),
            suffixText: unit,
            errorText: error,
          ),
        );
    }
  }
}
