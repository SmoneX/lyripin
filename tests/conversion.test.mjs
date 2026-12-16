import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const require = createRequire(import.meta.url);
const { pinyin } = require(path.join(root, 'ui/vendor/pinyin-pro.js'));
const core = require(path.join(root, 'ui/core.js'));
const ToJyutping = (await import(pathToFileURL(path.join(root, 'ui/vendor/to-jyutping.mjs')).href)).default;

const converter = core.createConverter({
  mandarin: (run, tone) => pinyin(run, {
    toneType: tone === 'number' ? 'num' : 'symbol',
    type: 'array'
  }),
  cantonese: (run) => ToJyutping.getJyutpingList(run)
});

const richConverter = core.createConverter({
  mandarin: (run, tone) => pinyin(run, {
    toneType: tone === 'number' ? 'num' : 'symbol',
    type: 'array'
  }),
  cantonese: (run) => ToJyutping.getJyutpingList(run),
  mandarinCandidates: (char, tone) => pinyin(char, {
    multiple: true,
    toneType: tone === 'number' ? 'num' : 'symbol',
    type: 'array'
  }),
  cantoneseCandidates: (run) => ToJyutping.getJyutpingCandidates(run)
});

const zh = (text, tone = 'symbol') => converter.convert(text, { mode: 'mandarin', tone });
const yue = (text, tone = 'symbol') => converter.convert(text, { mode: 'cantonese', tone });

test('Mandarin uses tone marks and resolves polyphones from context', () => {
  const result = zh('银行门口行走\n重庆的银行行长\n长大了，还有音乐');
  assert.equal(
    result.pinyinText,
    'yín háng mén kǒu xíng zǒu\nchóng qìng de yín háng háng zhǎng\nzhǎng dà le， hái yǒu yīn yuè'
  );
  assert.deepEqual(result.stats, { han: 20, converted: 20, unrecognized: 0, tags: 0 });
});

test('Mandarin number-tone mode keeps tone numbers', () => {
  const result = zh('你好，世界！', 'number');
  assert.equal(result.pinyinText, 'ni3 hao3， shi4 jie4！');
});

test('Mandarin keeps punctuation, Latin text and digits untouched', () => {
  assert.equal(zh('你好，世界！').pinyinText, 'nǐ hǎo， shì jiè！');
  assert.equal(zh('你好，世界！', 'number').pinyinText, 'ni3 hao3， shi4 jie4！');
  assert.equal(zh('Hello 世界 2026').pinyinText, 'Hello shì jiè 2026');
  assert.equal(zh('我爱你baby').pinyinText, 'wǒ ài nǐ baby');
  assert.equal(zh('我爱你baby', 'number').pinyinText, 'wo3 ai4 ni3 baby');
  assert.equal(zh('「你好」').pinyinText, '「nǐ hǎo」');
  assert.equal(zh('你好/世界').pinyinText, 'nǐ hǎo/shì jiè');
});

test('Cantonese uses Jyutping tone marks by default', () => {
  assert.equal(yue('你好，世界！').pinyinText, 'něi hóu， sai gaai！');
  assert.equal(yue('银行门口行走').pinyinText, 'ngàn hòng mùn háu hàng záu');
  assert.equal(yue('我哋一齐去食饭啦').pinyinText, 'ngǒ dêi jāt cài heoi sîk fâan lāa');
  assert.equal(yue('Hello 世界 2026').pinyinText, 'Hello sai gaai 2026');
});

test('Cantonese number-tone mode keeps standard Jyutping numbers', () => {
  assert.equal(yue('你好，世界！', 'number').pinyinText, 'nei5 hou2， sai3 gaai3！');
  assert.equal(yue('我哋一齐去食饭啦', 'number').pinyinText, 'ngo5 dei6 jat1 cai4 heoi3 sik6 faan6 laa1');
});

test('Jyutping tone numbers map to the documented six tone marks', () => {
  assert.equal(core.jyutpingToToneMarks('si1 si2 si3 si4 si5 si6'), 'sī sí si sì sǐ sî');
  assert.equal(core.jyutpingToToneMarks('hoeng1 hoeng5 zyu6 jyut6 ceoi1'), 'hōeng hǒeng zyû jyût cēoi');
  assert.equal(core.jyutpingToToneMarks('m4 ng5 jat1'), 'm̀ ňg jāt');
  assert.equal(core.jyutpingToToneMarks('cin1 ngaa5'), 'cīn ngǎa');
});

