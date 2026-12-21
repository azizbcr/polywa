// Dart port of packages/calc (TypeScript). Both implementations are checked against the
// same JSON vectors (packages/calc/vectors/vectors.json) so web and mobile give identical numbers.
//
// Inputs and outputs are JSON-shaped maps mirroring the TS types, which keeps the port
// mechanical and lets the shared vectors drive both test suites.
// Mixture arithmetic is mass bookkeeping only; it never predicts compound performance.

import 'dart:math' as math;

const calcEngineVersion = 1;
const _sumTolerance = 1e-6;

class CalcError {
  const CalcError(this.field, this.code);
  final String field;
  final String code;
  @override
  String toString() => '$field:$code';
}

class CalcStep {
  const CalcStep(this.label, this.expression, this.value, [this.unit]);
  final String label;
  final String expression;
  final double value;
  final String? unit;
}

sealed class CalcResult {
  const CalcResult();
}

class CalcOk extends CalcResult {
  const CalcOk(this.value, this.steps);
  final Object value;
  final List<CalcStep> steps;
}

class CalcFail extends CalcResult {
  const CalcFail(this.errors);
  final List<CalcError> errors;
}

String fmt(num n) {
  if (!n.isFinite) return n.toString();
  final s = double.parse(n.toStringAsPrecision(10)).toString();
  return s.endsWith('.0') ? s.substring(0, s.length - 2) : s;
}

class _V {
  final errors = <CalcError>[];
  bool get ok => errors.isEmpty;
  void push(String f, String c) => errors.add(CalcError(f, c));

  double? number(String f, Object? v) {
    if (v == null || v == '') {
      push(f, 'required');
      return null;
    }
    if (v is! num || !v.isFinite) {
      push(f, 'not_a_number');
      return null;
    }
    return v.toDouble();
  }

  double? positive(String f, Object? v) {
    final n = number(f, v);
    if (n == null) return null;
    if (n <= 0) {
      push(f, 'must_be_positive');
      return null;
    }
    return n;
  }

  double? nonNegative(String f, Object? v) {
    final n = number(f, v);
    if (n == null) return null;
    if (n < 0) {
      push(f, 'must_be_non_negative');
      return null;
    }
    return n;
  }

  double? percent(String f, Object? v, {bool allowZero = false, bool allow100 = true}) {
    final n = number(f, v);
    if (n == null) return null;
    final low = allowZero ? n < 0 : n <= 0;
    final high = allow100 ? n > 100 : n >= 100;
    if (low || high) {
      push(f, 'percent_out_of_range');
      return null;
    }
    return n;
  }

  CalcFail fail() => CalcFail(List.unmodifiable(errors));
}

typedef Json = Map<String, dynamic>;
List<Json> _list(Object? v) => v is List ? v.cast<Json>() : const [];
double _d(Object? v) => (v as num).toDouble();

// ------------------------------------------------------------------ composition
CalcResult normalizeComposition(Json input) {
  final v = _V();
  final basis = input['basis'] as String?;
  final comps = _list(input['components']);
  if (comps.isEmpty) {
    v.push('components', 'no_components');
    return v.fail();
  }
  for (var i = 0; i < comps.length; i++) {
    if (basis == 'percent_of_total') {
      v.percent('components[$i].amount', comps[i]['amount']);
    } else {
      v.positive('components[$i].amount', comps[i]['amount']);
    }
  }
  if (!v.ok) return v.fail();
  final steps = <CalcStep>[];
  final amounts = comps.map((c) => _d(c['amount'])).toList();
  final isResin = comps.map((c) => c['isResin'] == true).toList();
  final resinIdx = [for (var i = 0; i < comps.length; i++) if (isResin[i]) i];

  if (basis == 'percent_of_total') {
    final sum = amounts.fold<double>(0, (s, x) => s + x);
    steps.add(CalcStep('calc.mix.step.sum_percent', amounts.map(fmt).join(' + '), sum, '%'));
    if ((sum - 100).abs() > _sumTolerance) {
      v.push('components', 'sum_not_100');
      return v.fail();
    }
    final resinPct = resinIdx.fold<double>(0, (s, i) => s + amounts[i]);
    if (resinIdx.isNotEmpty) {
      steps.add(CalcStep('calc.mix.step.resin_share', resinIdx.map((i) => fmt(amounts[i])).join(' + '), resinPct, '%'));
    }
    return CalcOk([
      for (var i = 0; i < comps.length; i++)
        {
          'label': comps[i]['label'],
          'isResin': isResin[i],
          'percentOfTotal': amounts[i],
          'phr': resinIdx.isNotEmpty ? amounts[i] / resinPct * 100 : null,
        }
    ], steps);
  }

  if (resinIdx.isEmpty) {
    v.push('components', 'base_resin_required');
    return v.fail();
  }
  final resinParts = resinIdx.fold<double>(0, (s, i) => s + amounts[i]);
  if ((resinParts - 100).abs() > _sumTolerance) {
    v.push('components', 'sum_not_100');
    return v.fail();
  }
  final total = amounts.fold<double>(0, (s, x) => s + x);
  steps.add(CalcStep('calc.mix.step.total_parts', amounts.map(fmt).join(' + '), total, 'parts'));
  final out = [
    for (var i = 0; i < comps.length; i++)
      {'label': comps[i]['label'], 'isResin': isResin[i], 'percentOfTotal': amounts[i] / total * 100, 'phr': amounts[i]}
  ];
  for (final c in out) {
    steps.add(CalcStep('calc.mix.step.phr_to_percent', '${fmt(c['phr'] as double)} / ${fmt(total)} × 100', c['percentOfTotal'] as double, '%'));
  }
  return CalcOk(out, steps);
}

