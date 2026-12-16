import ToJyutping from './vendor/to-jyutping.mjs';

const core = window.LyripinCore;
const pinyinPro = window.pinyinPro;

const SAMPLES = {
  mandarin: `主歌
晚风把城市的灯轻轻吹亮
我把没说完的话写进月光
心跳跟着旧吉他的节奏摇晃

副歌：
如果明天我们各自远航
请记得这一刻并肩的滚烫
把未唱完的梦唱到天亮

[桥段]
时间像河流过我们身旁
每一句心声都值得被听见

尾奏
啦 啦 啦 啦`,
  cantonese: `主歌
晚风吹过海边的小街
我哋将心事写低
月光照住你嘅轮廓
像一首未唱完嘅歌

副歌：
如果听日分别要走
请你记住今晚嘅温柔
无论世界点样变改
我都陪你唱到最后

[桥段]
时间慢慢流过你我身边
将每句心声都唱得更响

尾奏
啦 啦 啦 啦`
};

const I18N = {
  zh: {
    'doc.title': 'Lyripin · 歌词拼音工作台',
    'brand.tagline': '离线歌词拼音工作台',
    'lang.aria': '界面语言',
    'lang.zhTitle': '切换到中文界面',
    'lang.enTitle': '切换到英文界面',
    'privacy.title': '转换与词典全部内置，本应用不会发起任何网络请求',
    'privacy.pill': '本地离线',
    'import.title': '导入 TXT 歌词文件（Ctrl+O）',
    'import.btn': '导入 TXT',
    'export.title': '选择格式并导出 TXT',
    'export.btn': '导出 TXT',
    'export.menuAria': '导出格式',
    'export.caption': '选择导出内容',
    'export.lyrics': '仅歌词',
    'export.lyricsDesc': '原始歌词与提示词，原样导出',
    'export.pair': '歌词 + 拼音',
    'export.pairDesc': '每个汉字后跟冒号与带调拼音',
    'export.pinyin': '纯拼音',
    'export.pinyinDesc': '直接粘贴到 AI 音乐工具',
    'export.dialogTitle': '导出 TXT',
    'exportSuffix.lyrics': '歌词',
    'exportSuffix.pair': '歌词拼音',
    'exportSuffix.pinyin': '拼音',
    'toolbar.aria': '转换设置',
    'dialect.label': '语言',
    'dialect.mandarin': '国语',
    'dialect.cantonese': '粤语',
    'dialect.mandarinTitle': '国语：普通话拼音，按词组判断多音字',
    'dialect.cantoneseTitle': '粤语：粤拼 Jyutping，按粤语词典分词',
    'tone.label': '声调',
    'tone.symbol': '符号',
    'tone.number': '数字',
    'tone.symbolTitle': '声调符号：nǐ hǎo / cháng',
    'tone.numberTitle': '数字声调：ni3 hao3 / chang2',
    'toneName.symbol': '声调符号',
    'toneName.number': '数字声调',
    'realtime.title': '开启后，输入歌词时自动更新拼音；关闭后手动生成',
    'realtime.label': '实时生成',
    'convert.btn': '生成拼音',
    'convert.title': '立即生成拼音（Ctrl+Enter）',
    'pinyin.meta': '{dialect} · {tone}',
    'input.aria': '歌词输入',
    'input.title': '歌词输入',
    'input.metaDefault': '输入或粘贴中文歌词',
    'input.metaImported': '已导入 · {name}',
    'input.clearTitle': '清空歌词',
    'input.placeholder': '输入或粘贴歌词……\n\n[主歌]、[副歌]、Verse 等提示词会原样保留。',
    'input.footHint': 'Ctrl + Enter 立即生成',
    'input.count': '{lines} {linesLabel} · {chars} {charsLabel}',
    'input.linesOne': '行',
    'input.linesMany': '行',
    'input.charsOne': '字符',
    'input.charsMany': '字符',
    'pair.aria': '歌词与拼音对照',
    'pair.title': '歌词 + 拼音',
    'pair.subtitle': '逐字对照 · 提示词保留',
    'pair.copyTitle': '复制逐字对照结果（汉字：拼音）',
    'pair.emptyTitle': '每个汉字都带上拼音',
    'pair.emptyText': '输入歌词后，逐字显示为「汉字：拼音」，<br>结构提示词保持原样。',
    'pair.footLeft': '逐字对照',
    'pair.footRight': '红色注音为多音字 · 点击切换读音',
    'poly.title': '选择读音',
    'poly.subtitle': '多音字 · {n} 个读音',
    'poly.tokenTitle': '多音字 · 点击切换读音',
    'poly.tokenAria': '{char}：{reading}，多音字，点击切换读音',
    'poly.default': '默认',
    'poly.reset': '恢复默认读音',
    'poly.listAria': '「{char}」的读音',
    'poly.pickerAria': '选择「{char}」的读音',
    'copy.label': '复制',
    'copy.copied': '已复制',
    'sample.mandarin': '载入国语示例',
    'sample.cantonese': '载入粤语示例',
    'pinyin.aria': '纯拼音结果',
    'pinyin.title': '纯拼音',
    'pinyin.copyTitle': '复制纯拼音，可直接用于 AI 音乐生成',
    'pinyin.emptyTitle': '复制即可开唱',
    'pinyin.emptyText': '纯拼音会出现在这里，<br>直接粘贴到 AI 音乐工具中。',
    'pinyin.footLeft': '纯拼音输出',
    'pinyin.footRight': '提示词原样保留',
    'status.privacy': '文本不会离开这台设备',
    'status.engine': '词典内置 · 完全离线',
    'status.waiting': '等待输入',
    'status.busy': '正在生成…',
    'status.dirty': '内容已修改 · 点击“生成拼音”更新',
    'status.live': '实时同步',
    'status.generated': '已生成',
    'status.elapsed': '{label} · {ms} ms',
    'stats.hanOne': '汉字',
    'stats.hanMany': '汉字',
    'stats.tagOne': '提示词',
    'stats.tagMany': '提示词',
    'stats.unknown': '{n} 待确认',
    'stats.unknownTitle': '这些字未被词典识别，对照结果中记为 ?，纯拼音结果中保留原字',
    'stats.stale': '待更新',
    'toast.nothingCopy': '还没有可复制的内容',
    'toast.copyDirty': '内容已修改，请先点击“生成拼音”再复制',
    'toast.polyDirty': '歌词已修改，请先点击“生成拼音”再选择读音',
    'toast.copyFail': '复制失败，请手动选择文本后复制',
    'toast.copiedPair': '已复制逐字对照',
    'toast.copiedPinyin': '已复制纯拼音',
    'toast.cleared': '已清空歌词',
    'toast.undo': '撤销',
    'toast.undoConflict': '输入框里已有新内容，无法撤销',
    'toast.tooLarge': 'TXT 文件过大（上限 2 MB）',
    'toast.imported': '已导入 {name}',
    'toast.importFailed': '导入失败：{detail}',
    'toast.unreadable': '无法读取文件',
    'toast.nothingExport': '还没有可导出的内容',
    'toast.exportDirty': '内容已修改，请先点击“生成拼音”再导出',
    'toast.exported': '已导出：{name}',
    'toast.exportFailed': '导出失败：{detail}',
    'toast.unknownError': '未知错误',
    'toast.downloaded': '已下载 {name}',
    'toast.initFailed': '初始化失败：{detail}'
  },
  en: {
    'doc.title': 'Lyripin · Lyric-to-Pinyin Workspace',
    'brand.tagline': 'Offline lyric-to-pinyin workspace',
    'lang.aria': 'Interface language',
    'lang.zhTitle': 'Switch to Chinese',
    'lang.enTitle': 'Switch to English',
    'privacy.title': 'Conversion and dictionaries are built in; the app never makes network requests.',
    'privacy.pill': 'Offline',
    'import.title': 'Import a TXT lyric file (Ctrl+O)',
    'import.btn': 'Import TXT',
    'export.title': 'Choose a format and export TXT',
    'export.btn': 'Export TXT',
    'export.menuAria': 'Export format',
    'export.caption': 'Choose what to export',
    'export.lyrics': 'Lyrics only',
    'export.lyricsDesc': 'Original lyrics and section tags, as written',
    'export.pair': 'Lyrics + Pinyin',
    'export.pairDesc': 'Every character followed by its toned pinyin',
    'export.pinyin': 'Pinyin only',
    'export.pinyinDesc': 'Ready to paste into AI music tools',
    'export.dialogTitle': 'Export TXT',
    'exportSuffix.lyrics': 'lyrics',
    'exportSuffix.pair': 'lyrics-pinyin',
    'exportSuffix.pinyin': 'pinyin',
    'toolbar.aria': 'Conversion settings',
    'dialect.label': 'Language',
    'dialect.mandarin': 'Mandarin',
    'dialect.cantonese': 'Cantonese',
    'dialect.mandarinTitle': 'Mandarin: Standard Chinese pinyin with phrase-aware polyphones',
    'dialect.cantoneseTitle': 'Cantonese: Jyutping with a Cantonese phrase dictionary',
    'tone.label': 'Tone',
    'tone.symbol': 'Marks',
    'tone.number': 'Numbers',
    'tone.symbolTitle': 'Tone marks: nǐ hǎo / cháng',
    'tone.numberTitle': 'Tone numbers: ni3 hao3 / chang2',
    'toneName.symbol': 'Tone marks',
    'toneName.number': 'Tone numbers',
    'realtime.title': 'Update pinyin automatically while typing; turn off to convert manually',
    'realtime.label': 'Live convert',
    'convert.btn': 'Convert',
    'convert.title': 'Convert now (Ctrl+Enter)',
    'pinyin.meta': '{dialect} · {tone}',
    'input.aria': 'Lyrics input',
    'input.title': 'Lyrics',
    'input.metaDefault': 'Type or paste Chinese lyrics',
    'input.metaImported': 'Imported · {name}',
    'input.clearTitle': 'Clear lyrics',
    'input.placeholder': 'Type or paste lyrics here…\n\nTags like [Verse], [Chorus], or 主歌 are preserved as written.',
    'input.footHint': 'Ctrl + Enter to convert',
    'input.count': '{lines} {linesLabel} · {chars} {charsLabel}',
    'input.linesOne': 'line',
    'input.linesMany': 'lines',
    'input.charsOne': 'char',
    'input.charsMany': 'chars',
    'pair.aria': 'Lyrics and pinyin pairs',
    'pair.title': 'Lyrics + Pinyin',
    'pair.subtitle': 'Character + pinyin · tags preserved',
    'pair.copyTitle': 'Copy character:pinyin pairs',
    'pair.emptyTitle': 'Pinyin beside every character',
    'pair.emptyText': 'Every character is followed by its toned pinyin,<br>while section tags stay untouched.',
    'pair.footLeft': 'Character + pinyin',
    'pair.footRight': 'Red readings are polyphones — click to choose',
    'poly.title': 'Choose reading',
    'poly.subtitle': 'Polyphone · {n} readings',
    'poly.tokenTitle': 'Polyphone · click to choose reading',
    'poly.tokenAria': '{char}: {reading}, polyphone, click to choose reading',
    'poly.default': 'Default',
    'poly.reset': 'Reset to default reading',
    'poly.listAria': 'Readings for “{char}”',
    'poly.pickerAria': 'Choose a reading for “{char}”',
    'copy.label': 'Copy',
    'copy.copied': 'Copied',
    'sample.mandarin': 'Load Mandarin sample',
    'sample.cantonese': 'Load Cantonese sample',
    'pinyin.aria': 'Pinyin-only output',
    'pinyin.title': 'Pinyin Only',
    'pinyin.copyTitle': 'Copy pinyin only, ready for AI music generation',
    'pinyin.emptyTitle': 'Copy and start singing',
    'pinyin.emptyText': 'Pinyin-only lyrics appear here,<br>ready to paste into your AI music tool.',
    'pinyin.footLeft': 'Pinyin-only output',
    'pinyin.footRight': 'Tags preserved',
    'status.privacy': 'Text never leaves this device',
    'status.engine': 'Built-in dictionaries · Fully offline',
    'status.waiting': 'Waiting for lyrics',
    'status.busy': 'Converting…',
    'status.dirty': 'Edited · click “Convert” to update',
    'status.live': 'Live',
    'status.generated': 'Generated',
    'status.elapsed': '{label} · {ms} ms',
    'stats.hanOne': 'char',
    'stats.hanMany': 'chars',
    'stats.tagOne': 'tag',
    'stats.tagMany': 'tags',
    'stats.unknown': '{n} unknown',
    'stats.unknownTitle': 'Not found in the dictionary; shown as ? in pairs and kept as-is in pinyin-only output',
    'stats.stale': 'stale',
    'toast.nothingCopy': 'Nothing to copy yet',
    'toast.copyDirty': 'Lyrics changed — convert again before copying',
    'toast.polyDirty': 'Lyrics changed — convert again before choosing a reading',
    'toast.copyFail': 'Copy failed — select the text and copy manually',
    'toast.copiedPair': 'Copied character:pinyin pairs',
    'toast.copiedPinyin': 'Copied pinyin only',
    'toast.cleared': 'Lyrics cleared',
    'toast.undo': 'Undo',
    'toast.undoConflict': 'Can’t undo — the editor already has new text',
    'toast.tooLarge': 'TXT file is too large (2 MB max)',
    'toast.imported': 'Imported {name}',
    'toast.importFailed': 'Import failed: {detail}',
    'toast.unreadable': 'Could not read the file',
    'toast.nothingExport': 'Nothing to export yet',
    'toast.exportDirty': 'Lyrics changed — convert again before exporting',
    'toast.exported': 'Exported {name}',
    'toast.exportFailed': 'Export failed: {detail}',
    'toast.unknownError': 'Unknown error',
    'toast.downloaded': 'Downloaded {name}',
    'toast.initFailed': 'Initialization failed: {detail}'
  }
};

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
const TAG_SPLIT_RE = /(\[[^\]\n]+\]|【[^】\n]+】)/g;
const TAG_PART_RE = /^(?:\[[^\]\n]+\]|【[^】\n]+】)$/;
const PAIR_TOKEN_RE = /(?:\p{Script=Han}：(?:[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\u0300-\u036F]+|\?)|\[[^\]\n]+\]|【[^】\n]+】)/gu;
const LANG_STORAGE_KEY = 'lyripin.lang';

