"""Read-only, coordinate-based PDF staging. No database/network clients are used."""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
from collections import Counter
from dataclasses import asdict, dataclass, field
from pathlib import Path

import pdfplumber

EXPECTED_ROWS = 782
FLAGS = {
    'cyrillic_uz': 'O‘zbekcha ustunda kirill harfi',
    'repeated_translation': 'Takrorlangan tarjima bo‘lagi',
    'empty_translation': 'Bo‘sh tarjima',
    'missing_article_candidate': 'Artiklsiz ot nomzodi (bosh harf evristikasi; atoqli otlar ham kiradi)',
    'split_row_candidate': 'Bo‘lingan qator nomzodi; avtomatik birlashtirilmagan',
    'unbalanced_parentheses': 'Nemis yoki o‘zbek ustunida qavs balansi buzilgan',
    'duplicate_lemma': 'Birinchi lemma qatoriga bog‘langan takror',
    'pos_needs_review': 'So‘z turini inson tekshirishi kerak',
    'grammar_row': 'Lug‘at so‘zi bo‘lmagan grammatik qator',
    'ambiguous_article': 'Bir nechta yoki qavs ichidagi artikl; tanlov qilinmagan',
    'column_boundary_crossing': 'So‘z koordinatasi ustun chegarasini kesib o‘tgan',
    'suspect_translation_fragment': 'O‘ng ustunda tarjima o‘rniga qavsdagi nemis shakli bo‘lishi mumkin',
}
ARTICLES = ('der', 'die', 'das')
GRAMMAR = {'der / das / die', 'ein / ein / eine'}


@dataclass
class Token:
    text: str
    x0: float
    x1: float
    top: float
    bottom: float


@dataclass
class SourceRow:
    source_id: str
    page: int
    row: int
    lesson: int
    top: float
    bottom: float
    split_x: float
    raw_de: str
    raw_uz: str
    tokens: list[Token]
    flags: list[str] = field(default_factory=list)


def split_columns(tokens: list[Token], split_x: float) -> tuple[str, str]:
    """Assign whole tokens by x0, never by plain-text whitespace or regex."""
    ordered = sorted(tokens, key=lambda t: (round(t.top, 1), t.x0))
    return (' '.join(t.text for t in ordered if t.x0 < split_x),
            ' '.join(t.text for t in ordered if t.x0 >= split_x))


def balanced(text: str) -> bool:
    depth = 0
    for char in text:
        if char == '(':
            depth += 1
        elif char == ')':
            depth -= 1
            if depth < 0:
                return False
    return depth == 0


def parse_german(raw: str) -> dict[str, object]:
    """Structural candidates only. Raw source is always retained separately."""
    flags: list[str] = []
    out: dict[str, object] = dict(lemma=raw, article='', pos='other', plural='',
        sg_only=False, pl_only=False, verb_forms='', separable='|' in raw,
        record_type='vocabulary', qc_flags=flags)
    if raw in GRAMMAR:
        out['record_type'] = 'grammar'
        flags.append('grammar_row')
        return out
    # Never pick an article from optional or alternative articles.
    ambiguous = bool(re.match(r'^\((?:der|die|das)\)\s|^(?:der|die|das)\s*/', raw))
    rest = raw
    if ambiguous:
        flags.append('ambiguous_article')
    elif raw.split(' ', 1)[0] in ARTICLES and ' ' in raw:
        article, rest = raw.split(' ', 1)
        out['article'] = article
        out['pos'] = 'noun'
    notes = re.findall(r'\(([^()]*)\)', rest)
    out['sg_only'] = 'Sg.' in notes
    out['pl_only'] = 'Pl.' in notes
    for note in notes:
        if note.startswith('die ') and out['pos'] == 'noun':
            out['plural'] = note
        elif re.search(r'\b(ich|du|er|sie|es|wir|ihr)\b', note) and '→' not in note:
            out['verb_forms'] = note
    # Only remove balanced metadata suffixes; no lexical rewriting (including '|').
    lemma = re.sub(r'\s*\([^()]*\)', '', rest).strip() if balanced(rest) else rest
    out['lemma'] = lemma
    if out['pos'] != 'noun':
        if not ambiguous and (len(lemma.split()) > 1 or re.search(r'[.!?…]', lemma)):
            out['pos'] = 'phrase'
        elif not ambiguous and lemma[:1].islower() and (lemma.endswith('en') or '|' in lemma):
            out['pos'] = 'verb'
            flags.append('pos_needs_review')
        else:
            flags.append('pos_needs_review')
        if not ambiguous and lemma[:1].isupper() and len(lemma.split()) == 1 and not re.search(r'[.!?…]', lemma):
            flags.append('missing_article_candidate')
    return out


def translation_repeats(text: str) -> bool:
    parts = [part.strip().casefold() for part in re.split(r'[,;/]', text) if part.strip()]
    return len(parts) != len(set(parts))


