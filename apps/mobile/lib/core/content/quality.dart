import 'content.dart';

/// Quality section (packages/content quality*.ts). Example cases are FICTIONAL teaching scenarios.
class QTable {
  QTable.fromJson(Map<String, dynamic> j)
      : caption = Bi.from(j['caption']),
        head = BiList.from(j['head']),
        rowsEn = [for (final r in (j['rows'] as Map)['en'] as List) List<String>.from(r as List)],
        rowsTr = [for (final r in (j['rows'] as Map)['tr'] as List) List<String>.from(r as List)];
  final Bi caption;
  final BiList head;
  final List<List<String>> rowsEn;
  final List<List<String>> rowsTr;
  List<List<String>> rows(String locale) => locale == 'tr' ? rowsTr : rowsEn;
}

class QSource {
  QSource.fromJson(Map<String, dynamic> j)
      : key = j['key'] as String,
        name = j['name'] as String,
        publisher = j['publisher'] as String,
        url = j['url'] as String,
        note = Bi.from(j['note']);
  final String key;
  final String name;
  final String publisher;
  final String url;
  final Bi note;
}

class QStandard {
  QStandard.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        code = j['code'] as String,
        family = j['family'] as String,
        name = Bi.from(j['name']),
        tagline = Bi.from(j['tagline']),
        whoNeedsIt = Bi.from(j['whoNeedsIt']),
        keyIdeas = BiList.from(j['keyIdeas']),
        auditorAsks = BiList.from(j['auditorAsks']),
        certifiable = j['certifiable'] as bool,
        source = j['source'] as String,
        relatedTopics = List<String>.from(j['relatedTopics'] as List? ?? const []),
        relatedTerms = List<String>.from(j['relatedTerms'] as List? ?? const []);
  final String slug;
  final String code;
  final String family;
  final Bi name;
  final Bi tagline;
  final Bi whoNeedsIt;
  final BiList keyIdeas;
  final BiList auditorAsks;
  final bool certifiable;
  final String source;
  final List<String> relatedTopics;
  final List<String> relatedTerms;
}

class QTool {
  QTool.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        group = j['group'] as String,
        abbr = j['abbr'] as String,
        name = Bi.from(j['name']),
        tagline = Bi.from(j['tagline']),
        what = Bi.from(j['what']),
        whenToUse = BiList.from(j['whenToUse']),
        steps = BiList.from(j['steps']),
        outputs = BiList.from(j['outputs']),
        plasticsExample = Bi.from(j['plasticsExample']),
        pitfalls = BiList.from(j['pitfalls']),
        sqaTips = BiList.from(j['sqaTips']),
        table = j['table'] == null ? null : QTable.fromJson(j['table'] as Map<String, dynamic>),
        widget = j['widget'] as String?,
        sources = List<String>.from(j['sources'] as List),
        relatedTerms = List<String>.from(j['relatedTerms'] as List),
        cases = List<String>.from(j['cases'] as List? ?? const []);
  final String slug;
  final String group;
  final String abbr;
  final Bi name;
  final Bi tagline;
  final Bi what;
  final BiList whenToUse;
  final BiList steps;
  final BiList outputs;
  final Bi plasticsExample;
  final BiList pitfalls;
  final BiList sqaTips;
  final QTable? table;
  final String? widget;
  final List<String> sources;
  final List<String> relatedTerms;
  final List<String> cases;
}

class QCause {
  QCause.fromJson(Map<String, dynamic> j)
      : text = Bi.from(j['text']),
        status = j['status'] as String,
        evidence = Bi.from(j['evidence']);
  final Bi text;
  /// root | contributor | ruled-out
  final String status;
  final Bi evidence;
}

class QFishbone {
  QFishbone.fromJson(Map<String, dynamic> j)
      : problem = Bi.from(j['problem']),
        bones = [
          for (final b in j['bones'] as List)
            (cat: (b as Map)['cat'] as String, causes: [for (final c in b['causes'] as List) QCause.fromJson(c as Map<String, dynamic>)]),
        ];
  final Bi problem;
  final List<({String cat, List<QCause> causes})> bones;
}

