
/* =========================================
   CONTACT MODAL
========================================= */

document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('contact-modal');
    const openButtons = document.querySelectorAll('[data-open-contact]');
    const closeButton = document.getElementById('contact-modal-close');

    if (!modal) return;

    // Открытие окна
    function openContactModal() {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');

        const emailInput = modal.querySelector('#modal-email');

        if (emailInput) {
            emailInput.focus();
        }
    }

    // Закрытие окна
    function closeContactModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    openButtons.forEach(function (button) {
        button.addEventListener('click', openContactModal);
    });

    if (closeButton) {
        closeButton.addEventListener('click', closeContactModal);
    }

    modal.addEventListener('click', function (event) {
        if (event.target === modal) {
            closeContactModal();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (
            event.key === 'Escape' &&
            modal.classList.contains('active')
        ) {
            closeContactModal();
        }
    });

    // Контактная форма
    const contactForm = modal.querySelector('.modal-form');

    if (!contactForm) return;

    const submitButton = contactForm.querySelector(
        'button[type="submit"]'
    );

    if (!submitButton) return;

    const originalButtonText = submitButton.textContent;

    // Отправка формы без перезагрузки страницы
    contactForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        // Защита от повторной отправки
        if (contactForm.dataset.submitting === 'true') {
            return;
        }

        contactForm.dataset.submitting = 'true';

        submitButton.disabled = true;
        submitButton.textContent = 'ОТПРАВЛЯЕМ...';

        try {
            const response = await fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                },
                credentials: 'same-origin'
            });

            const responseHTML = await response.text();

            const parser = new DOMParser();
            const responseDocument = parser.parseFromString(
                responseHTML,
                'text/html'
            );

            const serverMessage = responseDocument.querySelector(
                '.site-message'
            );

            if (!response.ok || !serverMessage) {
                showSiteNotification(
                    'Не удалось получить подтверждение от сервера. Проверьте соединение и попробуйте ещё раз.',
                    'error'
                );
                return;
            }

            const messageText = serverMessage.querySelector('p')?.textContent.trim()
                || serverMessage.textContent.trim();

            if (serverMessage.classList.contains('site-message--success')) {
                showSiteNotification(
                    'Сообщение доставлено. Ожидайте ответа!',
                    'success'
                );

                contactForm.reset();
                closeContactModal();

            } else if (serverMessage.classList.contains('site-message--warning')) {
                showSiteNotification(messageText, 'warning');

                // Заявка уже сохранена в базе
                contactForm.reset();
                closeContactModal();

            } else {
                showSiteNotification(messageText, 'error');
            }

        } catch (error) {
            console.error('JAGER: CONTACT FORM ERROR', error);

            showSiteNotification(
                'Ошибка соединения. Не удалось отправить заявку. Попробуйте позже.',
                'error'
            );

        } finally {
            contactForm.dataset.submitting = 'false';
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
        }
    });
});


/* =========================================
   SITE NOTIFICATIONS
========================================= */

function showSiteNotification(message, type) {
    // Удаляем предыдущее уведомление
    const previousNotification = document.querySelector('.site-toast');

    if (previousNotification) {
        previousNotification.remove();
    }

    const notification = document.createElement('div');

    notification.className = 'site-toast site-toast--' + type;
    notification.setAttribute('role', 'status');
    notification.setAttribute('aria-live', 'polite');

    const icon = document.createElement('span');
    icon.className = 'site-toast-icon';

    const content = document.createElement('div');
    content.className = 'site-toast-content';

    const title = document.createElement('span');
    title.className = 'site-toast-title';

    const text = document.createElement('p');
    text.className = 'site-toast-text';

    const closeButton = document.createElement('button');
    closeButton.className = 'site-toast-close';
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Закрыть уведомление');
    closeButton.textContent = '×';

    if (type === 'success') {
        icon.textContent = '✓';
        title.textContent = 'SUCCESS';
    } else if (type === 'warning') {
        icon.textContent = '!';
        title.textContent = 'WARNING';
    } else {
        icon.textContent = '!';
        title.textContent = 'ERROR';
    }

    text.textContent = message;

    content.appendChild(title);
    content.appendChild(text);

    notification.appendChild(icon);
    notification.appendChild(content);
    notification.appendChild(closeButton);

    document.body.appendChild(notification);

    // Появление уведомления
    requestAnimationFrame(function () {
        notification.classList.add('is-visible');
    });

    let hideTimer;

    function closeNotification() {
        notification.classList.remove('is-visible');
        notification.classList.add('is-hiding');

        setTimeout(function () {
            notification.remove();
        }, 300);
    }

    closeButton.addEventListener('click', function () {
        clearTimeout(hideTimer);
        closeNotification();
    });

    // Автоматическое закрытие через 6 секунд
    hideTimer = setTimeout(closeNotification, 6000);
}