const TOAST_ICONS = {
  ok: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><path d="M12 7v6"/><path d="M12 16.6v.1"/></svg>',
  warn: '<svg viewBox="0 0 24 24"><path d="M12 7v6"/><path d="M12 16.6v.1"/></svg>',
  error: '<svg viewBox="0 0 24 24"><path d="m7 7 10 10"/><path d="m17 7-10 10"/></svg>'
};

const state = {
  lang: 'zh',
  mode: 'mandarin',
  tone: 'number',
  realtime: true,
  dirty: false,
  pending: false,
  importedName: '',
  result: null,
  lastElapsed: 0,
  timer: 0,
  overrides: { mandarin: {}, cantonese: {} }
};

const els = {};
let converter = null;
let lastCleared = null;
let polyPicker = null;

function t(key, vars) {
  const table = I18N[state.lang] || I18N.zh;
  let template = table[key];
  if (template == null) template = I18N.zh[key];
  if (template == null) return key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => (vars[name] == null ? match : String(vars[name])));
}

function loadStoredLang() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch (error) {
    // Storage may be unavailable; fall back to the Chinese default.
  }
  return 'zh';
}

function persistLang() {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, state.lang);
  } catch (error) {
    // Persisting the preference is optional.
  }
}

function syncWindowTitle() {
  const tauri = window.__TAURI__ && window.__TAURI__.core ? window.__TAURI__.core : null;
  if (!tauri || typeof tauri.invoke !== 'function') return;
  try {
    const pending = tauri.invoke('set_window_title', { title: t('doc.title') });
    if (pending && typeof pending.catch === 'function') pending.catch(() => {});
  } catch (error) {
    // Keep the title configured in tauri.conf.json when the command is unavailable.
  }
}

