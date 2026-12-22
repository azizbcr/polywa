// Mobile calculator form definitions (mirror of apps/web/src/lib/calculators/forms.ts).
// The component-list calculators (density, formulation, batch) are web-only in this milestone;
// they are listed but not tappable on mobile until the component editor lands (task M-12).

import '../../core/calc/engine.dart';

const calculatorGroups = <String, List<String>>{
  'mixtures': ['density', 'formulation', 'filler', 'glass-fiber', 'talc', 'calcium-carbonate'],
  'color': ['masterbatch', 'color'],
  'production': ['batch', 'mass-volume', 'percentage', 'scrap', 'shape-weight'],
  'injection': ['clamp-force', 'cooling-time', 'part-cost', 'part-weight'],
  'process_qc': ['moisture', 'shrinkage', 'mfr'],
  'units': ['units'],
};

/// Calculators whose limits are explained under the formula (`calc.items.<key>.note`).
const calculatorsWithNote = {'clamp-force', 'cooling-time', 'part-cost'};

sealed class FieldDef {
  const FieldDef(this.name, {this.modes, this.when});
  final String name;
  final List<String>? modes;
  /// (field, value): show only while another field holds this value
  final (String, String)? when;
  bool visibleIn(String mode, Map<String, String> values) =>
      (modes == null || modes!.contains(mode)) && (when == null || values[when!.$1] == when!.$2);
}

class NumberField extends FieldDef {
  const NumberField(super.name, this.label, {super.modes, super.when, this.unit, this.unitFrom, this.unitSuffix = '', this.optional = false, this.isText = false});
  final String label;
  /// free text (e.g. a list of numbers) instead of a single decimal
  final bool isText;
  final String? unit;
  final String? unitFrom;
  /// appended to the unit taken from [unitFrom], e.g. "/kg"
  final String unitSuffix;
  final bool optional;
}

class SelectOption {
  const SelectOption(this.value, this.label, {this.raw = false});
  final String value;
  final String label; // i18n key unless raw
  final bool raw;
}

class SelectField extends FieldDef {
  const SelectField(super.name, this.label, this.options, {super.modes});
  final String label;
  final List<SelectOption> Function(Map<String, String> values) options;
}

class BasisField extends FieldDef {
  const BasisField(super.name, {super.modes});
}

class OutputRow {
  const OutputRow(this.label, this.value, [this.unit]);
  final String label;
  final double? value;
  final String? unit;
}

class CalcRun {
  const CalcRun(this.result, this.outputs);
  final CalcResult result;
  final List<OutputRow> Function(Object value) outputs;
}

class CalculatorForm {
  const CalculatorForm({required this.key, this.modes, required this.fields, required this.defaults, required this.run});
  final String key;
  final List<String>? modes;
  final List<FieldDef> fields;
  final Map<String, String> defaults;
  final CalcRun Function(Map<String, String> v, String mode) run;
}

/// Accepts "1,5" and "1.5". Empty → null (engine reports `required`); invalid → NaN (`not_a_number`).
double? parseNum(String? s) {
  if (s == null) return null;
  final t = s.trim().replaceAll(' ', '');
  if (t.isEmpty) return null;
  final normalized = t.contains(',') && !t.contains('.') ? t.replaceAll(',', '.') : t.replaceAll(',', '');
  return double.tryParse(normalized) ?? double.nan;
}

const _massUnits = ['kg', 'g', 't', 'lb'];
final _massUnit = SelectField('massUnit', 'calc.fields.massUnit', (_) => [for (final u in _massUnits) SelectOption(u, u, raw: true)]);

Map<String, Object?> _nums(Map<String, String> v, List<String> keys, {List<String> optional = const []}) => {
      for (final k in keys)
        if (!optional.contains(k) || parseNum(v[k]) != null) k: parseNum(v[k]),
    };

double _d(Object? v) => (v as num).toDouble();

List<OutputRow> Function(Object) _map(List<OutputRow> Function(Map<String, dynamic>) f) => (o) => f(o as Map<String, dynamic>);