/* =========================================
   JAGER MOTION SYSTEM
========================================= */

document.addEventListener('DOMContentLoaded', function () {

    // Не запускаем анимации, если пользователь
    // предпочитает уменьшенное движение.
    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) return;

    /* =====================================
       1. SCROLL REVEAL
    ===================================== */

    const revealSelectors = [
        '.hero-content',
        '.hero-title',
        '.hero-description',
        '.section-title',
        '.about-content',
        '.about-image',
        '.direction-card',
        '.project-card',
        '.gallery-item',
        '.portfolio-header',
        '.contact-content'
    ];

    const revealElements = document.querySelectorAll(
        revealSelectors.join(',')
    );

    if ('IntersectionObserver' in window) {

        const revealObserver = new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add('is-revealed');

                        observer.unobserve(entry.target);
                    }

                });

            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -40px 0px'
            }
        );

        revealElements.forEach(function (element, index) {

            element.classList.add('js-reveal');

            // Небольшая последовательная задержка
            // для карточек, расположенных рядом.
            if (
                element.matches('.project-card, .gallery-item, .direction-card')
            ) {
                const delay = (index % 4) * 100;
                element.style.setProperty('--reveal-delay', delay + 'ms');
            }

            revealObserver.observe(element);

        });

    } else {

        revealElements.forEach(function (element) {
            element.classList.add('is-revealed');
        });

    }


    /* =====================================
       2. HERO INTRO
    ===================================== */

    const heroElements = document.querySelectorAll(
        '.hero-content, .hero-title, .hero-description'
    );

    heroElements.forEach(function (element, index) {

        element.classList.add('hero-intro');

        element.style.setProperty(
            '--hero-delay',
            (index * 150) + 'ms'
        );

    });

    requestAnimationFrame(function () {

        document.body.classList.add('page-motion-ready');

    });


    /* =====================================
       3. IMAGE PARALLAX
    ===================================== */

    const parallaxImages = document.querySelectorAll(
        '[data-parallax]'
    );

    let parallaxTicking = false;

    function updateParallax() {

        const windowHeight = window.innerHeight;

        parallaxImages.forEach(function (element) {

            const rect = element.getBoundingClientRect();

            if (
                rect.bottom < 0 ||
                rect.top > windowHeight
            ) {
                return;
            }

            const speed = Number(
                element.dataset.parallax
            ) || 0.08;

            const center = rect.top + rect.height / 2;

            const distance = center - windowHeight / 2;

            const movement = distance * speed;

            element.style.setProperty(
                '--parallax-y',
                movement + 'px'
            );

        });

        parallaxTicking = false;

    }

    if (parallaxImages.length) {

        window.addEventListener('scroll', function () {

            if (!parallaxTicking) {

                requestAnimationFrame(updateParallax);

                parallaxTicking = true;

            }

        }, { passive: true });

        window.addEventListener('resize', updateParallax);

        updateParallax();

    }


    /* =====================================
       4. CARD HOVER MOTION
    ===================================== */

    const interactiveCards = document.querySelectorAll(
        '.project-card, .direction-card, .gallery-item'
    );

    interactiveCards.forEach(function (card) {

        card.addEventListener('mouseenter', function () {

            card.classList.add('is-hovered');

        });

        card.addEventListener('mouseleave', function () {

            card.classList.remove('is-hovered');

        });

    });


    /* =====================================
       5. IMAGE HOVER ZOOM
    ===================================== */

    const imageContainers = document.querySelectorAll(
        '.project-card img, .gallery-item img'
    );

    imageContainers.forEach(function (image) {

        image.classList.add('motion-image');

    });

});





/* =========================================
   JAGER GREEN COMET FIELD
========================================= */