CalcResult mixtureDensity(Json input) {
  final v = _V();
  final comps = _list(input['components']);
  if (comps.isEmpty) {
    v.push('components', 'no_components');
    return v.fail();
  }
  for (var i = 0; i < comps.length; i++) {
    v.percent('components[$i].percentOfTotal', comps[i]['percentOfTotal']);
    v.positive('components[$i].density', comps[i]['density']);
  }
  if (!v.ok) return v.fail();
  final sum = comps.fold<double>(0, (s, c) => s + _d(c['percentOfTotal']));
  if ((sum - 100).abs() > _sumTolerance) {
    v.push('components', 'sum_not_100');
    return v.fail();
  }
  final specVols = comps.map((c) => _d(c['percentOfTotal']) / 100 / _d(c['density'])).toList();
  final total = specVols.fold<double>(0, (s, x) => s + x);
  final density = 1 / total;
  return CalcOk({
    'density': density,
    'volumePercent': [
      for (var i = 0; i < comps.length; i++) {'label': comps[i]['label'], 'value': specVols[i] / total * 100}
    ],
  }, [
    CalcStep('calc.density.step.specific_volume_sum',
        comps.map((c) => '${fmt(_d(c['percentOfTotal']) / 100)}/${fmt(_d(c['density']))}').join(' + '), total, 'cm³/g'),
    CalcStep('calc.density.step.invert', '1 / ${fmt(total)}', density, 'g/cm³'),
  ]);
}

CalcResult formulation(Json input) {
  final v = _V();
  final m = v.positive('batchMass', input['batchMass']);
  if (!v.ok) return v.fail();
  final norm = normalizeComposition(input);
  if (norm is! CalcOk) return norm;
  final lines = (norm.value as List).cast<Json>().map((c) => {...c, 'mass': m! * (c['percentOfTotal'] as double) / 100}).toList();
  return CalcOk(lines, [
    ...norm.steps,
    for (final l in lines)
      CalcStep('calc.formulation.step.component_mass', '${fmt(m!)} × ${fmt(l['percentOfTotal'] as double)} / 100', l['mass'] as double),
  ]);
}

CalcResult fillerFromMasses(Json input) {
  final v = _V();
  final r = v.positive('resinMass', input['resinMass']);
  final f = v.nonNegative('fillerMass', input['fillerMass']);
  final hasD = input.containsKey('resinDensity') || input.containsKey('fillerDensity');
  double? rd, fd;
  if (hasD) {
    rd = v.positive('resinDensity', input['resinDensity']);
    fd = v.positive('fillerDensity', input['fillerDensity']);
  }
  if (!v.ok) return v.fail();
  final total = r! + f!;
  final pct = f / total * 100;
  final phr = f / r * 100;
  final steps = [
    CalcStep('calc.filler.step.total_mass', '${fmt(r)} + ${fmt(f)}', total),
    CalcStep('calc.filler.step.percent_of_total', '${fmt(f)} / ${fmt(total)} × 100', pct, '%'),
    CalcStep('calc.filler.step.phr', '${fmt(f)} / ${fmt(r)} × 100', phr, 'phr'),
  ];
  double? volPct, rho;
  if (hasD) {
    final vr = r / rd!, vf = f / fd!;
    volPct = vf / (vr + vf) * 100;
    rho = total / (vr + vf);
    steps.add(CalcStep('calc.filler.step.volume_percent', '(${fmt(f)}/${fmt(fd)}) / (${fmt(r)}/${fmt(rd)} + ${fmt(f)}/${fmt(fd)}) × 100', volPct, 'vol %'));
    steps.add(CalcStep('calc.filler.step.theoretical_density', '${fmt(total)} / (${fmt(vr)} + ${fmt(vf)})', rho, 'g/cm³'));
  }
  return CalcOk({'percentOfTotal': pct, 'phr': phr, 'volumePercent': volPct, 'theoreticalDensity': rho}, steps);
}

CalcResult fillerForTarget(Json input) {
  final v = _V();
  final basis = input['basis'];
  final t = basis == 'percent_of_total' ? v.percent('target', input['target'], allow100: false) : v.positive('target', input['target']);
  final known = (input['known'] as Json?) ?? const {};
  final mass = v.positive('known.mass', known['mass']);
  if (!v.ok) return v.fail();
  final pct = basis == 'percent_of_total' ? t! : t! / (100 + t) * 100;
  final phr = basis == 'phr' ? t : t / (100 - t) * 100;
  final steps = <CalcStep>[
    basis == 'phr'
        ? CalcStep('calc.filler.step.phr_to_percent', '${fmt(t)} / (100 + ${fmt(t)}) × 100', pct, '%')
        : CalcStep('calc.filler.step.percent_to_phr', '${fmt(t)} / (100 − ${fmt(t)}) × 100', phr, 'phr'),
  ];
  double resin, filler;
  if (known['kind'] == 'total') {
    filler = mass! * pct / 100;
    resin = mass - filler;
    steps.add(CalcStep('calc.filler.step.filler_from_total', '${fmt(mass)} × ${fmt(pct)} / 100', filler));
  } else {
    resin = mass!;
    filler = resin * phr / 100;
    steps.add(CalcStep('calc.filler.step.filler_from_resin', '${fmt(resin)} × ${fmt(phr)} / 100', filler));
  }
  return CalcOk({'resinMass': resin, 'fillerMass': filler, 'totalMass': resin + filler, 'percentOfTotal': pct, 'phr': phr}, steps);
}