test('standalone structure cues are preserved in every output', () => {
  const input = '主歌\n晚风把城市的灯轻轻吹亮\n副歌：\n如果明天我们各自远航\n[Verse 1]\nWe are young\n（桥段）：\n时间像河流过我们身旁\n【尾奏】\n啦 啦 啦';
  const result = zh(input);
  const lines = result.pinyinText.split('\n');
  assert.equal(lines[0], '主歌');
  assert.equal(lines[2], '副歌：');
  assert.equal(lines[4], '[Verse 1]');
  assert.equal(lines[5], 'We are young');
  assert.equal(lines[6], '（桥段）：');
  assert.equal(lines[8], '【尾奏】');
  assert.equal(lines[9], 'lā lā lā');

  assert.equal(result.lines[0].isTagOnly, true);
  assert.equal(result.lines[0].tags, 1);
  assert.equal(result.lines[2].isTagOnly, true);
  assert.equal(result.lines[4].isTagOnly, true);
  assert.equal(result.lines[6].isTagOnly, true);
  assert.equal(result.lines[8].isTagOnly, true);
  assert.equal(result.lines[1].isTagOnly, false);
});

test('pair format shows each character followed by its numbered pinyin', () => {
  const result = zh('主歌\n你好\n[副歌] 世界\n[Chorus]', 'number');
  assert.equal(result.pairText, [
    '主歌',
    '你：ni3 好：hao3',
    '[副歌] 世：shi4 界：jie4',
    '[Chorus]'
  ].join('\n'));
  assert.equal(result.pinyinText, ['主歌', 'ni3 hao3', '[副歌] shi4 jie4', '[Chorus]'].join('\n'));
  assert.equal(result.lyricText, '主歌\n你好\n[副歌] 世界\n[Chorus]');
  assert.equal(result.lines[1].pairLine, '你：ni3 好：hao3');
});

test('pair format follows the selected tone style and resolves polyphones', () => {
  assert.equal(zh('厂长', 'number').pairText, '厂：chang3 长：zhang3');
  assert.equal(zh('厂长 长厂\n长大', 'number').pairText, '厂：chang3 长：zhang3 长：chang2 厂：chang3\n长：zhang3 大：da4');
  assert.equal(zh('厂长', 'symbol').pairText, '厂：chǎng 长：zhǎng');
  assert.equal(zh('长', 'number').pairText, '长：chang2');
  assert.equal(yue('我哋一齐去食饭啦', 'number').pairText, '我：ngo5 哋：dei6 一：jat1 齐：cai4 去：heoi3 食：sik6 饭：faan6 啦：laa1');
  assert.equal(yue('你好', 'symbol').pairText, '你：něi 好：hóu');
});

test('Cantonese marks polyphones and exposes candidate readings', () => {
  const result = richConverter.convert('银行行长\n音乐', { mode: 'cantonese', tone: 'number' });
  const bankItems = result.lines[0].items.filter((item) => item.type === 'han');
  assert.equal(bankItems[1].text, '行');
  assert.equal(bankItems[1].pinyin, 'hong4');
  assert.equal(bankItems[1].defaultRaw, 'hong4');
  assert.equal(bankItems[1].polyphonic, true);
  assert.equal(bankItems[1].overridden, false);
  assert.ok(bankItems[1].candidates.length > 1);
  assert.deepEqual(bankItems[1].candidates.find((c) => c.raw === 'hong4'), { raw: 'hong4', pinyin: 'hong4' });
  assert.ok(bankItems[1].candidates.some((c) => c.raw === 'hang4' && c.pinyin === 'hang4'));

  const musicItems = result.lines[1].items.filter((item) => item.type === 'han');
  assert.equal(musicItems[0].polyphonic, false);
  assert.equal(musicItems[1].text, '乐');
  assert.equal(musicItems[1].pinyin, 'ngok6');
  assert.ok(musicItems[1].candidates.some((c) => c.raw === 'ngok6'));
  assert.ok(musicItems[1].candidates.some((c) => c.raw === 'lok6'));
});

