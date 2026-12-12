document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check for saved theme preference or use system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'light' || (!savedTheme && !prefersDark)) {
        document.documentElement.setAttribute('data-theme', 'light');
        themeIcon.className = 'fas fa-moon';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.className = 'fas fa-sun';
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        let newTheme = 'light';
        
        if (currentTheme === 'light') {
            newTheme = 'dark';
            themeIcon.className = 'fas fa-sun';
        } else {
            themeIcon.className = 'fas fa-moon';
        }
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // Language Toggle Logic
    const langToggleBtn = document.getElementById('lang-toggle');
    const savedLang = localStorage.getItem('lang') || 'en';
    
    function setLanguage(lang) {
        document.documentElement.lang = lang;
        if(langToggleBtn) langToggleBtn.textContent = lang === 'en' ? 'ES' : 'EN';
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (typeof translations !== 'undefined' && translations[lang] && translations[lang][key]) {
                el.innerHTML = translations[lang][key];
            }
        });
        localStorage.setItem('lang', lang);
    }
    
    // Initialize Language
    setLanguage(savedLang);
    
    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            const currentLang = localStorage.getItem('lang') || 'en';
            setLanguage(currentLang === 'en' ? 'es' : 'en');
        });
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });
    }

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) icon.className = 'fas fa-bars';
        });
    });

    // Add scroll effect to navbar
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.style.boxShadow = 'var(--shadow-md)';
        } else {
            navbar.style.boxShadow = 'none';
        }
    });

    // Active link highlighting based on scroll position
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navItems.forEach(item => {
            item.style.color = 'var(--text-main)'; // reset
            if (item.getAttribute('href') === `#${current}`) {
                item.style.color = 'var(--primary-color)';
            }
        });
    });
});

// =========================================
// Gallery Modal Logic
// =========================================
const galleryData = {
    homelab: [
        { type: 'image', src: 'images/HOMELAB_IMAGES/PHYSICAL_HOMELAB.jpeg', titleKey: 'slide1-title', descKey: 'slide1-desc' },
        { type: 'image', src: 'images/HOMELAB_IMAGES/PROXMOX_DASHBOARD.png', titleKey: 'slide2-title', descKey: 'slide2-desc' },
        { type: 'image', src: 'images/HOMELAB_IMAGES/PROXMOX_BTOP.png', titleKey: 'slide3-title', descKey: 'slide3-desc' },
        { type: 'image', src: 'images/HOMELAB_IMAGES/OPENMEDIAVAULT_DASHBOARD.png', titleKey: 'slide4-title', descKey: 'slide4-desc' },
        { type: 'image', src: 'images/HOMELAB_IMAGES/PI_ADGUARD_DASHBOARD.png', titleKey: 'slide5-title', descKey: 'slide5-desc' },
        { type: 'image', src: 'images/HOMELAB_IMAGES/IMMICH_DASHBOARD.png', titleKey: 'slide6-title', descKey: 'slide6-desc' }
    ],
    futbot: [
        { type: 'image', src: 'carroFutbolero/CARRO_FUTBOLERO_MEDIA/futboleroDesarmado.JPG', titleKey: 'futbot-slide1-title', descKey: 'futbot-slide1-desc' },
        { type: 'image', src: 'carroFutbolero/CARRO_FUTBOLERO_MEDIA/futboleroSemiarmado.JPG', titleKey: 'futbot-slide2-title', descKey: 'futbot-slide2-desc' },
        { type: 'video', src: 'carroFutbolero/CARRO_FUTBOLERO_MEDIA/funcionamiento.MOV', titleKey: 'futbot-slide3-title', descKey: 'futbot-slide3-desc' },
        { type: 'video', src: 'carroFutbolero/CARRO_FUTBOLERO_MEDIA/movimientos.mov', titleKey: 'futbot-slide4-title', descKey: 'futbot-slide4-desc' }
    ],
    intercambiador: [
        { type: 'image', src: 'images/INTERCAMBIADOR_CALOR_MEDIA/BANCO_DE_PRUEBAS.jpeg', titleKey: 'inter-slide1-title', descKey: 'inter-slide1-desc' },
        { type: 'image', src: 'images/INTERCAMBIADOR_CALOR_MEDIA/INTERFAZ_HMI_TFT.jpeg', titleKey: 'inter-slide2-title', descKey: 'inter-slide2-desc' }
    ]
};

let currentGalleryKey = 'homelab';
let currentSlideIndex = 0;

window.openGallery = function(galleryKey = 'homelab') {
    const modal = document.getElementById('gallery-modal');
    if (!modal) return;
    
    currentGalleryKey = galleryKey;
    currentSlideIndex = 0;
    
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    
    initGallery();
    goToSlide(0);
};

window.closeGallery = function() {
    const modal = document.getElementById('gallery-modal');
    if (!modal) return;
    
    const vidEl = document.getElementById('modal-video');
    if (vidEl) vidEl.pause();
    
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
};