CalcResult batchProduction(Json input) {
  final v = _V();
  final m = v.positive('batchMass', input['batchMass']);
  final nb = v.number('numberOfBatches', input['numberOfBatches']);
  if (nb != null && (nb != nb.roundToDouble() || nb < 1)) v.push('numberOfBatches', 'must_be_positive');
  final loss = v.percent('lossPercent', input['lossPercent'] ?? 0, allowZero: true, allow100: false);
  final res = input['resolution'] == null ? null : v.positive('resolution', input['resolution']);
  if (!v.ok) return v.fail();
  final norm = normalizeComposition(input);
  if (norm is! CalcOk) return norm;
  final charge = m! / (1 - loss! / 100);
  final steps = [...norm.steps, CalcStep('calc.batch.step.charge_with_loss', '${fmt(m)} / (1 − ${fmt(loss)}/100)', charge)];
  double q(double x) {
    final r0 = res;
    return r0 == null ? x : (x / r0).round() * r0;
  }
  final lines = (norm.value as List).cast<Json>().map((c) {
    final per = q(charge * (c['percentOfTotal'] as double) / 100);
    return {'label': c['label'], 'percentOfTotal': c['percentOfTotal'], 'perBatch': per, 'total': per * nb!};
  }).toList();
  final perBatch = lines.fold<double>(0, (s, l) => s + (l['perBatch'] as double));
  if (res != null) steps.add(CalcStep('calc.batch.step.rounded_charge', lines.map((l) => fmt(l['perBatch'] as double)).join(' + '), perBatch));
  return CalcOk({'chargePerBatch': perBatch, 'totalCharge': perBatch * nb!, 'lines': lines}, steps);
}

// ------------------------------------------------------------------ basic
CalcResult percentage(Json input) {
  final v = _V();
  switch (input['mode']) {
    case 'part_of_whole': {
      final p = v.number('part', input['part']);
      final w = v.positive('whole', input['whole']);
      if (!v.ok) return v.fail();
      final r = p! / w! * 100;
      return CalcOk(r, [CalcStep('calc.percentage.step.part_of_whole', '${fmt(p)} / ${fmt(w)} × 100', r, '%')]);
    }
    case 'percent_of_value': {
      final p = v.number('percent', input['percent']);
      final x = v.number('value', input['value']);
      if (!v.ok) return v.fail();
      final r = p! / 100 * x!;
      return CalcOk(r, [CalcStep('calc.percentage.step.percent_of_value', '${fmt(p)} / 100 × ${fmt(x)}', r)]);
    }
    default: {
      final a = v.number('from', input['from']);
      final b = v.number('to', input['to']);
      if (v.ok && a == 0) v.push('from', 'must_be_positive');
      if (!v.ok) return v.fail();
      final r = (b! - a!) / a.abs() * 100;
      return CalcOk(r, [CalcStep('calc.percentage.step.change', '(${fmt(b)} − ${fmt(a)}) / |${fmt(a)}| × 100', r, '%')]);
    }
  }
}

CalcResult massVolume(Json input) {
  final v = _V();
  const keys = ['mass', 'volume', 'density'];
  final given = keys.where((k) => input[k] != null).toList();
  if (given.length != 2) {
    for (final k in keys.where((k) => !given.contains(k))) {
      v.push(k, 'required');
    }
    if (given.length == 3) v.push('density', 'unit_mismatch');
    return v.fail();
  }
  for (final k in given) {
    v.positive(k, input[k]);
  }
  if (!v.ok) return v.fail();
  var mass = input['mass'] == null ? 0.0 : _d(input['mass']);
  var volume = input['volume'] == null ? 0.0 : _d(input['volume']);
  var density = input['density'] == null ? 0.0 : _d(input['density']);
  late String solved;
  late CalcStep step;
  if (!given.contains('mass')) {
    mass = density * volume;
    solved = 'mass';
    step = CalcStep('calc.massvolume.step.mass', '${fmt(density)} × ${fmt(volume)}', mass, 'g');
  } else if (!given.contains('volume')) {
    volume = mass / density;
    solved = 'volume';
    step = CalcStep('calc.massvolume.step.volume', '${fmt(mass)} / ${fmt(density)}', volume, 'cm³');
  } else {
    density = mass / volume;
    solved = 'density';
    step = CalcStep('calc.massvolume.step.density', '${fmt(mass)} / ${fmt(volume)}', density, 'g/cm³');
  }
  return CalcOk({'mass': mass, 'volume': volume, 'density': density, 'solvedFor': solved}, [step]);
}