function cacheElements() {
  const ids = [
    'lyricsInput', 'inputMeta', 'inputFoot', 'clearBtn', 'fileInput',
    'dialectSeg', 'toneSeg', 'langSeg', 'realtimeToggle', 'convertBtn', 'stats',
    'pairContent', 'pinyinContent', 'pairEmpty', 'pinyinEmpty',
    'copyPairBtn', 'copyPinyinBtn', 'loadSampleBtn', 'pinyinMeta',
    'importBtn', 'exportBtn', 'exportMenu', 'exportWrap',
    'statusDot', 'statusText', 'toasts'
  ];
  for (const id of ids) els[id] = document.getElementById(id);
}

function hasLyrics() {
  return els.lyricsInput.value.trim() !== '';
}

/* ---------- Language ---------- */

function applyLanguage() {
  closePolyPicker();
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  document.title = t('doc.title');

  for (const el of document.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll('[data-i18n-html]')) {
    el.innerHTML = t(el.dataset.i18nHtml);
  }
  for (const el of document.querySelectorAll('[data-i18n-title]')) {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  }
  for (const button of [els.copyPairBtn, els.copyPinyinBtn]) {
    if (!button) continue;
    const label = button.querySelector('.btn-label');
    if (label) label.textContent = t(button.classList.contains('is-copied') ? 'copy.copied' : 'copy.label');
  }

  syncWindowTitle();
  updatePolyTokenLabels();
  refreshAll();
}

