import 'package:flutter/material.dart';

import '../../../core/i18n/strings.dart';
import '../step_loop.dart';
import 'extrusion_scene.dart';
import 'moulding_scene.dart';
import 'test_scene.dart';

/// A defect's drawn animation with its step captions (same text as the web), or null if it has none.
Widget? defectLoop(Strings s, String slug, {EdgeInsets margin = EdgeInsets.zero}) {
  bool has(String k) => s(k) != k;
  if (has('defectAnim.$slug.defect')) {
    return StepLoop(
      title: s('defectAnim.$slug.title'),
      tag: s('defectAnim.$slug.tag'),
      margin: margin,
      scene: MouldingScene.variants.contains(slug) ? MouldingScene(slug, tag: s('defectAnim.$slug.tag'), pressure: s('defectAnim.common.pressure')) : null,
      steps: [s('defectAnim.common.close'), s('defectAnim.common.inject'), s('defectAnim.$slug.defect'), s('defectAnim.$slug.cool'), s('defectAnim.$slug.eject')],
    );
  }
  if (has('extrusionAnim.$slug.cause')) {
    return StepLoop(
      title: s('extrusionAnim.$slug.title'),
      tag: s('extrusionAnim.$slug.tag'),
      margin: margin,
      scene: ExtrusionScene.variants.contains(slug) ? ExtrusionScene(slug, tag: s('extrusionAnim.$slug.tag'), pressure: s('defectAnim.common.pressure'), cue: s('extrusionAnim.$slug.cue')) : null,
      steps: [s('extrusionAnim.common.melt'), s('extrusionAnim.$slug.cause'), s('extrusionAnim.$slug.result')],
    );
  }
  return null;
}

/// A lab test's drawn animation with its four step captions.
Widget testLoop(Strings s, String slug, {EdgeInsets margin = const EdgeInsets.symmetric(horizontal: 16)}) => StepLoop(
      title: s('testAnim.$slug.title'),
      margin: margin,
      scene: TestScene.tests.contains(slug) ? TestScene(slug, (k) => s('testAnim.$slug.$k')) : null,
      steps: [for (var i = 0; i < 4; i++) s('testAnim.$slug.s$i')],
    );

/// Glossary terms that have an animation (same mapping as the web glossary term pages).
const glossaryDefect = {
  'short-shot': 'short-shot', 'flash': 'flash', 'sink-mark': 'sink-marks', 'warpage': 'warpage', 'weld-line': 'weld-lines', 'parting-line': 'flash',
  'clamp-force': 'flash', 'projected-area': 'flash', 'holding-pressure': 'sink-marks', 'shrinkage': 'sink-marks', 'jetting': 'jetting-flow-marks',
  'splay': 'splay', 'hygroscopic': 'splay', 'drying': 'splay', 'vent': 'burn-marks', 'regrind': 'brittle-parts', 'hydrolysis': 'brittle-parts',
  'purging': 'black-specks-molding', 'melt-fracture': 'melt-fracture',
};
const glossaryTest = {
  'melt-flow-rate': 'mfi-mfr', 'melt-volume-rate': 'mfi-mfr', 'tensile-strength': 'tensile', 'yield-stress': 'tensile', 'elongation-at-break': 'tensile',
  'tensile-modulus': 'tensile', 'glass-transition-temperature': 'dsc', 'melting-temperature': 'dsc', 'impact-strength': 'charpy', 'notch-sensitivity': 'charpy',
  'toughness': 'charpy', 'flexural-modulus': 'flexural', 'hardness-shore': 'shore-a', 'density': 'density', 'specific-gravity': 'density', 'viscosity': 'rheology',
  'shear-thinning': 'rheology', 'thermal-degradation': 'tga', 'filler': 'ash-content', 'reinforcement': 'ash-content',
};

/// The animation for a glossary term, or null.
Widget? glossaryLoop(Strings s, String termSlug) {
  if (glossaryDefect[termSlug] case final d?) return defectLoop(s, d);
  if (glossaryTest[termSlug] case final t?) return testLoop(s, t, margin: EdgeInsets.zero);
  return null;
}