Json _dosage(double d, double? batchMass, List<CalcStep> steps) {
  final perHundred = d / (100 - d) * 100;
  final ldr = (100 - d) / d;
  steps.add(CalcStep('calc.mb.step.per_hundred_resin', '${fmt(d)} / (100 − ${fmt(d)}) × 100', perHundred, 'phr'));
  steps.add(CalcStep('calc.mb.step.let_down_ratio', '(100 − ${fmt(d)}) / ${fmt(d)}', ldr));
  double? mb, nat;
  if (batchMass != null) {
    mb = batchMass * d / 100;
    nat = batchMass - mb;
    steps.add(CalcStep('calc.mb.step.mb_mass', '${fmt(batchMass)} × ${fmt(d)} / 100', mb));
  }
  return {'dosagePercentOfTotal': d, 'dosagePerHundredResin': perHundred, 'letDownRatio': ldr, 'masterbatchMass': mb, 'naturalResinMass': nat};
}

CalcResult masterbatch(Json input) {
  final v = _V();
  final t = v.percent('targetActivePercent', input['targetActivePercent'], allow100: false);
  final a = v.percent('masterbatchActivePercent', input['masterbatchActivePercent']);
  final bm = input['batchMass'] == null ? null : v.positive('batchMass', input['batchMass']);
  if (!v.ok) return v.fail();
  if (t! >= a!) {
    v.push('targetActivePercent', 'percent_out_of_range');
    return v.fail();
  }
  final d = t / a * 100;
  final steps = [CalcStep('calc.mb.step.dosage', '${fmt(t)} / ${fmt(a)} × 100', d, '%')];
  return CalcOk(_dosage(d, bm, steps), steps);
}

CalcResult colorDosage(Json input) {
  final v = _V();
  final basis = input['basis'];
  final x = basis == 'percent_of_total' ? v.percent('dosage', input['dosage'], allow100: false) : v.positive('dosage', input['dosage']);
  final bm = input['batchMass'] == null ? null : v.positive('batchMass', input['batchMass']);
  if (!v.ok) return v.fail();
  final steps = <CalcStep>[];
  var d = x!;
  if (basis == 'phr') {
    d = x / (100 + x) * 100;
    steps.add(CalcStep('calc.mb.step.phr_to_percent', '${fmt(x)} / (100 + ${fmt(x)}) × 100', d, '%'));
  }
  return CalcOk(_dosage(d, bm, steps), steps);
}

CalcResult moisture(Json input) {
  final v = _V();
  final wet = v.positive('wetMass', input['wetMass']);
  final dry = v.positive('dryMass', input['dryMass']);
  if (!v.ok) return v.fail();
  if (dry! > wet!) {
    v.push('dryMass', 'dry_exceeds_wet');
    return v.fail();
  }
  final water = wet - dry;
  final wb = water / wet * 100, db = water / dry * 100;
  return CalcOk({'wetBasisPercent': wb, 'dryBasisPercent': db, 'ppm': wb * 1e4, 'waterMass': water}, [
    CalcStep('calc.moisture.step.water', '${fmt(wet)} − ${fmt(dry)}', water),
    CalcStep('calc.moisture.step.wet_basis', '${fmt(water)} / ${fmt(wet)} × 100', wb, '%'),
    CalcStep('calc.moisture.step.dry_basis', '${fmt(water)} / ${fmt(dry)} × 100', db, '%'),
  ]);
}

CalcResult waterToRemove(Json input) {
  final v = _V();
  final m = v.positive('mass', input['mass']);
  final i = v.percent('initialPercent', input['initialPercent'], allowZero: true, allow100: false);
  final t = v.percent('targetPercent', input['targetPercent'], allowZero: true, allow100: false);
  if (!v.ok) return v.fail();
  if (t! > i!) {
    v.push('targetPercent', 'percent_out_of_range');
    return v.fail();
  }
  final w = m! * (i - t) / (100 - t);
  return CalcOk({'water': w, 'finalMass': m - w},
      [CalcStep('calc.moisture.step.water_to_remove', '${fmt(m)} × (${fmt(i)} − ${fmt(t)}) / (100 − ${fmt(t)})', w)]);
}

CalcResult shrinkage(Json input) {
  final v = _V();
  if (input['mode'] == 'measure') {
    final lm = v.positive('moldDimension', input['moldDimension']);
    final lp = v.positive('partDimension', input['partDimension']);
    if (!v.ok) return v.fail();
    if (lp! > lm!) {
      v.push('partDimension', 'mold_smaller_than_part');
      return v.fail();
    }
    final s = (lm - lp) / lm * 100;
    return CalcOk({'shrinkagePercent': s, 'moldDimension': lm, 'partDimension': lp},
        [CalcStep('calc.shrinkage.step.percent', '(${fmt(lm)} − ${fmt(lp)}) / ${fmt(lm)} × 100', s, '%')]);
  }
  final part = v.positive('partDimension', input['partDimension']);
  final pct = v.percent('shrinkagePercent', input['shrinkagePercent'], allowZero: true, allow100: false);
  if (!v.ok) return v.fail();
  final mold = part! / (1 - pct! / 100);
  return CalcOk({'shrinkagePercent': pct, 'moldDimension': mold, 'partDimension': part},
      [CalcStep('calc.shrinkage.step.mold', '${fmt(part)} / (1 − ${fmt(pct)}/100)', mold)]);
}

