import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'quality.dart';

export 'quality.dart';

/// Bilingual text from the shared content package ({"en": ..., "tr": ...}).
class Bi {
  const Bi(this.en, this.tr);
  factory Bi.from(dynamic j) => Bi((j as Map)['en'] as String, j['tr'] as String);
  final String en;
  final String tr;
  String of(String locale) => locale == 'tr' ? tr : en;
}

class BiList {
  const BiList(this.en, this.tr);
  factory BiList.from(dynamic j) => BiList(List<String>.from((j as Map)['en'] as List), List<String>.from(j['tr'] as List));
  final List<String> en;
  final List<String> tr;
  List<String> of(String locale) => locale == 'tr' ? tr : en;
}

class PolymerEntry {
  PolymerEntry(this.slug, this.abbreviation, this.category, this.structureClass, this.name, [this.morphology]);
  final String slug;
  final String abbreviation;
  final String category;
  final String structureClass;
  /// amorphous | semi_crystalline | variable (null for thermosets/elastomers without one).
  final String? morphology;
  final Bi name;
}

class Overview {
  Overview(this.slug, this.summary, this.strengths, this.limitations, this.applications);
  final String slug;
  final Bi summary;
  final BiList strengths;
  final BiList limitations;
  final BiList applications;
}

class Tip {
  Tip(this.slug, this.kind, this.title, this.body, this.linkType, this.linkSlug);
  final String slug;
  final String kind;
  final Bi title;
  final Bi body;
  final String? linkType;
  final String? linkSlug;
}

class StandardRef {
  StandardRef.fromJson(Map<String, dynamic> j)
      : body = j['body'] as String,
        code = j['code'] as String,
        title = j['title'] as String,
        covers = Bi.from(j['covers']),
        url = j['url'] as String;
  final String body;
  final String code;
  final String title;
  final Bi covers;
  final String url;
}

class TestStandards {
  TestStandards.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        standards = [for (final s in j['standards'] as List) StandardRef.fromJson(s as Map<String, dynamic>)],
        noStandardNote = j['noStandardNote'] == null ? null : Bi.from(j['noStandardNote']),
        specimen = BiList.from(j['specimen']),
        conditioning = BiList.from(j['conditioning']),
        pitfalls = BiList.from(j['pitfalls']);
  final String slug;
  final List<StandardRef> standards;
  final Bi? noStandardNote;
  final BiList specimen;
  final BiList conditioning;
  final BiList pitfalls;
}

class PrepStep {
  PrepStep.fromJson(Map<String, dynamic> j)
      : key = j['key'] as String,
        title = Bi.from(j['title']),
        body = BiList.from(j['body']),
        standards = [for (final s in j['standards'] as List) StandardRef.fromJson(s as Map<String, dynamic>)];
  final String key;
  final Bi title;
  final BiList body;
  final List<StandardRef> standards;
}

class SpecimenMapRow {
  SpecimenMapRow.fromJson(Map<String, dynamic> j)
      : specimen = Bi.from(j['specimen']),
        tests = List<String>.from(j['tests'] as List);
  final Bi specimen;
  final List<String> tests;
}

class TestMethod {
  TestMethod(this.slug, this.category, this.name, this.instrument, this.measures, this.principle, this.useItFor, this.report);
  final String slug;
  final String category;
  final Bi name;
  final Bi instrument;
  final Bi measures;
  final Bi principle;
  final BiList useItFor;
  final BiList report;
}

class Term {
  Term(this.slug, this.term, this.definition, [this.category]);
  final String slug;
  final String? category;
  final Bi term;
  final Bi definition;
}

class Process {
  Process(this.slug, this.name, this.summary, this.steps, this.watchOut, this.goodFor);
  final String slug;
  final Bi name;
  final Bi summary;
  final BiList steps;
  final BiList watchOut;
  final BiList goodFor;
}

class Need {
  Need(this.key, this.label, this.keywords, this.caveat);
  final String key;
  final Bi label;
  final List<String> keywords;
  final Bi? caveat;
}

enum Fit { strong, grades, weak }

/// all: every need is a known strength; grades: every need met, some only with suitable grades.
enum RecGroup { all, grades, partial, conflict }

class RecResult {
  RecResult(this.slug, this.fits, this.met, this.strong, this.weak, this.group);
  final String slug;
  final Map<String, Fit?> fits;
  final int met;
  final int strong;
  final int weak;
  final RecGroup group;
}

