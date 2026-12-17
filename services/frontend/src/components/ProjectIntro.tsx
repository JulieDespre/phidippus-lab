import { useState } from 'react'

export function ProjectIntro() {
    const [hasPhoto, setHasPhoto] = useState(true)

    return (
        <section
            className={`project-intro${hasPhoto ? '' : ' no-photo'}`}
            id="projet"
        >
            <div className="intro-copy">
                <p className="eyebrow">Un projet mère-fils</p>
                <h1>
                    Vos petites merveilles
                    <br />
                    nous intéressent.
                </h1>
                <p>
                    Partagez vos photos de Phidippus pour notre projet de découverte des araignées
                    sauteuses.
                </p>
                <a
                    className="button primary"
                    href="#contribuer"
                >
                    Je partage mes photos
                </a>
                <span className="intro-note">Une seule photo suffit.</span>
            </div>
            {hasPhoto && (
                <figure className="intro-photo">
                    <img
                        src="/images/phidippus-cover.jpg"
                        alt="Photographie d’une femelle Phidippus regius"
                        onError={() => setHasPhoto(false)}
                    />
                    <figcaption>
                        <a
                            href="https://commons.wikimedia.org/wiki/File:Female_Phidippus_regius_-_51696617376.jpg"
                            target="_blank"
                            rel="noreferrer"
                        >
                            spidereyes2020 · Wikimedia Commons · CC0
                        </a>
                    </figcaption>
                </figure>
            )}
        </section>
    )
}