CalcResult mfr(Json input) {
  final v = _V();
  final mode = input['mode'];
  if (mode == 'from_cuts') {
    final cuts = (input['cutMasses'] as List?) ?? const [];
    if (cuts.isEmpty) v.push('cutMasses', 'required');
    for (var i = 0; i < cuts.length; i++) {
      v.positive('cutMasses[$i]', cuts[i]);
    }
    final t = v.positive('cutIntervalSeconds', input['cutIntervalSeconds']);
    if (!v.ok) return v.fail();
    final mean = cuts.fold<double>(0, (s, x) => s + _d(x)) / cuts.length;
    final r = 600 * mean / t!;
    return CalcOk({'mfr': r, 'mvr': null}, [
      CalcStep('calc.mfr.step.mean_cut', '(${cuts.map((x) => fmt(x as num)).join(' + ')}) / ${cuts.length}', mean, 'g'),
      CalcStep('calc.mfr.step.mfr_from_cuts', '600 × ${fmt(mean)} / ${fmt(t)}', r, 'g/10 min'),
    ]);
  }
  final rho = v.positive('meltDensity', input['meltDensity']);
  if (mode == 'mvr_to_mfr') {
    final mvr = v.positive('mvr', input['mvr']);
    if (!v.ok) return v.fail();
    final r = mvr! * rho!;
    return CalcOk({'mfr': r, 'mvr': mvr}, [CalcStep('calc.mfr.step.mvr_to_mfr', '${fmt(mvr)} × ${fmt(rho)}', r, 'g/10 min')]);
  }
  final m = v.positive('mfr', input['mfr']);
  if (!v.ok) return v.fail();
  final r = m! / rho!;
  return CalcOk({'mfr': m, 'mvr': r}, [CalcStep('calc.mfr.step.mfr_to_mvr', '${fmt(m)} / ${fmt(rho)}', r, 'cm³/10 min')]);
}

// ------------------------------------------------------------------ units
const _in = 0.0254, _ft = 0.3048, _lb = 0.45359237, _g0 = 9.80665;
const _lbf = _lb * _g0;

final Map<String, Map<String, double>> units = {
  'length': {'m': 1, 'cm': 0.01, 'mm': 0.001, 'µm': 1e-6, 'in': _in, 'ft': _ft},
  'mass': {'kg': 1, 'g': 0.001, 'mg': 1e-6, 't': 1000, 'lb': _lb, 'oz': _lb / 16},
  'pressure': {
    'Pa': 1, 'kPa': 1e3, 'MPa': 1e6, 'GPa': 1e9, 'bar': 1e5,
    'psi': _lbf / (_in * _in), 'ksi': 1000 * _lbf / (_in * _in), 'kgf/cm²': _g0 / 1e-4, 'N/mm²': 1e6,
  },
  'density': {'kg/m³': 1, 'g/cm³': 1000, 'g/L': 1, 'lb/ft³': _lb / (_ft * _ft * _ft), 'lb/in³': _lb / (_in * _in * _in)},
  'volume': {'m³': 1, 'L': 1e-3, 'mL': 1e-6, 'cm³': 1e-6, 'in³': _in * _in * _in, 'ft³': _ft * _ft * _ft},
  'force': {'N': 1, 'kN': 1e3, 'lbf': _lbf, 'kgf': _g0},
  'energy': {'J': 1, 'kJ': 1e3, 'ft·lbf': _ft * _lbf, 'in·lbf': _in * _lbf},
  'notched_impact': {'J/m': 1, 'ft·lbf/in': _ft * _lbf / _in},
  'viscosity': {'Pa·s': 1, 'mPa·s': 1e-3, 'cP': 1e-3, 'P': 0.1},
};
const temperatureUnits = ['°C', 'K', '°F'];

List<String> unitsFor(String q) => q == 'temperature' ? temperatureUnits : (units[q]?.keys.toList() ?? const []);

CalcResult convert(Json input) {
  final v = _V();
  final q = input['quantity'] as String? ?? '';
  final x = v.number('value', input['value']);
  final from = input['from'] as String?, to = input['to'] as String?;
  final known = unitsFor(q);
  if (!known.contains(from)) v.push('from', 'unknown_unit');
  if (!known.contains(to)) v.push('to', 'unknown_unit');
  if (!v.ok) return v.fail();
  final steps = <CalcStep>[];
  double result;
  if (q == 'temperature') {
    final k = switch (from) { 'K' => x!, '°C' => x! + 273.15, _ => (x! - 32) * 5 / 9 + 273.15 };
    if (k < 0) {
      v.push('value', 'must_be_non_negative');
      return v.fail();
    }
    steps.add(CalcStep('calc.unit.step.to_kelvin', '${fmt(x)} $from → K', k, 'K'));
    result = switch (to) { 'K' => k, '°C' => k - 273.15, _ => (k - 273.15) * 9 / 5 + 32 };
  } else {
    final t = units[q]!;
    final si = x! * t[from]!;
    steps.add(CalcStep('calc.unit.step.to_si', '${fmt(x)} × ${fmt(t[from]!)}', si));
    result = si / t[to]!;
  }
  steps.add(CalcStep('calc.unit.step.result', '→ $to', result, to));
  return CalcOk(result, steps);
}

double convertValue(String q, double value, String from, String to) => value * units[q]![from]! / units[q]![to]!;