class AdditiveEffect {
  AdditiveEffect(this.area, this.trend, this.note);
  final String area;
  final String trend;
  final Bi note;
}

class Additive {
  Additive.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        group = j['group'] as String,
        name = Bi.from(j['name']),
        summary = Bi.from(j['summary']),
        whyUsed = BiList.from(j['whyUsed']),
        effects = [for (final e in j['effects'] as List) AdditiveEffect(e['area'] as String, e['trend'] as String, Bi.from(e['note']))],
        dependsOn = BiList.from(j['dependsOn']),
        watchOut = BiList.from(j['watchOut']),
        typicalPolymers = List<String>.from(j['typicalPolymers'] as List),
        relatedTests = List<String>.from((j['relatedTests'] ?? const []) as List);
  final String slug;
  final String group;
  final Bi name;
  final Bi summary;
  final BiList whyUsed;
  final List<AdditiveEffect> effects;
  final BiList dependsOn;
  final BiList watchOut;
  final List<String> typicalPolymers;
  final List<String> relatedTests;
}

class RecyclingTopic {
  RecyclingTopic.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        kind = j['kind'] as String,
        name = Bi.from(j['name']),
        summary = Bi.from(j['summary']),
        points = BiList.from(j['points']),
        watchOut = BiList.from(j['watchOut']);
  final String slug;
  final String kind;
  final Bi name;
  final Bi summary;
  final BiList points;
  final BiList watchOut;
}

class RecycledPolymer {
  RecycledPolymer.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = Bi.from(j['name']),
        polymers = List<String>.from(j['polymers'] as List),
        summary = Bi.from(j['summary']),
        sources = BiList.from(j['sources']),
        challenges = BiList.from(j['challenges']),
        processingTips = BiList.from(j['processingTips']),
        qcFocus = BiList.from(j['qcFocus']),
        relatedTests = List<String>.from(j['relatedTests'] as List);
  final String slug;
  final Bi name;
  final List<String> polymers;
  final Bi summary;
  final BiList sources;
  final BiList challenges;
  final BiList processingTips;
  final BiList qcFocus;
  final List<String> relatedTests;
}

class RecyclingProblem {
  RecyclingProblem.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = Bi.from(j['name']),
        symptoms = BiList.from(j['symptoms']),
        causes = BiList.from(j['causes']),
        actions = BiList.from(j['actions']),
        relatedTests = List<String>.from(j['relatedTests'] as List);
  final String slug;
  final Bi name;
  final BiList symptoms;
  final BiList causes;
  final BiList actions;
  final List<String> relatedTests;
}

/// Shop-floor processing notes for one polymer (POLYMER_PROCESSING): drying need, tips, linked defects.
class PolymerProcessing {
  PolymerProcessing.fromJson(Map<String, dynamic> j)
      : drying = j['drying'] as String,
        dryingNote = Bi.from(j['dryingNote']),
        tips = BiList.from(j['tips']),
        prone = [for (final x in j['prone'] as List) (defect: x['defect'] as String, why: Bi.from(x['why']))];
  final String drying;
  final Bi dryingNote;
  final BiList tips;
  final List<({String defect, Bi why})> prone;
}

class ProcessDefect {
  ProcessDefect.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        process = j['process'] as String,
        name = Bi.from(j['name']),
        symptoms = BiList.from(j['symptoms']),
        causes = BiList.from(j['causes']),
        actions = BiList.from(j['actions']),
        relatedTests = List<String>.from(j['relatedTests'] as List);
  final String slug;
  final String process;
  final Bi name;
  final BiList symptoms;
  final BiList causes;
  final BiList actions;
  final List<String> relatedTests;
}

/// Why a recycled lot's MFI is higher or lower than the virgin reference, for one polymer family.
class MfiShift {
  MfiShift.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = Bi.from(j['name']),
        polymers = List<String>.from(j['polymers'] as List),
        up = BiList.from(j['up']),
        down = BiList.from(j['down']),
        checks = BiList.from(j['checks']),
        relatedTests = List<String>.from(j['relatedTests'] as List);
  final String slug;
  final Bi name;
  final List<String> polymers;
  final BiList up;
  final BiList down;
  final BiList checks;
  final List<String> relatedTests;
}

class QcCheck {
  QcCheck.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = Bi.from(j['name']),
        why = Bi.from(j['why']),
        testMethod = j['testMethod'] as String?;
  final String slug;
  final Bi name;
  final Bi why;
  final String? testMethod;
}

