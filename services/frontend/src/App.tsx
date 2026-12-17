import { SiteHeader } from './components/SiteHeader'
import { ProjectIntro } from './components/ProjectIntro'
import { ContributionForm } from './features/contributions/ContributionForm'
import './App.css'

function App() {
    return (
        <>
            <SiteHeader />
            <main
                id="accueil"
                className="page"
            >
                <ProjectIntro />
                <div className="contribution-layout">
                    <ContributionForm />
                    <aside
                        className="photo-guide"
                        aria-labelledby="guide-title"
                    >
                        <h2 id="guide-title">Une photo idéale ?</h2>
                        <ul className="guide-list">
                            <li>
                                <strong>De dessus ou de dessous</strong>
                                <span>Sans déplacer votre araignée.</span>
                            </li>
                            <li>
                                <strong>Corps entier visible</strong>
                                <span>Céphalothorax et abdomen.</span>
                            </li>
                            <li>
                                <strong>Nette et sans filtre</strong>
                                <span>Avec une lumière naturelle.</span>
                            </li>
                        </ul>
                        <p className="guide-note">Les autres angles sont aussi les bienvenus !</p>
                    </aside>
                </div>
            </main>
            <footer className="site-footer">
                Phidippus Lab · Un projet pédagogique et collaboratif
            </footer>
        </>
    )
}

export default App