class QWhyChain {
  QWhyChain.fromJson(Map<String, dynamic> j)
      : kind = j['kind'] as String,
        question = Bi.from(j['question']),
        whys = BiList.from(j['whys']),
        action = Bi.from(j['action']);
  final String kind;
  final Bi question;
  final BiList whys;
  final Bi action;
}

typedef QBar = ({Bi label, int count});

class QPareto {
  QPareto.fromJson(Map<String, dynamic> j)
      : title = Bi.from(j['title']),
        items = _bars(j['items'] as List),
        drillTitle = j['drill'] == null ? null : Bi.from((j['drill'] as Map)['title']),
        drill = j['drill'] == null ? null : _bars((j['drill'] as Map)['items'] as List);
  static List<QBar> _bars(List l) => [for (final i in l) (label: Bi.from((i as Map)['label']), count: (i['count'] as num).toInt())];
  final Bi title;
  final List<QBar> items;
  final Bi? drillTitle;
  final List<QBar>? drill;
}

class QCase {
  QCase.fromJson(Map<String, dynamic> j)
      : slug = j['slug'] as String,
        title = Bi.from(j['title']),
        part = Bi.from(j['part']),
        process = Bi.from(j['process']),
        summary = Bi.from(j['summary']),
        complaint = Bi.from(j['complaint']),
        tools = List<String>.from(j['tools'] as List),
        isIsNot = j['isIsNot'] == null ? null : QTable.fromJson(j['isIsNot'] as Map<String, dynamic>),
        pareto = j['pareto'] == null ? null : QPareto.fromJson(j['pareto'] as Map<String, dynamic>),
        fishbone = j['fishbone'] == null ? null : QFishbone.fromJson(j['fishbone'] as Map<String, dynamic>),
        whys = [for (final w in j['whys'] as List) QWhyChain.fromJson(w as Map<String, dynamic>)],
        eightD = [for (final e in (j['eightD'] as List? ?? const [])) (step: (e as Map)['step'] as String, points: BiList.from(e['points']))],
        results = j['results'] == null ? null : QTable.fromJson(j['results'] as Map<String, dynamic>),
        lessons = BiList.from(j['lessons']),
        relatedTerms = List<String>.from(j['relatedTerms'] as List);
  final String slug;
  final Bi title;
  final Bi part;
  final Bi process;
  final Bi summary;
  final Bi complaint;
  final List<String> tools;
  final QTable? isIsNot;
  final QPareto? pareto;
  final QFishbone? fishbone;
  final List<QWhyChain> whys;
  final List<({String step, BiList points})> eightD;
  final QTable? results;
  final BiList lessons;
  final List<String> relatedTerms;
}

class QAbbr {
  QAbbr.fromJson(Map<String, dynamic> j)
      : abbr = j['abbr'] as String,
        expansion = j['expansion'] as String,
        meaning = Bi.from(j['meaning']),
        term = j['term'] as String?,
        page = j['page'] as String?;
  final String abbr;
  final String expansion;
  final Bi meaning;
  final String? term;
  final String? page;
}

class Quality {
  Quality.fromJson(Map<String, dynamic> j)
      : checkedOn = j['checkedOn'] as String,
        sources = {for (final s in j['sources'] as List) (s as Map)['key'] as String: QSource.fromJson(s as Map<String, dynamic>)},
        standards = [for (final s in j['standards'] as List) QStandard.fromJson(s as Map<String, dynamic>)],
        tools = [for (final t in j['tools'] as List) QTool.fromJson(t as Map<String, dynamic>)],
        cases = [for (final c in j['cases'] as List) QCase.fromJson(c as Map<String, dynamic>)],
        abbreviations = [for (final a in j['abbreviations'] as List) QAbbr.fromJson(a as Map<String, dynamic>)];
  final String checkedOn;
  final Map<String, QSource> sources;
  final List<QStandard> standards;
  final List<QTool> tools;
  final List<QCase> cases;
  final List<QAbbr> abbreviations;

  static const groups = ['core-tools', 'problem-solving', 'prevention'];
  QTool? tool(String slug) => tools.where((t) => t.slug == slug).firstOrNull;
  QStandard? standard(String slug) => standards.where((t) => t.slug == slug).firstOrNull;
  QCase? caseBySlug(String slug) => cases.where((t) => t.slug == slug).firstOrNull;
}