CalculatorForm _filler(String key) => CalculatorForm(
      key: key,
      modes: const ['analyse', 'target'],
      fields: [
        _massUnit,
        const NumberField('resinMass', 'calc.fields.resinMass', unitFrom: 'massUnit', modes: ['analyse']),
        const NumberField('fillerMass', 'calc.fields.fillerMass', unitFrom: 'massUnit', modes: ['analyse']),
        const NumberField('resinDensity', 'calc.fields.resinDensity', unit: 'g/cm³', optional: true, modes: ['analyse']),
        const NumberField('fillerDensity', 'calc.fields.fillerDensity', unit: 'g/cm³', optional: true, modes: ['analyse']),
        const BasisField('basis', modes: ['target']),
        const NumberField('target', 'calc.fields.target', modes: ['target']),
        SelectField('knownKind', 'calc.fields.knownKind',
            (_) => const [SelectOption('total', 'calc.fields.knownTotal'), SelectOption('resin', 'calc.fields.knownResin')],
            modes: const ['target']),
        const NumberField('knownMass', 'calc.fields.knownMass', unitFrom: 'massUnit', modes: ['target']),
      ],
      defaults: const {'massUnit': 'kg', 'basis': 'percent_of_total', 'knownKind': 'total'},
      run: (v, mode) {
        final mu = v['massUnit'];
        if (mode == 'target') {
          return CalcRun(
            fillerForTarget({'target': parseNum(v['target']), 'basis': v['basis'], 'known': {'kind': v['knownKind'], 'mass': parseNum(v['knownMass'])}}),
            _map((r) => [
                  OutputRow('calc.outputs.fillerMass', r['fillerMass'], mu),
                  OutputRow('calc.outputs.resinMass', r['resinMass'], mu),
                  OutputRow('calc.outputs.totalMass', r['totalMass'], mu),
                  OutputRow('calc.outputs.percentOfTotal', r['percentOfTotal'], '%'),
                  OutputRow('calc.outputs.phr', r['phr'], 'phr'),
                ]),
          );
        }
        return CalcRun(
          fillerFromMasses(_nums(v, ['resinMass', 'fillerMass', 'resinDensity', 'fillerDensity'], optional: ['resinDensity', 'fillerDensity'])),
          _map((r) => [
                OutputRow('calc.outputs.percentOfTotal', r['percentOfTotal'], '%'),
                OutputRow('calc.outputs.phr', r['phr'], 'phr'),
                if (r['volumePercent'] != null) OutputRow('calc.outputs.volumePercent', r['volumePercent'], 'vol %'),
                if (r['theoreticalDensity'] != null) OutputRow('calc.outputs.theoreticalDensity', r['theoreticalDensity'], 'g/cm³'),
              ]),
        );
      },
    );

List<OutputRow> Function(Object) _dosageOutputs(String? mu) => _map((r) => [
      OutputRow('calc.outputs.dosagePercentOfTotal', r['dosagePercentOfTotal'], '%'),
      OutputRow('calc.outputs.dosagePerHundredResin', r['dosagePerHundredResin'], 'phr'),
      OutputRow('calc.outputs.letDownRatio', r['letDownRatio'], ': 1'),
      if (r['masterbatchMass'] != null) OutputRow('calc.outputs.masterbatchMass', r['masterbatchMass'], mu),
      if (r['naturalResinMass'] != null) OutputRow('calc.outputs.naturalResinMass', r['naturalResinMass'], mu),
    ]);

