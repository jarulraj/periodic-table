'use strict';

// The first nine names are from Table 3. Smaller groups use their most frequent principle.
const clusterNames = {
    C1: 'Learning and Adaptation',
    C2: 'Result-Preserving Work Avoidance',
    C3: 'Equivalence-Based Reformulation',
    C4: 'Probabilistic Design',
    C5: 'Targeted Performance Optimization',
    C6: 'Policy/Mechanism Separation',
    C7: 'Invariant-Guided Design',
    C8: 'Reuse and Simplification',
    C9: 'Constraint-Based Planning'
};

const vldb = {id: 'vldb2023', label: 'VLDB 2023', titles: clusterNames, stops: [4, 8, 12, 16, 24]};
function cardUrl(paper, group, count) {
    const params = new URLSearchParams({paper: paper.id, snapshot: vldb.id, group});
    if (count) params.set('k', count);
    return './?' + params;
}

function counts(values) {
    const tally = new Map();
    for (const key of values) tally.set(key, (tally.get(key) || 0) + 1);
    return [...tally].sort(([a, n], [b, m]) => m - n || a.localeCompare(b));
}

// Each row joins two earlier nodes. Stop when k subtrees remain, then use
// the reviewer package's ordering: largest first, lowest paper number on ties.
function cutTree(merges, k) {
    const n = merges.length + 1;
    const nodes = Array.from({length: n}, (_, i) => [i + 1]);
    for (let i = 0; i < n - k; i++) {
        const [left, right] = merges[i];
        nodes.push(nodes[left].concat(nodes[right]));
        nodes[left] = nodes[right] = null;
    }
    return nodes.filter(Boolean).map(g => g.sort((a, b) => a - b))
        .sort((a, b) => b.length - a.length || a[0] - b[0]);
}

function summarize(items) {
    const sessions = items.map(p => p.session).filter(Boolean);
    return {items, tags: counts(items.flatMap(p => p.tags)), sessions: counts(sessions),
        missing: items.length - sessions.length};
}

function buildIndex(results, cards, names, trees, k) {
    const atDefault = !trees || !Number.isInteger(k) || k < trees.min || k > trees.max || k === results.groups.length;
    const papers = new Map();
    const groups = new Map();
    for (const card of cards) {
        if (card.source_id !== vldb.id) continue;
        const name = card.system_or_method_name;
        const paper = {
            id: card.paper_id,
            title: card.paper_title,
            system: name && !name.startsWith('Not specified') ? name : '',
            tags: [...new Set(card.core_principle_tags)].sort(),
            session: (card.conference_session_categories || [])[0] || '',
            mechanism: card.one_sentence_mechanism
        };
        papers.set(paper.id, paper);
    }

    function add(id, members) {
        const mode = id[0];
        const items = members.map(number => {
            const paper = papers.get(vldb.id + '-' + number);
            if (!paper || paper[mode]) throw new Error('Unexpected membership in ' + id);
            paper[mode] = id;
            return paper;
        });
        const summary = summarize(items);
        const name = mode === 'C' ? (atDefault && vldb.titles[id]) || names[summary.tags[0][0]]
                                  : 'Abstract cluster ' + id;
        groups.set(id, {id, mode, name, ...summary});
    }
    if (atDefault) {
        for (const {group, members} of results.groups) add(group, members);
        // reproduce.py assigns E labels in the order published in abstract_groups.
        results.abstract_groups.forEach((members, i) => add('E' + (i + 1), members));
    } else {
        for (const mode of ['C', 'E']) {
            cutTree(trees[mode], k).forEach((members, i) => add(mode + (i + 1), members));
        }
    }
    for (const paper of papers.values()) {
        if (!paper.C || !paper.E) throw new Error('Missing membership for ' + paper.id);
    }
    return {papers, groups, names, published: atDefault};
}

function selectCluster({papers, groups}, params) {
    const source = papers.get(params.get('paper'));
    const requested = groups.get(params.get('group')) || groups.get('C1');
    const group = source ? groups.get(source[requested.mode]) : requested;
    const across = !!source && params.get('scope') === 'all';
    const pool = across ? summarize([...papers.values()]) : group;
    const tags = new Set((params.get('tags') || '').split(',').filter(tag => pool.tags.some(([t]) => t === tag)));
    return {group, source, tags, across, pool};
}