// ------------------------------------------------------------------ scrap rate / part weight
CalcResult scrapRate(Json input) {
  final v = _V();
  if (input['mode'] == 'measure') {
    final good = v.nonNegative('good', input['good']);
    final scrap = v.nonNegative('scrap', input['scrap']);
    if (!v.ok) return v.fail();
    final total = good! + scrap!;
    if (total <= 0) {
      v.push('good', 'must_be_positive');
      return v.fail();
    }
    final s = scrap / total * 100;
    return CalcOk({'scrapPercent': s, 'yieldPercent': 100 - s, 'total': total, 'good': good, 'scrap': scrap}, [
      CalcStep('calc.scrap.step.total', '${fmt(good)} + ${fmt(scrap)}', total),
      CalcStep('calc.scrap.step.percent', '${fmt(scrap)} / ${fmt(total)} × 100', s, '%'),
    ]);
  }
  final good = v.positive('goodTarget', input['goodTarget']);
  final pct = v.percent('scrapPercent', input['scrapPercent'], allowZero: true, allow100: false);
  if (!v.ok) return v.fail();
  final total = good! / (1 - pct! / 100);
  final scrap = total - good;
  return CalcOk({'scrapPercent': pct, 'yieldPercent': 100 - pct, 'total': total, 'good': good, 'scrap': scrap}, [
    CalcStep('calc.scrap.step.required', '${fmt(good)} / (1 − ${fmt(pct)}/100)', total),
    CalcStep('calc.scrap.step.scrap_amount', '${fmt(total)} − ${fmt(good)}', scrap),
  ]);
}

CalcResult partWeight(Json input) {
  final v = _V();
  final fromMass = input['mode'] == 'from_mass';
  double? pm, pv, rho;
  if (fromMass) {
    pm = v.positive('partMass', input['partMass']);
  } else {
    pv = v.positive('partVolume', input['partVolume']);
    rho = v.positive('density', input['density']);
  }
  final cav = v.positive('cavities', input['cavities']);
  if (cav != null && cav != cav.roundToDouble()) v.push('cavities', 'must_be_integer');
  final runner = v.nonNegative('runnerMass', input['runnerMass'] ?? 0);
  final hasQty = input['quantity'] != null;
  final qty = hasQty ? v.positive('quantity', input['quantity']) : null;
  if (!v.ok) return v.fail();
  final steps = <CalcStep>[];
  final double partMass;
  if (fromMass) {
    partMass = pm!;
  } else {
    partMass = pv! * rho!;
    steps.add(CalcStep('calc.partweight.step.part_mass', '${fmt(pv)} × ${fmt(rho)}', partMass, 'g'));
  }
  final shot = partMass * cav! + runner!;
  final rp = runner / shot * 100;
  steps
    ..add(CalcStep('calc.partweight.step.shot_mass', '${fmt(partMass)} × ${fmt(cav)} + ${fmt(runner)}', shot, 'g'))
    ..add(CalcStep('calc.partweight.step.runner_share', '${fmt(runner)} / ${fmt(shot)} × 100', rp, '%'));
  double? shots, material;
  if (qty != null) {
    shots = (qty / cav - 1e-9).ceilToDouble();
    material = shots * shot;
    steps
      ..add(CalcStep('calc.partweight.step.shots', '⌈${fmt(qty)} / ${fmt(cav)}⌉', shots))
      ..add(CalcStep('calc.partweight.step.material', '${fmt(shots)} × ${fmt(shot)}', material, 'g'));
  }
  return CalcOk({'partMass': partMass, 'shotMass': shot, 'runnerPercent': rp, 'shots': shots, 'materialMass': material}, steps);
}

CalcResult shapeMass(Json input) {
  final v = _V();
  final rho = v.positive('density', input['density']);
  final hasPieces = input['pieces'] != null;
  final pcs = hasPieces ? v.positive('pieces', input['pieces']) : null;
  if (pcs != null && pcs != pcs.roundToDouble()) v.push('pieces', 'must_be_integer');
  double volMm3 = 0;
  String expr = '';
  switch (input['shape']) {
    case 'sheet':
      final l = v.positive('length', input['length']);
      final w = v.positive('width', input['width']);
      final t = v.positive('thickness', input['thickness']);
      if (!v.ok) return v.fail();
      volMm3 = l! * w! * t!;
      expr = '${fmt(l)} × ${fmt(w)} × ${fmt(t)}';
    case 'rod':
      final d = v.positive('diameter', input['diameter']);
      final l = v.positive('length', input['length']);
      if (!v.ok) return v.fail();
      volMm3 = math.pi / 4 * d! * d * l!;
      expr = 'π/4 × ${fmt(d)}² × ${fmt(l)}';
    default:
      final od = v.positive('outerDiameter', input['outerDiameter']);
      final id = v.nonNegative('innerDiameter', input['innerDiameter']);
      final l = v.positive('length', input['length']);
      if (v.ok && id! >= od!) v.push('innerDiameter', 'inner_exceeds_outer');
      if (!v.ok) return v.fail();
      volMm3 = math.pi / 4 * (od! * od - id! * id) * l!;
      expr = 'π/4 × (${fmt(od)}² − ${fmt(id)}²) × ${fmt(l)}';
  }
  if (!v.ok) return v.fail();
  final volume = volMm3 / 1000;
  final mass = volume * rho!;
  final steps = <CalcStep>[
    CalcStep('calc.shape.step.volume', '$expr / 1000', volume, 'cm³'),
    CalcStep('calc.shape.step.mass', '${fmt(volume)} × ${fmt(rho)}', mass, 'g'),
  ];
  double? total;
  if (pcs != null) {
    total = mass * pcs;
    steps.add(CalcStep('calc.shape.step.total', '${fmt(mass)} × ${fmt(pcs)}', total, 'g'));
  }
  return CalcOk({'volume': volume, 'mass': mass, 'totalMass': total}, steps);
}

