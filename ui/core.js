/*
 * Lyripin conversion core.
 * Pure, DOM-free logic shared by the desktop UI and the Node test-suite.
 * Engines are injected so the dictionaries stay outside this file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LyripinCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CN_TAGS = [
    '预副歌', '副歌前', '副歌重复', '主歌重复', '间奏曲', '纯音乐', '副歌', '主歌',
    '导歌', '桥段', '间奏', '前奏', '尾奏', '过门', '伴奏', '序曲', '尾声', '高潮',
    '过渡', '开头', '结尾', '开场', '收尾', '重复', '乐器', '独奏', '合奏', '即兴',
    '停顿', '静音', '渐弱', '淡出', '淡入', '尾音', '说唱', '念白', '独白', '对白',
    '旁白', '朗诵', '哼唱', '和声', '和音', '伴唱', '合唱', '齐唱', '吟唱', '人声',
    '男声', '女声', '童声', '假声', '低音', '高音', '口哨', '掌声', '笑声', '呐喊',
    '鼓点', '弦乐', '钢琴', '吉他', '贝斯', '笛子', '二胡', '古筝', '琵琶'
  ];

  const EN_TAGS = [
    'pre-chorus', 'pre chorus', 'prechorus', 'post-chorus', 'post chorus', 'postchorus',
    'double chorus', 'final chorus', 'last chorus', 'guitar solo', 'drum fill', 'piano solo',
    'background vocals', 'backing vocals', 'male vocal', 'female vocal', 'sound effect',
    'verse', 'chorus', 'bridge', 'intro', 'outro', 'interlude', 'hook', 'refrain', 'rap',
    'spoken', 'instrumental', 'solo', 'break', 'drop', 'ending', 'fade', 'chant', 'ad-libs',
    'ad libs', 'adlibs', 'vocals', 'vocal', 'music', 'percussion', 'buildup', 'build-up', 'sfx'
  ];

  const TAG_KEYWORDS = Array.from(new Set([...CN_TAGS, ...EN_TAGS]))
    .sort((a, b) => b.length - a.length);

  const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const TAG_CORE = `(?:${TAG_KEYWORDS.map(escapeRe).join('|')})` +
    '(?:\\s*(?:[0-9０-９]+|[一二三四五六七八九十]+|[A-Za-z][0-9]*)(?![A-Za-z]))?';

  const BRACKET_ONLY_RE = /^\s*(?:\[[^\]\r\n]+\]|【[^】\r\n]+】)(?:\s*(?:\[[^\]\r\n]+\]|【[^】\r\n]+】))*\s*$/;
  const STANDALONE_RE = new RegExp(`^\\s*(?:(${TAG_CORE})|[(（]\\s*(${TAG_CORE})\\s*[)）]|〔\\s*(${TAG_CORE})\\s*〕)\\s*[:：]?\\s*$`, 'i');
  const PREFIX_RE = new RegExp(`^(\\s*)(${TAG_CORE})\\s*([:：])`, 'i');

  const HAN_CHAR_RE = /^\p{Script=Han}$/u;
  const NO_SPACE_AFTER = new Set(Array.from('[【（(「『《〈“‘{〔〖—–-…/／·：）」』》〉”’'));
  const COMBINING = { 1: '\u0304', 2: '\u0301', 3: '', 4: '\u0300', 5: '\u030c', 6: '\u0302' };
  const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

  function applyToneMark(body, tone) {
    const mark = COMBINING[tone];
    if (!body || !mark) return body;
    let index = -1;
    for (let i = 0; i < body.length; i += 1) {
      if (VOWELS.has(body[i])) { index = i; break; }
    }
    if (index === -1) {
      // Syllabic nasals such as m4 / ng5 take the mark on the first nasal.
      return (body[0] + mark + body.slice(1)).normalize('NFC');
    }
    return (body.slice(0, index) + body[index] + mark + body.slice(index + 1)).normalize('NFC');
  }

  /**
   * Convert Jyutping with tone numbers (nei5 hou2) into tone-marked Jyutping.
   * Tones 1-6 map to macron, acute, plain, grave, caron, circumflex.
   */
  function jyutpingToToneMarks(jyutping) {
    if (typeof jyutping !== 'string') return '';
    return jyutping
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((syllable) => {
        const match = syllable.match(/^([A-Za-z]+)([1-6])$/);
        if (!match) return syllable.toLowerCase();
        return applyToneMark(match[1].toLowerCase(), Number(match[2]));
      })
      .join(' ');
  }

  function normalizeText(text) {
    return String(text == null ? '' : text).replace(/\r\n?/g, '\n');
  }

  function hasHan(text) {
    for (const ch of text) {
      if (HAN_CHAR_RE.test(ch)) return true;
    }
    return false;
  }

  function needsSpaceBefore(out) {
    if (!out) return false;
    const last = out[out.length - 1];
    if (/\s/.test(last)) return false;
    return !NO_SPACE_AFTER.has(last);
  }

  function renderPinyinLine(items) {
    let out = '';
    for (const item of items) {
      if (item.type === 'tag') {
        if (needsSpaceBefore(out)) out += ' ';
        out += item.text;
      } else if (item.type === 'han') {
        const rendered = item.pinyin == null ? item.text : item.pinyin;
        if (needsSpaceBefore(out)) out += ' ';
        out += rendered;
      } else {
        const text = item.text;
        if (!text) continue;
        if (out && /^[A-Za-z0-9]/.test(text) && /[A-Za-z0-9\u00C0-\u02FF]$/.test(out)) {
          out += ' ';
        }
        out += text;
      }
    }
    return out.replace(/[ \t]+$/, '');
  }

  // Middle-pane / pair-export format: each character becomes "字：pinyin".
  function renderPairLine(items) {
    let out = '';
    for (const item of items) {
      if (item.type === 'tag') {
        if (needsSpaceBefore(out)) out += ' ';
        out += item.text;
      } else if (item.type === 'han') {
        const rendered = item.pinyin == null ? '?' : item.pinyin;
        if (needsSpaceBefore(out) || /[:：]$/.test(out)) out += ' ';
        out += `${item.text}：${rendered}`;
      } else {
        const text = item.text;
        if (!text) continue;
        if (out && /^[A-Za-z0-9]/.test(text) && /[A-Za-z0-9\u00C0-\u02FF]$/.test(out)) {
          out += ' ';
        }
        out += text;
      }
    }
    return out.replace(/[ \t]+$/, '');
  }

  function createConverter(engines) {
    if (!engines || typeof engines.mandarin !== 'function' || typeof engines.cantonese !== 'function') {
      throw new TypeError('createConverter expects mandarin and cantonese engine functions');
    }

    function readHanRun(run, mode, tone) {
      const chars = Array.from(run);
      if (mode === 'cantonese') {
        let list;
        try {
          list = engines.cantonese(run);
        } catch (error) {
          list = null;
        }
        if (!Array.isArray(list) || list.length !== chars.length) {
          return chars.map((ch) => ({ char: ch, pinyin: null }));
        }
        return chars.map((ch, index) => {
          const entry = list[index];
          const raw = Array.isArray(entry) ? entry[1] : null;
          if (!raw || typeof raw !== 'string' || !/[A-Za-z]/.test(raw)) {
            return { char: ch, pinyin: null };
          }
          const pinyin = tone === 'number' ? raw.trim() : jyutpingToToneMarks(raw);
          return { char: ch, pinyin: pinyin || null };
        });
      }

      let result;
      try {
        result = engines.mandarin(run, tone);
      } catch (error) {
        result = null;
      }
      if (!Array.isArray(result) || result.length !== chars.length) {
        return chars.map((ch) => ({ char: ch, pinyin: null }));
      }
      return chars.map((ch, index) => {
        const raw = result[index];
        if (typeof raw !== 'string' || !/[A-Za-z]/.test(raw) || raw === ch) {
          return { char: ch, pinyin: null };
        }
        return { char: ch, pinyin: raw.trim() || null };
      });
    }

    function parseLine(line, mode, tone) {
      if (line === '') {
        return { raw: line, blank: true, isTagOnly: false, items: [] };
      }
      if (BRACKET_ONLY_RE.test(line) || STANDALONE_RE.test(line)) {
        return { raw: line, blank: false, isTagOnly: true, items: [{ type: 'tag', text: line }] };
      }

      const items = [];
      let pos = 0;
      const prefix = line.match(PREFIX_RE);
      if (prefix) {
        if (prefix[1]) items.push({ type: 'text', text: prefix[1] });
        items.push({ type: 'tag', text: prefix[0].slice(prefix[1].length) });
        pos = prefix[0].length;
      }

      let textBuffer = '';
      const flushText = () => {
        if (textBuffer) {
          items.push({ type: 'text', text: textBuffer });
          textBuffer = '';
        }
      };

      let i = pos;
      while (i < line.length) {
        const cp = line.codePointAt(i);
        const ch = String.fromCodePoint(cp);

        if (ch === '[' || ch === '【') {
          const close = ch === '[' ? ']' : '】';
          const end = line.indexOf(close, i + ch.length);
          if (end > i + ch.length) {
            flushText();
            items.push({ type: 'tag', text: line.slice(i, end + close.length) });
            i = end + close.length;
            continue;
          }
        }

        if (HAN_CHAR_RE.test(ch)) {
          flushText();
          let j = i + ch.length;
          while (j < line.length) {
            const next = String.fromCodePoint(line.codePointAt(j));
            if (next === '[' || next === '【' || !HAN_CHAR_RE.test(next)) break;
            j += next.length;
          }
          for (const reading of readHanRun(line.slice(i, j), mode, tone)) {
            items.push({ type: 'han', text: reading.char, pinyin: reading.pinyin });
          }
          i = j;
          continue;
        }

        textBuffer += ch;
        i += ch.length;
      }
      flushText();
      return { raw: line, blank: false, isTagOnly: false, items };
    }

    function convertLine(line, mode, tone) {
      const parsed = parseLine(line, mode, tone);
      let han = 0;
      let converted = 0;
      let unrecognized = 0;
      let tags = 0;
      for (const item of parsed.items) {
        if (item.type === 'han') {
          han += 1;
          if (item.pinyin == null) unrecognized += 1;
          else converted += 1;
        } else if (item.type === 'tag') {
          tags += 1;
        }
      }

      let pinyinLine;
      let pairLine;
      if (parsed.blank) {
        pinyinLine = '';
        pairLine = '';
      } else if (parsed.isTagOnly) {
        pinyinLine = parsed.raw;
        pairLine = parsed.raw;
      } else {
        pinyinLine = renderPinyinLine(parsed.items);
        pairLine = renderPairLine(parsed.items);
      }

      return {
        raw: parsed.raw,
        blank: parsed.blank,
        isTagOnly: parsed.isTagOnly,
        items: parsed.items,
        pinyinLine,
        pairLine,
        han,
        converted,
        unrecognized,
        tags
      };
    }

    function convert(text, options) {
      const opts = options || {};
      const mode = opts.mode === 'cantonese' ? 'cantonese' : 'mandarin';
      const tone = opts.tone === 'number' ? 'number' : 'symbol';
      const normalized = normalizeText(text);
      const lines = normalized.split('\n').map((line) => convertLine(line, mode, tone));
      const stats = { han: 0, converted: 0, unrecognized: 0, tags: 0 };
      for (const line of lines) {
        stats.han += line.han;
        stats.converted += line.converted;
        stats.unrecognized += line.unrecognized;
        stats.tags += line.tags;
      }
      return {
        mode,
        tone,
        lyricText: normalized,
        pairText: lines.map((line) => line.pairLine).join('\n'),
        pinyinText: lines.map((line) => line.pinyinLine).join('\n'),
        lines,
        stats
      };
    }

    return { convert, convertLine };
  }

  return {
    createConverter,
    convert: (engines, text, options) => createConverter(engines).convert(text, options),
    jyutpingToToneMarks,
    hasHan,
    normalizeText,
    TAG_KEYWORDS
  };
});