function matchingPapers({pool, source, tags}, query, session, similarity) {
    const term = query.trim().toLowerCase();
    const rows = [];
    for (const p of pool.items) {
        if (p === source || (session && (p.session || 'unlisted') !== session)) continue;
        if (![...tags].every(t => p.tags.includes(t))) continue;
        if (term && ![p.title, p.system, p.id].some(value => value.toLowerCase().includes(term))) continue;
        const score = source ? similarity.compare(
            {similarity_principle_tags: source.tags}, {similarity_principle_tags: p.tags}
        ).score : 0;
        rows.push({p, score});
    }
    return rows.sort((a, b) => b.score - a.score || a.p.title.localeCompare(b.p.title));
}

const $ = id => document.getElementById(id);

function nearestPreset(k, defaultCount, stops = vldb.stops) {
    if (!Number.isInteger(k) || k < stops[0] || k > stops[stops.length - 1]) return defaultCount;
    return stops.reduce((best, n) => Math.abs(n - k) < Math.abs(best - k) ? n : best, defaultCount);
}

function startExplorer(results, cards, names, trees) {
    $('explorer').href = './?snapshot=' + vldb.id;
    const {stops, label} = vldb;
    $('conference').textContent = label + ' Clusters';
    $('across').textContent = 'All ' + label;
    const slider = $('clusters');
    const initial = new URLSearchParams(location.search);
    const count = nearestPreset(Number(initial.get('k')), results.groups.length, stops);
    let index = buildIndex(results, cards, names, trees, count);
    const {group, source} = selectCluster(index, initial);
    function updateSlider(k) {
        slider.value = stops.indexOf(k);
        slider.setAttribute('aria-valuetext', k + ' clusters');
        for (const button of $('stops').children) button.setAttribute('aria-pressed', Number(button.value) === k);
        const atDefault = k === results.groups.length;
        $('published').disabled = atDefault;
        $('published').textContent = (atDefault ? 'Paper default: ' : 'Reset to ') + results.groups.length;
    }
    // Cluster numbers change on a split. Follow the reference paper, or
    // the largest part of the initial group when browsing without one.
    function changeCount(k) {
        index = buildIndex(results, cards, names, trees, k);
        updateSlider(k);
        const members = source ? [source] : group.items;
        const [target] = counts(members.map(p => index.papers.get(p.id)[group.mode]))[0];
        showClusters(index, target);
    }
    if (trees) {
        slider.max = stops.length - 1;
        slider.oninput = () => changeCount(stops[slider.valueAsNumber]);
        for (const k of stops) {
            const button = document.createElement('button');
            button.type = 'button';
            button.value = button.textContent = k;
            button.setAttribute('aria-label', k + ' clusters');
            button.onclick = () => changeCount(k);
            $('stops').append(button);
        }
        updateSlider(count);
        $('published').onclick = () => changeCount(results.groups.length);
        $('granularity').hidden = false;
    }
    $('within').onclick = () => showClusters(index, null, 'cluster');
    $('across').onclick = () => showClusters(index, null, 'all');
    showClusters(index);
}

