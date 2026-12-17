import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchContributionPolicy, submitContribution } from '../src/api/contributions.ts'

const policy = {
    policy_version: '1.0',
    max_photos: 5,
    max_photo_size_kb: 10240,
    allowed_mime_types: ['image/png'],
    consents: {
        education: 'education',
        scientific_research: 'research',
        model_training: 'training',
        public_gallery: 'gallery',
        public_dataset: 'dataset',
    },
}

test('reads policy and submits a photo without biological metadata', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url, options) => {
        if (url === '/api/v1/contribution-policy') return Response.json({ data: policy })
        assert.equal(url, '/api/v1/contributions')
        assert.equal(options.method, 'POST')
        assert.equal(options.body.get('policy_version'), '1.0')
        assert.equal(options.body.get('consent'), '1')
        assert.equal(options.body.get('public_gallery'), '0')
        assert.equal(options.body.get('public_dataset'), '0')
        assert.equal(options.body.get('photos[0][file]').name, 'spider.png')
        assert.equal(options.body.get('photos[0][orientation]'), 'unknown')
        assert.equal(options.body.has('photos[0][observed_on]'), false)
        assert.equal(options.body.has('photos[0][notes]'), false)
        return Response.json({ data: { id: 'test-id', status: 'received' } }, { status: 201 })
    })
    const loadedPolicy = await fetchContributionPolicy()
    assert.deepEqual(loadedPolicy, policy)
    const receipt = await submitContribution(loadedPolicy, {
        photos: [
            {
                id: '1',
                file: new File(['mock'], 'spider.png', { type: 'image/png' }),
                previewUrl: '',
                orientation: 'unknown',
                observedOn: '',
                notes: '',
            },
        ],
        consent: true,
        publicGallery: false,
        publicDataset: false,
    })
    assert.equal(receipt.id, 'test-id')
})

test('reports Laravel validation error without simulating success', async (t) => {
    t.mock.method(globalThis, 'fetch', async () =>
        Response.json(
            {
                errors: { 'photos.0.file': ['Photo invalide.'] },
            },
            { status: 422 },
        ),
    )
    await assert.rejects(
        submitContribution(policy, {
            photos: [],
            consent: true,
            publicGallery: false,
            publicDataset: false,
        }),
        /Photo invalide/,
    )
})

test('rejects unexpected policy response', async (t) => {
    t.mock.method(globalThis, 'fetch', async () =>
        Response.json({ data: { policy_version: '1.0' } }),
    )
    await assert.rejects(fetchContributionPolicy(), /conditions de contribution/)
})

test('sends optional metadata and explicit same-spider declaration', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url, options) => {
        assert.equal(url, '/api/v1/contributions')
        const body = options.body
        assert.equal(body.get('same_spider'), '1')
        assert.equal(body.get('photos[0][species_id]'), '2')
        assert.equal(body.get('photos[0][sex]'), 'female')
        assert.equal(body.get('photos[0][last_meal_on]'), '2026-12-10')
        assert.equal(body.get('photos[0][instar]'), '7')
        assert.equal(body.get('photos[0][suspected_premolt]'), 'no')
        assert.equal(body.get('photos[0][prey_type]'), 'mouche')
        assert.equal(body.get('photos[0][prey_size_mm]'), '3.5')
        assert.equal(body.get('photos[0][meal_context]'), 'after')
        assert.equal(body.get('photos[1][species_name]'), 'Phidippus sp.')
        assert.equal(body.has('photos[1][species_id]'), false)
        assert.equal(body.has('photos[1][sex]'), false)
        return Response.json({ data: { id: 'group', status: 'received' } }, { status: 201 })
    })
    const { emptyPhotoMetadata } = await import('../src/api/contributions.ts')
    const base = {
        file: new File(['mock'], 'spider.png', { type: 'image/png' }),
        previewUrl: '',
        orientation: 'dorsal',
        observedOn: '2026-12-11',
        notes: '',
    }
    const receipt = await submitContribution(policy, {
        photos: [
            {
                ...base,
                id: '1',
                metadata: {
                    ...emptyPhotoMetadata(),
                    speciesId: '2',
                    sex: 'female',
                    lastMealOn: '2026-12-10',
                    instar: '7',
                    suspectedPremolt: 'no',
                    preyType: 'mouche',
                    preySizeMm: '3.5',
                    mealContext: 'after',
                },
            },
            {
                ...base,
                id: '2',
                metadata: {
                    ...emptyPhotoMetadata(),
                    speciesId: 'other',
                    speciesName: 'Phidippus sp.',
                },
            },
        ],
        consent: true,
        publicGallery: false,
        publicDataset: false,
        sameSpider: true,
    })
    assert.equal(receipt.id, 'group')
})

test('loads species from Laravel data envelope', async (t) => {
    const { fetchSpecies } = await import('../src/api/contributions.ts')
    t.mock.method(globalThis, 'fetch', async (url) => {
        assert.equal(url, '/api/v1/species')
        return Response.json({
            data: [
                { id: 2, scientific_name: 'Phidippus regius', common_name: 'Regal jumping spider' },
            ],
        })
    })
    assert.deepEqual(await fetchSpecies(), [{ id: 2, scientific_name: 'Phidippus regius' }])
})