function updatePolyTokenLabels() {
  if (!els.pairContent) return;
  for (const token of els.pairContent.querySelectorAll('.pair-token.is-polyphonic')) {
    const charEl = token.querySelector('.pair-char');
    const readingEl = token.querySelector('.pair-pinyin');
    const char = charEl ? charEl.textContent : '';
    const reading = readingEl ? readingEl.textContent : '';
    token.title = t('poly.tokenTitle');
    token.setAttribute('aria-label', t('poly.tokenAria', { char, reading }));
  }
}

function setLanguage(lang) {
  if (lang === state.lang || !I18N[lang]) return;
  state.lang = lang;
  persistLang();
  applyLanguage();
}

/* ---------- Feedback ---------- */

function showToast(message, options = {}) {
  const { type = 'ok', action = null, duration = action ? 5200 : 2600 } = options;
  const container = els.toasts;
  while (container.children.length >= 3) container.firstElementChild.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', type === 'error' || type === 'warn' ? 'alert' : 'status');

  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = TOAST_ICONS[type] || TOAST_ICONS.ok;

  const text = document.createElement('span');
  text.className = 'toast-text';
  text.textContent = message;
  toast.append(icon, text);

  let timer = 0;
  const dismiss = () => {
    window.clearTimeout(timer);
    toast.classList.remove('is-visible');
    toast.classList.add('is-leaving');
    window.setTimeout(() => toast.remove(), 220);
  };

  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toast-action';
    button.textContent = action.label;
    button.addEventListener('click', () => {
      dismiss();
      action.onClick();
    });
    toast.appendChild(button);
  }

  container.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('is-visible')));
  timer = window.setTimeout(dismiss, duration);
}

async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // Fall through to the selection-based fallback below.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.left = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch (error) {
    return false;
  }
}

/* ---------- Rendering ---------- */

function closePolyPicker(options = {}) {
  if (!polyPicker) return;
  const { el, tokenEl } = polyPicker;
  if (tokenEl) tokenEl.setAttribute('aria-expanded', 'false');
  el.remove();
  polyPicker = null;
  if (options.restoreFocus && tokenEl && document.body.contains(tokenEl)) {
    tokenEl.focus({ preventScroll: true });
  }
}

function focusPolyOption(pickerEl, direction) {
  const options = Array.from(pickerEl.querySelectorAll('.poly-option'));
  if (!options.length) return;
  const index = options.indexOf(document.activeElement);
  let next = index;
  if (direction === 'first') next = 0;
  else if (direction === 'last') next = options.length - 1;
  else if (direction === 'next') next = index < 0 ? 0 : (index + 1) % options.length;
  else if (direction === 'prev') next = index < 0 ? options.length - 1 : (index - 1 + options.length) % options.length;
  options[next].focus({ preventScroll: true });
  options[next].scrollIntoView({ block: 'nearest' });
}

function choosePolyReading(item, raw) {
  const map = state.overrides[state.mode];
  if (!map || !item || !item.key) return;
  if (typeof raw === 'string' && raw) map[item.key] = raw;
  else delete map[item.key];
  const focusKey = item.key;
  closePolyPicker();
  runConversion({ preserveScroll: true });
  if (focusKey) {
    const token = Array.from(els.pairContent.querySelectorAll('.pair-token.is-polyphonic'))
      .find((el) => el.dataset.key === focusKey);
    if (token) token.focus({ preventScroll: true });
  }
}

function openPolyPicker(tokenEl, item) {
  closePolyPicker();
  if (!item || !Array.isArray(item.candidates) || item.candidates.length < 2) return;

  const picker = document.createElement('div');
  picker.className = 'poly-picker';
  picker.setAttribute('role', 'dialog');
  picker.setAttribute('aria-label', t('poly.pickerAria', { char: item.text }));

  const head = document.createElement('div');
  head.className = 'poly-head';
  const charEl = document.createElement('span');
  charEl.className = 'poly-char';
  charEl.textContent = item.text;
  const headText = document.createElement('div');
  headText.className = 'poly-head-text';
  const title = document.createElement('strong');
  title.textContent = t('poly.title');
  const subtitle = document.createElement('small');
  subtitle.textContent = t('poly.subtitle', { n: item.candidates.length });
  headText.append(title, subtitle);
  head.append(charEl, headText);

  const list = document.createElement('div');
  list.className = 'poly-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', t('poly.listAria', { char: item.text }));
  const optionButtons = [];
  for (const candidate of item.candidates) {
    const active = candidate.raw === item.raw;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `poly-option${active ? ' is-active' : ''}`;
    button.setAttribute('role', 'option');
    button.setAttribute('aria-selected', String(active));
    button.dataset.raw = candidate.raw;

    const main = document.createElement('span');
    main.className = 'poly-option-main';
    const reading = document.createElement('span');
    reading.className = 'poly-reading';
    reading.textContent = candidate.pinyin;
    main.appendChild(reading);
    if (candidate.raw === item.defaultRaw) {
      const badge = document.createElement('span');
      badge.className = 'poly-default';
      badge.textContent = t('poly.default');
      main.appendChild(badge);
    }

    const check = document.createElement('span');
    check.className = 'poly-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    button.append(main, check);
    button.addEventListener('click', () => choosePolyReading(item, candidate.raw));
    list.appendChild(button);
    optionButtons.push(button);
  }
  picker.append(head, list);
  if (item.overridden) {
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'poly-reset';
    reset.textContent = t('poly.reset');
    reset.addEventListener('click', () => choosePolyReading(item, null));
    picker.appendChild(reset);
  }

  picker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePolyPicker({ restoreFocus: true });
      return;
    }
    if (event.key === 'ArrowDown') { event.preventDefault(); focusPolyOption(picker, 'next'); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); focusPolyOption(picker, 'prev'); }
    else if (event.key === 'Home') { event.preventDefault(); focusPolyOption(picker, 'first'); }
    else if (event.key === 'End') { event.preventDefault(); focusPolyOption(picker, 'last'); }
  });

  document.body.appendChild(picker);
  tokenEl.setAttribute('aria-expanded', 'true');
  polyPicker = { el: picker, tokenEl, item };

  const rect = tokenEl.getBoundingClientRect();
  const gap = 8;
  const pad = 10;
  picker.style.left = '0px';
  picker.style.top = '0px';
  const width = picker.offsetWidth;
  const height = picker.offsetHeight;
  let left = rect.left + rect.width / 2 - width / 2;
  left = Math.min(Math.max(left, pad), Math.max(pad, window.innerWidth - width - pad));
  let top = rect.bottom + gap;
  if (top + height > window.innerHeight - pad) {
    const above = rect.top - height - gap;
    top = above >= pad ? above : Math.max(pad, window.innerHeight - height - pad);
  }
  picker.style.left = `${Math.round(left)}px`;
  picker.style.top = `${Math.round(top)}px`;

  const activeButton = optionButtons.find((button) => button.classList.contains('is-active')) || optionButtons[0];
  if (activeButton) activeButton.focus({ preventScroll: true });
}