function showClusters(index, target, scope) {
    const {papers, groups, names, published} = index;
    const params = new URLSearchParams(location.search);
    if (target) params.set('group', target);
    if (scope) params.set('scope', scope);
    const selection = selectCluster(index, params);
    const {group, source, tags, pool, across} = selection;
    const {mode} = group;
    const modeGroups = [...groups.values()].filter(g => g.mode === mode);
    const otherMode = mode === 'C' ? 'E' : 'C';
    const otherLabel = mode === 'C' ? 'Abstract' : 'Principle';

    function node(tag, text, css) {
        const el = document.createElement(tag);
        if (css) el.className = css;
        if (text) el.textContent = text;
        return el;
    }
    function link(text, href, css) {
        const a = node('a', text, css);
        a.href = href;
        return a;
    }
    function url(id, paper) {
        const search = new URLSearchParams({group: id});
        if (paper) search.set('paper', paper.id);
        if (!published) search.set('k', modeGroups.length);
        if (paper && across) search.set('scope', 'all');
        return '?' + search;
    }

    for (const id of ['modes', 'groups', 'jump', 'summary', 'principles', 'session']) $(id).replaceChildren();
    $('status').textContent = papers.size + ' papers in ' + modeGroups.length +
        (published ? ' clusters. ' : ' exploratory clusters. ') +
        (mode === 'C' ? 'Core principles, Jaccard distance' : 'Nomic abstract embeddings, cosine distance') +
        ', average linkage' + (published && mode === 'C' ? ' (cutoff 0.90).' : '.');
    for (const [key, label] of [['C', 'Design principles'], ['E', 'Abstracts']]) {
        const a = link(label, url(source ? source[key] : key + '1', source));
        if (mode === key) a.setAttribute('aria-current', 'page');
        $('modes').append(a);
    }
    $('basis').textContent = mode === 'C' ? 'Principle cluster' : 'Abstract cluster';
    for (const g of modeGroups) {
        const active = g === group;
        const a = link('', url(g.id));
        if (active) a.setAttribute('aria-current', 'page');
        const label = mode === 'C' ? g.name : g.sessions.length + (g.sessions.length === 1 ? ' session category' : ' session categories');
        a.append(node('b', g.id), node('span', label), node('strong', g.items.length));
        $('groups').append(a);
        $('jump').add(new Option(g.id + ' / ' + label + ' (' + g.items.length + ')', g.id, active, active));
    }
    $('jump').onchange = () => location.assign(url($('jump').value));
    const activeLink = $('groups').querySelector('[aria-current]');
    const sidebar = $('groups').parentElement;

    const title = node('h2', mode === 'C' ? group.id + ': ' + group.name : group.name);
    title.id = 'title';
    document.title = title.textContent + ' | ' + vldb.label + ' Clusters';
    const categories = group.sessions.length;
    $('summary').append(title, node('p', group.items.length + (group.items.length === 1 ? ' paper in ' : ' papers across ') + categories +
        ' session ' + (categories === 1 ? 'category' : 'categories') +
        (group.missing ? ' (' + group.missing + ' without a session label)' : '')));
    $('scope').hidden = !source;
    $('within').setAttribute('aria-pressed', !across);
    $('across').setAttribute('aria-pressed', across);
    const placeholder = across ? 'Search all ' + vldb.label + ' papers' : 'Search papers in this cluster';
    $('search').placeholder = placeholder;
    $('search').setAttribute('aria-label', placeholder);
    const cloud = node('div', '', 'tags');
    const buttons = new Map();
    const showAll = node('button', '', 'expand');
    let expanded = false;
    for (const [tag, n] of pool.tags) {
        const button = node('button', '', 'tag');
        button.append(node('b', tag), node('span', names[tag]), node('strong', n));
        button.onclick = () => {
            if (tags.has(tag)) tags.delete(tag);
            else tags.add(tag);
            render();
        };
        buttons.set(tag, button);
        cloud.append(button);
    }
    if (buttons.size > 5) cloud.append(showAll);
    showAll.onclick = () => { expanded = !expanded; updateButtons(); };
    function updateButtons() {
        let i = 0;
        for (const [tag, button] of buttons) {
            button.hidden = i++ >= 5 && !expanded && !tags.has(tag);
            button.setAttribute('aria-pressed', tags.has(tag));
        }
        showAll.textContent = expanded ? 'Show fewer' : 'All ' + buttons.size + ' principles';
        showAll.setAttribute('aria-expanded', expanded);
    }
    $('principles').append(node('h3', across ? 'Core principles in ' + vldb.label : 'Core principles in this cluster'), cloud);
    const sessions = $('session');
    sessions.add(new Option('All session categories', ''));
    for (const [name, n] of pool.sessions.slice().sort(([a], [b]) => a.localeCompare(b))) {
        sessions.add(new Option(name + ' (' + n + ')', name));
    }
    if (pool.missing) sessions.add(new Option('Session unavailable (' + pool.missing + ')', 'unlisted'));
    if (params.has('session') && [...sessions.options].some(s => s.value === params.get('session'))) {
        sessions.value = params.get('session');
    }
    $('search').value = params.get('q') || '';
    $('reset').href = url(group.id, source);
    $('order').textContent = source ? 'Core-principle Jaccard similarity' : 'By paper title';

    function paperRow(p, score) {
        const current = p === source;
        const article = node('article');
        const head = node('div', '', 'row');
        if (p.system && !p.title.toLowerCase().includes(p.system.toLowerCase())) {
            head.append(node('strong', p.system));
        }
        head.append(node('span', p.session || 'Session unavailable', 'session'));
        if (across && !current) head.append(link('Cluster ' + p[mode], url(p[mode]), 'cluster-link'));
        if (source && !current) head.append(node('strong', 'Jaccard ' + score.toFixed(2), 'score'));
        const paper = link(p.title, cardUrl(p, p[mode], published ? null : modeGroups.length), 'paper');
        article.append(paper, head, node('p', p.mechanism, 'mechanism'));
        const line = node('div', '', 'row');
        for (const tag of p.tags) {
            const b = node('button', tag, 'symbol');
            b.title = names[tag];
            b.setAttribute('aria-label', tag + ': ' + names[tag]);
            b.setAttribute('aria-pressed', tags.has(tag));
            if (source && source.tags.includes(tag)) b.classList.add('shared');
            b.onclick = () => buttons.get(tag).click();
            line.append(b);
        }
        const actions = node('div', '', 'actions');
        actions.append(link(otherLabel + ' cluster ' + p[otherMode], url(p[otherMode], p)));
        actions.append(current ? link('End comparison', url(group.id)) : link('Compare', url(p[mode], p)));
        line.append(actions);
        article.append(line);
        return article;
    }

    function render() {
        updateButtons();
        const q = $('search').value;
        const session = sessions.value;
        const rows = matchingPapers(selection, q, session, PaperSimilarity);
        const filters = new URLSearchParams(url(group.id, source));
        if (q) filters.set('q', q);
        if (session) filters.set('session', session);
        if (tags.size) filters.set('tags', [...tags].join(','));
        history.replaceState(null, '', '?' + filters);
        $('reset').hidden = !(q || session || tags.size);
        if (source) $('reference').replaceChildren(paperRow(source));
        $('count').textContent = rows.length + (source ? ' other' : '') + (rows.length === 1 ? ' paper' : ' papers') +
            (tags.size > 1 ? ' with all selected principles' : '');
        $('members').replaceChildren(...rows.map(({p, score}) => paperRow(p, score)));
        if (!rows.length) {
            const message = source && pool.items.length === 1 ? 'No other papers in this cluster.' : 'No papers match these filters.';
            $('members').append(node('p', message, 'empty'));
        }
    }
    sessions.onchange = render;
    $('search').oninput = render;
    render();
    document.querySelector('.workspace').hidden = false;
    if (activeLink.offsetTop < sidebar.scrollTop ||
        activeLink.offsetTop + activeLink.offsetHeight > sidebar.scrollTop + sidebar.clientHeight) {
        sidebar.scrollTop = activeLink.offsetTop - sidebar.clientHeight / 2;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {buildIndex, selectCluster, matchingPapers, cutTree, nearestPreset, cardUrl};
} else {
    async function load(file) {
        const response = await fetch(file);
        if (!response.ok) throw new Error('Could not load ' + file);
        return response.json();
    }
    async function loadCollection() {
        const data = await Promise.all([
            load('../../reviewer-data/results.json'), load('../../reviewer-data/paper-cards.json'),
            load('../../reviewer-data/principles.json'), load('cluster-trees.json').catch(() => null)
        ]);
        startExplorer(...data);
    }
    loadCollection().catch(error => {
        document.getElementById('status').textContent = 'Could not load cluster data. Please reload the page.';
        console.error(error);
    });
}