window.changeSlide = function(step) {
    const images = galleryData[currentGalleryKey];
    let nextIndex = currentSlideIndex + step;
    if (nextIndex >= images.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = images.length - 1;
    goToSlide(nextIndex);
};

window.goToSlide = function(index) {
    currentSlideIndex = index;
    const images = galleryData[currentGalleryKey];
    const slide = images[index];
    
    const imgEl = document.getElementById('modal-image');
    const vidEl = document.getElementById('modal-video');
    
    if (imgEl && vidEl) {
        if (slide.type === 'video') {
            imgEl.style.display = 'none';
            vidEl.style.display = 'block';
            vidEl.src = slide.src;
            vidEl.style.opacity = 0;
            setTimeout(() => vidEl.style.opacity = 1, 100);
        } else {
            vidEl.style.display = 'none';
            vidEl.pause();
            imgEl.style.display = 'block';
            imgEl.style.opacity = 0;
            setTimeout(() => {
                imgEl.src = slide.src;
                imgEl.style.opacity = 1;
            }, 100);
        }
    }

    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    
    if (titleEl && descEl) {
        titleEl.setAttribute('data-i18n', slide.titleKey);
        descEl.setAttribute('data-i18n', slide.descKey);
        
        const lang = localStorage.getItem('lang') || 'en';
        if (typeof translations !== 'undefined' && translations[lang]) {
            titleEl.innerHTML = translations[lang][slide.titleKey] || slide.titleKey;
            descEl.innerHTML = translations[lang][slide.descKey] || slide.descKey;
        }
    }
    
    document.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
        dot.classList.toggle('active', idx === index);
    });
    
    document.querySelectorAll('.thumbnail-img').forEach((thumb, idx) => {
        thumb.classList.toggle('active', idx === index);
        if (idx === index && thumb.scrollIntoView) {
            thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    });
};

function initGallery() {
    const dotsContainer = document.getElementById('modal-dots');
    const thumbsContainer = document.getElementById('modal-thumbnails');
    const images = galleryData[currentGalleryKey];
    
    if (dotsContainer && thumbsContainer) {
        dotsContainer.innerHTML = '';
        thumbsContainer.innerHTML = '';
        
        images.forEach((img, idx) => {
            const dot = document.createElement('div');
            dot.className = 'carousel-dot';
            dot.onclick = () => window.goToSlide(idx);
            dotsContainer.appendChild(dot);
            
            const thumb = document.createElement('div');
            thumb.className = 'thumbnail-img';
            thumb.onclick = () => window.goToSlide(idx);
            
            if (img.type === 'video') {
                thumb.innerHTML = '<i class="fas fa-video" style="color:white; font-size: 24px;"></i>';
                thumb.style.display = 'flex';
                thumb.style.justifyContent = 'center';
                thumb.style.alignItems = 'center';
                thumb.style.backgroundColor = '#333';
            } else {
                const tImg = document.createElement('img');
                tImg.src = img.src;
                tImg.alt = `Thumbnail ${idx + 1}`;
                tImg.style.width = '100%';
                tImg.style.height = '100%';
                tImg.style.objectFit = 'cover';
                thumb.appendChild(tImg);
            }
            
            thumbsContainer.appendChild(thumb);
        });
    }
}

// Global Event Listeners for Gallery
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('gallery-modal');
    if (modal && modal.classList.contains('show')) {
        if (e.key === 'Escape') closeGallery();
        if (e.key === 'ArrowRight') changeSlide(1);
        if (e.key === 'ArrowLeft') changeSlide(-1);
    }
});

document.addEventListener('click', (e) => {
    const modal = document.getElementById('gallery-modal');
    if (modal && modal.classList.contains('show') && e.target === modal) {
        closeGallery();
    }
});

// Project Details Expand/Collapse Logic
window.toggleProjectExpand = function(button, targetId) {
    const card = button.closest('.project-card');
    const content = targetId ? document.getElementById(targetId) : (card ? card.querySelector('.project-expandable-content') : null);
    if (!content) return;

    const willExpand = !content.classList.contains('expanded');
    const currentLang = localStorage.getItem('lang') || 'en';

    // If opening this card, collapse any other open project cards first
    if (willExpand) {
        document.querySelectorAll('.project-card').forEach(otherCard => {
            if (otherCard !== card) {
                const otherContent = otherCard.querySelector('.project-expandable-content');
                const otherBtn = otherCard.querySelector('.btn-expand');
                if (otherContent && otherContent.classList.contains('expanded')) {
                    otherContent.classList.remove('expanded');
                }
                if (otherBtn) {
                    otherBtn.classList.remove('is-expanded');
                    const otherText = otherBtn.querySelector('.expand-text');
                    const otherIcon = otherBtn.querySelector('.expand-icon');
                    if (otherText) {
                        otherText.setAttribute('data-i18n', 'proj-expand-more');
                        if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang]['proj-expand-more']) {
                            otherText.textContent = translations[currentLang]['proj-expand-more'];
                        }
                    }
                    if (otherIcon) {
                        otherIcon.className = 'fas fa-chevron-down expand-icon';
                    }
                }
            }
        });
    }

    content.classList.toggle('expanded', willExpand);
    button.classList.toggle('is-expanded', willExpand);

    const textSpan = button.querySelector('.expand-text');
    const icon = button.querySelector('.expand-icon');
    const key = willExpand ? 'proj-expand-less' : 'proj-expand-more';
    
    if (textSpan) {
        textSpan.setAttribute('data-i18n', key);
        if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang][key]) {
            textSpan.textContent = translations[currentLang][key];
        }
    }
    if (icon) {
        icon.className = willExpand ? 'fas fa-chevron-up expand-icon' : 'fas fa-chevron-down expand-icon';
    }
};