def extract_rows(pdf: Path) -> tuple[list[SourceRow], list[dict[str, object]]]:
    rows: list[SourceRow] = []
    pages: list[dict[str, object]] = []
    lesson = 0
    lesson_headings: list[int] = []
    with pdfplumber.open(pdf) as document:
        for page in document.pages:
            tokens = [Token(w['text'], w['x0'], w['x1'], w['top'], w['bottom'])
                      for w in page.extract_words(x_tolerance=1, y_tolerance=2)]
            headers = [t for t in tokens if t.text == 'DEUTSCH']
            if len(headers) != 1:
                raise ValueError(f'Page {page.page_number}: unique DEUTSCH header required')
            header = headers[0]
            uz_headers = [t for t in tokens if t.text == 'O‘ZBEKCHA' and abs(t.top-header.top) < 2]
            if len(uz_headers) != 1:
                raise ValueError(f'Page {page.page_number}: Uzbek column header missing')
            split_x = uz_headers[0].x0
            # Horizontal table rules preserve physical rows, including empty cells.
            cuts = sorted(set(round(line['top'], 4) for line in page.lines
                if abs(line['top']-line['bottom']) < .1
                and abs(line['x0']-42) < 1 and abs(line['x1']-565) < 1
                and line['top'] > header.bottom))
            if len(cuts) < 2:
                raise ValueError(f'Page {page.page_number}: table row rules unavailable; refusing fallback')
            row_number = 0
            lesson_count = 0
            body_tokens = [t for t in tokens if cuts[0] <= t.top < cuts[-1]]
            assigned = 0
            for top, bottom in zip(cuts, cuts[1:]):
                cell_tokens = [t for t in body_tokens if top <= t.top < bottom]
                assigned += len(cell_tokens)
                left, right = split_columns(cell_tokens, split_x)
                heading = re.fullmatch(r'Lektion (\d+)\s*[—–-]\s*(.+)', ' '.join(t.text for t in sorted(cell_tokens,key=lambda t:t.x0)))
                if heading:
                    lesson = int(heading.group(1))
                    lesson_headings.append(lesson)
                    lesson_count += 1
                    continue
                if not lesson:
                    raise ValueError('Content before first lesson heading')
                row_number += 1
                flags = ['column_boundary_crossing'] if any(t.x0 < split_x < t.x1 for t in cell_tokens) else []
                rows.append(SourceRow(f'p{page.page_number:02d}-r{row_number:03d}',page.page_number,
                    row_number,lesson,top,bottom,split_x,left,right,cell_tokens,flags))
            if assigned != len(body_tokens):
                raise ValueError('Token conservation failure')
            pages.append(dict(page=page.page_number, content_rows=row_number, lesson_headings=lesson_count,
                split_x=split_x, table_bands=len(cuts)-1, token_count=len(body_tokens), assigned_tokens=assigned))
    if lesson_headings != list(range(1,13)):
        raise ValueError(f'Unexpected lesson headings: {lesson_headings}')
    return rows, pages


FIELDS = ['source_id','record_type','duplicate_of_source_id','lemma','article','pos','plural','sg_only',
    'pl_only','verb_forms','separable','translation_uz','translation_ru','note_uz','example_de','example_uz',
    'pron_tip_uz','ipa','audio_word_url','audio_example_url','level','lektion','source','source_sha256',
    'license_status','status','source_page','source_row','raw_de','raw_uz','qc_flags',
    'translation_uz_proposal','example_de_proposal','example_uz_proposal','topic_slugs_proposal','pron_tip_uz_proposal']


def stage_rows(rows: list[SourceRow], source: str, sha: str) -> list[dict[str, object]]:
    records = []
    first: dict[str, str] = {}
    for index, row in enumerate(rows):
        record: dict[str, object] = dict.fromkeys(FIELDS, '')
        record.update(parse_german(row.raw_de))
        flags = list(record['qc_flags']) + row.flags
        if re.search(r'[\u0400-\u04ff]', row.raw_uz):
            flags.append('cyrillic_uz')
        if translation_repeats(row.raw_uz):
            flags.append('repeated_translation')
        if not row.raw_uz.strip():
            flags.append('empty_translation')
        if not balanced(row.raw_de) or not balanced(row.raw_uz):
            flags.append('unbalanced_parentheses')
        suspect_fragment = (row.raw_de.count('(') > row.raw_de.count(')')
                            and row.raw_uz.count(')') > row.raw_uz.count('('))
        next_row = rows[index+1] if index+1 < len(rows) else None
        if suspect_fragment:
            flags.extend(['suspect_translation_fragment','split_row_candidate'])
        elif not row.raw_uz.strip() and next_row and next_row.raw_de[:1].islower():
            flags.append('split_row_candidate')
        if record['record_type'] == 'vocabulary':
            # Exact structural lemma matching; no case folding, spelling repair or sense merging.
            key = str(record['lemma'])
            if key in first:
                record['duplicate_of_source_id'] = first[key]
                flags.append('duplicate_lemma')
            else:
                first[key] = row.source_id
        record.update(source_id=row.source_id,translation_uz=row.raw_uz,level='A1.1',lektion=row.lesson,
            source=source, source_sha256=sha,license_status='internal_only',status='needs_review',
            source_page=row.page,source_row=row.row,raw_de=row.raw_de,raw_uz=row.raw_uz,
            qc_flags=sorted(set(flags)))
        records.append(record)
    return records


