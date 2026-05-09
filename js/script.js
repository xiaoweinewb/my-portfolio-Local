// ==================== Starfield (流星背景) ====================
let lastTs = 0;
let rafId = null;
let isPageVisible = true;
let shootingStars = [];

function createStarfield() {
    const canvas = document.getElementById('starfield');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    let width = 0;
    let height = 0;
    let stars = [];
    const STAR_COUNT = 140;

    function resize() {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.scale(dpr, dpr);
        initStars();
    }

    function random(min, max) {
        return Math.random() * (max - min) + min;
    }

    function initStars() {
        stars = Array.from({ length: STAR_COUNT }, () => {
            const angle = random(0, Math.PI * 2);
            const speed = random(8, 22);

            return {
                x: random(0, width),
                y: random(0, height),
                radius: random(0.5, 1.6),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                opacity: random(0.2, 0.9),
                phase: random(0, Math.PI * 2),
            };
        });
    }

    const SHOOTING_STAR_INTERVAL = 30_000;

    function spawnShootingStar(count = 1) {
        for (let i = 0; i < count; i += 1) {
            const angle = random(0, Math.PI * 2);
            const speed = random(720, 1100);
            const length = random(220, 340);

            const startX = random(0, width);
            const startY = random(0, height * 0.6);

            const dx = Math.cos(angle);
            const dy = Math.sin(angle);

            shootingStars.push({
                x: startX,
                y: startY,
                vx: dx * speed,
                vy: dy * speed,
                dx,
                dy,
                length,
                alpha: 1,
                life: 0,
                maxLife: random(0.9, 1.5),
            });
        }
    }

    function updateShootingStars(dt) {
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const star = shootingStars[i];
            star.life += dt;
            star.x += star.vx * dt;
            star.y += star.vy * dt;

            const progress = star.life / star.maxLife;
            star.alpha = Math.max(0, 1 - progress);

            if (progress >= 1 || star.x < -star.length || star.x > width + star.length || star.y < -star.length || star.y > height + star.length) {
                shootingStars.splice(i, 1);
            }
        }
    }

    function drawShootingStars() {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';

        shootingStars.forEach((star) => {
            const x2 = star.x - star.dx * star.length;
            const y2 = star.y - star.dy * star.length;

            const grad = ctx.createLinearGradient(star.x, star.y, x2, y2);
            grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, star.alpha * 1.4)})`);
            grad.addColorStop(0.55, `rgba(255, 255, 255, ${star.alpha * 0.4})`);
            grad.addColorStop(0.85, `rgba(255, 255, 255, ${star.alpha * 0.12})`);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

            ctx.strokeStyle = grad;
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
            ctx.arc(star.x, star.y, 3.3, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    function draw(ts) {
        const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.1) : 0.016;
        lastTs = ts;

        ctx.clearRect(0, 0, width, height);

        stars.forEach((star) => {
            const drift = 0.8;
            star.x += (star.vx + (random(-1, 1) * drift)) * dt;
            star.y += (star.vy + (random(-1, 1) * drift)) * dt;
            star.phase += 0.03;

            if (star.x < -10) star.x = width + 10;
            if (star.x > width + 10) star.x = -10;
            if (star.y < -10) star.y = height + 10;
            if (star.y > height + 10) star.y = -10;

            const glow = 0.5 + 0.5 * Math.sin(star.phase);
            const alpha = Math.min(1, star.opacity + glow * 0.5);

            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        updateShootingStars(dt);
        drawShootingStars();
    }

    let tickActive = true;

    function tick(ts) {
        if (!tickActive) return;

        if (!isPageVisible) {
            return;
        }

        if (!document.hidden) {
            draw(ts);
        }
        rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    resize();

    let shootingTimerId = null;

    function scheduleNextShootingStar() {
        const delay = random(15000, 30000);
        shootingTimerId = setTimeout(() => {
            if (isPageVisible && !document.hidden) {
                const burst = Math.random() < 0.28 ? 2 : 1;
                spawnShootingStar(burst);
            }
            scheduleNextShootingStar();
        }, delay);
    }

    setTimeout(() => {
        spawnShootingStar();
        scheduleNextShootingStar();
    }, random(1200, 4000));

    // Handle visibility change - pause/resume animations
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            isPageVisible = false;
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
        } else {
            isPageVisible = true;
            lastTs = 0;
            shootingStars.length = 0;
            rafId = requestAnimationFrame(tick);
        }
    });

    rafId = requestAnimationFrame(tick);
}

// ==================== Config & Data Paths ====================
let config = null;
let defaultCoverImages = [];
const getDefaultCover = () => {
    if (defaultCoverImages.length === 0) return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    return defaultCoverImages[Math.floor(Math.random() * defaultCoverImages.length)];
};

async function loadDefaultCovers() {
    if (!config?.defaultCovers) return;
    try {
        const res = await fetch(config.defaultCovers);
        const html = await res.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const links = doc.querySelectorAll('a');
        defaultCoverImages = [];
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && /\.(jpg|jpeg|png|gif|webp)$/i.test(href)) {
                const fullPath = href.startsWith('http') ? href : `${config.defaultCovers}/${href}`.replace(/\/+/g, '/');
                defaultCoverImages.push(fullPath);
            }
        });
    } catch (e) {
        console.error('Error loading default covers:', e);
    }
}

// ==================== Config Loading ====================
async function loadConfig() {
    try {
        const res = await fetch('data/config.json');
        if (res.ok) {
            config = await res.json();
        }
    } catch (e) {
        console.error('Error loading config:', e);
    }
}

// ==================== JSON Data Loading ====================
async function loadData(type) {
    if (!config || !config[type]) return [];

    const dirPath = config[type];

    try {
        if (type === 'photos') {
            const res = await fetch(dirPath);
            const html = await res.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = doc.querySelectorAll('a');
            const photos = [];

            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && /\.(jpg|jpeg|png|gif|webp)$/i.test(href)) {
                    const fullSrc = href.startsWith('http') ? href : `${dirPath}/${href}`.replace(/\/+/g, '/');
                    const filename = decodeURIComponent(href.split('/').pop());
                    photos.push({
                        src: fullSrc,
                        thumb: fullSrc,
                        title: filename.replace(/\.[^.]+$/, ''),
                        meta: ''
                    });
                }
            });

            return photos;
        }

        if (type === 'videos') {
            const res = await fetch(dirPath);
            const html = await res.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = doc.querySelectorAll('a');
            const videos = [];

            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && /\.(mp4|webm|ogg)$/i.test(href)) {
                    const fullSrc = href.startsWith('http') ? href : `${dirPath}/${href}`.replace(/\/+/g, '/');
                    const filename = decodeURIComponent(href.split('/').pop());
                    const title = filename.replace(/\.[^.]+$/, '');
                    const posterPath = `${dirPath}/cover_${title}.jpg`;
                    videos.push({
                        src: fullSrc,
                        poster: posterPath,
                        posterPath: posterPath,
                        title: title,
                        meta: ''
                    });
                }
            });

            return videos;
        }

        if (type === 'music') {
            const res = await fetch(dirPath);
            const html = await res.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = doc.querySelectorAll('a');
            const music = [];

            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && /\.(mp3|m4a|aac|ogg|wav)$/i.test(href)) {
                    const fullSrc = href.startsWith('http') ? href : `${dirPath}/${href}`.replace(/\/+/g, '/');
                    const filename = decodeURIComponent(href.split('/').pop());
                    const title = filename.replace(/\.[^.]+$/, '');
                    const coverPath = `${dirPath}/cover_${title}.jpg`;
                    music.push({
                        src: fullSrc,
                        cover: coverPath,
                        coverPath: coverPath,
                        title: title,
                        meta: '翻唱'
                    });
                }
            });

            return music;
        }

        if (type === 'writings') {
            const res = await fetch(dirPath);
            const html = await res.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = doc.querySelectorAll('a');
            const writings = [];

            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href && /\.md$/i.test(href)) {
                    const fullMd = href.startsWith('http') ? href : `${dirPath}/${href}`.replace(/\/+/g, '/');
                    const filename = decodeURIComponent(href.split('/').pop());
                    const title = filename.replace(/\.[^.]+$/, '').replace(/-/g, ' ');
                    const imagePath = `${dirPath}/cover_${title}.jpg`;
                    writings.push({
                        image: imagePath,
                        imagePath: imagePath,
                        date: '',
                        title: title,
                        excerpt: '',
                        md: fullMd
                    });
                }
            });

            return writings;
        }

    } catch (e) {
        console.error(`Error loading ${type}:`, e);
    }

    return [];
}

// ==================== Hero Section ====================
function renderHero(siteData) {
    const container = document.getElementById('heroContent');
    if (!container) return;

    // Keep HTML content, skip JS rendering
    return;
}

// ==================== Render Functions ====================
const PREVIEW_COUNT = 3;

let allPhotos = [];
let allVideos = [];
let allMusic = [];
let allWritings = [];
let expandedSections = { photos: false, videos: false, music: false, writings: false };

function renderPhotos(photos) {
    const container = document.getElementById('photoGrid');
    const section = document.getElementById('photos');
    const loadMoreBtn = document.getElementById('loadMorePhotos');
    if (!container) return;

    if (!photos || photos.length === 0) {
        section.style.display = 'none';
        return;
    }

    const toShow = photos.slice(0, PREVIEW_COUNT);

    container.innerHTML = toShow.map((photo, i) => `
        <div class="photo-card fade-in" data-src="${photo.src}" data-index="${i}">
            <div class="photo-wrapper">
                <img src="${photo.thumb || photo.src}" alt="${photo.title}">
            </div>
        </div>
    `).join('');

    photoSources.length = 0;
    photos.forEach(p => photoSources.push(p.src));

    if (loadMoreBtn) {
        loadMoreBtn.style.display = 'none';
    }

    observeFadeElements(container.querySelectorAll('.photo-card'));
}

function renderVideos(videos) {
    const container = document.getElementById('videoGrid');
    const section = document.getElementById('videos');
    const loadMoreBtn = document.getElementById('loadMoreVideos');
    if (!container) return;

    if (!videos || videos.length === 0) {
        section.style.display = 'none';
        return;
    }

    const toShow = videos.slice(0, PREVIEW_COUNT);

    container.innerHTML = toShow.map((video, i) => `
        <div class="video-card fade-in" data-src="${video.src}" data-index="${i}">
            <div class="video-thumbnail">
                <img src="${video.poster}" alt="${video.title}" onerror="this.src='${getDefaultCover()}'">
                <div class="play-button">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
            </div>
            <div class="video-info">
                <h3>${video.title}</h3>
                <p>${video.meta}</p>
            </div>
        </div>
    `).join('');

    if (loadMoreBtn) {
        loadMoreBtn.style.display = 'none';
    }

    observeFadeElements(container.querySelectorAll('.video-card'));
}

function renderMusic(music) {
    const container = document.getElementById('musicGrid');
    const section = document.getElementById('music');
    const audioPlayer = document.getElementById('audioPlayer');
    const loadMoreBtn = document.getElementById('loadMoreMusic');
    if (!container) return;

    if (!music || music.length === 0) {
        section.style.display = 'none';
        return;
    }

    const toShow = music.slice(0, PREVIEW_COUNT);

    container.innerHTML = toShow.map((track, i) => `
        <div class="music-card fade-in" data-src="${track.src}" data-index="${i}">
            <div class="music-cover">
                <img src="${track.cover}" alt="${track.title}" onerror="this.src='${getDefaultCover()}'">
                <div class="music-play">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
            </div>
            <div class="music-info">
                <h3>${track.title}</h3>
                <p>${track.meta}</p>
            </div>
        </div>
    `).join('');

    if (loadMoreBtn) {
        loadMoreBtn.style.display = 'none';
    }

    observeFadeElements(container.querySelectorAll('.music-card'));
}

function renderWritings(writings) {
    const container = document.getElementById('writingsList');
    const section = document.getElementById('writings');
    const loadMoreBtn = document.getElementById('loadMoreWritings');
    if (!container) return;

    if (!writings || writings.length === 0) {
        section.style.display = 'none';
        return;
    }

    const toShow = writings.slice(0, PREVIEW_COUNT);

    writingsData.length = 0;
    writings.forEach(w => writingsData.push(w));

    container.innerHTML = toShow.map((writing, i) => `
        <article class="writing-card fade-in" data-index="${i}" data-md="${writing.md || ''}">
            <div class="writing-image">
                <img src="${writing.image}" alt="${writing.title}" onerror="this.src='${getDefaultCover()}'">
            </div>
            <div class="writing-content">
                <span class="writing-date">${writing.date}</span>
                <h3>${writing.title}</h3>
                <p>${writing.excerpt}</p>
                <span class="reading-link">继续阅读</span>
            </div>
        </article>
    `).join('');

    if (loadMoreBtn) {
        loadMoreBtn.style.display = 'none';
    }

    observeFadeElements(container.querySelectorAll('.writing-card'));
}

function expandPhotos() {
    if (expandedSections.photos) return;
    expandedSections.photos = true;
    const container = document.getElementById('photoGrid');
    container.style.overflowX = 'auto';
    container.innerHTML = allPhotos.map((photo, i) => `
        <div class="photo-card fade-in" data-src="${photo.src}" data-index="${i}">
            <div class="photo-wrapper">
                <img src="${photo.thumb || photo.src}" alt="${photo.title}">
            </div>
        </div>
    `).join('');
    observeFadeElements(container.querySelectorAll('.photo-card'));
}

function expandVideos() {
    if (expandedSections.videos) return;
    expandedSections.videos = true;
    const container = document.getElementById('videoGrid');
    container.style.overflowX = 'auto';
    container.innerHTML = allVideos.map((video, i) => `
        <div class="video-card fade-in" data-src="${video.src}" data-index="${i}">
            <div class="video-thumbnail">
                <img src="${video.poster}" alt="${video.title}" onerror="this.src='${getDefaultCover()}'">
                <div class="play-button">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
            </div>
            <div class="video-info">
                <h3>${video.title}</h3>
                <p>${video.meta}</p>
            </div>
        </div>
    `).join('');
    observeFadeElements(container.querySelectorAll('.video-card'));
}

function expandMusic() {
    if (expandedSections.music) return;
    expandedSections.music = true;
    const container = document.getElementById('musicGrid');
    container.style.overflowX = 'auto';
    container.innerHTML = allMusic.map((track, i) => `
        <div class="music-card fade-in" data-src="${track.src}" data-index="${i}">
            <div class="music-cover">
                <img src="${track.cover}" alt="${track.title}" onerror="this.src='${getDefaultCover()}'">
                <div class="music-play">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z"/>
                    </svg>
                </div>
            </div>
            <div class="music-info">
                <h3>${track.title}</h3>
                <p>${track.meta}</p>
            </div>
        </div>
    `).join('');
    observeFadeElements(container.querySelectorAll('.music-card'));
}

function expandWritings() {
    if (expandedSections.writings) return;
    expandedSections.writings = true;
    const container = document.getElementById('writingsList');
    container.style.overflowY = 'auto';
    container.innerHTML = allWritings.map((writing, i) => `
        <article class="writing-card fade-in" data-index="${i}" data-md="${writing.md || ''}">
            <div class="writing-image">
                <img src="${writing.image}" alt="${writing.title}" onerror="this.src='${getDefaultCover()}'">
            </div>
            <div class="writing-content">
                <span class="writing-date">${writing.date}</span>
                <h3>${writing.title}</h3>
                <p>${writing.excerpt}</p>
                <span class="reading-link">继续阅读</span>
            </div>
        </article>
    `).join('');
    observeFadeElements(container.querySelectorAll('.writing-card'));
}

function initSectionHoverHandlers() {
    const photosSection = document.getElementById('photos');
    const videosSection = document.getElementById('videos');
    const musicSection = document.getElementById('music');
    const writingsSection = document.getElementById('writings');

    photosSection.addEventListener('mouseenter', expandPhotos);
    videosSection.addEventListener('mouseenter', expandVideos);
    musicSection.addEventListener('mouseenter', expandMusic);
    writingsSection.addEventListener('mouseenter', expandWritings);
}

// ==================== Intersection Observer for Fade-in ====================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    if (document.hidden) return;
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 80);
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

function observeFadeElements(elements) {
    elements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// ==================== Global State ====================
let currentPhotoIndex = 0;
let currentTrackIndex = -1;
let isPlaying = false;
const photoSources = [];
const writingsData = [];

// ==================== DOM Elements ====================
const navbar = document.querySelector('.navbar');
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-link');

// Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');

// Video Modal
const videoModal = document.getElementById('videoModal');
const videoEmbedContainer = document.getElementById('videoEmbedContainer');
const modalClose = document.querySelector('.modal-close');

// Writing Modal
const writingModal = document.getElementById('writingModal');
const writingModalTitle = document.getElementById('writingModalTitle');
const writingModalArticle = document.getElementById('writingModalArticle');
const writingModalClose = document.querySelector('.writing-modal-close');

// Audio Player
const audioElement = document.getElementById('audioElement');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const progressFill = document.getElementById('progressFill');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volumeSlider');
const playerCover = document.getElementById('playerCover');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');

const tracks = [];

// ==================== Navbar ====================
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// ==================== Lightbox ====================
function openLightbox(src) {
    lightboxImage.src = src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function initLightboxHandlers() {
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.photo-card');
        if (card) {
            currentPhotoIndex = parseInt(card.dataset.index);
            openLightbox(card.dataset.src);
        }
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    lightboxPrev.addEventListener('click', () => {
        currentPhotoIndex = (currentPhotoIndex - 1 + photoSources.length) % photoSources.length;
        lightboxImage.src = photoSources[currentPhotoIndex];
    });

    lightboxNext.addEventListener('click', () => {
        currentPhotoIndex = (currentPhotoIndex + 1) % photoSources.length;
        lightboxImage.src = photoSources[currentPhotoIndex];
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') lightboxPrev.click();
        if (e.key === 'ArrowRight') lightboxNext.click();
    });
}

// ==================== Load More Handlers (Removed - using horizontal scroll) ====================

// ==================== Video Modal ====================
function openVideoModal(src, poster) {
    videoEmbedContainer.innerHTML = '';

    const video = document.createElement('video');
    video.src = src;
    video.poster = poster;
    video.controls = true;
    video.autoplay = true;
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'contain';

    videoEmbedContainer.appendChild(video);
    videoModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    videoModal.classList.remove('active');
    const video = videoEmbedContainer.querySelector('video');
    if (video) {
        video.pause();
        video.src = '';
    }
    document.body.style.overflow = '';
}

function initVideoHandlers() {
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.video-card');
        if (card) {
            const poster = card.querySelector('img').src;
            openVideoModal(card.dataset.src, poster);
        }
    });

    modalClose.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) closeVideoModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && videoModal.classList.contains('active')) {
            closeVideoModal();
        }
    });
}

// ==================== Audio Player ====================
function playTrack(index) {
    if (index === currentTrackIndex && isPlaying) {
        pauseTrack();
        return;
    }

    currentTrackIndex = index;
    const track = tracks[index];

    audioElement.src = track.src;
    playerCover.src = track.cover;
    playerCover.onerror = function() {
        this.src = getDefaultCover();
    };
    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;

    document.querySelectorAll('.music-card').forEach((card, i) => {
        card.classList.toggle('active', i === index);
    });

    audioElement.play();
    isPlaying = true;
    updatePlayIcon();
}

function pauseTrack() {
    audioElement.pause();
    isPlaying = false;
    updatePlayIcon();
}

function togglePlay() {
    if (currentTrackIndex === -1) {
        playTrack(0);
        return;
    }
    isPlaying ? pauseTrack() : audioElement.play();
    isPlaying = !isPlaying;
    updatePlayIcon();
}

function updatePlayIcon() {
    playIcon.innerHTML = isPlaying
        ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
        : '<path d="M8 5v14l11-7z"/>';
}

function initMusicHandlers() {
    document.addEventListener('click', (e) => {
        const card = e.target.closest('.music-card');
        if (card) {
            const index = parseInt(card.dataset.index);
            playTrack(index);
        }
    });

    playBtn.addEventListener('click', togglePlay);

    prevBtn.addEventListener('click', () => {
        const newIndex = currentTrackIndex <= 0 ? tracks.length - 1 : currentTrackIndex - 1;
        playTrack(newIndex);
    });

    nextBtn.addEventListener('click', () => {
        const newIndex = (currentTrackIndex + 1) % tracks.length;
        playTrack(newIndex);
    });

    audioElement.addEventListener('timeupdate', () => {
        if (audioElement.duration) {
            const percent = (audioElement.currentTime / audioElement.duration) * 100;
            progressFill.style.width = `${percent}%`;
            currentTimeEl.textContent = formatTime(audioElement.currentTime);
        }
    });

    audioElement.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audioElement.duration);
    });

    audioElement.addEventListener('ended', () => {
        isPlaying = false;
        updatePlayIcon();
    });

    progressBar.addEventListener('click', (e) => {
        const rect = progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        audioElement.currentTime = percent * audioElement.duration;
    });
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Volume
volumeSlider.addEventListener('input', (e) => {
    audioElement.volume = e.target.value / 100;
});

audioElement.volume = 0.8;

// ==================== Smooth Scroll ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ==================== Writing Modal ====================
async function openWritingModal(index) {
    const writing = writingsData[index];
    if (!writing) {
        console.error('Writing not found at index:', index);
        return;
    }

    writingModalTitle.textContent = writing.title;
    writingModalArticle.innerHTML = '<p style="text-align:center;color:rgba(255,255,255,0.5);">加载中...</p>';

    writingModal.classList.add('active');
    document.body.style.overflow = 'hidden';

    const modalBody = document.getElementById('writingModalBody');
    if (modalBody) modalBody.scrollTop = 0;

    if (writing.md) {
        try {
            const res = await fetch(writing.md);
            if (res.ok) {
                const mdContent = await res.text();
                if (typeof marked !== 'undefined') {
                    writingModalArticle.innerHTML = marked.parse(mdContent);
                } else {
                    writingModalArticle.innerHTML = '<pre>' + mdContent + '</pre>';
                }
            } else {
                writingModalArticle.innerHTML = '<p>无法加载文章内容</p>';
            }
        } catch (e) {
            console.error('Error loading MD:', e);
            writingModalArticle.innerHTML = '<p>加载失败，请重试</p>';
        }
    } else {
        writingModalArticle.innerHTML = `<p>${writing.excerpt || '暂无内容'}</p>`;
    }
}

function closeWritingModal() {
    writingModal.classList.remove('active');
    document.body.style.overflow = '';
}

function initWritingHandlers() {
    const writingsList = document.getElementById('writingsList');
    if (writingsList) {
        writingsList.addEventListener('click', (e) => {
            const card = e.target.closest('.writing-card');
            if (card) {
                const index = parseInt(card.dataset.index);
                openWritingModal(index);
            }
        });
    }

    writingModalClose.addEventListener('click', closeWritingModal);

    const backdrop = writingModal.querySelector('.writing-modal-backdrop');
    if (backdrop) {
        backdrop.addEventListener('click', closeWritingModal);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && writingModal.classList.contains('active')) {
            closeWritingModal();
        }
    });
}

// ==================== Init ====================
let isInitialized = false;

function init() {
    if (isInitialized) return;
    isInitialized = true;

    // Load config first
    loadConfig().then(async () => {
        // Load default cover images
        await loadDefaultCovers();

    // Set initial player cover from config
    playerCover.src = getDefaultCover();

    // Load site data
    let site = {};
    try {
        const res = await fetch('data/site.json');
        if (res.ok) site = await res.json();
    } catch (e) {
        console.error('Error loading site:', e);
    }

    // Load all data
    const [photos, videos, music, writings] = await Promise.all([
        loadData('photos'),
        loadData('videos'),
        loadData('music'),
        loadData('writings')
    ]);

    // Store globally
    allPhotos = photos;
    allVideos = videos;
    allMusic = music;
    allWritings = writings;

    // Render site-wide content
    renderHero(site);

    // Render content (first 3 only initially)
    renderPhotos(photos);
    renderVideos(videos);
    renderMusic(music);
    renderWritings(writings);

    // Populate tracks for music player
    music.forEach(track => {
        tracks.push({
            src: track.src,
            cover: track.cover,
            title: track.title,
            artist: track.meta
        });
    });

    // Initialize all handlers
    initLightboxHandlers();
    initVideoHandlers();
    initMusicHandlers();
    initWritingHandlers();
    initSectionHoverHandlers();

    // Start starfield animation
    createStarfield();

    document.body.classList.add('loaded');
    });
}

document.addEventListener('DOMContentLoaded', init);