function buildPairToken(item, fallbackChar, fallbackReading) {
  const char = item ? item.text : fallbackChar;
  const reading = item ? (item.pinyin == null ? '?' : item.pinyin) : fallbackReading;
  const unknown = reading === '?';
  const polyphonic = Boolean(item && Array.isArray(item.candidates) && item.candidates.length > 1);

  const chosen = Boolean(item && item.chosen);
  const token = document.createElement(polyphonic ? 'button' : 'span');
  token.className = `pair-token${unknown ? ' is-unknown' : ''}${polyphonic ? ' is-polyphonic' : ''}${chosen ? ' is-chosen' : ''}${item && item.overridden ? ' is-overridden' : ''}`;
  if (polyphonic) {
    token.type = 'button';
    token.dataset.key = item.key || '';
    token.setAttribute('aria-haspopup', 'dialog');
    token.setAttribute('aria-expanded', 'false');
    token.title = t('poly.tokenTitle');
    token.setAttribute('aria-label', t('poly.tokenAria', { char, reading }));
    token.addEventListener('click', (event) => {
      event.stopPropagation();
      if (state.dirty) {
        showToast(t('toast.polyDirty'), { type: 'warn' });
        return;
      }
      if (polyPicker && polyPicker.tokenEl === token) {
        closePolyPicker({ restoreFocus: true });
        return;
      }
      openPolyPicker(token, item);
    });
  }

  const charEl = document.createElement('span');
  charEl.className = 'pair-char';
  charEl.textContent = char;

  const colonEl = document.createElement('span');
  colonEl.className = 'pair-colon';
  colonEl.textContent = '：';

  const pinyinEl = document.createElement('span');
  pinyinEl.className = 'pair-pinyin';
  pinyinEl.textContent = reading;

  token.append(charEl, colonEl, pinyinEl);
  return token;
}

function buildPairLine(line) {
  if (line.blank) {
    const blank = document.createElement('div');
    blank.className = 'pair-line pair-blank';
    return blank;
  }

  if (line.isTagOnly) {
    const row = document.createElement('div');
    row.className = 'pair-line cue-row';
    const chip = document.createElement('span');
    chip.className = 'cue-chip';
    chip.textContent = line.raw.trim();
    row.appendChild(chip);
    return row;
  }

  const row = document.createElement('div');
  row.className = 'pair-line';
  const text = line.pairLine || '';
  const hanItems = line.items ? line.items.filter((item) => item.type === 'han') : [];
  let hanIndex = 0;
  let last = 0;

  for (const match of text.matchAll(PAIR_TOKEN_RE)) {
    const start = match.index;
    if (start > last) row.appendChild(document.createTextNode(text.slice(last, start)));
    const token = match[0];

    if (TAG_PART_RE.test(token)) {
      const chip = document.createElement('span');
      chip.className = 'cue-chip';
      chip.textContent = token;
      row.appendChild(chip);
    } else {
      const sep = token.indexOf('：');
      const item = hanItems[hanIndex] || null;
      hanIndex += 1;
      row.appendChild(buildPairToken(item, token.slice(0, sep), token.slice(sep + 1)));
    }
    last = start + token.length;
  }

  if (last < text.length) row.appendChild(document.createTextNode(text.slice(last)));
  return row;
}

function buildPinyinLine(line) {
  const row = document.createElement('div');
  if (line.blank) {
    row.className = 'out-line out-blank';
    return row;
  }
  if (line.isTagOnly) {
    row.className = 'out-line is-cue';
    const tag = document.createElement('span');
    tag.className = 'out-tag out-tag-block';
    tag.textContent = line.raw.trim();
    row.appendChild(tag);
    return row;
  }

  row.className = 'out-line';
  for (const part of line.pinyinLine.split(TAG_SPLIT_RE)) {
    if (!part) continue;
    if (TAG_PART_RE.test(part)) {
      const tag = document.createElement('span');
      tag.className = 'out-tag';
      tag.textContent = part;
      row.appendChild(tag);
    } else {
      row.appendChild(document.createTextNode(part));
    }
  }
  return row;
}

function renderResult(result) {
  closePolyPicker();
  const pairFragment = document.createDocumentFragment();
  const pinyinFragment = document.createDocumentFragment();
  for (const line of result.lines) {
    pairFragment.appendChild(buildPairLine(line));
    pinyinFragment.appendChild(buildPinyinLine(line));
  }
  els.pairContent.replaceChildren(pairFragment);
  els.pinyinContent.replaceChildren(pinyinFragment);
  els.pairContent.hidden = false;
  els.pinyinContent.hidden = false;
  els.pairEmpty.hidden = true;
  els.pinyinEmpty.hidden = true;
}

