const DATA = COUNTRY_DATA.map(row => ({ ...row, image: FLAG_IMAGES[row.id] }));
const app = document.getElementById('app'), dlg = document.getElementById('detail');
const regions = ['Европа', 'Азия', 'Африка', 'Северная Америка', 'Южная Америка', 'Океания', 'Антарктика'];
const sorted = [...DATA].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
const byId = Object.fromEntries(DATA.map(x => [x.id, x]));
const esc = s => String(s).replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
const img = (x, alt = 'Флаг') => `<img src="${x.image}" alt="${esc(alt)}" draggable="false">`;
const shuffle = a => { let b = [...a]; for (let i = b.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
} return b; };
const percent = (a, b) => b ? Math.round(100 * a / b) : 0;
let page = 'home', catalog = { scope: 'all', region: 'all', search: '' }, learning = null, quiz = null;
function go(p) { openedSelect?.close(); selectObservers.splice(0).forEach(o => o.disconnect()); learning = null; quiz = null; page = p; document.body.classList.toggle('home-page', p === 'home'); document.querySelector('.footer').hidden = p !== 'home'; if (p === 'home')
    home(); if (p === 'catalog')
    catalogPage(); if (p === 'learn')
    learnSetup(); if (p === 'quiz')
    quizSetup(); syncAppViewport(); document.getElementById('pageScroll').scrollTop = 0; window.scrollTo({ top: 0, behavior: 'auto' }); }
