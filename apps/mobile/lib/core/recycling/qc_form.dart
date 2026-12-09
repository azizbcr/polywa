/// Incoming-lot QC form for recycled material (port of apps/web/src/lib/recycling/qc-form.ts).
/// The user types their own results; Polywa only lists the checks and never fills in limits.
class QcEntry {
  QcEntry({this.result = '', this.verdict = '', this.note = ''});
  String result;
  /// '' | ok | nok | na
  String verdict;
  String note;
  Map<String, String> toJson() => {'result': result, 'verdict': verdict, 'note': note};
}

const qcVerdicts = ['ok', 'nok', 'na'];
const qcDecisions = ['accept', 'hold', 'reject'];
const qcHeaderFields = ['supplier', 'lot', 'date', 'material', 'quantity', 'inspector'];

class QcForm {
  QcForm(List<String> slugs, String today)
      : header = {for (final f in qcHeaderFields) f: f == 'date' ? today : ''},
        checks = {for (final s in slugs) s: QcEntry()};

  /// Restores a saved form, keeping only known checks and filling in any new ones.
  factory QcForm.restore(Object? raw, List<String> slugs, String today) {
    final f = QcForm(slugs, today);
    if (raw is! Map) return f;
    String str(Object? v) => v is String ? v : '';
    for (final k in qcHeaderFields) {
      final v = str(raw[k]);
      f.header[k] = k == 'date' && v.isEmpty ? today : v;
    }
    final saved = raw['checks'];
    for (final s in slugs) {
      final c = saved is Map ? saved[s] : null;
      if (c is Map) {
        final verdict = str(c['verdict']);
        f.checks[s] = QcEntry(result: str(c['result']), verdict: qcVerdicts.contains(verdict) ? verdict : '', note: str(c['note']));
      }
    }
    final d = str(raw['decision']);
    f.decision = qcDecisions.contains(d) ? d : '';
    f.notes = str(raw['notes']);
    return f;
  }

  final Map<String, String> header;
  final Map<String, QcEntry> checks;
  String decision = '';
  String notes = '';

  Map<String, Object> toJson() => {
        ...header,
        'checks': {for (final e in checks.entries) e.key: e.value.toJson()},
        'decision': decision,
        'notes': notes,
      };

  ({int ok, int nok, int na, int open}) summarize() {
    final v = checks.values.map((c) => c.verdict).toList();
    int n(String x) => v.where((e) => e == x).length;
    return (ok: n('ok'), nok: n('nok'), na: n('na'), open: n(''));
  }

  /// Plain-text copy for pasting into a message or report.
  String toText({
    required String title,
    required String Function(String field) fieldLabel,
    required String Function(String slug) checkName,
    required String Function(String verdict) verdictText,
    required String decisionLabel,
    required String decisionText,
    required String notesLabel,
    required String disclaimer,
  }) {
    final lines = <String>[title, ''];
    for (final f in qcHeaderFields) {
      lines.add('${fieldLabel(f)}: ${header[f]}');
    }
    lines.add('');
    for (final e in checks.entries) {
      final parts = [checkName(e.key), e.value.result, verdictText(e.value.verdict), e.value.note].where((p) => p.isNotEmpty);
      lines.add('- ${parts.join(' | ')}');
    }
    lines
      ..add('')
      ..add('$decisionLabel: $decisionText');
    if (notes.isNotEmpty) lines.add('$notesLabel: $notes');
    lines
      ..add('')
      ..add(disclaimer);
    return lines.join('\n');
  }
}
