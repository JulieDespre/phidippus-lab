import { emptyPhotoMetadata } from '../../api/contributions'
import type { Orientation, PhotoDraft, PhotoMetadata, SpeciesOption } from '../../api/contributions'

const orientations: { value: Orientation; label: string }[] = [
    { value: 'unknown', label: 'Inconnue' },
    { value: 'dorsal', label: 'Dessus (dorsale)' },
    { value: 'ventral', label: 'Dessous (ventrale)' },
    { value: 'lateral', label: 'Profil' },
    { value: 'frontal', label: 'Face' },
    { value: 'oblique', label: 'Oblique' },
]

type Props = {
    photo: PhotoDraft
    index: number
    species: SpeciesOption[]
    disabled: boolean
    onChange: (
        id: string,
        changes: Partial<Pick<PhotoDraft, 'orientation' | 'observedOn' | 'notes' | 'metadata'>>,
    ) => void
    onRemove: (id: string) => void
}

export function PhotoCard({ photo, index, species, disabled, onChange, onRemove }: Props) {
    const metadata = photo.metadata ?? emptyPhotoMetadata()
    const date = new Date()
    const today = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-')

    function updateMetadata<K extends keyof PhotoMetadata>(key: K, value: PhotoMetadata[K]) {
        onChange(photo.id, { metadata: { ...metadata, [key]: value } })
    }

    return (
        <article className="photo-card biological-card">
            <div className="photo-card-heading">
                <img
                    className="photo-preview"
                    src={photo.previewUrl}
                    alt={`Aperçu de la photographie ${index + 1}`}
                />
                <div className="photo-details">
                    <div className="photo-title">
                        <p title={photo.file.name}>{photo.file.name}</p>
                        <button
                            type="button"
                            className="text-button"
                            disabled={disabled}
                            onClick={() => onRemove(photo.id)}
                            aria-label={`Retirer la photo ${index + 1}`}
                        >
                            Retirer
                        </button>
                    </div>
                    <div className="photo-fields">
                        <label>
                            Orientation
                            <select
                                disabled={disabled}
                                value={photo.orientation}
                                onChange={(event) =>
                                    onChange(photo.id, {
                                        orientation: event.target.value as Orientation,
                                    })
                                }
                            >
                                {orientations.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Date de la photo
                            <input
                                type="date"
                                disabled={disabled}
                                max={today}
                                value={photo.observedOn}
                                onChange={(event) =>
                                    onChange(photo.id, { observedOn: event.target.value })
                                }
                            />
                        </label>
                    </div>
                </div>
            </div>
            <details
                className="photo-extra biological-details"
                onInvalid={(event) => {
                    event.currentTarget.open = true
                }}
            >
                <summary>Ajouter des informations sur cette araignée (facultatif)</summary>

                <fieldset
                    disabled={disabled}
                    className="metadata-section"
                >
                    <legend>Votre Phidippus</legend>
                    <div className="photo-fields">
                        <label>
                            Espèce
                            <select
                                value={metadata.speciesId}
                                onChange={(event) => {
                                    onChange(photo.id, {
                                        metadata: {
                                            ...metadata,
                                            speciesId: event.target.value,
                                            speciesName: '',
                                        },
                                    })
                                }}
                            >
                                <option value="">Je ne sais pas</option>
                                {species.map((item) => (
                                    <option
                                        key={item.id}
                                        value={item.id}
                                    >
                                        {item.scientific_name}
                                    </option>
                                ))}
                                <option value="other">Autre / saisie libre</option>
                            </select>
                        </label>
                        <label>
                            Nom de l’araignée
                            <input
                                value={metadata.spiderName}
                                maxLength={100}
                                onChange={(event) =>
                                    updateMetadata('spiderName', event.target.value)
                                }
                            />
                        </label>
                        {metadata.speciesId === 'other' && (
                            <label>
                                Nom de l’espèce
                                <input
                                    value={metadata.speciesName}
                                    maxLength={200}
                                    onChange={(event) =>
                                        updateMetadata('speciesName', event.target.value)
                                    }
                                />
                            </label>
                        )}
                        <label>
                            Sexe
                            <select
                                value={metadata.sex}
                                onChange={(event) =>
                                    updateMetadata(
                                        'sex',
                                        event.target.value as PhotoMetadata['sex'],
                                    )
                                }
                            >
                                <option value="unknown">Inconnu</option>
                                <option value="female">Femelle</option>
                                <option value="male">Mâle</option>
                            </select>
                        </label>
                        <label>
                            Stade
                            <select
                                value={metadata.lifeStage}
                                onChange={(event) =>
                                    updateMetadata(
                                        'lifeStage',
                                        event.target.value as PhotoMetadata['lifeStage'],
                                    )
                                }
                            >
                                <option value="unknown">Inconnu</option>
                                <option value="juvenile">Juvénile</option>
                                <option value="subadult">Subadulte</option>
                                <option value="adult">Adulte</option>
                            </select>
                        </label>
                        <label>
                            Instar (si connu)
                            <input
                                type="number"
                                min={1}
                                max={50}
                                step={1}
                                value={metadata.instar}
                                onChange={(event) => updateMetadata('instar', event.target.value)}
                            />
                        </label>
                        <label>
                            Prémue suspectée
                            <select
                                value={metadata.suspectedPremolt}
                                onChange={(event) =>
                                    updateMetadata(
                                        'suspectedPremolt',
                                        event.target.value as PhotoMetadata['suspectedPremolt'],
                                    )
                                }
                            >
                                <option value="unknown">Je ne sais pas</option>
                                <option value="yes">Oui</option>
                                <option value="no">Non</option>
                            </select>
                        </label>
                    </div>
                </fieldset>

                <fieldset
                    disabled={disabled}
                    className="metadata-section"
                >
                    <legend>Dernier repas</legend>
                    <div className="photo-fields">
                        <label>
                            Dernier repas consommé à la date de la photo
                            <input
                                type="date"
                                max={photo.observedOn || today}
                                value={metadata.lastMealOn}
                                onChange={(event) =>
                                    updateMetadata('lastMealOn', event.target.value)
                                }
                            />
                        </label>
                        <label>
                            Contexte de la photo
                            <select
                                value={metadata.mealContext}
                                onChange={(event) =>
                                    updateMetadata(
                                        'mealContext',
                                        event.target.value as PhotoMetadata['mealContext'],
                                    )
                                }
                            >
                                <option value="unknown">Inconnu</option>
                                <option value="before">Avant un repas</option>
                                <option value="after">Après un repas</option>
                                <option value="other">Autre contexte</option>
                            </select>
                        </label>
                        <label>
                            Type de proie
                            <input
                                value={metadata.preyType}
                                maxLength={100}
                                placeholder="Ex. mouche"
                                onChange={(event) => updateMetadata('preyType', event.target.value)}
                            />
                        </label>
                        <label>
                            Taille approximative (mm)
                            <input
                                type="number"
                                min={0.1}
                                max={200}
                                step={0.1}
                                value={metadata.preySizeMm}
                                onChange={(event) =>
                                    updateMetadata('preySizeMm', event.target.value)
                                }
                            />
                        </label>
                    </div>
                    <label>
                        Autres observations
                        <textarea
                            rows={2}
                            maxLength={2000}
                            value={photo.notes}
                            onChange={(event) => onChange(photo.id, { notes: event.target.value })}
                        />
                    </label>
                </fieldset>
            </details>
        </article>
    )
}
