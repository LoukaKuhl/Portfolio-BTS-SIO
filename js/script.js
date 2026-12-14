// ===== MENU BURGER MOBILE =====
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
    burger.addEventListener('click', () => {
        burger.classList.toggle('active');
        navLinks.classList.toggle('active');
        const expanded = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', String(!expanded));
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('active');
            navLinks.classList.remove('active');
            burger.setAttribute('aria-expanded', 'false');
        });
    });
}

// ===== BARRE DE PROGRESSION ET NAVIGATION ACTIVE =====
const readingProgress = document.getElementById('readingProgress');
const sections = document.querySelectorAll('main section[id]');
const navItems = document.querySelectorAll('.nav-links a');
const backToTop = document.querySelector('.back-to-top');

function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (readingProgress) {
        readingProgress.style.width = `${progress}%`;
    }

    let current = '';
    sections.forEach(section => {
        if (scrollTop >= section.offsetTop - 140) {
            current = section.id;
        }
    });

    navItems.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });

    if (backToTop) {
        backToTop.classList.toggle('visible', scrollTop > 500);
    }
}

window.addEventListener('scroll', updateScrollState, { passive: true });
updateScrollState();

// ===== COMPTEURS ANIMÉS =====
function animateCounter(element, target, suffix = '') {
    if (!element) return;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        element.textContent = `${target}${suffix}`;
        return;
    }
    let current = 0;
    const duration = 1800;
    const step = Math.max(1, Math.ceil(target / (duration / 16)));
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = `${current}${suffix}`;
    }, 16);
}

// ===== ANIMATIONS AU DÉFILEMENT =====
const animatedElements = document.querySelectorAll('.fade-in-section, .langue-card, .competences-col');
const statItems = document.querySelectorAll('.stat-item[data-target]');

if (typeof IntersectionObserver === 'function') {
    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');
            currentObserver.unobserve(entry.target);
        });
    }, { threshold: 0.15 });

    animatedElements.forEach(element => observer.observe(element));

    const statsObserver = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const item = entry.target;
            const target = Number.parseInt(item.dataset.target, 10);
            const numberElement = item.querySelector('.stat-number-big');
            const suffix = target >= 60 ? '+' : '';
            animateCounter(numberElement, target, suffix);
            currentObserver.unobserve(item);
        });
    }, { threshold: 0.3 });

    statItems.forEach(item => statsObserver.observe(item));
} else {
    animatedElements.forEach(element => element.classList.add('visible'));
    statItems.forEach(item => {
        const target = Number.parseInt(item.dataset.target, 10);
        const numberElement = item.querySelector('.stat-number-big');
        animateCounter(numberElement, target, target >= 60 ? '+' : '');
    });
}

// ===== FORMULAIRE DE CONTACT =====
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

if (contactForm && formSuccess) {
    const contactStatus = new URLSearchParams(window.location.search).get('contact_status');
    const statusMessages = {
        sent: 'Merci pour votre message. Le serveur de messagerie l’a accepté pour traitement.',
        invalid: 'Vérifiez les champs du formulaire puis réessayez.',
        failed: 'Le serveur n’a pas pu prendre en charge l’envoi. Vous pouvez écrire directement à loukakuhl.pro@gmail.com.'
    };

    if (Object.prototype.hasOwnProperty.call(statusMessages, contactStatus)) {
        formSuccess.textContent = statusMessages[contactStatus];
        formSuccess.classList.toggle('form-success', contactStatus === 'sent');
        formSuccess.classList.toggle('form-error', contactStatus !== 'sent');
        formSuccess.style.display = 'flex';
        window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.hash}`);
    }
}