const _accents = {'ç': 'c', 'ğ': 'g', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', 'é': 'e', 'è': 'e', 'ä': 'a', 'á': 'a', 'ó': 'o', 'í': 'i', 'ñ': 'n'};

/// Same rules as foldSearch() in packages/content: case, Turkish dotted/dotless i, accents, separators.
String foldSearch(String s) {
  final lower = s.replaceAll('İ', 'i').replaceAll('I', 'i').toLowerCase().replaceAll('ı', 'i');
  final buf = StringBuffer();
  for (final ch in lower.split('')) {
    buf.write(_accents[ch] ?? ch);
  }
  return buf.toString().replaceAll(RegExp(r'[\s\-_./]+'), ' ').trim();
}

/// Same as matchesSearch(): every word of the query appears (spaces ignored, so "pa 66" finds PA66).
bool matchesSearch(String query, String searchText) {
  final q = foldSearch(query);
  if (q.isEmpty) return true;
  final compact = searchText.replaceAll(' ', '');
  return q.split(' ').every((w) => searchText.contains(w) || compact.contains(w)) || compact.contains(q.replaceAll(' ', ''));
}

/// An application area (industry) with the polymers whose overview applications mention it.
class Market {
  Market.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = Bi.from(j['name']),
        blurb = Bi.from(j['blurb']),
        photo = j['photo'] as String?,
        polymers = [for (final p in j['polymers'] as List) (slug: p['slug'] as String, applications: BiList.from(p['applications']))];
  final String slug;
  final Bi name;
  final Bi blurb;

  /// Stock photo (Unsplash CDN URL); the bundled [image] is the offline fallback.
  final String? photo;
  final List<({String slug, BiList applications})> polymers;

  /// Bundled rendered image for this market's tile.
  String get image => 'assets/img/markets/$slug.jpg';
}

/// Long-form guide for a major process (PROCESS_DEEP_DIVES): machine parts, cycle stages, settings, products.
class ProcessDeep {
  ProcessDeep.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        lead = Bi.from(j['lead']),
        lineLead = j['lineLead'] == null ? null : Bi.from(j['lineLead']),
        headings = {for (final e in ((j['headings'] as Map<String, dynamic>?) ?? const {}).entries) e.key: Bi.from(e.value)},
        parts = [for (final p in j['parts'] as List) (key: p['key'] as String, name: Bi.from(p['name']), does: Bi.from(p['does']), watch: Bi.from(p['watch']))],
        stagesTitle = j['stagesTitle'] == null ? null : Bi.from(j['stagesTitle']),
        stagesLead = j['stagesLead'] == null ? null : Bi.from(j['stagesLead']),
        stages = [for (final z in j['stages'] as List) (name: Bi.from(z['name']), does: Bi.from(z['does']))],
        settings = [
          for (final x in j['settings'] as List)
            (name: Bi.from(x['name']), affects: Bi.from(x['affects']), tooHigh: Bi.from(x['tooHigh']), tooLow: Bi.from(x['tooLow'])),
        ],
        productsLead = j['productsLead'] == null ? null : Bi.from(j['productsLead']),
        products = [for (final x in j['products'] as List) (name: Bi.from(x['name']), how: Bi.from(x['how']), polymers: List<String>.from(x['polymers'] as List))],
        startup = BiList.from(j['startup']),
        compareA = Bi.from(j['compareHeads']['a']),
        compareB = Bi.from(j['compareHeads']['b']),
        compare = [for (final x in j['compare'] as List) (aspect: Bi.from(x['aspect']), a: Bi.from(x['a']), b: Bi.from(x['b']))];
  final String slug;
  final Bi lead;
  final Bi? lineLead;
  /// Heading overrides: line, lineHint, startup, compare, defects.
  final Map<String, Bi> headings;
  final List<({String key, Bi name, Bi does, Bi watch})> parts;
  final Bi? stagesTitle;
  final Bi? stagesLead;
  final List<({Bi name, Bi does})> stages;
  final List<({Bi name, Bi affects, Bi tooHigh, Bi tooLow})> settings;
  final Bi? productsLead;
  final List<({Bi name, Bi how, List<String> polymers})> products;
  final BiList startup;
  final Bi compareA;
  final Bi compareB;
  final List<({Bi aspect, Bi a, Bi b})> compare;
}

/// Clickable sector scene (MARKET_SCENES): parts grouped by area, each with the polymers it is usually made of.
class MarketScene {
  MarketScene.fromJson(Map<String, dynamic> j)
      : title = Bi.from(j['title']),
        lead = Bi.from(j['lead']),
        areas = [for (final a in j['areas'] as List) (key: a['key'] as String, name: Bi.from(a['name']))],
        parts = [
          for (final p in j['parts'] as List)
            (key: p['key'] as String, area: p['area'] as String, name: Bi.from(p['name']), why: Bi.from(p['why']), polymers: List<String>.from(p['polymers'] as List)),
        ];
  final Bi title;
  final Bi lead;
  final List<({String key, Bi name})> areas;
  final List<({String key, String area, Bi name, Bi why, List<String> polymers})> parts;
}

/// Everything from packages/content, shipped as assets/content/content.json (kept in sync by a CI test).
/// A brand engineers type for a polymer ("Ultramid" → PA6, PA66, PPA). Same data as TRADE_NAMES in packages/content.
class TradeName {
  TradeName.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        name = j['name'] as String,
        owner = j['owner'] as String,
        polymers = List<String>.from(j['polymers'] as List),
        kind = Bi.from(j['kind']),
        note = j['note'] == null ? null : Bi.from(j['note']),
        stockShapes = j['stockShapes'] == true;
  final String slug;
  final String name;
  final String owner;
  final List<String> polymers;
  final Bi kind;
  final Bi? note;
  final bool stockShapes;
}

class Content {
  Content.fromJson(Map<String, dynamic> j)
      : polymers = [
          for (final p in j['polymers'] as List)
            PolymerEntry(p['slug'] as String, p['abbreviation'] as String, p['category'] as String, p['structureClass'] as String, Bi.from(p['name']),
                p['morphology'] as String?),
        ],
        categories = {for (final c in j['categories'] as List) c['slug'] as String: Bi.from(c['name'])},
        overviews = {
          for (final o in j['overviews'] as List)
            o['slug'] as String: Overview(o['slug'] as String, Bi.from(o['summary']), BiList.from(o['strengths']), BiList.from(o['limitations']), BiList.from(o['applications'])),
        },
        tips = [
          for (final t in j['tips'] as List)
            Tip(t['slug'] as String, t['kind'] as String, Bi.from(t['title']), Bi.from(t['body']), (t['link'] as Map?)?['type'] as String?, (t['link'] as Map?)?['slug'] as String?),
        ],
        testMethods = [
          for (final m in j['testMethods'] as List)
            TestMethod(m['slug'] as String, m['category'] as String, Bi.from(m['name']), Bi.from(m['instrument']), Bi.from(m['measures']), Bi.from(m['principle']),
                BiList.from(m['useItFor']), BiList.from(m['report'])),
        ],
        glossary = [for (final g in j['glossary'] as List) Term(g['slug'] as String, Bi.from(g['term']), Bi.from(g['definition']), g['category'] as String?)],
        processes = [
          for (final p in j['processes'] as List)
            Process(p['slug'] as String, Bi.from(p['name']), Bi.from(p['summary']), BiList.from(p['steps']), BiList.from(p['watchOut']), BiList.from(p['goodFor'])),
        ],
        needs = [
          for (final n in j['needs'] as List)
            Need(n['key'] as String, Bi.from(n['label']), List<String>.from(n['keywords'] as List), n['caveat'] == null ? null : Bi.from(n['caveat'])),
        ],
        fits = {
          for (final e in (j['fits'] as Map<String, dynamic>).entries)
            e.key: {for (final f in (e.value as Map<String, dynamic>).entries) f.key: Fit.values.byName(f.value as String)},
        },
        examples = [for (final e in j['examples'] as List) Bi.from(e)],
        additives = [for (final a in j['additives'] as List) Additive.fromJson(a as Map<String, dynamic>)],
        recyclingTopics = [for (final t in j['recyclingTopics'] as List) RecyclingTopic.fromJson(t as Map<String, dynamic>)],
        recycledPolymers = [for (final r in j['recycledPolymers'] as List) RecycledPolymer.fromJson(r as Map<String, dynamic>)],
        recyclingProblems = [for (final r in j['recyclingProblems'] as List) RecyclingProblem.fromJson(r as Map<String, dynamic>)],
        recyclingQc = [for (final q in j['recyclingQc'] as List) QcCheck.fromJson(q as Map<String, dynamic>)],
        defects = [for (final d in j['defects'] as List) ProcessDefect.fromJson(d as Map<String, dynamic>)],
        mfiShifts = [for (final m in j['mfiShifts'] as List) MfiShift.fromJson(m as Map<String, dynamic>)],
        mfiRules = BiList.from(j['mfiRules']),
        aliases = {for (final e in (j['aliases'] as Map<String, dynamic>).entries) e.key: List<String>.from(e.value as List)},
        markets = [for (final m in j['markets'] as List) Market.fromJson(m as Map<String, dynamic>)],
        processDeep = {for (final d in j['processDeep'] as List) d['slug'] as String: ProcessDeep.fromJson(d as Map<String, dynamic>)},
        marketScenes = {for (final e in (j['marketScenes'] as Map<String, dynamic>).entries) e.key: MarketScene.fromJson(e.value as Map<String, dynamic>)},
        polymerProcessing = {for (final p in j['polymerProcessing'] as List) p['slug'] as String: PolymerProcessing.fromJson(p as Map<String, dynamic>)},
        tradeNames = [for (final t in (j['tradeNames'] as List? ?? const [])) TradeName.fromJson(t as Map<String, dynamic>)],
        testStandards = {for (final t in (j['testStandards'] as List? ?? const [])) t['slug'] as String: TestStandards.fromJson(t as Map<String, dynamic>)},
        specimenPrep = [for (final p in (j['specimenPrep'] as List? ?? const [])) PrepStep.fromJson(p as Map<String, dynamic>)],
        specimenMap = [for (final r in (j['specimenMap'] as List? ?? const [])) SpecimenMapRow.fromJson(r as Map<String, dynamic>)],
        quality = j['quality'] == null ? null : Quality.fromJson(j['quality'] as Map<String, dynamic>),
        reviewed = {
          for (final kind in const ['overviews', 'testMethods', 'glossary', 'processes', 'additives', 'recyclingTopics', 'recycledPolymers', 'defects', 'processDeep', 'polymerProcessing'])
            for (final item in (j[kind] as List? ?? const []))
              if ((item as Map)['review'] == 'reviewed') '$kind:${item['slug']}',
        };

  final List<PolymerEntry> polymers;
  final Map<String, Bi> categories;
  final Map<String, Overview> overviews;
  final List<Tip> tips;
  final List<TestMethod> testMethods;
  final Map<String, TestStandards> testStandards;
  final List<PrepStep> specimenPrep;
  final List<SpecimenMapRow> specimenMap;
  final List<Term> glossary;
  final List<Process> processes;
  final List<Need> needs;
  final Map<String, Map<String, Fit>> fits;
  final List<Bi> examples;
  final List<Additive> additives;
  final List<RecyclingTopic> recyclingTopics;
  final List<RecycledPolymer> recycledPolymers;
  final List<RecyclingProblem> recyclingProblems;
  final List<QcCheck> recyclingQc;
  final List<ProcessDefect> defects;
  final List<MfiShift> mfiShifts;
  final BiList mfiRules;
  /// Everyday names per polymer slug (search only), from POLYMER_ALIASES.
  final Map<String, List<String>> aliases;
  final List<Market> markets;
  final Map<String, ProcessDeep> processDeep;
  final Map<String, MarketScene> marketScenes;
  final Map<String, PolymerProcessing> polymerProcessing;
  final List<TradeName> tradeNames;
  final Quality? quality;
  /// `list:slug` keys of every item an editor has reviewed (review: 'reviewed' in packages/content).
  final Set<String> reviewed;
  bool isReviewed(String kind, String slug) => reviewed.contains('$kind:$slug');

  /// Scene parts commonly made of this polymer, grouped by market slug (same as polymerInScenes()).
  Map<String, List<({String key, Bi name})>> scenesFor(String slug) => {
        for (final e in marketScenes.entries)
          if (e.value.parts.any((p) => p.polymers.contains(slug))) e.key: [for (final p in e.value.parts) if (p.polymers.contains(slug)) (key: p.key, name: p.name)],
      };

  /// Process deep-dive products that commonly use this polymer (same as polymerInProcesses()).
  List<({String process, Bi name})> processesFor(String slug) => [
        for (final d in processDeep.values)
          for (final p in d.products)
            if (p.polymers.contains(slug)) (process: d.slug, name: p.name),
      ];

  /// Text searched for one polymer: abbreviation, both names and aliases, folded (same as polymerSearchText()).
  String polymerSearchText(String slug) {
    final p = polymer(slug);
    return [if (p != null) ...[p.abbreviation, p.name.en, p.name.tr], ...?aliases[slug], for (final t in tradeNamesFor(slug)) t.name].map(foldSearch).join(' | ');
  }

  List<TradeName> tradeNamesFor(String polymer) => tradeNames.where((t) => t.polymers.contains(polymer)).toList();

  TestMethod? testMethod(String slug) => testMethods.where((m) => m.slug == slug).firstOrNull;
  List<Additive> additivesFor(String polymer) => additives.where((a) => a.typicalPolymers.contains(polymer)).toList();
  RecycledPolymer? recyclingFor(String polymer) => recycledPolymers.where((r) => r.polymers.contains(polymer)).firstOrNull;

  PolymerEntry? polymer(String slug) => polymers.where((p) => p.slug == slug).firstOrNull;

  static String _norm(String s) => s.replaceAll('İ', 'i').toLowerCase().replaceAll('ı', 'i');
  static final _wordChar = RegExp('[a-zçğöşü0-9]');

  /// Same rules as parseNeeds() in packages/content: keyword must start a word; dotted/dotless i folded.
  List<String> parseNeeds(String text) {
    final t = _norm(text);
    final found = <String>[];
    for (final n in needs) {
      final hit = n.keywords.map(_norm).any((k) {
        for (var j = t.indexOf(k); j >= 0; j = t.indexOf(k, j + 1)) {
          final prev = j == 0 ? ' ' : t[j - 1];
          if (!_wordChar.hasMatch(prev)) return true;
          if (j + 1 >= t.length) break;
        }
        return false;
      });
      if (hit) found.add(n.key);
    }
    return found;
  }

  static final _stopwords = ('ve ile bir için icin iyi yüksek yuksek düşük dusuk çok cok daha az olan olmalı olmali gerek gerekli lazım lazim malzeme malzemesi polimer plastik parça parca '
          'dayanım dayanim dayanımı dayanimi dayanımlı dayanimli dayanıklı dayanikli istiyorum arıyorum ariyorum bana uygun uyumlu olsun temas temaslı temasli temasa'
          ' and with high low good very for the material polymer plastic part resistant resistance need want contact')
      .split(' ')
      .map(_norm)
      .toSet();

  /// Same rules as unmatchedWords() in packages/content: words that matched no need and are not filler words.
  List<String> unmatchedWords(String text) {
    final keys = needs.expand((n) => n.keywords.map(_norm)).toList();
    final words = _norm(text).split(RegExp('[^a-zçğöşü0-9]+')).where((w) => w.length >= 3).toList();
    bool used(int i) {
      final w = words[i];
      return keys.any((k) {
        if (!k.contains(' ')) return w.startsWith(k);
        final next = i + 1 < words.length ? words[i + 1] : '';
        final prev = i > 0 ? words[i - 1] : '';
        return '$w $next'.startsWith(k) || '$prev $w'.startsWith(k);
      });
    }

    final out = <String>[];
    for (var i = 0; i < words.length; i++) {
      if (!_stopwords.contains(words[i]) && !used(i) && !out.contains(words[i])) out.add(words[i]);
    }
    return out;
  }

  /// Same grouping as recommend() in packages/content. Qualitative grouping, not a numeric ranking.
  List<RecResult> recommend(List<String> wanted) {
    if (wanted.isEmpty) return [];
    final out = <RecResult>[];
    for (final p in polymers) {
      final f = fits[p.slug] ?? const {};
      final row = <String, Fit?>{};
      var met = 0, strong = 0, weak = 0;
      for (final n in wanted) {
        final lv = f[n];
        row[n] = lv;
        if (lv == Fit.strong) {
          met++;
          strong++;
        } else if (lv == Fit.grades) {
          met++;
        } else if (lv == Fit.weak) {
          weak++;
        }
      }
      if (met == 0) continue;
      final group = weak > 0
          ? RecGroup.conflict
          : met < wanted.length
              ? RecGroup.partial
              : (strong == wanted.length ? RecGroup.all : RecGroup.grades);
      out.add(RecResult(p.slug, row, met, strong, weak, group));
    }
    out.sort((a, b) {
      final g = a.group.index - b.group.index;
      if (g != 0) return g;
      if (b.met != a.met) return b.met - a.met;
      if (b.strong != a.strong) return b.strong - a.strong;
      return a.slug.compareTo(b.slug);
    });
    return out;
  }
}

final contentProvider = FutureProvider<Content>((ref) async {
  final raw = await rootBundle.loadString('assets/content/content.json');
  return Content.fromJson(jsonDecode(raw) as Map<String, dynamic>);
});