def write_csv(path: Path, records: list[dict[str, object]]) -> None:
    with path.open('w',encoding='utf-8',newline='') as handle:
        writer = csv.DictWriter(handle,fieldnames=FIELDS,lineterminator='\n')
        writer.writeheader()
        for record in records:
            writer.writerow({key:json.dumps(value,ensure_ascii=False) if isinstance(value,list)
                             else str(value).lower() if isinstance(value,bool) else value for key,value in record.items()})


def md(value: object) -> str:
    return str(value).replace('|','\\|').replace('\n',' ')


def build_report(records: list[dict[str, object]], pages: list[dict[str, object]], sha: str, source: str) -> str:
    words = [r for r in records if r['record_type']=='vocabulary']
    grammar = [r for r in records if r['record_type']=='grammar']
    duplicates = [r for r in words if r['duplicate_of_source_id']]
    counts = Counter(flag for r in records for flag in r['qc_flags'])
    lines = ['# P1 - Lug‘at importi QC hisoboti','', '**Holat: REVIEW REQUIRED. Bazaga yuklanmagan. Hech bir qator nashr qilinmagan.**','',
        f'- Manba: `{source}`',f'- SHA-256: `{sha}`',f'- PDF: {len(pages)} bet; 12 ta Lektion sarlavhasi.',
        f'- TZ/PDF sarlavhasidagi kutilgan son: **{EXPECTED_ROWS}**.',
        f'- Geometriya bo‘yicha mavjud mazmun qatorlari: **{len(records)}**; tafovut: **{len(records)-EXPECTED_ROWS}**.',
        f'- Lug‘at nomzodlari (`words_import.csv`): **{len(words)}**.',
        f'- Grammatik qatorlar (`excluded_rows.csv`): **{len(grammar)}**; so‘z sifatida import qilinmaydi.',
        f'- Takroriy lemma qatorlari: **{len(duplicates)}**; birinchi lemma yozuvlari: **{len(words)-len(duplicates)}**.',
        f'- QC belgili lug‘at nomzodlari: **{sum(bool(r["qc_flags"]) for r in words)}**.',
        '- Barcha nomzodlar: `status=needs_review`, `license_status=internal_only`; taklif ustunlari bo‘sh.',
        '', '## Hisoblash va saqlash usuli','',
        'Ustunlar `pdfplumber.extract_words()` so‘zlarining x0 koordinatasi bilan ajratildi. Har betdagi O‘ZBEKCHA sarlavhasi x0 chegarani beradi (308 pt). Qatorlar PDFdagi gorizontal jadval chiziqlari oralig‘idan olindi; satr matniga regex bilan ustun ajratilmadi. Regex faqat sarlavha va struktura tahlili/QC uchun ishlatildi.',
        '', f'{len(records)} soni matn satrlarini sanashdan emas, jadval kataklaridan kelib chiqadi: betlar kesimida jadval oralig‘lari va Lektion sarlavhalari quyida berilgan. Sarlavhadagi {EXPECTED_ROWS} tasdiqlanmadi; yo‘q qatorlar yaratilmagan. Bu qabul mezoni ochiq qoladi.',
        '', '`source_rows.json` har bir asl qator va so‘zning koordinatasini saqlaydi. CSVda `raw_de`, `raw_uz`, bet/qator va manba xeshi bor. Lektionlar aynan PDFdagi sarlavha joylashuvidan olindi; pedagogik qayta taqsimlash qilinmadi. Whitespace PDF tokenlari orasida bitta bo‘shliq sifatida qayta yig‘iladi; imlo, tarjima va tinish belgilari tuzatilmagan. Bo‘lingan qatorlar birlashtirilmagan.',
        '', '## QC sonlari','', '| Belgi | Qatorlar soni |', '| --- | ---: |']
    for flag,description in FLAGS.items():
        lines.append(f'| `{flag}` - {description} | {counts[flag]} |')
    lines += ['', 'QC sonlari barcha manba qatorlarini, shu jumladan ikkita chiqarilgan grammatik qatorni ham qamrab oladi. Belgilar ustma-ust tushishi mumkin. `pos_needs_review` va `missing_article_candidate` evristikalar: ular xato haqidagi hukm emas. Bosh harfli mamlakat, til va boshqa atoqli otlar ham artiklsiz ot nomzodiga kirishi mumkin. `duplicate_lemma` ma’no yoki tarjima aynan bir xil degani emas: takrorlar o‘chirilmagan, faqat birinchi `source_id`ga bog‘langan.','',
        '## Betlar bo‘yicha hisob','', '| Bet | Jadval oralig‘i | Lektion sarlavhasi | Mazmun qatori | Token (olingan / joylangan) |', '| ---: | ---: | ---: | ---: | ---: |']
    for page in pages:
        lines.append(f'| {page["page"]} | {page["table_bands"]} | {page["lesson_headings"]} | {page["content_rows"]} | {page["token_count"]} / {page["assigned_tokens"]} |')
    lines += ['', '## Lektionlar bo‘yicha hisob','', '| Lektion | Lug‘at nomzodi | Grammatik | Takroriy lemma |', '| ---: | ---: | ---: | ---: |']
    for lesson in range(1,13):
        group=[r for r in records if r['lektion']==lesson]
        lines.append(f'| {lesson} | {sum(r["record_type"]=="vocabulary" for r in group)} | {sum(r["record_type"]=="grammar" for r in group)} | {sum(bool(r["duplicate_of_source_id"]) for r in group)} |')
    for flag,description in FLAGS.items():
        found=[r for r in records if flag in r['qc_flags']]
        lines += ['',f'## `{flag}` - {description}', '',f'Jami: **{len(found)}**. Birinchi {min(50,len(found))} ta misol.','']
        if not found:
            lines.append('Topilmadi.')
            continue
        lines += ['| Manba ID | Lektion | Nemischa (asl) | O‘zbekcha (asl) | Birinchi lemma ID |','| --- | ---: | --- | --- | --- |']
        for record in found[:50]:
            lines.append('| '+' | '.join(md(record[key]) for key in ['source_id','lektion','raw_de','raw_uz','duplicate_of_source_id'])+' |')
    lines += ['', '## Tasdiqlashdan oldin','',
        f'1. {EXPECTED_ROWS} va mavjud {len(records)} qator orasidagi tafovut uchun manba egasi bilan tekshirish kerak. Hozirgi fayldan {EXPECTED_ROWS} qator qabul mezoni bajarilmadi.',
        '2. Kirill, takror tarjima, qavs/bo‘lingan qator, artikl va POS nomzodlarini o‘qituvchi tekshiradi. Belgisiz qator ham avtomatik tasdiqlanmaydi; semantik tarjima sifati avtomatik tekshirilmagan.',
        '3. Har bir takror birinchi lemma IDga bog‘langan. Keyingi importda bitta kanonik lemma va kategoriya/lesson aloqalarini tanlash inson tekshiruvini talab qiladi; mazmuni turlicha takrorlar avtomatik birlashtirilmaydi.',
        '4. CSV - staging/review formati; uni `COPY words` bilan to‘g‘ridan-to‘g‘ri yuklamang. `source_id` va `duplicate_of_source_id` UUID emas, mapping kerak. Taklif ustunlari kelgusida staff-only `word_proposals`ga ajratiladi.',
        '5. Ushbu skript DBga ulanish yoki yuklash funksiyasiga ega emas. QC tasdiqlanmaguncha DB importi bajarilmaydi.', '']
    return '\n'.join(lines)


