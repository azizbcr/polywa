import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/content/content.dart';
import '../../core/i18n/strings.dart';
import '../../core/recycling/qc_form.dart';
import '../../core/settings/settings.dart';
import '../../core/theme/tokens.g.dart';
import '../common/ui.dart';

const _storageKey = 'polywa.qcForm';

/// Incoming-lot QC form: the user's own results per check, a verdict and the lot decision. Saved on device only.
class QcFormScreen extends ConsumerWidget {
  const QcFormScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final s = context.s;
    return Scaffold(
      appBar: AppBar(title: Text(s('qcForm.title'))),
      body: ContentGate(builder: (context, c) => _QcFormBody(content: c)),
    );
  }
}

class _QcFormBody extends ConsumerStatefulWidget {
  const _QcFormBody({required this.content});
  final Content content;

  @override
  ConsumerState<_QcFormBody> createState() => _QcFormBodyState();
}

class _QcFormBodyState extends ConsumerState<_QcFormBody> {
  late QcForm _form;
  // Bumped on reset so the text fields rebuild with empty initial values.
  int _gen = 0;

  List<String> get _slugs => widget.content.recyclingQc.map((q) => q.slug).toList();
  String get _today => DateTime.now().toIso8601String().substring(0, 10);

  @override
  void initState() {
    super.initState();
    Object? raw;
    try {
      final saved = ref.read(sharedPrefsProvider).getString(_storageKey);
      raw = saved == null ? null : jsonDecode(saved);
    } catch (_) {
      raw = null;
    }
    _form = QcForm.restore(raw, _slugs, _today);
  }

  void _save() => ref.read(sharedPrefsProvider).setString(_storageKey, jsonEncode(_form.toJson()));

  void _update(VoidCallback fn) {
    setState(fn);
    _save();
  }

  @override
  Widget build(BuildContext context) {
    final s = context.s;
    final locale = s.locale.languageCode;
    final theme = Theme.of(context);
    final muted = theme.colorScheme.onSurfaceVariant;
    final c = widget.content;
    final sum = _form.summarize();

    Widget field(String label, String value, ValueChanged<String> onChanged, {String? hint, int maxLines = 1}) => Padding(
          padding: const EdgeInsets.only(bottom: Space.s2),
          child: TextFormField(
            key: ValueKey('$_gen-$label'),
            initialValue: value,
            maxLines: maxLines,
            minLines: 1,
            onChanged: (v) => _update(() => onChanged(v)),
            decoration: InputDecoration(labelText: label, hintText: hint, isDense: true),
          ),
        );

    return ListView(padding: const EdgeInsets.fromLTRB(Space.s4, Space.s3, Space.s4, Space.s8), children: [
      Text(s('qcForm.leadApp')),
      const SizedBox(height: Space.s2),
      Container(
        padding: const EdgeInsets.all(Space.s3),
        decoration: BoxDecoration(border: Border.all(color: const Color(0xFFC98A1B)), borderRadius: BorderRadius.circular(Radii.md)),
        child: Text(s('qcForm.limitsNote'), style: theme.textTheme.bodySmall),
      ),
      const SizedBox(height: Space.s4),
      for (final f in qcHeaderFields) field(s('qcForm.$f'), _form.header[f]!, (v) => _form.header[f] = v),
      Padding(padding: const EdgeInsets.only(top: Space.s4, bottom: Space.s1), child: Text(s('qcForm.checks'), style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
      Text(s('qcForm.summary', {'ok': sum.ok, 'nok': sum.nok, 'na': sum.na, 'open': sum.open}), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
      const SizedBox(height: Space.s2),
      for (final q in c.recyclingQc)
        Card(
          margin: const EdgeInsets.only(bottom: Space.s3),
          child: Padding(
            padding: const EdgeInsets.all(Space.s3),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(q.name.of(locale), style: const TextStyle(fontWeight: FontWeight.w800)),
              Text(q.why.of(locale), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
              if (q.testMethod case final tm?)
                TextButton(
                  style: TextButton.styleFrom(padding: EdgeInsets.zero, visualDensity: VisualDensity.compact),
                  onPressed: () => context.push('/testing/$tm'),
                  child: Text(c.testMethod(tm)?.name.of(locale) ?? tm),
                ),
              const SizedBox(height: Space.s2),
              field(s('qcForm.result'), _form.checks[q.slug]!.result, (v) => _form.checks[q.slug]!.result = v, hint: s('qcForm.resultPlaceholder')),
              Wrap(spacing: Space.s2, children: [
                for (final v in qcVerdicts)
                  ChoiceChip(
                    label: Text(s('qcForm.verdicts.$v')),
                    selected: _form.checks[q.slug]!.verdict == v,
                    onSelected: (on) => _update(() => _form.checks[q.slug]!.verdict = on ? v : ''),
                  ),
              ]),
              const SizedBox(height: Space.s2),
              field(s('qcForm.note'), _form.checks[q.slug]!.note, (v) => _form.checks[q.slug]!.note = v, hint: s('qcForm.notePlaceholder')),
            ]),
          ),
        ),
      Padding(padding: const EdgeInsets.only(top: Space.s4, bottom: Space.s2), child: Text(s('qcForm.decision'), style: theme.textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800))),
      Wrap(spacing: Space.s2, children: [
        for (final d in qcDecisions)
          ChoiceChip(label: Text(s('qcForm.decisions.$d')), selected: _form.decision == d, onSelected: (on) => _update(() => _form.decision = on ? d : '')),
      ]),
      const SizedBox(height: Space.s3),
      field(s('qcForm.notes'), _form.notes, (v) => _form.notes = v, maxLines: 4),
      const SizedBox(height: Space.s2),
      Wrap(spacing: Space.s2, runSpacing: Space.s2, children: [
        FilledButton.icon(
          icon: const Icon(Icons.copy),
          label: Text(s('qcForm.copyText')),
          onPressed: () async {
            final text = _form.toText(
              title: s('qcForm.title'),
              fieldLabel: (f) => s('qcForm.$f'),
              checkName: (slug) => c.recyclingQc.firstWhere((q) => q.slug == slug).name.of(locale),
              verdictText: (v) => v.isEmpty ? '' : s('qcForm.verdicts.$v'),
              decisionLabel: s('qcForm.decision'),
              decisionText: _form.decision.isEmpty ? '' : s('qcForm.decisions.${_form.decision}'),
              notesLabel: s('qcForm.notes'),
              disclaimer: s('qcForm.csvDisclaimer'),
            );
            await Clipboard.setData(ClipboardData(text: text));
            if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(s('common.copied'))));
          },
        ),
        OutlinedButton.icon(
          icon: const Icon(Icons.delete_outline),
          label: Text(s('qcForm.reset')),
          onPressed: () => _update(() {
            _form = QcForm(_slugs, _today);
            _gen++;
          }),
        ),
      ]),
      const SizedBox(height: Space.s2),
      Text(s('qcForm.storageNoteApp'), style: theme.textTheme.bodySmall?.copyWith(color: muted)),
    ]);
  }
}