test('Cantonese reading override updates both outputs and follows tone style', () => {
  const base = richConverter.convert('银行行长', { mode: 'cantonese', tone: 'number' });
  const items = base.lines[0].items.filter((item) => item.type === 'han');
  const overrides = { [items[1].key]: 'hang4' };

  const changed = richConverter.convert('银行行长', { mode: 'cantonese', tone: 'number', overrides });
  assert.equal(changed.pairText, '银：ngan4 行：hang4 行：haang4 长：coeng4');
  assert.equal(changed.pinyinText, 'ngan4 hang4 haang4 coeng4');
  const changedItem = changed.lines[0].items.filter((item) => item.type === 'han')[1];
  assert.equal(changedItem.raw, 'hang4');
  assert.equal(changedItem.defaultRaw, 'hong4');
  assert.equal(changedItem.overridden, true);

  const symbol = richConverter.convert('银行行长', { mode: 'cantonese', tone: 'symbol', overrides });
  assert.equal(symbol.pairText, '银：ngàn 行：hàng 行：hàang 长：còeng');
  assert.equal(symbol.pinyinText, 'ngàn hàng hàang còeng');

  const ignored = richConverter.convert('银行行长', {
    mode: 'cantonese',
    tone: 'number',
    overrides: { [items[1].key]: 'not-a-reading' }
  });
  assert.equal(ignored.pairText, base.pairText);

  const duplicate = richConverter.convert('银行\n银行', { mode: 'cantonese', tone: 'number' });
  const duplicateHang = duplicate.lines.map((line) => line.items.filter((item) => item.type === 'han')[1]);
  assert.notEqual(duplicateHang[0].key, duplicateHang[1].key);
  const duplicateChanged = richConverter.convert('银行\n银行', {
    mode: 'cantonese',
    tone: 'number',
    overrides: { [duplicateHang[0].key]: 'hang4' }
  });
  assert.equal(duplicateChanged.pairText, '银：ngan4 行：hang4\n银：ngan4 行：hong4');
});

test('Mandarin polyphone candidates and overrides are per occurrence', () => {
  const base = richConverter.convert('银行行长\n银行', { mode: 'mandarin', tone: 'number' });
  const items = base.lines[0].items.filter((item) => item.type === 'han');
  const hang = items[1];
  assert.equal(hang.text, '行');
  assert.equal(hang.pinyin, 'hang2');
  assert.equal(hang.polyphonic, true);
  assert.ok(hang.candidates.some((c) => c.raw === 'xing2' && c.pinyin === 'xing2'));
  assert.ok(hang.candidates.some((c) => c.raw === 'hang2' && c.pinyin === 'hang2'));

  const overrides = { [hang.key]: 'xing2' };
  const number = richConverter.convert('银行行长\n银行', { mode: 'mandarin', tone: 'number', overrides });
  assert.equal(number.pairText, '银：yin2 行：xing2 行：hang2 长：zhang3\n银：yin2 行：hang2');
  assert.equal(number.pinyinText, 'yin2 xing2 hang2 zhang3\nyin2 hang2');
  const overridden = number.lines[0].items.filter((item) => item.type === 'han')[1];
  assert.equal(overridden.overridden, true);
  assert.equal(overridden.defaultRaw, 'hang2');

  const symbol = richConverter.convert('银行行长\n银行', { mode: 'mandarin', tone: 'symbol', overrides });
  assert.equal(symbol.pairText, '银：yín 行：xíng 行：háng 长：zhǎng\n银：yín 行：háng');
  assert.equal(symbol.pinyinText, 'yín xíng háng zhǎng\nyín háng');

  const ignored = richConverter.convert('银行行长\n银行', {
    mode: 'mandarin',
    tone: 'number',
    overrides: { [hang.key]: 'not-a-reading' }
  });
  assert.equal(ignored.pairText, base.pairText);
});

