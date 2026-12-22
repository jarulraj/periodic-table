const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cards = require('../../reviewer-data/paper-cards.json');
const names = require('../../reviewer-data/principles.json');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];

async function explorer(search, files) {
    const requests = [];
    const context = vm.createContext({
        window: {location: {search, pathname: '/explorer/'}},
        document: {addEventListener() {}},
        URLSearchParams,
        PaperEquationReviews: require('./equation-reviews'),
        PrincipleTags: require('../../assets/principle-tags'),
        fetch: async file => {
            requests.push(file);
            return {ok: !!files[file], json: async () => files[file]};
        }
    });
    vm.runInContext(script, context);
    await context.loadPaperCards();
    return {context, requests};
}

test('snapshot reads only the study cards, including their original equations and evidence', async () => {
    const files = {'../../reviewer-data/paper-cards.json': cards, '../../reviewer-data/principles.json': names};
    const {context, requests} = await explorer('?paper=vldb2023-208&snapshot=vldb2023&group=C16&k=16', files);
    assert.deepEqual(requests, Object.keys(files));
    assert.equal(vm.runInContext('PAPERS.length', context), 234);
    assert.equal(vm.runInContext('Object.keys(PRINCIPLES).length', context), 52);
    for (const card of cards) {
        const paper = context.findPaperByIdentifier(card.paper_id);
        if (card.source_id !== 'vldb2023') {
            assert.equal(paper, null);
            continue;
        }
        assert.equal(context.paperCard(paper), card);
        assert.deepEqual(context.paperEquation(card), context.recordedPaperEquation(card));
        assert.deepEqual(context.paperPhysicalProperties(card), card.physical_properties);
        for (const tag of card.core_principle_tags) assert.ok(paper.tags.includes(tag), card.paper_id);
        const evidence = context.renderEquationEvidence(card);
        assert.ok(evidence.includes(context.escapeHtml(card.one_sentence_mechanism)), card.paper_id);
    }
    assert.equal(context.clusterUrl('vldb2023-208'), 'clusters.html?paper=vldb2023-208&group=C16&k=16');
    assert.equal(context.similarPaperUrl('vldb2023-50'), '/explorer/?paper=vldb2023-50&snapshot=vldb2023&group=C16&k=16');
});

test('missing snapshot never falls back to current tags', async () => {
    const {context, requests} = await explorer('?snapshot=vldb2023', {});
    assert.ok(requests.every(file => file.startsWith('../../reviewer-data/')));
    assert.match(vm.runInContext('paperCardLoadError', context), /manuscript snapshot/);
});

test('direct links still use the reviewed equation and current catalog', async () => {
    const {context, requests} = await explorer('?paper=vldb2023-208', {
        '../../examples/vldb23-osdi23-crossref/paper-cards.json': require('../../examples/vldb23-osdi23-crossref/paper-cards.json')
    });
    assert.ok(!requests.some(file => file.includes('reviewer-data')));
    const card = context.paperCard(context.findPaperByIdentifier('vldb2023-208'));
    assert.deepEqual(card.core_principle_tags, ['Bb', 'Dc', 'Au']);
    assert.equal(card.usagesByTag.Al, undefined);
    assert.deepEqual(context.paperEquation(card).tags, card.core_principle_tags);
    assert.equal(context.similarPaperUrl('vldb2023-50'), '/explorer/?paper=vldb2023-50');
});
