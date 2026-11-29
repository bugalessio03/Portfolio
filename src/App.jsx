import React, { useState, useEffect, useRef } from 'react';
import { cinematographyProjects } from './CinematographyProjects';
import { soundtracksProjects } from './SoundtracksProjects';
import { gamesProjects } from './GamesProjects';
import './App.css';

export default function App() {
  // 🚀 STATI GLOBALI DELL'INTERFACCIA E DELLO SCORRIMENTO
  const [phase, setPhase] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [navVisible, setNavVisible] = useState(true);
  const lastNativeScrollY = useRef(0);

  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 🚀 STATI DEI PROGETTI AUDIO E GIOCHI
  const [activeTrack, setActiveTrack] = useState(null);
  const [activeGameIndex, setActiveGameIndex] = useState(0);
  const gameListRef = useRef(null);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [isProjectsDropdownOpen, setIsProjectsDropdownOpen] = useState(false);

  // 🚀 STATI DEL FORM "LET'S TALK!"
  const [isTalkOpen, setIsTalkOpen] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);

  // 🚀 STATI PER LA SEZIONE CINEMATOGRAPHY (Scroll-Spy)
  const [activeCineIndex, setActiveCineIndex] = useState(0);
  const cineListRef = useRef(null);

  // 🚀 RIFERIMENTI (REFS) PER ANIMAZIONI E SCROLL
  const verticalTrackRef = useRef(null);
  const gamesSectionRef = useRef(null);
  const controllerRef = useRef(null);
  const gamesContentRef = useRef(null);
  const notesContainerRef = useRef(null);
  const aboutRowRef1 = useRef(null);
  const aboutRowRef2 = useRef(null);

  const aboutImages = [
    "/griglia_1.jpg", "/griglia_5.png", "/griglia_10.png", "/img.png",
    "/Lost_Deer_Anteprima.png", "/griglia_6.png", "/griglia_11.png", "/griglia_17.png",
    "/griglia_3.jpg", "/griglia_7.png", "/griglia_12.png", "/griglia_16.png",
    "/griglia_4.jpg", "/griglia_8.png", "/griglia_13.png", "/griglia_15.png",
    "/griglia_9.png", "/griglia_14.jpg",
  ];

  // Timer per la schermata nera iniziale (Intro)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, []);

  // Generatore di note musicali per lo sfondo parallasse
  const [musicalNotes] = useState(() =>
      Array(150).fill(null).map((_, i) => ({
        id: i,
        char: ['♪', '♫', '♩', '♬', '♭', '♮'][Math.floor(Math.random() * 6)],
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: 0.8 + Math.random() * 1.5,
        opacity: 0.15 + Math.random() * 0.25
      }))
  );

  // Funzione per ricavare l'immagine delle release
  const getReleaseImage = (release) => {
    if (release.type !== 'soundtrack') {
      return release.mediaList ? release.mediaList[1] : (release.previewImg || '/Photo_Home.jpg');
    }
    switch (release.album) {
      case "Her": return "/Her_Anteprima.jpg";
      case "Liber Libertatis": return "/Liber_Libertatis_Anteprima.png";
      case "Pirate Journey": return "/images/cover_pirate.jpg";
      default: return "/Photo_Home.jpg";
    }
  };

  // Database unificato
  const allCinema = cinematographyProjects.map(p => ({...p, type: 'cinematography', emoji: '🎬'}));
  const allSoundtracks = soundtracksProjects.map(p => ({...p, type: 'soundtrack', emoji: '🎻', trackData: p}));
  const allGames = gamesProjects.map(p => ({...p, type: 'games', emoji: '🕹️'}));

  // LATEST RELEASES: Pesca 6 elementi
  const automaticLatestReleases = [
    allCinema[0], allCinema[1],
    allSoundtracks[0], allSoundtracks[1],
    allGames[0], allGames[1]
  ].filter(Boolean);

  // 🚀 ADATTATORE LINK YOUTUBE SENZA AUTOPLAY (Ora parte solo premendo play)
  const getYouTubeEmbed = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=0&mute=0`; // Rimossa l'impostazione di autoplay
    }
    return url;
  };



  // FUNZIONE DI SCORRIMENTO PULITA
  const scrollToSection = (id) => {
    setNavVisible(true);
    setIsTalkOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  // MOTORE DI SCORRIMENTO NATIVO E FASI
  const handleNativeScroll = () => {
    if (!verticalTrackRef.current) return;
    const scrollTop = verticalTrackRef.current.scrollTop;
    const vh = window.innerHeight;

    // Logica Navbar
    if (scrollTop > lastNativeScrollY.current && scrollTop > 50) {
      setNavVisible(false);
    } else if (scrollTop < lastNativeScrollY.current) {
      setNavVisible(true);
    }
    lastNativeScrollY.current = scrollTop;

    // Calcolo Fasi Sfondo
    let newPhase = 0;
    if (scrollTop < vh * 0.8) newPhase = 0;
    else if (scrollTop >= vh * 0.8 && scrollTop < vh * 1.8) newPhase = 1;
    else if (scrollTop >= vh * 1.8 && scrollTop < vh * 2.8) newPhase = 2;
    else if (scrollTop >= vh * 2.8 && scrollTop < vh * 3.8) newPhase = 3;
    else if (scrollTop >= vh * 3.8 && scrollTop < vh * 4.8) newPhase = 4;
    else if (scrollTop >= vh * 4.8 && scrollTop < vh * 5.8) newPhase = 5;
    else newPhase = 6;

    if (phase !== newPhase) setPhase(newPhase);

    // Parallasse
    if (notesContainerRef.current) {
      notesContainerRef.current.style.transform = `translateY(${-scrollTop * 0.2}px)`;
    }

    // Animazione Controller
    if (gamesSectionRef.current && controllerRef.current && gamesContentRef.current) {
      const gamesTop = gamesSectionRef.current.getBoundingClientRect().top;
      let progress = 1 - (gamesTop / vh);
      if (progress < 0) progress = 0;
      if (progress > 1) progress = 1;

      if (progress > 0 && progress < 1) {
        controllerRef.current.style.display = 'flex';
        let opacity = (progress - 0.2) / 0.3;
        if (opacity < 0) opacity = 0;
        if (opacity > 1) opacity = 1;

        let scale = 0.3; let colorAlpha = 1; let bgAlpha = 0.95;

        if (progress >= 0.6) {
          const subProgress = (progress - 0.6) / 0.4;
          scale = 0.3 + (10 * subProgress);
          colorAlpha = 1 - subProgress;
          bgAlpha = 0.95 + (0.05 * subProgress);
        }

        controllerRef.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
        controllerRef.current.style.opacity = opacity;
        controllerRef.current.style.backgroundColor = `rgba(${20*(1-progress)}, ${20*(1-progress)}, ${25*(1-progress)}, ${bgAlpha})`;
        controllerRef.current.style.borderColor = `rgba(255, 255, 255, ${colorAlpha * 0.4})`;
        controllerRef.current.style.color = `rgba(255, 255, 255, ${colorAlpha})`;

        let contentOpacity = 0; let contentScale = 0.8;
        if (progress >= 0.8) {
          const contentProgress = (progress - 0.8) / 0.2;
          contentOpacity = contentProgress;
          contentScale = 0.8 + (0.2 * contentProgress);
        }
        gamesContentRef.current.style.opacity = contentOpacity;
        gamesContentRef.current.style.transform = `scale(${contentScale})`;

      } else if (progress === 1) {
        controllerRef.current.style.display = 'flex';
        controllerRef.current.style.transform = `translate(-50%, -50%) scale(10)`;
        controllerRef.current.style.backgroundColor = `#000000`;
        controllerRef.current.style.borderColor = `transparent`;
        controllerRef.current.style.color = `transparent`;
        gamesContentRef.current.style.opacity = 1;
        gamesContentRef.current.style.transform = `scale(1)`;
      } else {
        controllerRef.current.style.display = 'none';
        gamesContentRef.current.style.opacity = 0;
      }
    }
  };

  // MOTORE SCORRIMENTO CINEMATOGRAPHY
  const handleCineScroll = () => {
    if (!cineListRef.current) return;
    const container = cineListRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.top + containerRect.height / 2;

    const listItems = container.children[0].children;
    let closestIndex = 0;
    let minDistance = Infinity;

    Array.from(listItems).forEach((child, index) => {
      const childRect = child.getBoundingClientRect();
      const childCenter = childRect.top + childRect.height / 2;
      const distance = Math.abs(containerCenter - childCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    if (activeCineIndex !== closestIndex) {
      setActiveCineIndex(closestIndex);
    }
  };

  const handleCineClick = (index) => {
    setActiveCineIndex(index);
    if (cineListRef.current) {
      const container = cineListRef.current;
      const targetElement = container.children[0].children[index];
      const scrollTopPos = targetElement.offsetTop - (container.offsetHeight / 2) + (targetElement.offsetHeight / 2);
      container.scrollTo({ top: scrollTopPos, behavior: 'smooth' });
    }
  };

  // MOTORE SCORRIMENTO GAMES
  const handleGameScroll = () => {
    if (!gameListRef.current) return;
    const container = gameListRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.top + containerRect.height / 2;

    const listItems = container.children[0].children;
    let closestIndex = 0;
    let minDistance = Infinity;

    Array.from(listItems).forEach((child, index) => {
      const childRect = child.getBoundingClientRect();
      const childCenter = childRect.top + childRect.height / 2;
      const distance = Math.abs(containerCenter - childCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    if (activeGameIndex !== closestIndex) {
      setActiveGameIndex(closestIndex);
      setMediaIndex(0);
    }
  };

  const handleGameClick = (index) => {
    setActiveGameIndex(index);
    setMediaIndex(0);
    if (gameListRef.current) {
      const container = gameListRef.current;
      const targetElement = container.children[0].children[index];
      const scrollTopPos = targetElement.offsetTop - (container.offsetHeight / 2) + (targetElement.offsetHeight / 2);
      container.scrollTo({ top: scrollTopPos, behavior: 'smooth' });
    }
  };

  // Funzioni Utilities
  const scrollAboutCarousel = (refElement, direction) => {
    if (refElement.current) {
      const scrollAmount = direction === 'right' ? 400 : -400;
      refElement.current.scrollBy({left: scrollAmount, behavior: 'smooth'});
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  // Frecce per il carosello dei videogiochi
  const nextMedia = (e) => {
    e.stopPropagation();
    setMediaIndex((prev) => (prev + 1) % gamesProjects[activeGameIndex].mediaList.length);
  };

  const prevMedia = (e) => {
    e.stopPropagation();
    setMediaIndex((prev) => (prev - 1 + gamesProjects[activeGameIndex].mediaList.length) % gamesProjects[activeGameIndex].mediaList.length);
  };

  return (
      <>
        {/* INTRO */}
        <div className={`schermata-intro-overlay ${!showIntro ? 'nascondi-intro' : ''}`}>
          <h1 className="intro-testo-nome">ALESSIO BUGA</h1>
        </div>

        <div className={`portfolio-wrapper fase-${phase} ${isTalkOpen ? 'view-progetto-aperto' : ''}`}>

          {/* NAVBAR */}
          <header className={`navbar-main ${navVisible && !isTalkOpen ? 'nav-visible' : 'nav-hidden'}`}>

            {/* LOGO (Visibile sempre) */}
            <div className="navbar-logo" onClick={() => {scrollToSection('home'); setIsMobileMenuOpen(false);}}>
              Alessio Buga
            </div>

            {/* 🚀 PARTE MOBILE (Visibile solo su schermi piccoli) */}
            <div className="mobile-menu-icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              <span></span><span></span><span></span>
            </div>
            <nav className={`mobile-nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
              <span onClick={() => {scrollToSection('home'); setIsMobileMenuOpen(false);}}>Home</span>
              <span onClick={() => {scrollToSection('cinematography'); setIsMobileMenuOpen(false);}}>Cinematography</span>
              <span onClick={() => {scrollToSection('soundtracks'); setIsMobileMenuOpen(false);}}>Soundtracks</span>
              <span onClick={() => {scrollToSection('games'); setIsMobileMenuOpen(false);}}>Games</span>
              <span onClick={() => {scrollToSection('about'); setIsMobileMenuOpen(false);}}>About</span>
              <span onClick={() => {scrollToSection('faq'); setIsMobileMenuOpen(false);}}>FAQ</span>
            </nav>

            {/* 🚀 PARTE DESKTOP (Visibile solo su schermi grandi) */}
            <nav className="navbar-links">
              <span className="link-estetico" onClick={() => scrollToSection('home')}>Home</span>

              <div
                  className="dropdown-container-projects"
                  onMouseEnter={() => setIsProjectsDropdownOpen(true)}
                  onMouseLeave={() => setIsProjectsDropdownOpen(false)}
              >
                <span className="link-estetico dropdown-trigger">Projects ▾</span>
                <div className={`dropdown-menu-tendina ${isProjectsDropdownOpen ? 'aperto' : ''}`}>
                  <span className="dropdown-item-link" onClick={() => { scrollToSection('cinematography'); setIsProjectsDropdownOpen(false); }}>Cinematography</span>
                  <span className="dropdown-item-link" onClick={() => { scrollToSection('soundtracks'); setIsProjectsDropdownOpen(false); }}>Soundtracks</span>
                  <span className="dropdown-item-link" onClick={() => { scrollToSection('games'); setIsProjectsDropdownOpen(false); }}>Games</span>
                </div>
              </div>

              <span className="link-estetico" onClick={() => scrollToSection('about')}>About</span>
              <span className="link-estetico bottone-talk" onClick={() => setIsTalkOpen(true)}>Let's talk!</span>

              <a href="https://www.instagram.com/bugalessio?igsh=MWNnaTNwa3U5NDJ2eg==" target="_blank" rel="noopener noreferrer" className="link-instagram-navbar" title="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
            </nav>
          </header>

          {/* BACKGROUND */}
          <div className="regia-sfondi">
            <video src="/Sezione_3_portfolio.mp4" autoPlay loop muted playsInline className="video-sfondo-cinematic-fase2"/>
            <div className="ponte-parallasse-note" ref={notesContainerRef}>
              {musicalNotes.map(note => (
                  <span key={note.id} className="nota-parallasse-item" style={{top: `${note.top}%`, left: `${note.left}%`, fontSize: `${note.size}rem`, opacity: note.opacity}}>
                  {note.char}
                </span>
              ))}
            </div>
            <div className="overlay-scuro-gradiente"></div>
          </div>

          <div className="interfaccia-contenitore">

            <div className="contenitore-scorrimento-globale" ref={verticalTrackRef} onScroll={handleNativeScroll}>

              {/* HOME */}
              <section id="home" className="sezione-verticale-schermo-intero">
                <div className="testi-principali-nuovi">
                  <h1 className="titolo-elegante">Director, DOP<br /><span className="trattino-testo">Composer</span></h1>
                  <p className="descrizione-hero">
                    “If you look for a meaning, you’ll miss everything that happens.”
                  </p>
                  <div className="hero-buttons">
                    <button className="btn-primario" onClick={() => scrollToSection('cinematography')}>Explore Projects <span>→</span></button>
                    <button className="btn-secondario" onClick={() => setIsTalkOpen(true)}>Schedule a Meeting 🎥</button>
                  </div>
                </div>
                <div className="loghi-clienti-hero">
                  <div className="marquee-track">
                    {/* Primo blocco di testo */}
                    <span>AWARD WINNER</span>
                    <span>INDEPENDENT FILM</span>
                    <span>BEST SOUNDTRACK</span>

                    {/* Secondo blocco identico (duplicato per creare il ciclo infinito) */}
                    <span>AWARD WINNER</span>
                    <span>INDEPENDENT FILM</span>
                    <span>BEST SOUNDTRACK</span>
                  </div>
                </div>
              </section>

              <div className="spazio-video-cinematico"></div>

              {/* LATEST RELEASES */}
              <section id="releases" className="sezione-verticale-schermo-intero sezione-releases-nuova">
                <h2 className="titolo-releases">LATEST RELEASES</h2>
                <div className="griglia-lavori">
                  {automaticLatestReleases
                      .slice(0, 3) // 🚀 Mostra solo i primi 3 elementi
                      .map((release, index) => (
                          <div
                              key={`release-${release.id}-${index}`}
                              className="box-lavoro item-latest-release-card"
                              onClick={() => {
                                if (release.type === 'cinematography') {
                                  const indexCine = cinematographyProjects.findIndex(p => p.id === release.id);
                                  if (indexCine !== -1) setActiveCineIndex(indexCine);
                                  scrollToSection('cinematography');
                                } else if (release.type === 'games') {
                                  const indexGame = gamesProjects.findIndex(p => p.id === release.id);
                                  if (indexGame !== -1) {
                                    setActiveGameIndex(indexGame);
                                    setMediaIndex(0);
                                  }
                                  scrollToSection('games');
                                } else if (release.type === 'soundtrack') {
                                  setActiveTrack(release.trackData || release);
                                  scrollToSection('soundtracks');
                                }
                              }}
                              style={{
                                backgroundImage: `url(${getReleaseImage(release)})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                cursor: 'pointer'
                              }}
                          >
                            <div
                                className="release-image-mobile"
                                style={{ backgroundImage: `url(${getReleaseImage(release)})` }}
                            ></div>
                            <div className="info-release-card">
                              <span className="tag-categoria-orange">{release.type.toUpperCase()}</span>
                              <h4>{release.title}</h4>
                              <p>{release.album || release.role || "Original Track"}</p>
                            </div>
                          </div>
                      ))}
                </div>
              </section>

              {/* CINEMATOGRAPHY (AGGIORNATO: Mostra previewImg se manca il link video) */}
              <section id="cinematography" className="sezione-verticale-schermo-intero">
                <h2 className="sezione-titolo-brutalist">CINEMATOGRAPHY</h2>

                <div className="layout-split-cinematography">
                  <div className="colonna-sx-cine-lista" ref={cineListRef} onScroll={handleCineScroll}>
                    <div className="cine-scroll-padding">
                      {cinematographyProjects.map((proj, idx) => {
                        const isActive = idx === activeCineIndex;
                        const distance = Math.abs(idx - activeCineIndex);
                        let scale = 1; let opacity = 1;
                        if (distance === 1) { scale = 0.8; opacity = 0.5; }
                        else if (distance >= 2) { scale = 0.65; opacity = 0.2; }

                        return (
                            <div key={proj.id} className={`cine-list-item ${isActive ? 'attivo' : ''}`} style={{ transform: `scale(${scale})`, opacity: opacity }} onClick={() => handleCineClick(idx)}>
                              <h3 className="cine-item-titolo">{proj.title}</h3>
                              <p className="cine-item-ruolo">{proj.role}</p>
                            </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="colonna-dx-cine-dettagli">
                    {cinematographyProjects[activeCineIndex] && (
                        <div className="cine-dettaglio-card" key={activeCineIndex}>
                          <div className="blocco-video-cine">
                            {cinematographyProjects[activeCineIndex].videoUrl && cinematographyProjects[activeCineIndex].videoUrl !== "--" ? (
                                cinematographyProjects[activeCineIndex].videoUrl.includes('youtube.com') || cinematographyProjects[activeCineIndex].videoUrl.includes('youtu.be') ? (
                                    <iframe src={getYouTubeEmbed(cinematographyProjects[activeCineIndex].videoUrl)} title={cinematographyProjects[activeCineIndex].title} frameBorder="0" allowFullScreen className="video-player-ios"/>
                                ) : (
                                    <video src={cinematographyProjects[activeCineIndex].videoUrl} controls muted className="video-player-ios"/>
                                )
                            ) : (
                                <img src={cinematographyProjects[activeCineIndex].previewImg || '/Photo_Home.jpg'} alt={cinematographyProjects[activeCineIndex].title} className="screenshot-display-ios"/>
                            )}
                          </div>
                          <div className="blocco-testo-cine">
                            <div className="cine-dettaglio-header">
                              <h3 className="cine-dettaglio-titolo">{cinematographyProjects[activeCineIndex].title}</h3>
                              <div className="cine-dettaglio-meta">
                                <span className="badge-ruolo">{cinematographyProjects[activeCineIndex].role}</span>
                                {cinematographyProjects[activeCineIndex].festival && (
                                    <span className="alloro-festival">{cinematographyProjects[activeCineIndex].festival}</span>
                                )}
                              </div>
                            </div>
                            <p className="testo-sinossi">{cinematographyProjects[activeCineIndex].synopsis}</p>
                          </div>
                        </div>
                    )}
                  </div>
                </div>
              </section>

              {/* SOUNDTRACKS */}
              <section className="sezione-soundtracks-vuota sezione-verticale-schermo-intero" id="soundtracks">
                <h2 className="sezione-titolo-brutalist">SOUNDTRACKS</h2>
                <div className="layout-split-audio">
                  <div className="scheda-scura-audio-60">
                    <h3>PROJECTS</h3>
                    <div className="lista-verticale-audio">
                      {soundtracksProjects.map((item) => (
                          <div key={item.id} className={`elemento-audio-card ${activeTrack?.id === item.id ? 'selezionato' : ''}`} onClick={() => setActiveTrack(item)}>
                            <div className="play-button-cerchio">{activeTrack?.id === item.id ? '⏸' : '▶'}</div>
                            <div className="audio-testi"><h4>{item.title}</h4><p>{item.description} ({item.duration})</p></div>
                          </div>
                      ))}
                    </div>
                  </div>
                  <div className="spazio-destra-player">
                    {activeTrack ? (
                        <div className="spotify-player-widget-real animate-fade-in">
                          <iframe src={`https://open.spotify.com/embed/track/${activeTrack.spotifyId}?utm_source=generator&theme=0`} width="100%" height="352" frameBorder="0" allowFullScreen loading="lazy" title={activeTrack.title} className="iframe-spotify-ios"/>
                          <button className="btn-chiudi-player-spotify" onClick={() => setActiveTrack(null)}>✕</button>
                        </div>
                    ) : (
                        <div className="player-placeholder-vuoto"><p>Select a track to start listening on Spotify</p></div>
                    )}
                  </div>
                </div>
              </section>

              {/* GAMES (AGGIORNATO: YouTube senza autoplay anche qui) */}
              <section className="sezione-games-schermo sezione-verticale-schermo-intero" id="games" ref={gamesSectionRef}>
                <div className="portale-controller-ios" ref={controllerRef}>
                  <div className="d-pad-disegnato">＋</div>
                  <div className="tasti-disegnati">✜</div>
                </div>
                <div className="contenuto-games-effettivo" ref={gamesContentRef}>
                  <h2 className="sezione-titolo-brutalist">GAMES</h2>

                  <div className="layout-split-cinematography">
                    <div className="colonna-sx-cine-lista" ref={gameListRef} onScroll={handleGameScroll}>
                      <div className="cine-scroll-padding">
                        {gamesProjects.map((proj, idx) => {
                          const isActive = idx === activeGameIndex;
                          const distance = Math.abs(idx - activeGameIndex);
                          let scale = 1; let opacity = 1;
                          if (distance === 1) { scale = 0.8; opacity = 0.5; }
                          else if (distance >= 2) { scale = 0.65; opacity = 0.2; }

                          return (
                              <div key={proj.id} className={`cine-list-item ${isActive ? 'attivo' : ''}`} style={{ transform: `scale(${scale})`, opacity: opacity }} onClick={() => handleGameClick(idx)}>
                                <h3 className="cine-item-titolo">{proj.title}</h3>
                                <p className="cine-item-ruolo">{proj.role}</p>
                              </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="colonna-dx-cine-dettagli">
                      {gamesProjects[activeGameIndex] && (
                          <div className="cine-dettaglio-card" key={activeGameIndex}>
                            <div className="blocco-video-cine blocco-carosello-game" style={{ position: 'relative' }}>
                              <button className="freccia-carosello sinistra" onClick={prevMedia}>‹</button>
                              <button className="freccia-carosello destra" onClick={nextMedia}>›</button>

                              {mediaIndex === 0 && (gamesProjects[activeGameIndex].mediaList[0].includes('youtube.com') || gamesProjects[activeGameIndex].mediaList[0].includes('youtu.be')) ? (
                                  <iframe src={getYouTubeEmbed(gamesProjects[activeGameIndex].mediaList[0])} title={gamesProjects[activeGameIndex].title} frameBorder="0" allowFullScreen className="video-player-ios"/>
                              ) : mediaIndex === 0 ? (
                                  <video src={gamesProjects[activeGameIndex].mediaList[0]} controls muted className="video-player-ios"/>
                              ) : (
                                  <img src={gamesProjects[activeGameIndex].mediaList[mediaIndex]} alt="Screenshot" className="screenshot-display-ios"/>
                              )}

                              <div className="indicatori-carosello-pallini">
                                {gamesProjects[activeGameIndex].mediaList.map((_, idx) => (
                                    <span key={idx} className={`pallino ${mediaIndex === idx ? 'attivo' : ''}`}/>
                                ))}
                              </div>
                            </div>

                            <div className="blocco-testo-cine">
                              <div className="cine-dettaglio-header">
                                <h3 className="cine-dettaglio-titolo">{gamesProjects[activeGameIndex].title}</h3>
                                <div className="cine-dettaglio-meta">
                                  <span className="badge-ruolo">{gamesProjects[activeGameIndex].role}</span>
                                  {gamesProjects[activeGameIndex].linkStore && gamesProjects[activeGameIndex].linkStore !== "--" && (
                                      <a href={gamesProjects[activeGameIndex].linkStore} target="_blank" rel="noopener noreferrer" className="bottone-get-game-ios" style={{ marginTop: 0, padding: '5px 14px', fontSize: '0.75rem', borderRadius: '20px' }}>
                                        GET THE GAME ↗
                                      </a>
                                  )}
                                </div>
                              </div>
                              {gamesProjects[activeGameIndex].synopsis && gamesProjects[activeGameIndex].synopsis !== "" && (
                                  <p className="testo-sinossi">{gamesProjects[activeGameIndex].synopsis}</p>
                              )}
                            </div>
                          </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* ABOUT ME */}
              <section className="sezione-about-me-generale sezione-verticale-schermo-intero" id="about">
                <div className="contenitore-internato-scroll-about">
                  <h2 className="sezione-titolo-brutalist">ABOUT ME</h2>

                  <div className="contenitore-frecce-wrapper-about">
                    <button className="freccia-nav-about sx" onClick={() => scrollAboutCarousel(aboutRowRef1, 'left')}>‹</button>
                    <button className="freccia-nav-about dx" onClick={() => scrollAboutCarousel(aboutRowRef1, 'right')}>›</button>
                    <div className="riga-orizzontale-scroll-about" ref={aboutRowRef1}>
                      <div className="blocco-about-card testo-card-about"><span className="badge-anno-about">DIRECTING</span><p>LA DEA BENDATA - Award for best directing and best script</p></div>
                      <div className="blocco-about-card immagine-card-about" style={{backgroundImage: "url('/LDB_screen_1.png')"}}></div>
                      <div className="blocco-about-card testo-card-about"><span className="badge-anno-about">MUSIC</span><p>Music composition for films and games</p></div>
                      <div className="blocco-about-card immagine-card-about" style={{backgroundImage: "url('/KNOCKOUT_screen_1.jpg')"}}></div>
                    </div>
                  </div>

                  <div className="contenitore-frecce-wrapper-about">
                    <button className="freccia-nav-about sx" onClick={() => scrollAboutCarousel(aboutRowRef2, 'left')}>‹</button>
                    <button className="freccia-nav-about dx" onClick={() => scrollAboutCarousel(aboutRowRef2, 'right')}>›</button>
                    <div className="riga-orizzontale-scroll-about" ref={aboutRowRef2}>
                      <div className="blocco-about-card immagine-card-about" style={{backgroundImage: "url('/KNOCKOUT_screen_2.jpg')"}}></div>
                      <div className="blocco-about-card testo-card-about"><span className="badge-anno-about">FILM</span><p>THE CILENIAN - Sergio Castro San Martin</p></div>
                      <div className="blocco-about-card immagine-card-about" style={{backgroundImage: "url('/Screen_LCDS.png')"}}></div>
                      <div className="blocco-about-card testo-card-about"><span className="badge-anno-about">VIDEOMAKING</span><p>Restaurant - Wedding - Backstage</p></div>
                    </div>
                  </div>

                  <div className="contenitore-instagram-about">
                    <a href="https://www.instagram.com/bugalessio?igsh=MWNnaTNwa3U5NDJ2eg==" target="_blank" rel="noopener noreferrer" className="link-instagram-about">
                      <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                      </svg>
                    </a>
                  </div>

                  <div className="piastra-biografica-90">
                    <h3>COMPLETE BIOGRAPHY</h3>
                    <p>Alessio Nicolas Buga is a 22-year-old self-taught composer and cinematography student. His lifelong passion for music was sparked during childhood upon discovering a small keyboard in his grandmother's room. After years of dedicated practice, he transitioned to digital composition at the age of sixteen, eventually crafting evocative original scores for short films and video games.</p>
                    <p>Expanding his creative vision, Alessio ventured into filmmaking in 2023. His cinematic debut, <em>LA DEA BENDATA</em>, quickly earned him his first industry awards, marking the beginning of a promising career in visual storytelling.</p>
                    <p>Since then, he has continuously broadened his portfolio through academic endeavors and independent documentaries. He recently helmed the docufiction <em>DIABOLICH</em>, taking full creative control over historical research, directing, editing, and color grading. Currently, he is bringing his visual expertise to the upcoming short film <em>KNOCKOUT</em>, serving as both Director of Photography and Colorist.</p>
                    <div className="alloro-festival mini-alloro-about"><span>Turin, Italy</span></div>
                  </div>

                  <div className="griglia-foto-about">
                    {aboutImages.map((imgUrl, index) => (
                        <div key={`about-foto-${index}`} className="foto-about-item" style={{ backgroundImage: `url('${imgUrl}')` }}></div>
                    ))}
                  </div>

                  {/* SEZIONE FAQ CORRETTA */}
                  <div id="faq" className="faq-sezione-container">
                    <div className="faq-header-principale">
                      <h2>Have a question?</h2>
                      <p>We believe in transparency and clear communication. Here are the most common questions our clients ask about our services.</p>
                    </div>

                    <div className="faq-lista-accordion">
                      {[
                        {
                          q: "What core services do you provide?",
                          a: "My professional work focuses primarily on three main pillars: film directing, professional cinematography/photography, and original music composition."
                        },
                        {
                          q: "Do you create 3D visualizations?",
                          a: "Yes, I develop short animated films and specialized 3D product design assets."
                        },
                        {
                          q: "Can we schedule a meeting to discuss a project?",
                          a: (
                              <>
                                Absolutely. If you wish to pitch a project or talk about a specific service, please feel free to reach out to me directly by clicking{' '}
                                <span
                                    style={{ textDecoration: 'underline', cursor: 'pointer', color: '#fff', fontWeight: '600' }}
                                    onClick={() => setIsTalkOpen(true)}
                                >
                                  here
                                </span>{' '}
                                to open the contact window.
                              </>
                          )
                        },
                        {
                          q: "What is the focus of your filmmaking and visual style?",
                          a: "My filmmaking bridges narrative depth and striking aesthetics. Through meticulous directing, refined cinematography, and evocative original soundtracks, I craft visual stories that capture atmosphere, emotion, and cinematic precision."
                        },
                        {
                          q: "What are your primary roles in video game production?",
                          a: "I specialize in 3D design, asset modeling, environment/character animation, and interactive music composition."
                        },
                        {
                          q: "Do you film live events and commercial projects?",
                          a: "Yes, I cover commercial advertisements, high-end events, weddings, birthdays, and specialized promotional media for restaurants."
                        },
                        {
                          q: "How do you handle client confidentiality?",
                          a: "All information provided is treated with the utmost discretion and confidentiality. I am fully prepared to sign a Non-Disclosure Agreement (NDA) before commencing work. You are welcome to provide your own agreement, or I can forward my standard pro-forma upon request."
                        }
                      ].map((faq, index) => {
                        const isOpen = openFaqIndex === index;
                        return (
                            <div
                                key={index}
                                className="faq-item-riga"
                                onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                            >
                              <div className="faq-domanda-header">
                                <span>{faq.q}</span>
                                <span className="faq-freccia-icona">{isOpen ? '−' : '+'}</span>
                              </div>
                              {isOpen && <div className="faq-risposta-corpo">{faq.a}</div>}
                            </div>
                        );
                      })}
                    </div>

                    <div className="faq-footer-help">
                      <h3>Can't find the question you're looking for?</h3>
                      <p>I will be happy to help you find the answer to all your questions</p>
                      <button className="btn-primario faq-btn-start" onClick={() => setIsTalkOpen(true)}>
                        Start Your Project ✉
                      </button>
                    </div>
                  </div>

                </div>
              </section>
            </div>

            {/* MODALE CONTACT */}
            <div className={`finestra-talk-back-sfocatura ${isTalkOpen ? 'aperta' : ''}`} onClick={() => setIsTalkOpen(false)}>
              <div className="guscio-finestra-talk-ios guscio-talk-layout-grid" onClick={(e) => e.stopPropagation()}>

                {/* 🚀 UNICA X DI CHIUSURA ASSOLUTA IN ALTO A DESTRA DELLA MODALE */}
                <button className="chiudi-talk-pulsante-cerchio chiudi-assoluto-top-right" onClick={() => setIsTalkOpen(false)}>✕</button>

                {/* COLONNA SINISTRA: FORM DI CONTATTO */}
                <div className="talk-colonna-form">
                  <div className="testata-talk-ios">
                    <div className="titoli-talk-meta">
                      <h2>Contact</h2>
                      <p>Ask me anything about your project ideas</p>
                    </div>
                  </div>

                  <form action="https://formsubmit.co/bugalessio2003@gmail.com" method="POST" encType="multipart/form-data" className="corpo-form-talk-ios">
                    <input type="hidden" name="_captcha" value="false"/>

                    <div className="campo-input-box">
                      <label>Name</label>
                      <input type="text" name="Name" placeholder="Bill Williams" required/>
                    </div>

                    <div className="campo-input-box">
                      <label>Company</label>
                      <input type="text" name="Company" placeholder="If you have one"/>
                    </div>

                    <div className="riga-form-doppia">
                      <div className="campo-input-box"><label>Phone</label><input type="text" name="Phone" placeholder="+1 (555) 123-4567"/></div>
                      <div className="campo-input-box"><label>Country</label><input type="text" name="Country" placeholder="United States"/></div>
                    </div>

                    <div className="campo-input-box">
                      <label>Email</label>
                      <input type="email" name="Email" placeholder="billwilliams@amail.com" required/>
                    </div>

                    <div className="campo-input-box">
                      <label>Subject</label>
                      <select name="Subject" className="select-subject-ios" required defaultValue="">
                        <option value="" disabled>Pick a subject...</option>
                        <option value="Cinematography">Cinematography</option>
                        <option value="Soundtracks">Soundtracks</option>
                        <option value="3D">3D</option>
                        <option value="Consultation">Consultation</option>
                        <option value="Others">Others</option>
                      </select>
                    </div>

                    <div className="campo-input-box">
                      <div className="label-con-contatore"><label>Your project</label><span className="contatore-caratteri-ios">{formMessage.length} / 10000</span></div>
                      <textarea name="Message" maxLength={10000} required placeholder="Tell us more about your project needs." value={formMessage} onChange={(e) => setFormMessage(e.target.value)} className="textarea-talk-ios"/>
                    </div>

                    <button type="submit" className="bottone-invia-talk-ios">Submit Message</button>
                  </form>
                </div>

                {/* COLONNA DESTRA: CARD FIVERR E QUICK CONNECT (Senza pulsanti di chiusura interni) */}
                <div className="talk-colonna-card-extra">

                  {/* CARD FIVERR */}
                  <div className="card-extra-fiverr">
                    <span className="logo-fiverr-testo">fiverr.</span>
                    <h3>Find us on Fiverr</h3>
                    <p>If you prefer to have a collaboration with Fiverr platform, we are more than happy to see you there.</p>
                    <a href="https://www.fiverr.com/tuonomefiverr" target="_blank" rel="noopener noreferrer" className="btn-visita-fiverr">
                      Visit Fiverr
                    </a>
                  </div>

                  {/* CARD QUICK CONNECT */}
                  <div className="card-extra-quick-connect">
                    <h3>Quick Connect</h3>
                    <p>Chat with us on other platforms and let us get to know what you need.</p>
                    <div className="quick-connect-icone-box">
                      {/* Instagram */}
                      <a href="https://www.instagram.com/bugalessio?igsh=MWNnaTNwa3U5NDJ2eg==" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="Instagram">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
                      </a>
                      {/* LinkedIn */}
                      <a href="https://www.linkedin.com/in/tuonomelinkedin" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="LinkedIn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                      </a>
                    </div>
                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>
      </>
  );
}