final Map<String, CalculatorForm> mobileForms = {
  for (final k in ['filler', 'glass-fiber', 'talc', 'calcium-carbonate']) k: _filler(k),
  'masterbatch': CalculatorForm(
    key: 'masterbatch',
    fields: [
      const NumberField('targetActivePercent', 'calc.fields.targetActivePercent', unit: '%'),
      const NumberField('masterbatchActivePercent', 'calc.fields.masterbatchActivePercent', unit: '%'),
      _massUnit,
      const NumberField('batchMass', 'calc.fields.batchMass', unitFrom: 'massUnit', optional: true),
    ],
    defaults: const {'massUnit': 'kg'},
    run: (v, _) => CalcRun(
      masterbatch(_nums(v, ['targetActivePercent', 'masterbatchActivePercent', 'batchMass'], optional: ['batchMass'])),
      _dosageOutputs(v['massUnit']),
    ),
  ),
  'color': CalculatorForm(
    key: 'color',
    fields: [
      const BasisField('basis'),
      const NumberField('dosage', 'calc.fields.dosage'),
      _massUnit,
      const NumberField('batchMass', 'calc.fields.batchMass', unitFrom: 'massUnit', optional: true),
    ],
    defaults: const {'basis': 'percent_of_total', 'massUnit': 'kg'},
    run: (v, _) => CalcRun(
      colorDosage({..._nums(v, ['dosage', 'batchMass'], optional: ['batchMass']), 'basis': v['basis']}),
      _dosageOutputs(v['massUnit']),
    ),
  ),
  'mass-volume': CalculatorForm(
    key: 'mass-volume',
    modes: const ['solve_mass', 'solve_volume', 'solve_density'],
    fields: const [
      NumberField('mass', 'calc.fields.mass', unit: 'g', modes: ['solve_volume', 'solve_density']),
      NumberField('volume', 'calc.fields.volume', unit: 'cm³', modes: ['solve_mass', 'solve_density']),
      NumberField('density', 'calc.fields.density', unit: 'g/cm³', modes: ['solve_mass', 'solve_volume']),
    ],
    defaults: const {},
    run: (v, mode) {
      final keys = switch (mode) { 'solve_mass' => ['volume', 'density'], 'solve_volume' => ['mass', 'density'], _ => ['mass', 'volume'] };
      return CalcRun(
        massVolume({for (final k in keys) k: parseNum(v[k]) ?? ''}),
        _map((r) => [
              switch (r['solvedFor']) {
                'mass' => OutputRow('calc.outputs.mass', r['mass'], 'g'),
                'volume' => OutputRow('calc.outputs.volume', r['volume'], 'cm³'),
                _ => OutputRow('calc.outputs.density', r['density'], 'g/cm³'),
              }
            ]),
      );
    },
  ),
  'percentage': CalculatorForm(
    key: 'percentage',
    modes: const ['part_of_whole', 'percent_of_value', 'change'],
    fields: const [
      NumberField('part', 'calc.fields.part', modes: ['part_of_whole']),
      NumberField('whole', 'calc.fields.whole', modes: ['part_of_whole']),
      NumberField('percent', 'calc.fields.percent', unit: '%', modes: ['percent_of_value']),
      NumberField('value', 'calc.fields.value', modes: ['percent_of_value']),
      NumberField('from', 'calc.fields.from', modes: ['change']),
      NumberField('to', 'calc.fields.to', modes: ['change']),
    ],
    defaults: const {},
    run: (v, mode) => CalcRun(
      percentage({'mode': mode, ..._nums(v, ['part', 'whole', 'percent', 'value', 'from', 'to'])}),
      (r) => [OutputRow('calc.outputs.result', (r as num).toDouble(), mode == 'percent_of_value' ? null : '%')],
    ),
  ),
  'scrap': CalculatorForm(
    key: 'scrap',
    modes: const ['measure', 'required_input'],
    fields: const [
      NumberField('good', 'calc.fields.good', modes: ['measure']),
      NumberField('scrap', 'calc.fields.scrap', modes: ['measure']),
      NumberField('goodTarget', 'calc.fields.goodTarget', modes: ['required_input']),
      NumberField('scrapPercent', 'calc.fields.scrapPercent', unit: '%', modes: ['required_input']),
    ],
    defaults: const {},
    run: (v, mode) => CalcRun(
      scrapRate({'mode': mode, ...(mode == 'measure' ? _nums(v, ['good', 'scrap']) : _nums(v, ['goodTarget', 'scrapPercent']))}),
      _map((r) => mode == 'measure'
          ? [
              OutputRow('calc.outputs.scrapPercent', _d(r['scrapPercent']), '%'),
              OutputRow('calc.outputs.yieldPercent', _d(r['yieldPercent']), '%'),
              OutputRow('calc.outputs.totalProduced', _d(r['total'])),
            ]
          : [
              OutputRow('calc.outputs.requiredInput', _d(r['total'])),
              OutputRow('calc.outputs.expectedScrap', _d(r['scrap'])),
            ]),
    ),
  ),
  'part-weight': CalculatorForm(
    key: 'part-weight',
    modes: const ['from_mass', 'from_volume'],
    fields: const [
      NumberField('partMass', 'calc.fields.partMass', unit: 'g', modes: ['from_mass']),
      NumberField('partVolume', 'calc.fields.partVolume', unit: 'cm³', modes: ['from_volume']),
      NumberField('density', 'calc.fields.density', unit: 'g/cm³', modes: ['from_volume']),
      NumberField('cavities', 'calc.fields.cavities'),
      NumberField('runnerMass', 'calc.fields.runnerMass', unit: 'g', optional: true),
      NumberField('orderQuantity', 'calc.fields.orderQuantity', optional: true),
    ],
    defaults: const {'cavities': '1'},
    run: (v, mode) {
      final n = _nums(v, ['partMass', 'partVolume', 'density', 'cavities', 'runnerMass', 'orderQuantity'], optional: ['runnerMass', 'orderQuantity']);
      final input = <String, Object?>{
        'mode': mode,
        if (mode == 'from_mass') 'partMass': n['partMass'] else ...{'partVolume': n['partVolume'], 'density': n['density']},
        'cavities': n['cavities'],
        if (n.containsKey('runnerMass')) 'runnerMass': n['runnerMass'],
        if (n.containsKey('orderQuantity')) 'quantity': n['orderQuantity'],
      };
      return CalcRun(
        partWeight(input),
        _map((r) => [
              if (mode == 'from_volume') OutputRow('calc.outputs.partMass', _d(r['partMass']), 'g'),
              OutputRow('calc.outputs.shotMass', _d(r['shotMass']), 'g'),
              OutputRow('calc.outputs.runnerPercent', _d(r['runnerPercent']), '%'),
              if (r['shots'] != null) OutputRow('calc.outputs.shots', _d(r['shots'])),
              if (r['materialMass'] != null) OutputRow('calc.outputs.materialMass', _d(r['materialMass']) / 1000, 'kg'),
            ]),
      );
    },
  ),
  'shape-weight': CalculatorForm(
    key: 'shape-weight',
    modes: const ['sheet', 'rod', 'tube'],
    fields: const [
      NumberField('length', 'calc.fields.length', unit: 'mm'),
      NumberField('width', 'calc.fields.width', unit: 'mm', modes: ['sheet']),
      NumberField('thickness', 'calc.fields.thickness', unit: 'mm', modes: ['sheet']),
      NumberField('diameter', 'calc.fields.diameter', unit: 'mm', modes: ['rod']),
      NumberField('outerDiameter', 'calc.fields.outerDiameter', unit: 'mm', modes: ['tube']),
      NumberField('innerDiameter', 'calc.fields.innerDiameter', unit: 'mm', modes: ['tube']),
      NumberField('density', 'calc.fields.density', unit: 'g/cm³'),
      NumberField('pieces', 'calc.fields.pieces', optional: true),
    ],
    defaults: const {},
    run: (v, mode) {
      final keys = switch (mode) {
        'sheet' => ['length', 'width', 'thickness'],
        'rod' => ['diameter', 'length'],
        _ => ['outerDiameter', 'innerDiameter', 'length'],
      };
      return CalcRun(
        shapeMass({'shape': mode, ..._nums(v, [...keys, 'density', 'pieces'], optional: ['pieces'])}),
        _map((r) => [
              OutputRow('calc.outputs.volume', _d(r['volume']), 'cm³'),
              OutputRow('calc.outputs.pieceMass', _d(r['mass']) / 1000, 'kg'),
              if (r['totalMass'] != null) OutputRow('calc.outputs.totalMass', _d(r['totalMass']) / 1000, 'kg'),
            ]),
      );
    },
  ),
  'clamp-force': CalculatorForm(
    key: 'clamp-force',
    modes: const ['required_force', 'max_area'],
    fields: [
      const NumberField('clampForce', 'calc.fields.machineClampForce', unit: 'kN', modes: ['max_area']),
      const NumberField('partArea', 'calc.fields.partArea', unit: 'cm²', modes: ['required_force']),
      const NumberField('partArea', 'calc.fields.partArea', unit: 'cm²', optional: true, modes: ['max_area']),
      const NumberField('cavities', 'calc.fields.cavities', modes: ['required_force']),
      const NumberField('runnerArea', 'calc.fields.runnerArea', unit: 'cm²', optional: true),
      SelectField('pressureUnit', 'calc.fields.pressureUnit', (_) => [for (final u in ['bar', 'MPa', 'psi']) SelectOption(u, u, raw: true)]),
      const NumberField('cavityPressure', 'calc.fields.cavityPressure', unitFrom: 'pressureUnit'),
      const NumberField('marginPercent', 'calc.fields.marginPercent', unit: '%', optional: true),
    ],
    defaults: const {'cavities': '1', 'pressureUnit': 'bar'},
    run: (v, mode) {
      final p = parseNum(v['cavityPressure']);
      return CalcRun(
        clampForce({
          'mode': mode,
          ..._nums(v, ['clampForce', 'partArea', 'cavities', 'runnerArea', 'marginPercent'], optional: ['runnerArea', 'marginPercent', if (mode == 'max_area') 'partArea']),
          'cavityPressure': p == null || p.isNaN ? p : convertValue('pressure', p, v['pressureUnit']!, 'MPa'),
        }),
        _map((r) => mode == 'required_force'
            ? [
                OutputRow('calc.outputs.clampForce', r['clampForce'], 'kN'),
                OutputRow('calc.outputs.clampForceTonnes', r['clampForceTonnes'], 'tf'),
                OutputRow('calc.outputs.projectedArea', r['totalArea'], 'cm²'),
              ]
            : [
                OutputRow('calc.outputs.maxProjectedArea', r['totalArea'], 'cm²'),
                if (r['maxCavities'] != null) OutputRow('calc.outputs.maxCavities', r['maxCavities']),
              ]),
      );
    },
  ),
  'cooling-time': CalculatorForm(
    key: 'cooling-time',
    modes: const ['plate', 'cylinder'],
    fields: [
      const NumberField('thickness', 'calc.fields.wallThickness', unit: 'mm', modes: ['plate']),
      const NumberField('diameter', 'calc.fields.diameter', unit: 'mm', modes: ['cylinder']),
      const NumberField('meltTemp', 'calc.fields.meltTemp', unit: '°C'),
      const NumberField('mouldTemp', 'calc.fields.mouldTemp', unit: '°C'),
      const NumberField('ejectionTemp', 'calc.fields.ejectionTemp', unit: '°C'),
      SelectField('criterion', 'calc.fields.criterion',
          (_) => const [SelectOption('centre', 'calc.fields.criterionCentre'), SelectOption('average', 'calc.fields.criterionAverage')]),
      SelectField('alphaSource', 'calc.fields.alphaSource',
          (_) => const [SelectOption('direct', 'calc.fields.alphaDirect'), SelectOption('from_k', 'calc.fields.alphaFromK')]),
      const NumberField('diffusivity', 'calc.fields.diffusivity', unit: 'mm²/s', when: ('alphaSource', 'direct')),
      const NumberField('conductivity', 'calc.fields.conductivity', unit: 'W/(m·K)', when: ('alphaSource', 'from_k')),
      const NumberField('meltDensity', 'calc.fields.processDensity', unit: 'g/cm³', when: ('alphaSource', 'from_k')),
      const NumberField('specificHeat', 'calc.fields.specificHeat', unit: 'kJ/(kg·K)', when: ('alphaSource', 'from_k')),
    ],
    defaults: const {'criterion': 'centre', 'alphaSource': 'direct'},
    run: (v, mode) => CalcRun(
      coolingTime({
        'shape': mode,
        'criterion': v['criterion'],
        'alphaSource': v['alphaSource'],
        ..._nums(v, ['thickness', 'diameter', 'meltTemp', 'mouldTemp', 'ejectionTemp', 'diffusivity', 'conductivity', 'meltDensity', 'specificHeat']),
      }),
      _map((r) => [
            OutputRow('calc.outputs.coolingTime', r['coolingTime'], 's'),
            if (v['alphaSource'] == 'from_k') OutputRow('calc.outputs.diffusivity', r['diffusivity'], 'mm²/s'),
          ]),
    ),
  ),
  'part-cost': CalculatorForm(
    key: 'part-cost',
    fields: [
      SelectField('currency', 'calc.fields.currency', (_) => [for (final u in ['TRY', 'EUR', 'USD']) SelectOption(u, u, raw: true)]),
      const NumberField('partMass', 'calc.fields.partMass', unit: 'g'),
      const NumberField('cavities', 'calc.fields.cavities'),
      const NumberField('materialPrice', 'calc.fields.materialPrice', unitFrom: 'currency', unitSuffix: '/kg'),
      const NumberField('cycleTime', 'calc.fields.cycleTime', unit: 's'),
      const NumberField('machineRate', 'calc.fields.machineRate', unitFrom: 'currency', unitSuffix: '/h'),
      const NumberField('labourRate', 'calc.fields.labourRate', unitFrom: 'currency', unitSuffix: '/h', optional: true),
      const NumberField('runnerMass', 'calc.fields.runnerMass', unit: 'g', optional: true),
      const NumberField('runnerReusePercent', 'calc.fields.runnerReusePercent', unit: '%', optional: true),
      const NumberField('scrapPercent', 'calc.fields.scrapPercent', unit: '%', optional: true),
      const NumberField('mouldCost', 'calc.fields.mouldCost', unitFrom: 'currency', optional: true),
      const NumberField('quantity', 'calc.fields.goodQuantity', optional: true),
      const NumberField('otherCost', 'calc.fields.otherCost', unitFrom: 'currency', optional: true),
    ],
    defaults: const {'currency': 'TRY', 'cavities': '1'},
    run: (v, _) {
      final cur = v['currency'];
      const optional = ['labourRate', 'runnerMass', 'runnerReusePercent', 'scrapPercent', 'mouldCost', 'quantity', 'otherCost'];
      return CalcRun(
        partCost(_nums(v, ['partMass', 'cavities', 'materialPrice', 'cycleTime', 'machineRate', ...optional], optional: optional)),
        _map((r) => [
              OutputRow('calc.outputs.costTotal', r['total'], cur),
              OutputRow('calc.outputs.costMaterial', r['material'], cur),
              OutputRow('calc.outputs.costProcess', r['process'], cur),
              if (_d(r['scrap']) > 0) OutputRow('calc.outputs.costScrap', r['scrap'], cur),
              if (_d(r['mould']) > 0) OutputRow('calc.outputs.costMould', r['mould'], cur),
              if (_d(r['other']) > 0) OutputRow('calc.outputs.costOther', r['other'], cur),
              OutputRow('calc.outputs.goodPartsPerHour', r['goodPartsPerHour']),
              if (r['machineHours'] != null) OutputRow('calc.outputs.machineHours', r['machineHours'], 'h'),
              if (r['orderTotal'] != null) OutputRow('calc.outputs.orderTotal', r['orderTotal'], cur),
            ]),
      );
    },
  ),
  'moisture': CalculatorForm(
    key: 'moisture',
    modes: const ['analyse', 'target'],
    fields: [
      _massUnit,
      const NumberField('wetMass', 'calc.fields.wetMass', unitFrom: 'massUnit', modes: ['analyse']),
      const NumberField('dryMass', 'calc.fields.dryMass', unitFrom: 'massUnit', modes: ['analyse']),
      const NumberField('mass', 'calc.fields.mass', unitFrom: 'massUnit', modes: ['target']),
      const NumberField('initialPercent', 'calc.fields.initialPercent', unit: '%', modes: ['target']),
      const NumberField('targetPercent', 'calc.fields.targetPercent', unit: '%', modes: ['target']),
    ],
    defaults: const {'massUnit': 'g'},
    run: (v, mode) {
      final mu = v['massUnit'];
      if (mode == 'target') {
        return CalcRun(
          waterToRemove(_nums(v, ['mass', 'initialPercent', 'targetPercent'])),
          _map((r) => [OutputRow('calc.outputs.water', r['water'], mu), OutputRow('calc.outputs.finalMass', r['finalMass'], mu)]),
        );
      }
      return CalcRun(
        moisture(_nums(v, ['wetMass', 'dryMass'])),
        _map((r) => [
              OutputRow('calc.outputs.wetBasisPercent', r['wetBasisPercent'], '%'),
              OutputRow('calc.outputs.dryBasisPercent', r['dryBasisPercent'], '%'),
              OutputRow('calc.outputs.ppm', r['ppm'], 'ppm'),
              OutputRow('calc.outputs.waterMass', r['waterMass'], mu),
            ]),
      );
    },
  ),
  'shrinkage': CalculatorForm(
    key: 'shrinkage',
    modes: const ['measure', 'mold_size'],
    fields: [
      SelectField('lengthUnit', 'calc.fields.lengthUnit', (_) => [for (final u in ['mm', 'cm', 'm', 'in']) SelectOption(u, u, raw: true)]),
      const NumberField('moldDimension', 'calc.fields.moldDimension', unitFrom: 'lengthUnit', modes: ['measure']),
      const NumberField('partDimension', 'calc.fields.partDimension', unitFrom: 'lengthUnit'),
      const NumberField('shrinkagePercent', 'calc.fields.shrinkagePercent', unit: '%', modes: ['mold_size']),
    ],
    defaults: const {'lengthUnit': 'mm'},
    run: (v, mode) => CalcRun(
      shrinkage({'mode': mode, ..._nums(v, ['moldDimension', 'partDimension', 'shrinkagePercent'])}),
      _map((r) => mode == 'measure'
          ? [OutputRow('calc.outputs.shrinkagePercent', r['shrinkagePercent'], '%')]
          : [OutputRow('calc.outputs.moldDimension', r['moldDimension'], v['lengthUnit'])]),
    ),
  ),
  'mfr': CalculatorForm(
    key: 'mfr',
    modes: const ['mvr_to_mfr', 'mfr_to_mvr', 'from_cuts'],
    fields: const [
      NumberField('mvr', 'calc.fields.mvr', modes: ['mvr_to_mfr']),
      NumberField('mfr', 'calc.fields.mfr', modes: ['mfr_to_mvr']),
      NumberField('meltDensity', 'calc.fields.meltDensity', modes: ['mvr_to_mfr', 'mfr_to_mvr']),
      NumberField('cutMasses', 'calc.fields.cutMasses', isText: true, modes: ['from_cuts']),
      NumberField('cutIntervalSeconds', 'calc.fields.cutIntervalSeconds', unit: 's', modes: ['from_cuts']),
    ],
    defaults: const {},
    run: (v, mode) {
      final input = mode == 'from_cuts'
          ? {
              'mode': mode,
              'cutMasses': (v['cutMasses'] ?? '').split(RegExp(r'[;\s]+')).where((x) => x.isNotEmpty).map(parseNum).toList(),
              'cutIntervalSeconds': parseNum(v['cutIntervalSeconds']),
            }
          : {'mode': mode, ..._nums(v, ['mvr', 'mfr', 'meltDensity'])};
      return CalcRun(
        mfr(input),
        _map((r) => mode == 'mfr_to_mvr'
            ? [OutputRow('calc.outputs.mvr', r['mvr'], 'cm³/10 min')]
            : [OutputRow('calc.outputs.mfr', r['mfr'], 'g/10 min')]),
      );
    },
  ),
  'units': CalculatorForm(
    key: 'units',
    fields: [
      SelectField('quantity', 'calc.fields.quantity', (_) => [
            for (final q in ['length', 'mass', 'temperature', 'pressure', 'density', 'volume', 'force', 'energy', 'notched_impact', 'viscosity'])
              SelectOption(q, 'calc.quantities.$q'),
          ]),
      const NumberField('value', 'calc.fields.value', unitFrom: 'from'),
      SelectField('from', 'calc.fields.fromUnit', (v) => [for (final u in unitsFor(v['quantity'] ?? '')) SelectOption(u, u, raw: true)]),
      SelectField('to', 'calc.fields.toUnit', (v) => [for (final u in unitsFor(v['quantity'] ?? '')) SelectOption(u, u, raw: true)]),
    ],
    defaults: const {'quantity': 'pressure', 'from': 'MPa', 'to': 'psi'},
    run: (v, _) => CalcRun(
      convert({'quantity': v['quantity'], 'value': parseNum(v['value']), 'from': v['from'], 'to': v['to']}),
      (r) => [OutputRow('calc.outputs.result', (r as num).toDouble(), v['to'])],
    ),
  ),
};