test('choosing the default reading confirms a polyphone without changing output', () => {
  const cantBase = richConverter.convert('银行行长', { mode: 'cantonese', tone: 'number' });
  const cantItem = cantBase.lines[0].items.filter((item) => item.type === 'han')[1];
  assert.equal(cantItem.polyphonic, true);
  assert.equal(cantItem.chosen, false);
  const cantChosen = richConverter.convert('银行行长', {
    mode: 'cantonese',
    tone: 'number',
    overrides: { [cantItem.key]: cantItem.defaultRaw }
  });
  const cantAfter = cantChosen.lines[0].items.filter((item) => item.type === 'han')[1];
  assert.equal(cantAfter.pinyin, 'hong4');
  assert.equal(cantAfter.raw, 'hong4');
  assert.equal(cantAfter.chosen, true);
  assert.equal(cantAfter.overridden, false);
  assert.equal(cantChosen.pairText, cantBase.pairText);

  const mandBase = richConverter.convert('银行', { mode: 'mandarin', tone: 'number' });
  const mandItem = mandBase.lines[0].items.filter((item) => item.type === 'han')[1];
  const mandChosen = richConverter.convert('银行', {
    mode: 'mandarin',
    tone: 'number',
    overrides: { [mandItem.key]: mandItem.defaultRaw }
  });
  const mandAfter = mandChosen.lines[0].items.filter((item) => item.type === 'han')[1];
  assert.equal(mandAfter.pinyin, 'hang2');
  assert.equal(mandAfter.raw, 'hang2');
  assert.equal(mandAfter.chosen, true);
  assert.equal(mandAfter.overridden, false);
  assert.equal(mandChosen.pairText, mandBase.pairText);
});

test('pair format keeps punctuation, Latin text, cues and unknown characters readable', () => {
  assert.equal(zh('你好，世界！', 'number').pairText, '你：ni3 好：hao3， 世：shi4 界：jie4！');
  assert.equal(zh('「你好」', 'number').pairText, '「你：ni3 好：hao3」');
  assert.equal(zh('我爱你baby', 'number').pairText, '我：wo3 爱：ai4 你：ni3 baby');
  assert.equal(zh('Hello 世界 2026', 'number').pairText, 'Hello 世：shi4 界：jie4 2026');
  assert.equal(zh('[副歌] 我爱你', 'number').pairText, '[副歌] 我：wo3 爱：ai4 你：ni3');
  assert.equal(zh('副歌：爱你', 'number').pairText, '副歌： 爱：ai4 你：ni3');
  assert.equal(zh('你好𠮷〇', 'number').pairText, '你：ni3 好：hao3 𠮷：? 〇：ling2');
});

test('inline bracket cues are preserved while surrounding lyrics convert', () => {
  const result = zh('[副歌] 我爱你\n我（[间奏]）你\n爱你[尾奏]');
  assert.equal(result.pinyinText, [
    '[副歌] wǒ ài nǐ',
    'wǒ（[间奏]）nǐ',
    'ài nǐ [尾奏]'
  ].join('\n'));
  assert.equal(result.stats.tags, 3);
});

test('prefix cues with Chinese or English colons are protected', () => {
  const result = zh('副歌：如果明天我们各自远航\n副歌1：爱你\nChorus: 爱你\nchorus 2：爱你');
  assert.equal(result.pinyinText, [
    '副歌：rú guǒ míng tiān wǒ men gè zì yuǎn háng',
    '副歌1：ài nǐ',
    'Chorus: ài nǐ',
    'chorus 2：ài nǐ'
  ].join('\n'));
  assert.equal(result.stats.tags, 4);
  assert.equal(result.stats.han, 16);
});

test('structure words inside ordinary lyric lines are still converted', () => {
  const result = zh('主歌里藏着我的秘密\n故事的开头\n开头\n副歌前的雨\n尾声');
  assert.equal(result.pinyinText, [
    'zhǔ gē lǐ cáng zhe wǒ de mì mì',
    'gù shì de kāi tóu',
    '开头',
    'fù gē qián de yǔ',
    '尾声'
  ].join('\n'));
  assert.equal(result.lines[0].isTagOnly, false);
  assert.equal(result.lines[2].isTagOnly, true);
  assert.equal(result.lines[4].isTagOnly, true);
});

test('numbered and wrapped cues without brackets are recognised', () => {
  const cases = ['主歌 1', '主歌2', '主歌A', '副歌 十二', '（预副歌）', '(桥段)', '〔间奏〕', 'Verse 2', 'verse a', 'PRE-CHORUS', 'Post-Chorus 1', 'Bridge:'];
  for (const cue of cases) {
    const result = zh(`${cue}\n你好`);
    assert.equal(result.lines[0].isTagOnly, true, `expected cue: ${cue}`);
    assert.equal(result.lines[0].pinyinLine, cue);
    assert.equal(result.lines[0].tags, 1);
    assert.equal(result.pinyinText.split('\n')[0], cue);
  }
});