def run(pdf: Path, output: Path) -> dict[str, object]:
    sha=hashlib.sha256(pdf.read_bytes()).hexdigest()
    rows,pages=extract_rows(pdf)
    records=stage_rows(rows,pdf.name,sha)
    words=[r for r in records if r['record_type']=='vocabulary']
    grammar=[r for r in records if r['record_type']=='grammar']
    output.mkdir(parents=True,exist_ok=True)
    write_csv(output/'words_import.csv',words)
    write_csv(output/'excluded_rows.csv',grammar)
    (output/'source_rows.json').write_text(json.dumps(dict(source=pdf.name,sha256=sha,pages=pages,
        rows=[asdict(row) for row in rows]),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (output/'qc_report.md').write_text(build_report(records,pages,sha,pdf.name),encoding='utf-8')
    summary=dict(expected_rows=EXPECTED_ROWS,source_rows=len(rows),vocabulary_candidates=len(words),
        excluded_grammar=len(grammar),duplicate_lemmas=sum(bool(r['duplicate_of_source_id']) for r in words),
        unique_lemma_candidates=sum(not r['duplicate_of_source_id'] for r in words),
        flags=dict(Counter(flag for r in records for flag in r['qc_flags'])),database_loaded=False)
    (output/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return summary


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=Path('artifacts/import'))
    args=parser.parse_args()
    print(json.dumps(run(args.pdf,args.output),ensure_ascii=False,indent=2))