function renderEmptyState() {
  closePolyPicker();
  els.pairContent.replaceChildren();
  els.pinyinContent.replaceChildren();
  els.pairContent.hidden = true;
  els.pinyinContent.hidden = true;
  els.pairEmpty.hidden = false;
  els.pinyinEmpty.hidden = false;
  els.pairContent.classList.remove('is-stale');
  els.pinyinContent.classList.remove('is-stale');
}

function syncSegmented(seg, value) {
  if (!seg) return;
  const buttons = Array.from(seg.querySelectorAll('button'));
  let activeIndex = 0;
  buttons.forEach((button, index) => {
    const active = button.dataset.value === value;
    if (active) activeIndex = index;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  seg.dataset.value = value;
  const thumb = seg.querySelector('.seg-thumb');
  if (thumb) thumb.style.left = activeIndex === 0 ? '2px' : '50%';
}

function refreshControls() {
  syncSegmented(els.dialectSeg, state.mode);
  syncSegmented(els.toneSeg, state.tone);
  syncSegmented(els.langSeg, state.lang);

  els.convertBtn.hidden = state.realtime;
  els.convertBtn.classList.toggle('is-attention', !state.realtime && state.dirty);
  els.pinyinMeta.textContent = t('pinyin.meta', {
    dialect: t(`dialect.${state.mode}`),
    tone: t(`toneName.${state.tone}`)
  });
  els.loadSampleBtn.textContent = t(state.mode === 'cantonese' ? 'sample.cantonese' : 'sample.mandarin');
  els.copyPairBtn.disabled = !state.result;
  els.copyPinyinBtn.disabled = !state.result;
  els.pairContent.classList.toggle('is-stale', state.dirty);
  els.pinyinContent.classList.toggle('is-stale', state.dirty);
}

function refreshInputMeta() {
  const value = els.lyricsInput.value;
  const lines = value === '' ? 0 : value.split('\n').length;
  const chars = value.trim() === '' ? 0 : Array.from(value.replace(/\s+/g, '')).length;
  els.inputFoot.textContent = t('input.count', {
    lines,
    linesLabel: t(lines === 1 ? 'input.linesOne' : 'input.linesMany'),
    chars,
    charsLabel: t(chars === 1 ? 'input.charsOne' : 'input.charsMany')
  });
  els.inputMeta.textContent = state.importedName
    ? t('input.metaImported', { name: state.importedName })
    : t('input.metaDefault');
  els.inputMeta.title = state.importedName;
  els.clearBtn.disabled = value.length === 0;
}

function refreshStats() {
  const container = els.stats;
  container.replaceChildren();
  const addText = (value) => container.appendChild(document.createTextNode(value));
  const addNumber = (value) => {
    const strong = document.createElement('b');
    strong.textContent = String(value);
    container.appendChild(strong);
  };
  const addSep = () => {
    const sep = document.createElement('span');
    sep.className = 'stat-sep';
    sep.textContent = '·';
    container.appendChild(sep);
  };

  const stats = state.result ? state.result.stats : { han: 0, tags: 0, unrecognized: 0 };
  addNumber(stats.han);
  addText(` ${t(stats.han === 1 ? 'stats.hanOne' : 'stats.hanMany')}`);
  addSep();
  addNumber(stats.tags);
  addText(` ${t(stats.tags === 1 ? 'stats.tagOne' : 'stats.tagMany')}`);
  if (stats.unrecognized > 0) {
    addSep();
    const warn = document.createElement('span');
    warn.className = 'stat-warn';
    warn.textContent = t('stats.unknown', { n: stats.unrecognized });
    warn.title = t('stats.unknownTitle');
    container.appendChild(warn);
  }
  if (state.dirty) {
    addSep();
    const dirty = document.createElement('span');
    dirty.className = 'stat-dirty';
    dirty.textContent = t('stats.stale');
    container.appendChild(dirty);
  }
}

function formatElapsed(ms) {
  if (ms < 1) return ms.toFixed(2);
  if (ms < 10) return ms.toFixed(1);
  return String(Math.round(ms));
}

function refreshStatus() {
  els.statusDot.className = 'status-dot';
  if (!hasLyrics() && !state.result) {
    els.statusText.textContent = t('status.waiting');
    return;
  }
  if (state.pending) {
    els.statusDot.classList.add('is-busy');
    els.statusText.textContent = t('status.busy');
    return;
  }
  if (state.dirty) {
    els.statusDot.classList.add('is-warn');
    els.statusText.textContent = t('status.dirty');
    return;
  }
  if (state.result) {
    els.statusDot.classList.add('is-ok');
    els.statusText.textContent = t('status.elapsed', {
      label: t(state.realtime ? 'status.live' : 'status.generated'),
      ms: formatElapsed(state.lastElapsed)
    });
    return;
  }
  els.statusText.textContent = t('status.waiting');
}

function refreshAll() {
  refreshControls();
  refreshInputMeta();
  refreshStats();
  refreshStatus();
}

/* ---------- Conversion flow ---------- */

function runConversion(options = {}) {
  const preserveScroll = options && options.preserveScroll === true;
  window.clearTimeout(state.timer);
  state.timer = 0;
  state.pending = false;

  if (!hasLyrics()) {
    state.result = null;
    state.dirty = false;
    renderEmptyState();
    refreshAll();
    return;
  }

  const started = performance.now();
  const result = converter.convert(els.lyricsInput.value, {
    mode: state.mode,
    tone: state.tone,
    overrides: state.overrides[state.mode]
  });
  state.lastElapsed = Math.max(0.05, performance.now() - started);
  state.result = result;
  state.dirty = false;
  const pairScroller = els.pairContent.parentElement;
  const pinyinScroller = els.pinyinContent.parentElement;
  const pairScroll = preserveScroll && pairScroller ? pairScroller.scrollTop : 0;
  const pinyinScroll = preserveScroll && pinyinScroller ? pinyinScroller.scrollTop : 0;
  renderResult(result);
  if (pairScroller) pairScroller.scrollTop = pairScroll;
  if (pinyinScroller) pinyinScroller.scrollTop = pinyinScroll;
  refreshAll();
}

function onLyricsInput() {
  window.clearTimeout(state.timer);
  state.timer = 0;

  if (!hasLyrics()) {
    state.pending = false;
    state.dirty = false;
    state.result = null;
    renderEmptyState();
    refreshAll();
    return;
  }

  if (state.realtime) {
    state.pending = true;
    state.dirty = false;
    refreshAll();
    state.timer = window.setTimeout(runConversion, 30);
  } else {
    state.pending = false;
    state.dirty = true;
    refreshAll();
  }
}

function setDialect(mode) {
  if (mode === state.mode || (mode !== 'mandarin' && mode !== 'cantonese')) return;
  const previousSample = SAMPLES[state.mode];
  const shouldSwapSample = els.lyricsInput.value === previousSample;
  state.mode = mode;
  if (shouldSwapSample) els.lyricsInput.value = SAMPLES[mode];

  if (!hasLyrics()) {
    state.result = null;
    state.dirty = false;
    state.pending = false;
    renderEmptyState();
    refreshAll();
    return;
  }
  runConversion();
}

function setTone(tone) {
  if (tone === state.tone || (tone !== 'number' && tone !== 'symbol')) return;
  state.tone = tone;
  if (hasLyrics()) runConversion();
  else refreshAll();
}

function setRealtime(enabled) {
  state.realtime = enabled;
  if (enabled) {
    state.pending = false;
    if (state.dirty && hasLyrics()) runConversion();
    else refreshAll();
  } else {
    state.pending = false;
    window.clearTimeout(state.timer);
    state.timer = 0;
    refreshAll();
  }
}

function loadSample() {
  els.lyricsInput.value = SAMPLES[state.mode];
  state.importedName = '';
  els.lyricsInput.focus();
  els.lyricsInput.setSelectionRange(0, 0);
  els.lyricsInput.scrollTop = 0;
  runConversion();
}

function clearLyrics() {
  const previous = els.lyricsInput.value;
  if (!previous) return;
  window.clearTimeout(state.timer);
  state.timer = 0;
  lastCleared = {
    text: previous,
    start: els.lyricsInput.selectionStart,
    end: els.lyricsInput.selectionEnd,
    importedName: state.importedName
  };
  els.lyricsInput.value = '';
  state.importedName = '';
  state.result = null;
  state.dirty = false;
  state.pending = false;
  renderEmptyState();
  refreshAll();
  els.lyricsInput.focus();

  showToast(t('toast.cleared'), {
    type: 'info',
    action: {
      label: t('toast.undo'),
      onClick: () => {
        if (!lastCleared) return;
        if (els.lyricsInput.value.trim() !== '') {
          showToast(t('toast.undoConflict'), { type: 'warn' });
          return;
        }
        els.lyricsInput.value = lastCleared.text;
        state.importedName = lastCleared.importedName || '';
        els.lyricsInput.focus();
        const length = lastCleared.text.length;
        els.lyricsInput.setSelectionRange(Math.min(lastCleared.start, length), Math.min(lastCleared.end, length));
        runConversion();
      }
    }
  });
}

/* ---------- Copy, import, export ---------- */

const copyTimers = new WeakMap();

async function handleCopy(kind) {
  if (!state.result) {
    showToast(t('toast.nothingCopy'), { type: 'warn' });
    return;
  }
  if (state.dirty) {
    showToast(t('toast.copyDirty'), { type: 'warn' });
    return;
  }

  const isPair = kind === 'pair';
  const text = isPair ? state.result.pairText : state.result.pinyinText;
  if (!text.trim()) {
    showToast(t('toast.nothingCopy'), { type: 'warn' });
    return;
  }

  const ok = await copyToClipboard(text);
  if (!ok) {
    showToast(t('toast.copyFail'), { type: 'error' });
    return;
  }

  const button = isPair ? els.copyPairBtn : els.copyPinyinBtn;
  const label = button.querySelector('.btn-label');
  label.textContent = t('copy.copied');
  button.classList.add('is-copied');
  window.clearTimeout(copyTimers.get(button));
  copyTimers.set(button, window.setTimeout(() => {
    label.textContent = t('copy.label');
    button.classList.remove('is-copied');
  }, 1500));
  showToast(isPair ? t('toast.copiedPair') : t('toast.copiedPinyin'));
}

async function decodeTxtFile(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes.subarray(3));
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (error) {
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch (fallbackError) {
      return new TextDecoder('utf-8').decode(bytes);
    }
  }
}

async function handleImportFile(file) {
  if (!file) return;
  if (file.size > MAX_IMPORT_BYTES) {
    showToast(t('toast.tooLarge'), { type: 'error' });
    return;
  }
  try {
    const raw = await decodeTxtFile(file);
    const text = core.normalizeText(raw).replace(/^\uFEFF/, '');
    els.lyricsInput.value = text;
    els.lyricsInput.scrollTop = 0;
    state.importedName = file.name;
    els.lyricsInput.focus();
    els.lyricsInput.setSelectionRange(0, 0);
    runConversion();
    showToast(t('toast.imported', { name: file.name }));
  } catch (error) {
    const detail = error && error.message ? error.message : t('toast.unreadable');
    showToast(t('toast.importFailed', { detail }), { type: 'error' });
  }
}

function exportBaseName() {
  const stem = state.importedName ? state.importedName.replace(/\.txt$/i, '') : 'lyripin';
  const safe = stem.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim().slice(0, 60);
  return safe || 'lyripin';
}

function buildExportPayload(format) {
  if (!state.result) return null;
  const options = {
    lyrics: { content: state.result.lyricText, suffixKey: 'exportSuffix.lyrics' },
    pair: { content: state.result.pairText, suffixKey: 'exportSuffix.pair' },
    pinyin: { content: state.result.pinyinText, suffixKey: 'exportSuffix.pinyin' }
  };
  const item = options[format];
  if (!item || !item.content.trim()) return null;
  const content = item.content.endsWith('\n') ? item.content : `${item.content}\n`;
  return { fileName: `${exportBaseName()}-${t(item.suffixKey)}.txt`, content };
}

function fileBaseName(path) {
  const parts = String(path).split(/[\\/]/);
  return parts[parts.length - 1] || String(path);
}

async function exportTxt(format) {
  if (!state.result) {
    showToast(t('toast.nothingExport'), { type: 'warn' });
    return;
  }
  if (state.dirty) {
    showToast(t('toast.exportDirty'), { type: 'warn' });
    return;
  }
  const payload = buildExportPayload(format);
  if (!payload) {
    showToast(t('toast.nothingExport'), { type: 'warn' });
    return;
  }

  const tauri = window.__TAURI__ && window.__TAURI__.core ? window.__TAURI__.core : null;
  if (tauri && typeof tauri.invoke === 'function') {
    try {
      const savedPath = await tauri.invoke('export_txt', {
        fileName: payload.fileName,
        content: payload.content,
        title: t('export.dialogTitle')
      });
      if (savedPath) showToast(t('toast.exported', { name: fileBaseName(savedPath) }));
    } catch (error) {
      const detail = typeof error === 'string' ? error : (error && error.message) || t('toast.unknownError');
      showToast(t('toast.exportFailed', { detail }), { type: 'error' });
    }
    return;
  }

  const blob = new Blob([payload.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = payload.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t('toast.downloaded', { name: payload.fileName }));
}

function setExportMenu(open) {
  els.exportMenu.hidden = !open;
  els.exportBtn.setAttribute('aria-expanded', String(open));
}

/* ---------- Wiring ---------- */

function bindEvents() {
  els.lyricsInput.addEventListener('input', onLyricsInput);

  els.dialectSeg.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (button) setDialect(button.dataset.value);
  });

  els.toneSeg.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (button) setTone(button.dataset.value);
  });

  els.langSeg.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (button) setLanguage(button.dataset.value);
  });

  els.realtimeToggle.addEventListener('change', () => setRealtime(els.realtimeToggle.checked));
  els.convertBtn.addEventListener('click', runConversion);
  els.loadSampleBtn.addEventListener('click', loadSample);
  els.clearBtn.addEventListener('click', clearLyrics);
  els.copyPairBtn.addEventListener('click', () => handleCopy('pair'));
  els.copyPinyinBtn.addEventListener('click', () => handleCopy('pinyin'));

  els.importBtn.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files && els.fileInput.files[0];
    els.fileInput.value = '';
    await handleImportFile(file);
  });

  els.exportBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    setExportMenu(els.exportMenu.hidden);
  });
  els.exportMenu.addEventListener('click', (event) => {
    const item = event.target.closest('[data-format]');
    if (!item) return;
    setExportMenu(false);
    exportTxt(item.dataset.format);
  });
  document.addEventListener('click', (event) => {
    if (!els.exportWrap.contains(event.target)) setExportMenu(false);
    if (polyPicker && !polyPicker.el.contains(event.target)) closePolyPicker();
  });

  const pairScroller = els.pairContent.parentElement;
  if (pairScroller) {
    pairScroller.addEventListener('scroll', () => {
      if (polyPicker) closePolyPicker();
    }, { passive: true });
  }
  window.addEventListener('resize', () => {
    if (polyPicker) closePolyPicker();
  });

  document.addEventListener('keydown', (event) => {
    const modifier = event.ctrlKey || event.metaKey;
    if (modifier && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'o') {
      event.preventDefault();
      setExportMenu(false);
      els.fileInput.click();
      return;
    }
    if (modifier && event.key === 'Enter') {
      event.preventDefault();
      setExportMenu(false);
      if (hasLyrics()) runConversion();
      return;
    }
    if (event.key === 'Escape' && polyPicker) {
      event.preventDefault();
      closePolyPicker({ restoreFocus: true });
      return;
    }
    if (event.key === 'Escape' && !els.exportMenu.hidden) {
      setExportMenu(false);
      els.exportBtn.focus();
    }
  });
}