// ------------------------------------------------------------------ injection moulding: clamp force / cooling time / part cost
// No material data, machine rates or "typical" pressures are built in: every such value is a user input.
CalcResult clampForce(Json input) {
  final v = _V();
  final p = v.positive('cavityPressure', input['cavityPressure']);
  final runner = v.nonNegative('runnerArea', input['runnerArea'] ?? 0);
  final margin = v.nonNegative('marginPercent', input['marginPercent'] ?? 0);
  if (input['mode'] == 'required_force') {
    final part = v.positive('partArea', input['partArea']);
    final cav = v.positive('cavities', input['cavities']);
    if (cav != null && cav != cav.roundToDouble()) v.push('cavities', 'must_be_integer');
    if (!v.ok) return v.fail();
    final area = part! * cav! + runner!;
    final opening = p! * area / 10;
    final force = opening * (1 + margin! / 100);
    final tonnes = convertValue('force', force, 'kN', 'kgf') / 1000;
    return CalcOk({'totalArea': area, 'openingForce': opening, 'clampForce': force, 'clampForceTonnes': tonnes, 'maxCavities': null}, [
      CalcStep('calc.clamp.step.total_area', '${fmt(part)} × ${fmt(cav)} + ${fmt(runner)}', area, 'cm²'),
      CalcStep('calc.clamp.step.opening_force', '${fmt(p)} × ${fmt(area)} / 10', opening, 'kN'),
      CalcStep('calc.clamp.step.with_margin', '${fmt(opening)} × (1 + ${fmt(margin)}/100)', force, 'kN'),
      CalcStep('calc.clamp.step.tonnes', '${fmt(force)} / 9.80665', tonnes, 'tf'),
    ]);
  }
  final force = v.positive('clampForce', input['clampForce']);
  final part = input['partArea'] == null ? null : v.positive('partArea', input['partArea']);
  if (!v.ok) return v.fail();
  final usable = force! / (1 + margin! / 100);
  final maxArea = usable * 10 / p!;
  final steps = <CalcStep>[
    CalcStep('calc.clamp.step.usable_force', '${fmt(force)} / (1 + ${fmt(margin)}/100)', usable, 'kN'),
    CalcStep('calc.clamp.step.max_area', '${fmt(usable)} × 10 / ${fmt(p)}', maxArea, 'cm²'),
  ];
  double? maxCavities;
  if (part != null) {
    maxCavities = math.max(0.0, ((maxArea - runner!) / part + 1e-9).floorToDouble());
    steps.add(CalcStep('calc.clamp.step.max_cavities', '⌊(${fmt(maxArea)} − ${fmt(runner)}) / ${fmt(part)}⌋', maxCavities));
  }
  return CalcOk({
    'totalArea': maxArea,
    'openingForce': usable,
    'clampForce': force,
    'clampForceTonnes': convertValue('force', force, 'kN', 'kgf') / 1000,
    'maxCavities': maxCavities,
  }, steps);
}

// First zero of the Bessel function J0, and J1 at that zero (cylinder solution).
const _besselJ0Zero = 2.404825557695773;
const _j1AtZero = 0.5191474972894669;

/// Highest (Te − Tw)/(Tm − Tw) for which the first-term cooling formulas are accepted (see molding.ts).
const coolingMaxRatio = 0.5;

/// First-term solution of 1-D transient conduction; mm, mm²/s, °C, s. See molding.ts for the equations.
CalcResult coolingTime(Json input) {
  final v = _V();
  final plate = input['shape'] == 'plate';
  final sizeKey = plate ? 'thickness' : 'diameter';
  final size = v.positive(sizeKey, input[sizeKey]);
  final tm = v.number('meltTemp', input['meltTemp']);
  final tw = v.number('mouldTemp', input['mouldTemp']);
  final te = v.number('ejectionTemp', input['ejectionTemp']);
  final direct = input['alphaSource'] == 'direct';
  double? a, k, rho, cp;
  if (direct) {
    a = v.positive('diffusivity', input['diffusivity']);
  } else {
    k = v.positive('conductivity', input['conductivity']);
    rho = v.positive('meltDensity', input['meltDensity']);
    cp = v.positive('specificHeat', input['specificHeat']);
  }
  if (tm != null && tw != null && te != null) {
    if (!(te > tw && te < tm)) {
      v.push('ejectionTemp', 'ejection_not_between');
    } else if ((te - tw) / (tm - tw) > coolingMaxRatio + 1e-9) {
      v.push('ejectionTemp', 'outside_formula_range');
    }
  }
  if (!v.ok) return v.fail();
  final steps = <CalcStep>[];
  final double alpha;
  if (direct) {
    alpha = a!;
  } else {
    alpha = k! / (rho! * cp!);
    steps.add(CalcStep('calc.cooling.step.diffusivity', '${fmt(k)} / (${fmt(rho)} × ${fmt(cp)})', alpha, 'mm²/s'));
  }
  final theta = (te! - tw!) / (tm! - tw);
  steps.add(CalcStep('calc.cooling.step.ratio', '(${fmt(te)} − ${fmt(tw)}) / (${fmt(tm)} − ${fmt(tw)})', theta));
  final centre = input['criterion'] == 'centre';
  const b = _besselJ0Zero;
  final c = plate
      ? (centre ? 4 / math.pi : 8 / (math.pi * math.pi))
      : (centre ? 2 / (b * _j1AtZero) : 4 / (b * b));
  final denom = plate ? math.pi * math.pi : 4 * b * b;
  final time = size! * size / (denom * alpha) * math.log(c / theta);
  steps.add(CalcStep(
    plate ? 'calc.cooling.step.plate' : 'calc.cooling.step.cylinder',
    '${fmt(size)}² / (${plate ? 'π²' : denom.toStringAsPrecision(5)} × ${fmt(alpha)}) × ln(${c.toStringAsPrecision(5)} / ${fmt(theta)})',
    time,
    's',
  ));
  return CalcOk({'coolingTime': time, 'diffusivity': alpha, 'temperatureRatio': theta}, steps);
}

