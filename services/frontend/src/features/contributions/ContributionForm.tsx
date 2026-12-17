import { useEffect, useRef, useState } from 'react'
import type { FormEvent, DragEvent } from 'react'
import {
    emptyPhotoMetadata,
    fetchContributionPolicy,
    fetchSpecies,
    submitContribution,
} from '../../api/contributions'
import type {
    ContributionPolicy,
    ContributionReceipt,
    PhotoDraft,
    SpeciesOption,
} from '../../api/contributions'
import { PhotoCard } from './PhotoCard'

const initialPermissions = { consent: false, publicGallery: false, publicDataset: false }

export function ContributionForm() {
    const [policy, setPolicy] = useState<ContributionPolicy | null>(null)
    const [policyError, setPolicyError] = useState('')
    const [reload, setReload] = useState(0)
    const [species, setSpecies] = useState<SpeciesOption[]>([])
    const [sameSpider, setSameSpider] = useState(false)
    const [photos, setPhotos] = useState<PhotoDraft[]>([])
    const [permissions, setPermissions] = useState(initialPermissions)
    const [error, setError] = useState('')
    const [sending, setSending] = useState(false)
    const [dragging, setDragging] = useState(false)
    const [receipt, setReceipt] = useState<ContributionReceipt | null>(null)
    const fileInput = useRef<HTMLInputElement>(null)
    const objectUrls = useRef(new Set<string>())
    const nextId = useRef(0)
    const submitting = useRef(false)

    useEffect(() => {
        const controller = new AbortController()
        fetchContributionPolicy(controller.signal)
            .then(setPolicy)
            .catch(() => {
                if (!controller.signal.aborted)
                    setPolicyError('Impossible de charger les conditions de contribution.')
            })
        fetchSpecies(controller.signal)
            .then(setSpecies)
            .catch(() => {
                if (!controller.signal.aborted) setSpecies([])
            })
        return () => controller.abort()
    }, [reload])

    useEffect(() => {
        const urls = objectUrls.current
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url))
            urls.clear()
        }
    }, [])

    function addFiles(files: FileList | File[]) {
        if (!policy || submitting.current) return
        const accepted: PhotoDraft[] = []
        const rejected: string[] = []
        const remaining = policy.max_photos - photos.length

        for (const file of Array.from(files)) {
            if (accepted.length >= remaining) {
                rejected.push(`Vous pouvez ajouter au maximum ${policy.max_photos} photos.`)
                break
            }
            if (!policy.allowed_mime_types.includes(file.type)) {
                rejected.push(`${file.name} : format non accepté.`)
                continue
            }
            if (!file.size || file.size > policy.max_photo_size_kb * 1024) {
                rejected.push(`${file.name} : taille non acceptée.`)
                continue
            }
            const previewUrl = URL.createObjectURL(file)
            objectUrls.current.add(previewUrl)
            accepted.push({
                id: String(nextId.current++),
                file,
                previewUrl,
                orientation: 'unknown',
                observedOn: '',
                notes: '',
                metadata: emptyPhotoMetadata(),
            })
        }
        if (accepted.length) setSameSpider(false)
        setPhotos((previous) => [...previous, ...accepted])
        setError(rejected.join(' '))
        if (fileInput.current) fileInput.current.value = ''
    }

    function removePhoto(id: string) {
        const photo = photos.find((item) => item.id === id)
        if (photo) {
            URL.revokeObjectURL(photo.previewUrl)
            objectUrls.current.delete(photo.previewUrl)
        }
        setSameSpider(false)
        setPhotos((previous) => previous.filter((item) => item.id !== id))
    }

    function updatePhoto(
        id: string,
        changes: Partial<Pick<PhotoDraft, 'orientation' | 'observedOn' | 'notes' | 'metadata'>>,
    ) {
        setPhotos((previous) =>
            previous.map((photo) => (photo.id === id ? { ...photo, ...changes } : photo)),
        )
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()
        setDragging(false)
        addFiles(event.dataTransfer.files)
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (submitting.current || !policy || !photos.length || !permissions.consent) return
        submitting.current = true
        setSending(true)
        setError('')
        try {
            const result = await submitContribution(policy, { photos, ...permissions, sameSpider })
            objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
            objectUrls.current.clear()
            setPhotos([])
            setSameSpider(false)
            setPermissions(initialPermissions)
            setReceipt(result)
        } catch (exception) {
            setError(exception instanceof Error ? exception.message : 'L’envoi a échoué.')
        } finally {
            submitting.current = false
            setSending(false)
        }
    }

    if (receipt) {
        return (
            <section
                id="contribuer"
                className="form-panel receipt"
                aria-live="polite"
            >
                <p className="eyebrow">Contribution reçue</p>
                <h2>Merci pour votre participation !</h2>
                <p>
                    Vos photographies ont bien été reçues. Elles seront traitées puis examinées
                    avant leur utilisation.
                </p>
                <p className="reference">Référence : {receipt.id}</p>
                <button
                    className="button primary"
                    type="button"
                    onClick={() => setReceipt(null)}
                >
                    Ajouter une autre observation
                </button>
            </section>
        )
    }

    return (
        <section
            id="contribuer"
            className="form-panel"
        >
            <div className="section-heading">
                <h2>Ajouter une observation</h2>
                <p>Une ou plusieurs photos, sans compte.</p>
            </div>

            {!policy && (
                <div
                    role="status"
                    className="notice"
                >
                    {policyError || 'Chargement des conditions de contribution...'}
                    {policyError && (
                        <button
                            className="text-button"
                            type="button"
                            onClick={() => {
                                setPolicyError('')
                                setReload((value) => value + 1)
                            }}
                        >
                            Réessayer
                        </button>
                    )}
                </div>
            )}

            {policy && (
                <form onSubmit={handleSubmit}>
                    <div
                        className={`upload-zone ${dragging ? 'is-dragging' : ''}`}
                        onDragOver={(event) => {
                            event.preventDefault()
                            if (!sending) setDragging(true)
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                    >
                        <div
                            className="upload-mark"
                            aria-hidden="true"
                        >
                            +
                        </div>
                        <p className="upload-title">Déposez vos photos ici</p>
                        <button
                            type="button"
                            className="button secondary"
                            onClick={() => fileInput.current?.click()}
                            disabled={sending || photos.length >= policy.max_photos}
                        >
                            Parcourir mes photos
                        </button>
                        <input
                            ref={fileInput}
                            type="file"
                            accept={policy.allowed_mime_types.join(',')}
                            multiple
                            hidden
                            disabled={sending || photos.length >= policy.max_photos}
                            onChange={(event) => {
                                if (event.target.files) addFiles(event.target.files)
                            }}
                        />
                        <small>
                            {policy.allowed_mime_types
                                .map((type) => type.split('/').pop()?.toUpperCase())
                                .join(', ')}{' '}
                            · {policy.max_photo_size_kb / 1024} Mo par photo · {photos.length}/
                            {policy.max_photos} photos
                        </small>
                    </div>

                    {photos.length > 1 && (
                        <label className="check-row same-spider">
                            <input
                                type="checkbox"
                                checked={sameSpider}
                                disabled={sending}
                                onChange={(event) => setSameSpider(event.target.checked)}
                            />
                            <span>Ces photos représentent la même araignée.</span>
                        </label>
                    )}

                    {photos.length > 0 && (
                        <div className="photo-list">
                            {photos.map((photo, index) => (
                                <PhotoCard
                                    key={photo.id}
                                    photo={photo}
                                    index={index}
                                    species={species}
                                    disabled={sending}
                                    onChange={updatePhoto}
                                    onRemove={removePhoto}
                                />
                            ))}
                        </div>
                    )}

                    {photos.length > 0 && (
                        <fieldset
                            className="permissions"
                            disabled={sending}
                        >
                            <legend>Autorisations d’utilisation</legend>
                            <p>
                                Merci de partager uniquement des photographies dont vous êtes
                                l’auteur ou pour lesquelles vous disposez d’une autorisation.
                            </p>
                            <label className="check-row">
                                <input
                                    type="checkbox"
                                    required
                                    checked={permissions.consent}
                                    onChange={(event) =>
                                        setPermissions((previous) => ({
                                            ...previous,
                                            consent: event.target.checked,
                                        }))
                                    }
                                />
                                <span>
                                    <strong>
                                        J’accepte les utilisations suivantes (obligatoire)
                                    </strong>
                                    <span className="consent-text">
                                        {policy.consents.education}
                                    </span>
                                    <span className="consent-text">
                                        {policy.consents.scientific_research}
                                    </span>
                                    <span className="consent-text">
                                        {policy.consents.model_training}
                                    </span>
                                </span>
                            </label>
                            <label className="check-row">
                                <input
                                    type="checkbox"
                                    checked={permissions.publicGallery}
                                    onChange={(event) =>
                                        setPermissions((previous) => ({
                                            ...previous,
                                            publicGallery: event.target.checked,
                                        }))
                                    }
                                />
                                <span>
                                    {policy.consents.public_gallery} <small>(facultatif)</small>
                                </span>
                            </label>
                            <label className="check-row">
                                <input
                                    type="checkbox"
                                    checked={permissions.publicDataset}
                                    onChange={(event) =>
                                        setPermissions((previous) => ({
                                            ...previous,
                                            publicDataset: event.target.checked,
                                        }))
                                    }
                                />
                                <span>
                                    {policy.consents.public_dataset} <small>(facultatif)</small>
                                </span>
                            </label>
                        </fieldset>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className="error"
                        >
                            {error}
                        </div>
                    )}
                    <button
                        className="button primary submit-button"
                        type="submit"
                        disabled={sending || !photos.length || !permissions.consent}
                    >
                        {sending ? 'Envoi en cours...' : 'Envoyer ma contribution'}
                    </button>
                    <p className="form-note">Photos privées par défaut.</p>
                </form>
            )}
        </section>
    )
}