function getMandarinCandidates(char, tone) {
  try {
    const list = pinyinPro.pinyin(char, {
      multiple: true,
      toneType: tone === 'number' ? 'num' : 'symbol',
      type: 'array'
    });
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function getCantoneseCandidates(run) {
  const chars = Array.from(run);
  try {
    const list = ToJyutping.getJyutpingCandidates(run);
    if (Array.isArray(list) && list.length === chars.length) return list;
  } catch (error) {
    // Fall back to single-character lookup below.
  }
  return chars.map((ch) => {
    try {
      const one = ToJyutping.getJyutpingCandidates(ch);
      return Array.isArray(one) && Array.isArray(one[0]) ? one[0] : [ch, []];
    } catch (error) {
      return [ch, []];
    }
  });
}

function init() {
  cacheElements();
  state.lang = loadStoredLang();
  converter = core.createConverter({
    mandarin: (run, tone) => pinyinPro.pinyin(run, {
      toneType: tone === 'number' ? 'num' : 'symbol',
      type: 'array'
    }),
    cantonese: (run) => ToJyutping.getJyutpingList(run),
    mandarinCandidates: getMandarinCandidates,
    cantoneseCandidates: getCantoneseCandidates
  });
  bindEvents();
  renderEmptyState();
  applyLanguage();
  els.lyricsInput.focus();
}

try {
  init();
} catch (error) {
  console.error(error);
  const fallback = document.getElementById('toasts');
  if (fallback) {
    fallback.textContent = `初始化失败：${error && error.message ? error.message : error}`;
    fallback.style.cssText = 'position:fixed;left:20px;bottom:20px;color:#b04122;font-size:13px;';
  }
}
