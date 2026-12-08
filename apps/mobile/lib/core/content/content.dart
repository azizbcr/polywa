import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_riverpod/flutter_riverpod.dart';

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
  PolymerEntry(this.slug, this.abbreviation, this.category, this.structureClass, this.name);
  final String slug;
  final String abbreviation;
  final String category;
  final String structureClass;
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
  Term(this.slug, this.term, this.definition);
  final String slug;
  final Bi term;
  final Bi definition;
}

class Process {
  Process(this.slug, this.name, this.summary, this.steps, this.watchOut);
  final String slug;
  final Bi name;
  final Bi summary;
  final BiList steps;
  final BiList watchOut;
}

class Need {
  Need(this.key, this.label, this.keywords, this.caveat);
  final String key;
  final Bi label;
  final List<String> keywords;
  final Bi? caveat;
}

enum Fit { strong, grades, weak }

enum RecGroup { all, partial, conflict }

class RecResult {
  RecResult(this.slug, this.fits, this.met, this.strong, this.weak, this.group);
  final String slug;
  final Map<String, Fit?> fits;
  final int met;
  final int strong;
  final int weak;
  final RecGroup group;
}

/// Everything from packages/content, shipped as assets/content/content.json (kept in sync by a CI test).
class Content {
  Content.fromJson(Map<String, dynamic> j)
      : polymers = [
          for (final p in j['polymers'] as List)
            PolymerEntry(p['slug'] as String, p['abbreviation'] as String, p['category'] as String, p['structureClass'] as String, Bi.from(p['name'])),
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
        glossary = [for (final g in j['glossary'] as List) Term(g['slug'] as String, Bi.from(g['term']), Bi.from(g['definition']))],
        processes = [
          for (final p in j['processes'] as List)
            Process(p['slug'] as String, Bi.from(p['name']), Bi.from(p['summary']), BiList.from(p['steps']), BiList.from(p['watchOut'])),
        ],
        needs = [
          for (final n in j['needs'] as List)
            Need(n['key'] as String, Bi.from(n['label']), List<String>.from(n['keywords'] as List), n['caveat'] == null ? null : Bi.from(n['caveat'])),
        ],
        fits = {
          for (final e in (j['fits'] as Map<String, dynamic>).entries)
            e.key: {for (final f in (e.value as Map<String, dynamic>).entries) f.key: Fit.values.byName(f.value as String)},
        },
        examples = [for (final e in j['examples'] as List) Bi.from(e)];

  final List<PolymerEntry> polymers;
  final Map<String, Bi> categories;
  final Map<String, Overview> overviews;
  final List<Tip> tips;
  final List<TestMethod> testMethods;
  final List<Term> glossary;
  final List<Process> processes;
  final List<Need> needs;
  final Map<String, Map<String, Fit>> fits;
  final List<Bi> examples;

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
      final group = weak > 0 ? RecGroup.conflict : (met == wanted.length ? RecGroup.all : RecGroup.partial);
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