function openCatalog(scope) { catalog = { scope, region: 'all', search: '' }; go('catalog'); }
const button = (t, fn, cls = 'primary') => `<button class="${cls}" onclick="${fn}">${t}</button>`;
const scopeOptions = (v = 'main') => [['all', 'Все'], ['main', 'Основные'], ['extra', 'Дополнительные']].map(([id, t]) => `<option value="${id}" ${v === id ? 'selected' : ''}>${t}</option>`).join('');
const regionOptions = (v = 'all') => [['all', 'Все регионы'], ...regions.map(r => [r, r])].map(([id, t]) => `<option value="${id}" ${v === id ? 'selected' : ''}>${t}</option>`).join('');
function pool(scope, region) { return sorted.filter(x => (scope === 'all' || (scope === 'main' ? x.main : !x.main)) && (region === 'all' || x.region === region)); }
function filterFields(scope = 'main', region = 'all') { return `<div class="field"><label for="scope">Набор флагов</label><select id="scope">${scopeOptions(scope)}</select></div><div class="field"><label for="region">Регион</label><select id="region">${regionOptions(region)}</select></div>`; }
function home() {
    app.innerHTML = `<div class="home-menu" aria-label="Разделы Стяголаба">
<button class="home-tile" data-page="catalog" onclick="openCatalog('all')"><span class="tile-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 27V5m0 1c7-5 12 5 20 0v15c-8 5-13-5-20 0"/></svg></span><span><h2>Флаги</h2><p>250 флагов</p></span></button>
<button class="home-tile" data-page="learn" onclick="go('learn')"><span class="tile-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="8" width="18" height="18" rx="2"/><path d="M10 4h15a2 2 0 0 1 2 2v15M11 15h6m-6 5h6"/></svg></span><span><h2>Карточки</h2><p>Запоминай флаги</p></span></button>
<button class="home-tile" data-page="quiz" onclick="go('quiz')"><span class="tile-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="20" height="24" rx="3"/><path d="m11 12 2 2 5-5m-7 13 2 2 5-5m3-6h1m-1 10h1"/></svg></span><span><h2>Тест</h2><p>Проверяй знания</p></span></button>
</div>`;
}
const SEARCH_HINT = 'Страна, столица, язык, домен или код';
function catalogPage() { app.innerHTML = `<div class="sectionhead" style="margin-top:0"><div><h2>Флаги</h2><p>Нажми на флаг, чтобы открыть карточку страны.</p></div></div><div class="filters"><div class="field search"><label for="search">Поиск</label><div class="search-control"><input id="search" type="text" placeholder="${SEARCH_HINT}" value="${esc(catalog.search)}"><span class="search-hint" aria-hidden="true">${SEARCH_HINT}</span><button id="clearSearch" class="search-clear" type="button" aria-label="Очистить поиск" title="Очистить поиск" hidden>×</button></div></div>${filterFields(catalog.scope, catalog.region)}</div><p id="count" class="note"></p><div id="grid" class="grid"></div>`; ['scope', 'region', 'search'].forEach(k => document.getElementById(k).addEventListener(k === 'search' ? 'input' : 'change', e => { catalog[k] = e.target.value; catalogGrid(); }));
    const search = document.getElementById('search');
    updateSearchFade();
    if ('ResizeObserver' in window) { const observer = new ResizeObserver(updateSearchFade); observer.observe(search); selectObservers.push(observer); }
    document.getElementById('clearSearch').addEventListener('click', () => {
        search.value = ''; catalog.search = ''; catalogGrid(); search.focus();
    });
    enhanceSelects();
    catalogGrid();
}
function catalogGrid() { document.getElementById('clearSearch').hidden = !catalog.search.length; updateSearchFade(); let q = catalog.search.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е'); let arr = pool(catalog.scope, catalog.region).filter(x => [x.name, x.en, x.id, x.capital, x.domain, x.phone, ...x.nativeNames, ...x.languages.flatMap(l => [l.ru, l.native])].some(t => t.toLocaleLowerCase('ru').replace(/ё/g, 'е').includes(q))); document.getElementById('count').textContent = `Найдено: ${arr.length}`; document.getElementById('grid').innerHTML = arr.length ? arr.map(x => `<button class="card" onclick="detail('${x.id}')"><span class="flagbox">${img(x, 'Флаг: ' + x.name)}</span><strong>${esc(x.name)}</strong><small>${esc(x.region)}</small></button>`).join('') : '<div class="empty" style="grid-column:1/-1">Ничего не найдено. Измени фильтры.</div>'; }
// Preserve the original currency descriptions, including multi-currency territories.
function currencyRows(value) {
    const items = value.split(';').map(item => item.trim()).filter(Boolean);
    return `<ul class="currency-list">${items.map(item => {
        const match = item.match(/\(([A-Z]{3})\)$/);
        if (!match) return `<li>${esc(item)}</li>`;
        const code = match[1], symbol = CURRENCY_SYMBOLS[code] || code;
        return `<li class="currency-row"><span class="currency-symbol" aria-hidden="true"><bdi>${esc(symbol)}</bdi></span><span class="currency-name">${esc(item)}</span></li>`;
    }).join('')}</ul>`;
}
function detail(id) {
    const x = byId[id];
    const facts = [["Материк / континент", x.continent], ["Часть света", x.worldPart], [x.main ? 'Столица' : 'Столица / административный центр', x.capital], ["Интернет-домен", x.domain], ["Телефонный код", x.phone]];
    const names = x.nativeNames.map(n => `<bdi>${esc(n)}</bdi>`).join(' <span aria-hidden="true">·</span> ');
    const languages = x.languages.map(l => `<li>${esc(l.ru)} <span class="language-native">— <bdi>${esc(l.native)}</bdi></span></li>`).join('');
    dlg.innerHTML = `<div class="detail-header"><span class="muted">${x.main ? 'Основной набор' : 'Дополнительный набор'}</span><button class="close" aria-label="Закрыть" onclick="dlg.close()">×</button></div>
  <div class="detail-content"><h2 class="center" id="detail-title">${esc(x.name)}</h2><p class="muted center native-names">${names}</p>
  <figure class="detail-flag"><div class="detail-visual">${img(x, 'Флаг: ' + x.name)}</div></figure>
  <dl class="country-facts">${facts.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value || 'Нет данных')}</dd></div>`).join('')}
  <div class="currency-fact"><dt>Валюта</dt><dd>${currencyRows(x.currency)}</dd></div>
  <div class="language-fact"><dt>${x.languageReference ? 'Язык для справки' : x.languages.length === 1 ? 'Язык' : 'Основные языки'}</dt><dd><ul class="language-list">${languages}</ul></dd></div></dl>
  ${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}</div>`;
    dlg.setAttribute('aria-labelledby', 'detail-title');
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.detail-content').scrollTop = 0;
    dlg.querySelector('.close').focus({preventScroll:true});
}
function learnSetup() { app.innerHTML = `<div class="panel"><h2>Карточки для запоминания</h2><p class="note">Сначала посмотри на флаг, затем открой ответ и переходи к следующей карточке.</p><div class="filters">${filterFields()}</div><p id="setupcount" class="note"></p>${button('Начать карточки', 'startLearn()')}</div>`; bindSetup(); }
function bindSetup() { let update = () => { let n = pool(document.getElementById('scope').value, document.getElementById('region').value).length; document.getElementById('setupcount').textContent = `Доступно флагов: ${n}`; }; ['scope', 'region'].forEach(id => document.getElementById(id).onchange = update); enhanceSelects(); update(); }
function chosen() { return pool(document.getElementById('scope').value, document.getElementById('region').value); }
function startLearn() { openedSelect?.close(); let a = shuffle(chosen()); if (!a.length) {
    document.getElementById('setupcount').textContent = 'Нет флагов в этом наборе. Измени фильтры.';
    return;
} learning = { a, i: 0, shown: false }; learnCard(); }
function learnCard() { let l = learning; if (l.i >= l.a.length) {
    app.innerHTML = `<div class="panel center"><h2>Карточки пройдены!</h2><p class="note">Можно начать новый набор или проверить себя в викторине.</p><div class="actions">${button('Новый набор', "go('learn')", 'secondary')}${button('Викторина', "go('quiz')", 'ghost')}</div></div>`;
    return;
} let x = l.a[l.i]; app.innerHTML = `<div class="panel"><div class="row"><span class="muted">Карточка ${l.i + 1} из ${l.a.length}</span>${button('Закончить', "go('learn')", 'ghost')}</div><div class="bar"><i style="width:${percent(l.i, l.a.length)}%"></i></div><div class="flagbig">${img(x)}</div><div class="center" aria-live="polite">${l.shown ? `<h2>${esc(x.name)}</h2><p class="muted">${esc(x.region)}</p>${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}` : '<h2>Как называется страна?</h2><p class="muted">Попробуй вспомнить название.</p>'}</div><div class="actions">${l.shown ? button(l.i + 1 === l.a.length ? 'Завершить набор' : 'Следующая карточка', 'nextLearn()') : button('Показать ответ', 'revealLearn()')}</div></div>`; }
function revealLearn() { learning.shown = true; learnCard(); }
function nextLearn() { if (!learning || !learning.shown)
    return; learning.i++; learning.shown = false; learnCard(); }
function quizSetup() { app.innerHTML = `<div class="panel"><h2>Угадай флаг</h2><p class="note">Выбирай правильную страну из вариантов.</p><div class="filters">${filterFields()}<div class="field"><label for="length">Длина теста</label><select id="length"><option value="10">10 вопросов</option><option value="20">20 вопросов</option><option value="50">50 вопросов</option><option value="all">Весь набор</option></select></div></div><p id="setupcount" class="note"></p>${button('Начать тест', 'startQuiz()')}</div>`; bindSetup(); }
const dupGroups = ['NO BV SJ', 'FR BL MF GP RE YT', 'AU HM', 'US UM', 'NL BQ'];
function sameFlag(a, b) { return a.image === b.image || dupGroups.some(g => { let x = g.split(' '); return x.includes(a.id) && x.includes(b.id); }); }
function startQuiz() { openedSelect?.close(); let base = chosen(); if (!base.length) {
    document.getElementById('setupcount').textContent = 'Нет флагов в этом наборе. Измени фильтры.';
    return;
} let n = document.getElementById('length').value; let scope = document.getElementById('scope').value; let a = shuffle(base).slice(0, n === 'all' ? base.length : +n); quiz = { a, i: 0, score: 0, errors: [], selected: null, options: [], scope }; prepareQuestion(); }
function prepareQuestion() { if (quiz.i >= quiz.a.length) {
    quizFinish();
    return;
} let q = quiz.a[quiz.i]; let candidates = shuffle(DATA.filter(x => x.id !== q.id && !sameFlag(x, q) && x.region === q.region && (quiz.scope === 'all' || (quiz.scope === 'main' ? x.main : !x.main)))); let backup = shuffle(DATA.filter(x => x.id !== q.id && !sameFlag(x, q))); let choices = []; for (let x of [...candidates, ...backup]) {
    if (!choices.some(y => y.id === x.id || sameFlag(x, y)))
        choices.push(x);
    if (choices.length === 3)
        break;
} quiz.options = shuffle([q, ...choices]); quiz.selected = null; quizQuestion(); }
function quizQuestion() { let z = quiz, q = z.a[z.i], answered = z.selected !== null, correct = z.selected === q.id; app.innerHTML = `<div class="panel"><div class="row"><span class="muted">Вопрос ${z.i + 1} из ${z.a.length}</span><span class="badge">${z.score} верно</span>${button('Выход', "go('quiz')", 'ghost')}</div><div class="bar"><i style="width:${percent(z.i + (answered ? 1 : 0), z.a.length)}%"></i></div><div class="flagbig">${img(q, answered ? 'Флаг: ' + q.name : 'Угадай страну по флагу')}</div><h3 class="center questiontitle" style="margin-bottom:16px">Чей это флаг?</h3><div class="answers">${z.options.map((x, i) => `<button class="answer ${answered ? (x.id === q.id ? 'good' : x.id === z.selected ? 'bad' : '') : ''}" ${answered ? 'disabled' : ''} onclick="answer('${x.id}')"><span class="key">${i + 1}</span>${esc(x.name)}</button>`).join('')}</div><div class="feedback ${answered ? (correct ? 'goodtext' : 'badtext') : ''}" aria-live="polite">${answered ? (correct ? 'Верно!' : 'Правильный ответ: ' + esc(q.name)) : ''}</div>${answered && q.note ? `<p class="note">${esc(q.note)}</p>` : ''}${answered ? `<div class="actions">${button(z.i + 1 === z.a.length ? 'Результат' : 'Следующий вопрос', 'nextQuestion()')}</div>` : ''}</div>`; }
function answer(id) { if (page !== 'quiz' || !quiz || quiz.selected !== null || quiz.i >= quiz.a.length || !quiz.options.some(x => x.id === id))
    return; let q = quiz.a[quiz.i]; quiz.selected = id; if (id === q.id) {
    quiz.score++;
}
else {
    quiz.errors.push({ q, chosen: byId[id] });
} quizQuestion(); }
function nextQuestion() { if (quiz.selected === null)
    return; quiz.i++; prepareQuestion(); }
function quizFinish() { let z = quiz; app.innerHTML = `<div class="panel center"><h2>Тест завершён!</h2><div class="resultnum">${percent(z.score, z.a.length)}%</div><p>Правильных ответов: <b>${z.score} из ${z.a.length}</b></p><div class="actions">${z.errors.length ? button('Повторить ошибки', 'retryQuiz()') : ''}${button('Новый тест', "go('quiz')", 'secondary')}</div>${z.errors.length ? `<div class="reviewlist" style="text-align:left"><h3>Разбор ошибок</h3>${z.errors.map(e => `<div class="reviewitem">${img(e.q, 'Флаг: ' + e.q.name)}<div><b>${esc(e.q.name)}</b><br><small>Твой ответ: ${esc(e.chosen.name)}</small></div></div>`).join('')}</div>` : '<p class="note">Все ответы правильные. Отличный результат!</p>'}</div>`; }
function retryQuiz() { let a = shuffle(quiz.errors.map(e => e.q)); let scope = quiz.scope; quiz = { a, i: 0, score: 0, errors: [], selected: null, options: [], scope }; prepareQuestion(); }
document.addEventListener('keydown', e => { if (dlg.open || page !== 'quiz' || !quiz || quiz.i >= quiz.a.length || !document.querySelector('.answers') || ['INPUT', 'SELECT', 'BUTTON'].includes(document.activeElement.tagName))
    return; if (quiz.selected === null && /^[1-4]$/.test(e.key)) {
    let x = quiz.options[+e.key - 1];
    if (x) {
        e.preventDefault();
        answer(x.id);
    }
}
else if (quiz.selected !== null && e.key === 'Enter') {
    e.preventDefault();
    nextQuestion();
} });
// The native select remains the source of truth for filtering and tests.
// A themed, keyboard-accessible listbox provides the same UI on desktop and mobile.
let openedSelect = null;
const selectObservers = [];
function enhanceSelects() {
    for (const select of app.querySelectorAll('select:not([data-enhanced])')) {
        const field = select.closest('.field');
        const label = field.querySelector('label');
        const control = document.createElement('div');
        control.className = 'styled-select';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'select-trigger';
        trigger.id = `${select.id}-trigger`;
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        const value = document.createElement('span');
        value.id = `${select.id}-value`;
        value.className = 'select-value';
        trigger.append(value);
        const list = document.createElement('div');
        list.className = 'select-list';
        list.id = `${select.id}-list`;
        list.setAttribute('role', 'listbox');
        list.hidden = true;
        label.id = `${select.id}-label`;
        label.htmlFor = trigger.id;
        trigger.setAttribute('aria-labelledby', `${label.id} ${value.id}`);
        trigger.setAttribute('aria-controls', list.id);
        list.setAttribute('aria-labelledby', label.id);
        const options = Array.from(select.options, (option, i) => {
            const item = document.createElement('div');
            item.className = 'select-option';
            item.id = `${list.id}-${i}`;
            item.setAttribute('role', 'option');
            item.tabIndex = -1;
            item.textContent = option.textContent;
            list.append(item);
            item.addEventListener('click', () => choose(i));
            return item;
        });
        let active = 0, typed = '', typedAt = 0;
        function updateValueFade() {
            value.classList.toggle('is-truncated', value.scrollWidth > value.clientWidth + 1);
        }
        function sync() {
            value.textContent = select.options[select.selectedIndex]?.textContent || '';
            trigger.title = value.textContent;
            updateValueFade();
            options.forEach((option, i) => option.setAttribute('aria-selected', String(i === select.selectedIndex)));
        }
        function focusOption(i) {
            active = Math.max(0, Math.min(i, options.length - 1));
            options[active].focus({preventScroll: true});
            options[active].scrollIntoView({block: 'nearest'});
        }
        function close(restore = false) {
            list.hidden = true;
            trigger.setAttribute('aria-expanded', 'false');
            control.classList.remove('is-open', 'opens-up');
            if (openedSelect?.control === control) openedSelect = null;
            if (restore) trigger.focus({preventScroll: true});
        }
        function open() {
            if (openedSelect) openedSelect.close();
            const rect = trigger.getBoundingClientRect();
            const viewport = window.visualViewport;
            let top = viewport?.offsetTop || 0;
            let bottom = top + (viewport?.height || window.innerHeight);
            if (document.documentElement.classList.contains('app-viewport-fit')) {
                const area = document.getElementById('pageScroll').getBoundingClientRect();
                top = Math.max(top, area.top); bottom = Math.min(bottom, area.bottom);
            }
            const below = bottom - rect.bottom - 12, above = rect.top - top - 12;
            const desired = Math.min(340, options.length * 44 + 12);
            const up = below < desired && above > below;
            control.classList.toggle('opens-up', up);
            list.style.maxHeight = `${Math.max(80, Math.min(340, up ? above : below))}px`;
            list.hidden = false;
            trigger.setAttribute('aria-expanded', 'true');
            control.classList.add('is-open');
            openedSelect = {control, close};
            typed = '';
            focusOption(select.selectedIndex);
        }
        function choose(i) {
            const changed = select.selectedIndex !== i;
            select.selectedIndex = i;
            sync();
            close(true);
            if (changed) select.dispatchEvent(new Event('change', {bubbles:true}));
        }
        trigger.addEventListener('click', () => list.hidden ? open() : close(true));
        trigger.addEventListener('keydown', e => {
            if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
                e.preventDefault(); open();
                if (e.key === 'Home') focusOption(0);
                if (e.key === 'End') focusOption(options.length - 1);
            }
        });
        list.addEventListener('keydown', e => {
            if (e.key === 'Tab') { close(true); return; }
            if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
            if (['Enter', ' '].includes(e.key)) { e.preventDefault(); choose(active); return; }
            const targets = {ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1};
            if (e.key in targets) { e.preventDefault(); focusOption(targets[e.key]); return; }
            if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                const now = Date.now();
                typed = (now - typedAt < 700 ? typed : '') + e.key.toLocaleLowerCase('ru');
                typedAt = now;
                const match = options.findIndex(option => option.textContent.toLocaleLowerCase('ru').startsWith(typed));
                if (match >= 0) focusOption(match);
            }
        });
        select.addEventListener('change', sync);
        control.append(trigger, list);
        select.after(control);
        select.hidden = true;
        select.dataset.enhanced = 'true';
        sync();
        if ('ResizeObserver' in window) {
            const observer = new ResizeObserver(updateValueFade);
            observer.observe(value);
            // Disconnect when a section is replaced (see go()).
            selectObservers.push(observer);
        }
    }
}
document.addEventListener('pointerdown', e => {
    if (openedSelect && !openedSelect.control.contains(e.target)) openedSelect.close();
});
document.addEventListener('focusin', e => {
    if (openedSelect && !openedSelect.control.contains(e.target)) openedSelect.close();
});
const textMeasure = document.createElement('canvas').getContext('2d');
function updateSearchFade() {
    const input = document.getElementById('search');
    if (!input) return;
    input.parentElement.classList.toggle('has-text', Boolean(input.value));
    const style = getComputedStyle(input);
    if (textMeasure) textMeasure.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const available = input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const content = input.value || input.placeholder;
    const overflow = textMeasure && textMeasure.measureText(content).width > available + 1;
    input.parentElement.classList.toggle('is-truncated', Boolean(overflow));
}
window.addEventListener('resize', () => openedSelect?.close());
// Use the actual visible viewport, including after reload, orientation change
// and keyboard appearance. Keep the footer outside the scrollable region.
let viewportFrame = 0;
function syncAppViewport() {
    const root = document.documentElement, body = document.body;
    const vv = window.visualViewport;
    const heights = [window.innerHeight, root.clientHeight, vv?.height].filter(h => Number.isFinite(h) && h > 0);
    if (!heights.length) return;
    const height = Math.floor(Math.min(...heights));
    const value = `${height}px`;
    if (body.style.getPropertyValue('--app-viewport-height') !== value) body.style.setProperty('--app-viewport-height', value);
    const fixedHeight = document.querySelector('header').getBoundingClientRect().height
        + document.querySelector('.footer').getBoundingClientRect().height;
    // At extreme zoom or with almost no room left (e.g. a landscape keyboard),
    // fall back to document scrolling rather than trapping content.
    const fits = (!vv || Math.abs(vv.scale - 1) <= 0.01) && height - fixedHeight >= 120;
    root.classList.toggle('app-viewport-fit', fits);
    if (fits && (window.scrollX || window.scrollY)) window.scrollTo(0, 0);
}
function scheduleAppViewport() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => { viewportFrame = 0; syncAppViewport(); });
}
for (const event of ['resize','orientationchange','pageshow','load']) window.addEventListener(event, scheduleAppViewport);
document.addEventListener('visibilitychange', scheduleAppViewport);
window.visualViewport?.addEventListener('resize', scheduleAppViewport);
if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleAppViewport);
    for (const element of [document.querySelector('header'), document.querySelector('.footer')]) observer.observe(element);
}
go('home');