document.addEventListener('DOMContentLoaded', function () {

    // Учитываем настройки уменьшения анимации.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    const canvas = document.createElement('canvas');

    canvas.id = 'jager-comet-canvas';

    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');

    if (!ctx) {
        canvas.remove();
        return;
    }

    let width = 0;
    let height = 0;
    let animationFrame;

    const comets = [];
    const COMET_COUNT = 8;

    /* =====================================
       CANVAS SIZE
    ===================================== */

    function resizeCanvas() {

        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    }

    /* =====================================
       CREATE COMET
    ===================================== */

    function createComet(randomPosition = false) {

        return {

            x: randomPosition
                ? Math.random() * width
                : width + Math.random() * 300,

            y: randomPosition
                ? Math.random() * height
                : Math.random() * height * 0.8,

            speedX: 0.35 + Math.random() * 0.55,

            speedY: 0.08 + Math.random() * 0.25,

            length: 60 + Math.random() * 130,

            size: 0.7 + Math.random() * 1.1,

            opacity: 0.35 + Math.random() * 0.5,

            glow: 8 + Math.random() * 14

        };

    }

    /* =====================================
       INITIALIZE
    ===================================== */

    function initializeComets() {

        comets.length = 0;

        for (let i = 0; i < COMET_COUNT; i++) {

            comets.push(createComet(true));

        }

    }

    /* =====================================
       DRAW COMET
    ===================================== */

    function drawComet(comet) {

        const tailX = comet.x + comet.length;
        const tailY = comet.y - comet.length * 0.3;

        const gradient = ctx.createLinearGradient(
            tailX,
            tailY,
            comet.x,
            comet.y
        );

        gradient.addColorStop(0, 'rgba(183, 245, 0, 0)');
        gradient.addColorStop(0.65, 'rgba(183, 245, 0, 0.12)');
        gradient.addColorStop(1, `rgba(183, 245, 0, ${comet.opacity})`);

        ctx.beginPath();

        ctx.moveTo(tailX, tailY);
        ctx.lineTo(comet.x, comet.y);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = comet.size;

        ctx.shadowBlur = comet.glow;
        ctx.shadowColor = '#b7f500';

        ctx.stroke();

        // Светящаяся голова кометы.
        ctx.beginPath();

        ctx.arc(
            comet.x,
            comet.y,
            comet.size * 1.3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = '#d9ff65';

        ctx.shadowBlur = comet.glow * 1.5;
        ctx.shadowColor = '#b7f500';

        ctx.fill();

        ctx.shadowBlur = 0;

    }

    /* =====================================
       ANIMATION LOOP
    ===================================== */

    function animate() {

        ctx.clearRect(0, 0, width, height);

        comets.forEach(function (comet, index) {

            comet.x -= comet.speedX;
            comet.y += comet.speedY;

            drawComet(comet);

            // Комета покидает экран —
            // создаём новую в другой точке.
            if (
                comet.x < -comet.length - 50 ||
                comet.y > height + 100
            ) {

                comets[index] = createComet();

            }

        });

        animationFrame = requestAnimationFrame(animate);

    }

    /* =====================================
       PAGE VISIBILITY
    ===================================== */

    function handleVisibility() {

        if (document.hidden) {

            cancelAnimationFrame(animationFrame);

        } else {

            cancelAnimationFrame(animationFrame);
            animate();

        }

    }

    resizeCanvas();
    initializeComets();

    animate();

    window.addEventListener('resize', function () {

        resizeCanvas();

    });

    document.addEventListener(
        'visibilitychange',
        handleVisibility
    );

});



/* =========================================
   JAGER RESPONSIVE BURGER MENU
========================================= */

document.addEventListener('DOMContentLoaded', function () {

    const menuToggle = document.getElementById('menu-toggle');
    const navigation = document.getElementById('site-navigation');
    const header = document.querySelector('.header');

    if (!menuToggle || !navigation || !header) {
        return;
    }

    /* Открытие и закрытие меню */

    function openMenu() {

        navigation.classList.add('active');
        menuToggle.classList.add('active');

        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Закрыть меню');

    }

    function closeMenu() {

        navigation.classList.remove('active');
        menuToggle.classList.remove('active');

        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Открыть меню');

    }

    function toggleMenu() {

        if (navigation.classList.contains('active')) {
            closeMenu();
        } else {
            openMenu();
        }

    }

    /* Нажатие на бургер */

    menuToggle.addEventListener('click', function (event) {

        event.stopPropagation();

        toggleMenu();

    });

    /* Закрытие при нажатии на ссылку */

    navigation.querySelectorAll('a').forEach(function (link) {

        link.addEventListener('click', function () {

            closeMenu();

        });

    });

    /* Закрытие при клике вне меню */

    document.addEventListener('click', function (event) {

        if (
            navigation.classList.contains('active') &&
            !header.contains(event.target)
        ) {

            closeMenu();

        }

    });

    /* Закрытие через Escape */

    document.addEventListener('keydown', function (event) {

        if (
            event.key === 'Escape' &&
            navigation.classList.contains('active')
        ) {

            closeMenu();

            menuToggle.focus();

        }

    });

    /* Закрытие при переходе к desktop-версии */

    window.addEventListener('resize', function () {

        if (window.innerWidth > 1150) {

            closeMenu();

        }

    });

});