test('ordinary English words that merely start with a cue are not tags', () => {
  const result = zh('Chorus line\nIntrospection\nVerse of us');
  assert.equal(result.lines[0].isTagOnly, false);
  assert.equal(result.lines[1].isTagOnly, false);
  assert.equal(result.lines[2].isTagOnly, false);
});

test('arbitrary bracket cues are preserved verbatim', () => {
  const result = zh('[主歌]\n[Chorus: whisper]\n[乐器: 钢琴] 你好');
  assert.equal(result.lines[0].isTagOnly, true);
  assert.equal(result.lines[1].isTagOnly, true);
  assert.equal(result.pinyinText, '[主歌]\n[Chorus: whisper]\n[乐器: 钢琴] nǐ hǎo');
});

test('empty lines, trailing newlines and CRLF survive round trips', () => {
  const result = zh('主歌\r\n\r\n你好\r\n');
  assert.equal(result.lyricText, '主歌\n\n你好\n');
  assert.equal(result.pinyinText, '主歌\n\nnǐ hǎo\n');
  assert.equal(result.pairText, '主歌\n\n你：nǐ 好：hǎo\n');
  assert.equal(result.lines.length, 4);
  assert.equal(result.lines[1].blank, true);
  assert.equal(result.lines[3].blank, true);
});

test('unrecognised Han characters are preserved and counted', () => {
  const result = zh('你好𠮷〇');
  assert.equal(result.pinyinText, 'nǐ hǎo 𠮷 líng');
  assert.equal(result.pairText, '你：nǐ 好：hǎo 𠮷：? 〇：líng');
  assert.equal(result.stats.han, 4);
  assert.equal(result.stats.converted, 3);
  assert.equal(result.stats.unrecognized, 1);
  const rare = result.lines[0].items.find((item) => item.text === '𠮷');
  assert.equal(rare.pinyin, null);
});

test('empty input produces empty output with zeroed stats', () => {
  const result = yue('');
  assert.equal(result.pinyinText, '');
  assert.equal(result.pairText, '');
  assert.equal(result.lyricText, '');
  assert.deepEqual(result.stats, { han: 0, converted: 0, unrecognized: 0, tags: 0 });
});

test('Cantonese sample lyrics convert completely', () => {
  const sample = [
    '主歌',
    '晚风吹过海边的小街',
    '我哋将心事写低',
    '月光照住你嘅轮廓',
    '像一首未唱完嘅歌',
    '',
    '副歌：',
    '如果听日分别要走',
    '请你记住今晚嘅温柔',
    '无论世界点样变改',
    '我都陪你唱到最后',
    '',
    '[桥段]',
    '时间慢慢流过你我身边',
    '将每句心声都唱得更响',
    '',
    '尾奏',
    '啦 啦 啦 啦'
  ].join('\n');
  const result = yue(sample);
  assert.equal(result.stats.unrecognized, 0);
  assert.equal(result.stats.converted, result.stats.han);
  assert.equal(result.stats.tags, 4);
  assert.equal(result.lines[0].pinyinLine, '主歌');
  assert.equal(result.lines[6].pinyinLine, '副歌：');
  assert.equal(result.lines[12].pinyinLine, '[桥段]');
  assert.equal(result.lines[16].pinyinLine, '尾奏');
});

test('Mandarin sample lyrics convert completely', () => {
  const sample = [
    '主歌',
    '晚风把城市的灯轻轻吹亮',
    '我把没说完的话写进月光',
    '心跳跟着旧吉他的节奏摇晃',
    '',
    '副歌：',
    '如果明天我们各自远航',
    '请记得这一刻并肩的滚烫',
    '把未唱完的梦唱到天亮',
    '',
    '[桥段]',
    '时间像河流过我们身旁',
    '每一句心声都值得被听见',
    '',
    '尾奏',
    '啦 啦 啦 啦'
  ].join('\n');
  const result = zh(sample);
  assert.equal(result.stats.unrecognized, 0);
  assert.equal(result.stats.han, result.stats.converted);
  assert.equal(result.stats.tags, 4);
  assert.equal(result.pinyinText.split('\n')[1], 'wǎn fēng bǎ chéng shì de dēng qīng qīng chuī liàng');
});
