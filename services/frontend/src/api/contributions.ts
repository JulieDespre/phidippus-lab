export type ConsentPurpose =
    'education' | 'scientific_research' | 'model_training' | 'public_gallery' | 'public_dataset'

export type ContributionPolicy = {
    policy_version: string
    max_photos: number
    max_photo_size_kb: number
    allowed_mime_types: string[]
    consents: Record<ConsentPurpose, string>
}

export type Orientation = 'unknown' | 'dorsal' | 'ventral' | 'lateral' | 'frontal' | 'oblique'

export type PhotoMetadata = {
    speciesId: string
    speciesName: string
    spiderName: string
    sex: 'unknown' | 'male' | 'female'
    lifeStage: 'unknown' | 'juvenile' | 'subadult' | 'adult'
    instar: string
    suspectedPremolt: 'unknown' | 'yes' | 'no'
    mealContext: 'unknown' | 'before' | 'after' | 'other'
    lastMealOn: string
    preyType: string
    preySizeMm: string
}

export type SpeciesOption = {
    id: number
    scientific_name: string
}

export function emptyPhotoMetadata(): PhotoMetadata {
    return {
        speciesId: '',
        speciesName: '',
        spiderName: '',
        sex: 'unknown',
        lifeStage: 'unknown',
        instar: '',
        suspectedPremolt: 'unknown',
        mealContext: 'unknown',
        lastMealOn: '',
        preyType: '',
        preySizeMm: '',
    }
}

export type PhotoDraft = {
    id: string
    file: File
    previewUrl: string
    orientation: Orientation
    observedOn: string
    notes: string
    metadata?: PhotoMetadata
}

export type ContributionDraft = {
    photos: PhotoDraft[]
    consent: boolean
    publicGallery: boolean
    publicDataset: boolean
    sameSpider?: boolean
}

export type ContributionReceipt = {
    id: string
    status: 'received'
}

async function parseResponse(response: Response): Promise<unknown> {
    const data: unknown = await response.json().catch(() => null)

    if (!response.ok) {
        if (response.status === 422 && data && typeof data === 'object' && 'errors' in data) {
            const errors = data.errors
            if (errors && typeof errors === 'object') {
                const messages = Object.values(errors)
                    .flat()
                    .filter((value): value is string => typeof value === 'string')
                if (messages.length) throw new Error(messages.join(' '))
            }
        }
        if (response.status === 429)
            throw new Error('Trop de tentatives. Réessayez un peu plus tard.')
        if (response.status === 413) throw new Error('Les fichiers sont trop volumineux.')
        throw new Error('Le service est momentanément indisponible. Réessayez plus tard.')
    }

    return data
}

function dataObject(payload: unknown): Record<string, unknown> {
    if (
        !payload ||
        typeof payload !== 'object' ||
        !('data' in payload) ||
        !payload.data ||
        typeof payload.data !== 'object'
    ) {
        throw new Error('Le serveur a retourné une réponse inattendue.')
    }
    return payload.data as Record<string, unknown>
}

export async function fetchContributionPolicy(signal?: AbortSignal): Promise<ContributionPolicy> {
    const response = await fetch('/api/v1/contribution-policy', {
        headers: { Accept: 'application/json' },
        signal,
    })
    const data = dataObject(await parseResponse(response))
    const purposes: ConsentPurpose[] = [
        'education',
        'scientific_research',
        'model_training',
        'public_gallery',
        'public_dataset',
    ]
    if (
        typeof data.policy_version !== 'string' ||
        typeof data.max_photos !== 'number' ||
        !Number.isInteger(data.max_photos) ||
        data.max_photos < 1 ||
        typeof data.max_photo_size_kb !== 'number' ||
        data.max_photo_size_kb < 1 ||
        !Array.isArray(data.allowed_mime_types) ||
        !data.allowed_mime_types.every((value) => typeof value === 'string') ||
        !data.consents ||
        typeof data.consents !== 'object' ||
        !purposes.every(
            (purpose) => typeof (data.consents as Record<string, unknown>)[purpose] === 'string',
        )
    ) {
        throw new Error('Les conditions de contribution ne sont pas disponibles.')
    }
    return data as ContributionPolicy
}

export async function fetchSpecies(signal?: AbortSignal): Promise<SpeciesOption[]> {
    const response = await fetch('/api/v1/species', {
        headers: { Accept: 'application/json' },
        signal,
    })
    const payload = await parseResponse(response)
    const rows = Array.isArray(payload)
        ? payload
        : payload && typeof payload === 'object' && 'data' in payload
          ? payload.data
          : null

    if (
        !Array.isArray(rows) ||
        !rows.every(
            (row) =>
                row &&
                typeof row === 'object' &&
                typeof row.id === 'number' &&
                Number.isInteger(row.id) &&
                typeof row.scientific_name === 'string',
        )
    ) {
        throw new Error('La liste des espèces est indisponible.')
    }
    return rows.map((row) => ({ id: row.id, scientific_name: row.scientific_name }))
}

export async function submitContribution(
    policy: ContributionPolicy,
    draft: ContributionDraft,
): Promise<ContributionReceipt> {
    const body = new FormData()
    body.append('policy_version', policy.policy_version)
    body.append('consent', draft.consent ? '1' : '0')
    body.append('public_gallery', draft.publicGallery ? '1' : '0')
    body.append('public_dataset', draft.publicDataset ? '1' : '0')
    body.append('same_spider', draft.sameSpider && draft.photos.length > 1 ? '1' : '0')

    draft.photos.forEach((photo, index) => {
        const field = `photos[${index}]`
        body.append(`${field}[file]`, photo.file)
        body.append(`${field}[orientation]`, photo.orientation)
        if (photo.observedOn) body.append(`${field}[observed_on]`, photo.observedOn)
        if (photo.notes.trim()) body.append(`${field}[notes]`, photo.notes.trim())

        if (photo.metadata) {
            const m = photo.metadata
            const metadataFields: Record<string, string> = {
                species_id: m.speciesId === 'other' ? '' : m.speciesId,
                species_name: m.speciesId === 'other' ? m.speciesName.trim() : '',
                spider_name: m.spiderName.trim(),
                sex: m.sex === 'unknown' ? '' : m.sex,
                life_stage: m.lifeStage === 'unknown' ? '' : m.lifeStage,
                instar: m.instar,
                suspected_premolt: m.suspectedPremolt === 'unknown' ? '' : m.suspectedPremolt,
                meal_context: m.mealContext === 'unknown' ? '' : m.mealContext,
                last_meal_on: m.lastMealOn,
                prey_type: m.preyType.trim(),
                prey_size_mm: m.preySizeMm,
            }
            Object.entries(metadataFields).forEach(([name, value]) => {
                if (value) body.append(`${field}[${name}]`, value)
            })
        }
    })

    const response = await fetch('/api/v1/contributions', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
    })

    const data = dataObject(await parseResponse(response))
    if (typeof data.id !== 'string' || data.status !== 'received') {
        throw new Error(
            'La confirmation du serveur est inattendue. Vérifiez votre envoi avant de réessayer.',
        )
    }
    return { id: data.id, status: 'received' }
}
