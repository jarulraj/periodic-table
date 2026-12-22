const {test} = require('node:test');
const assert = require('node:assert/strict');
const {buildIndex, selectCluster, matchingPapers, cutTree, nearestPreset, cardUrl} = require('./clusters');
const trees = require('./cluster-trees.json');
const similarity = require('./similarity');
const results = require('../../reviewer-data/results.json');
const cards = require('../../reviewer-data/paper-cards.json');
const names = require('../../reviewer-data/principles.json');

const index = buildIndex(results, cards, names);
const select = query => selectCluster(index, new URLSearchParams(query));

test('VLDB card links keep the snapshot and the cluster view, including non-default cuts', () => {
    const view = buildIndex(results, cards, names, trees, 16);
    const athena = view.papers.get('vldb2023-208');
    assert.equal(athena.C, 'C16');
    assert.equal(cardUrl(athena, athena.C, 16), './?paper=vldb2023-208&snapshot=vldb2023&group=C16&k=16');
    assert.equal(cardUrl(athena, athena.E, 16), './?paper=vldb2023-208&snapshot=vldb2023&group=E2&k=16');
    assert.equal(cardUrl(index.papers.get('vldb2023-57'), 'C2'), './?paper=vldb2023-57&snapshot=vldb2023&group=C2');
});

test('old links snap to the five slider settings without adding a stop', () => {
    const preset = k => nearestPreset(k, results.groups.length);
    const counts = Array.from({length: trees.max - trees.min + 1}, (_, i) => preset(trees.min + i));
    assert.deepEqual([...new Set(counts)], [4, 8, 12, 16, 24]);
    assert.equal(preset(23), 24);
    assert.equal(preset(17), 16);
    for (const k of [0, NaN, 3, 12.5, 25]) assert.equal(preset(k), 12);
});

test('both trees recover the published groups in order; invalid cuts keep published names and members', () => {
    const k = results.groups.length;
    assert.deepEqual(cutTree(trees.C, k), results.groups.map(g => g.members.map(Number)));
    assert.deepEqual(cutTree(trees.E, k), results.abstract_groups.map(g => g.map(Number)));
    for (const value of [k, undefined, NaN, k + 0.5, trees.min - 1, trees.max + 1]) {
        const view = buildIndex(results, cards, names, trees, value);
        assert.equal(view.published, true);
        assert.deepEqual(view.groups, index.groups);
    }
});

test('each successive tree cut splits one group per view without losing papers or changing the published groups', () => {
    let previous;
    for (let k = trees.min; k <= trees.max; k++) {
        const view = buildIndex(results, cards, names, trees, k);
        assert.equal(view.published, k === results.groups.length);
        for (const mode of ['C', 'E']) {
            const groups = [...view.groups.values()].filter(g => g.mode === mode);
            assert.equal(groups.length, k);
            assert.equal(new Set(groups.flatMap(g => g.items.map(p => p.id))).size, 234);
            for (const group of groups) {
                if (previous) assert.equal(new Set(group.items.map(p => previous.papers.get(p.id)[mode])).size, 1);
                if (!view.published && mode === 'C') assert.equal(group.name, names[group.tags[0][0]]);
            }
        }
        previous = view;
    }
});

test('conference comparison finds cross-cluster matches and keeps similarity independent of the cut', () => {
    const query = 'paper=vldb2023-57';
    assert.equal(select('scope=all').across, false);
    assert.equal(matchingPapers(select(query), 'REmatch', '', similarity).length, 0);
    for (const k of [trees.min, results.groups.length, trees.max]) {
        const view = buildIndex(results, cards, names, trees, k);
        for (const mode of ['C', 'E']) {
            const params = new URLSearchParams(query + '&scope=all&group=' + mode + '1');
            const selection = selectCluster(view, params);
            assert.equal(selection.group.id, selection.source[mode]);
            const all = matchingPapers(selection, '', '', similarity);
            assert.equal(all.length, 233);
            assert.ok(all.every(({p}, i) => p !== selection.source && (!i || all[i - 1].score >= all[i].score)));
            params.set('tags', 'Rw,Se,Wv');
            const filtered = matchingPapers(selectCluster(view, params), 'REmatch', 'Text Processing and Search', similarity);
            assert.equal(filtered.length, 1);
            assert.equal(filtered[0].score, 2 / 3);
        }
    }
});

test('both partitions cover only the 234 VLDB 2023 cards, once each', () => {
    assert.equal(index.papers.size, 234);
    for (const mode of ['C', 'E']) {
        const groups = [...index.groups.values()].filter(g => g.mode === mode);
        assert.equal(groups.length, 12);
        const rows = groups.flatMap(g => g.items.map(p => p.id));
        assert.equal(rows.length, 234);
        assert.equal(new Set(rows).size, 234);
        assert.ok(rows.every(id => id.startsWith('vldb2023-')));
    }
});

test('cluster totals and core counts match the released study', () => {
    for (const record of results.groups) {
        const group = index.groups.get(record.group);
        assert.equal(group.items.length, record.size);
        assert.equal(group.sessions.length, record.session_categories);
        assert.deepEqual(Object.fromEntries(group.tags), record.core_counts);
    }
});

test('example pairs keep their groups and core Jaccard scores in either view', () => {
    for (const pair of results.pairs) {
        const [a, b] = pair.ids.map(id => 'vldb2023-' + id);
        for (const [i, id] of [a, b].entries()) {
            assert.equal(select('paper=' + id).group.id, pair.principle_groups[i]);
            assert.equal(select('group=E1&paper=' + id).group.id, pair.abstract_groups[i]);
        }
        const rows = matchingPapers(select('paper=' + a), '', '', similarity);
        assert.ok(!rows.some(row => row.p.id === a));
        assert.ok(Math.abs(rows.find(row => row.p.id === b).score - pair.jaccard) < 1e-6);
        assert.ok(rows.every((row, i) => !i || row.score <= rows[i - 1].score));
    }
});

test('C2 supports intersecting core tags, search by system, and session filters', () => {
    const group = select('group=C2&tags=Rw,Wv');
    const matches = (q, s) => matchingPapers(group, q, s, similarity).map(row => row.p.id);
    assert.equal(matches('', '').length, 12);
    assert.deepEqual(matches('bulk fiba', 'Sketching and Streaming'), ['vldb2023-57']);
    assert.deepEqual(matches('DCM', 'Optimizing Queries and Beyond'), ['vldb2023-34']);
    assert.deepEqual(matches('DCM', 'Sketching and Streaming'), []);
    assert.equal(select('group=C999&paper=vldb2003-1').source, undefined);
});