/// Direct manufacturing cost per good part. Overhead, profit, tax and setup are not included.
CalcResult partCost(Json input) {
  final v = _V();
  final pm = v.positive('partMass', input['partMass']);
  final cav = v.positive('cavities', input['cavities']);
  if (cav != null && cav != cav.roundToDouble()) v.push('cavities', 'must_be_integer');
  final runner = v.nonNegative('runnerMass', input['runnerMass'] ?? 0);
  final reuse = v.percent('runnerReusePercent', input['runnerReusePercent'] ?? 0, allowZero: true);
  final price = v.nonNegative('materialPrice', input['materialPrice']);
  final cycle = v.positive('cycleTime', input['cycleTime']);
  final machine = v.nonNegative('machineRate', input['machineRate']);
  final labour = v.nonNegative('labourRate', input['labourRate'] ?? 0);
  final scrapPct = v.percent('scrapPercent', input['scrapPercent'] ?? 0, allowZero: true, allow100: false);
  final mouldCost = v.nonNegative('mouldCost', input['mouldCost'] ?? 0);
  double? qty;
  if (input['quantity'] != null) {
    qty = v.positive('quantity', input['quantity']);
  } else if (mouldCost != null && mouldCost > 0) {
    v.push('quantity', 'required');
  }
  final other = v.nonNegative('otherCost', input['otherCost'] ?? 0);
  if (!v.ok) return v.fail();
  final massPerPart = pm! + runner! * (1 - reuse! / 100) / cav!;
  final material = massPerPart / 1000 * price!;
  final process = (machine! + labour!) * cycle! / 3600 / cav;
  final scrap = (material + process) / (1 - scrapPct! / 100) - (material + process);
  final mould = qty != null ? mouldCost! / qty : 0.0;
  final total = material + process + scrap + mould + other!;
  final perHour = 3600 / cycle * cav * (1 - scrapPct / 100);
  return CalcOk({
    'material': material,
    'process': process,
    'scrap': scrap,
    'mould': mould,
    'other': other,
    'total': total,
    'goodPartsPerHour': perHour,
    'machineHours': qty == null ? null : qty / perHour,
    'orderTotal': qty == null ? null : total * qty,
  }, [
    CalcStep('calc.cost.step.mass_per_part', '${fmt(pm)} + ${fmt(runner)} × (1 − ${fmt(reuse)}/100) / ${fmt(cav)}', massPerPart, 'g'),
    CalcStep('calc.cost.step.material', '${fmt(massPerPart)} / 1000 × ${fmt(price)}', material),
    CalcStep('calc.cost.step.process', '(${fmt(machine)} + ${fmt(labour)}) × ${fmt(cycle)} / 3600 / ${fmt(cav)}', process),
    CalcStep('calc.cost.step.scrap', '(${fmt(material)} + ${fmt(process)}) × ${fmt(scrapPct)} / (100 − ${fmt(scrapPct)})', scrap),
    if (mouldCost! > 0) CalcStep('calc.cost.step.mould', '${fmt(mouldCost)} / ${fmt(qty!)}', mould),
    CalcStep('calc.cost.step.total', [material, process, scrap, mould, other].map(fmt).join(' + '), total),
    CalcStep('calc.cost.step.parts_per_hour', '3600 / ${fmt(cycle)} × ${fmt(cav)} × (1 − ${fmt(scrapPct)}/100)', perHour),
  ]);
}

/// Dispatch table used by the shared-vector tests and the calculator screens.
final Map<String, CalcResult Function(Json)> engine = {
  'normalizeComposition': normalizeComposition,
  'mixtureDensity': mixtureDensity,
  'formulation': formulation,
  'fillerFromMasses': fillerFromMasses,
  'fillerForTarget': fillerForTarget,
  'batchProduction': batchProduction,
  'percentage': percentage,
  'massVolume': massVolume,
  'masterbatch': masterbatch,
  'colorDosage': colorDosage,
  'moisture': moisture,
  'waterToRemove': waterToRemove,
  'shrinkage': shrinkage,
  'mfr': mfr,
  'convert': convert,
  'scrapRate': scrapRate,
  'partWeight': partWeight,
  'shapeMass': shapeMass,
  'clampForce': clampForce,
  'coolingTime': coolingTime,
  'partCost': partCost,
};
