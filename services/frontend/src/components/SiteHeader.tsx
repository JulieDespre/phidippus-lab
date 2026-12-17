export function SiteHeader() {
    return (
        <header className="site-header">
            <div className="site-header-inner">
                <a
                    className="brand"
                    href="#accueil"
                    aria-label="Phidippus Lab, accueil"
                >
                    <img
                        src="/images/logo-transparent.png"
                        alt="Phidippus Lab"
                        width="660"
                        height="287"
                    />
                </a>
                <nav aria-label="Navigation principale">
                    <a href="#projet">Le projet</a>
                    <a
                        className="nav-action"
                        href="#contribuer"
                    >
                        Contribuer
                    </a>
                </nav>
            </div>
        </header>
    )
}
