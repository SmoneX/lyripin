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

  function uniqueReadings(list) {
    const seen = new Set();
    const out = [];
    for (const raw of Array.isArray(list) ? list : []) {
      if (typeof raw !== 'string') continue;
      const value = raw.trim();
      if (!value || !/[A-Za-z]/.test(value) || seen.has(value)) continue;
      seen.add(value);
      out.push(value);
    }
    return out;
  }

  function hasOwn(object, key) {
    return Boolean(object) && Object.prototype.hasOwnProperty.call(object, key);
  }

  function createConverter(engines) {
    if (!engines || typeof engines.mandarin !== 'function' || typeof engines.cantonese !== 'function') {
      throw new TypeError('createConverter expects mandarin and cantonese engine functions');
    }

    function hanKey(lineRaw, lineOccurrence, hanIndex) {
      return `${lineRaw}\n${lineOccurrence}\n${hanIndex}`;
    }

    function emptyHanItem(ch, key) {
      return {
        type: 'han',
        text: ch,
        pinyin: null,
        raw: null,
        defaultRaw: null,
        key,
        candidates: [],
        polyphonic: false,
        overridden: false,
        chosen: false
      };
    }

    function readHanRun(run, mode, tone, ctx) {
      const chars = Array.from(run);
      const lineRaw = ctx && typeof ctx.lineRaw === 'string' ? ctx.lineRaw : run;
      const lineOccurrence = ctx && Number.isInteger(ctx.lineOccurrence) ? ctx.lineOccurrence : 0;
      const hanStart = ctx && Number.isInteger(ctx.hanStart) ? ctx.hanStart : 0;
      const overrides = ctx && ctx.overrides ? ctx.overrides : null;
      const keys = chars.map((ch, index) => hanKey(lineRaw, lineOccurrence, hanStart + index));
      const getOverride = (key) => (hasOwn(overrides, key) && typeof overrides[key] === 'string' ? overrides[key].trim() : null);

      if (mode === 'cantonese') {
        let list;
        try {
          list = engines.cantonese(run);
        } catch (error) {
          list = null;
        }
        if (!Array.isArray(list) || list.length !== chars.length) {
          return chars.map((ch, index) => emptyHanItem(ch, keys[index]));
        }

        let candidateList = null;
        if (typeof engines.cantoneseCandidates === 'function') {
          try {
            candidateList = engines.cantoneseCandidates(run);
          } catch (error) {
            candidateList = null;
          }
        }
        const alignedCandidates = Array.isArray(candidateList) && candidateList.length === chars.length ? candidateList : null;

        return chars.map((ch, index) => {
          const key = keys[index];
          const entry = list[index];
          const rawValue = Array.isArray(entry) ? entry[1] : null;
          const defaultRaw = typeof rawValue === 'string' && /[A-Za-z]/.test(rawValue) ? rawValue.trim() : null;
          if (!defaultRaw) return emptyHanItem(ch, key);

          const candidateEntry = alignedCandidates && Array.isArray(alignedCandidates[index]) ? alignedCandidates[index][1] : null;
          let raws = uniqueReadings(candidateEntry);
          if (!raws.includes(defaultRaw)) raws = [defaultRaw, ...raws];

          let selectedRaw = defaultRaw;
          let chosen = false;
          const overrideRaw = getOverride(key);
          if (overrideRaw && raws.includes(overrideRaw)) {
            selectedRaw = overrideRaw;
            chosen = true;
          }
          const overridden = chosen && selectedRaw !== defaultRaw;

          const toDisplay = (raw) => (tone === 'number' ? raw : jyutpingToToneMarks(raw));
          return {
            type: 'han',
            text: ch,
            pinyin: toDisplay(selectedRaw) || null,
            raw: selectedRaw,
            defaultRaw,
            key,
            candidates: raws.map((raw) => ({ raw, pinyin: toDisplay(raw) })),
            polyphonic: raws.length > 1,
            overridden,
            chosen
          };
        });
      }

      let result;
      try {
        result = engines.mandarin(run, tone);
      } catch (error) {
        result = null;
      }
      let numberResult = null;
      if (typeof engines.mandarin === 'function') {
        try {
          numberResult = tone === 'number' ? result : engines.mandarin(run, 'number');
        } catch (error) {
          numberResult = null;
        }
      }
      if (!Array.isArray(result) || result.length !== chars.length) {
        return chars.map((ch, index) => emptyHanItem(ch, keys[index]));
      }
      const alignedNumbers = Array.isArray(numberResult) && numberResult.length === chars.length ? numberResult : null;

      return chars.map((ch, index) => {
        const key = keys[index];
        const rawDisplay = result[index];
        if (typeof rawDisplay !== 'string' || !/[A-Za-z]/.test(rawDisplay) || rawDisplay === ch) {
          return emptyHanItem(ch, key);
        }
        const displayDefault = rawDisplay.trim();
        if (!displayDefault) return emptyHanItem(ch, key);
        const rawNumber = alignedNumbers && typeof alignedNumbers[index] === 'string' ? alignedNumbers[index].trim() : '';
        const defaultRaw = rawNumber && /[A-Za-z]/.test(rawNumber) ? rawNumber : displayDefault;

        let rawCandidates = [];
        let displayCandidates = [];
        if (typeof engines.mandarinCandidates === 'function') {
          try {
            const rawList = engines.mandarinCandidates(ch, 'number');
            rawCandidates = Array.isArray(rawList) ? rawList : [];
          } catch (error) {
            rawCandidates = [];
          }
          if (rawCandidates.length) {
            if (tone === 'number') {
              displayCandidates = rawCandidates;
            } else {
              try {
                const displayList = engines.mandarinCandidates(ch, tone);
                displayCandidates = Array.isArray(displayList) ? displayList : [];
              } catch (error) {
                displayCandidates = [];
              }
            }
          }
        }

        const candidates = [];
        const seen = new Set();
        rawCandidates.forEach((rawValue, i) => {
          if (typeof rawValue !== 'string') return;
          const raw = rawValue.trim();
          if (!raw || !/[A-Za-z]/.test(raw) || seen.has(raw)) return;
          seen.add(raw);
          const shown = typeof displayCandidates[i] === 'string' ? displayCandidates[i].trim() : '';
          candidates.push({ raw, pinyin: /[A-Za-z]/.test(shown) ? shown : raw });
        });
        if (rawCandidates.length && !seen.has(defaultRaw)) {
          candidates.unshift({ raw: defaultRaw, pinyin: displayDefault });
        }

        let selected = candidates.find((candidate) => candidate.raw === defaultRaw) || null;
        let chosen = false;
        const overrideRaw = getOverride(key);
        if (overrideRaw) {
          const match = candidates.find((candidate) => candidate.raw === overrideRaw);
          if (match) {
            selected = match;
            chosen = true;
          }
        }
        const selectedRaw = selected ? selected.raw : defaultRaw;
        const selectedDisplay = selected ? selected.pinyin : displayDefault;
        const overridden = chosen && selectedRaw !== defaultRaw;

        return {
          type: 'han',
          text: ch,
          pinyin: selectedDisplay || null,
          raw: selectedRaw,
          defaultRaw,
          key,
          candidates,
          polyphonic: candidates.length > 1,
          overridden,
          chosen
        };
      });
    }

    function parseLine(line, mode, tone, lineOccurrence, overrides) {
      if (line === '') {
        return { raw: line, blank: true, isTagOnly: false, items: [] };
      }
      if (BRACKET_ONLY_RE.test(line) || STANDALONE_RE.test(line)) {
        return { raw: line, blank: false, isTagOnly: true, items: [{ type: 'tag', text: line }] };
      }

      const items = [];
      let pos = 0;
      let hanOrdinal = 0;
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
          const readings = readHanRun(line.slice(i, j), mode, tone, {
            lineRaw: line,
            lineOccurrence,
            hanStart: hanOrdinal,
            overrides
          });
          for (const reading of readings) {
            items.push(reading);
            hanOrdinal += 1;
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

    function convertLine(line, mode, tone, lineOccurrence, overrides) {
      const parsed = parseLine(line, mode, tone, lineOccurrence || 0, overrides);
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
      const overrides = opts.overrides && typeof opts.overrides === 'object' ? opts.overrides : null;
      const lineOccurrences = new Map();
      const lines = normalized.split('\n').map((line) => {
        const occurrence = lineOccurrences.get(line) || 0;
        lineOccurrences.set(line, occurrence + 1);
        return convertLine(line, mode, tone, occurrence, overrides);
      });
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
