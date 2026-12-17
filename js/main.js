document.addEventListener("DOMContentLoaded", () => {

    // ==========================================
    // ANO AUTOMÁTICO DO FOOTER
    // ==========================================

    const yearElement = document.querySelector("[data-year]");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    // ==========================================
    // CARROSSEL DE PROJETOS
    // ==========================================

    const carousel = document.querySelector(".projects-carousel");
    const track = document.querySelector(".projects-track");

    // Seletores corrigidos conforme o HTML
    const prevButton = document.querySelector('[data-action="prev"]');
    const nextButton = document.querySelector('[data-action="next"]');
    const playButton = document.querySelector('[data-action="pause"]');

    if (!carousel || !track) return;

    const AUTO_SPEED = 0.8; // Pixels por frame de 16ms
    const INTERVAL = 16;

    let animationId = null;
    let isAutoPlaying = true;
    let isHovered = false;
    let isVisible = !document.hidden;
    let lastTimestamp = 0;

    const originalItems = Array.from(track.children);

    if (originalItems.length === 0) return;


    // ==========================================
    // DUPLICAÇÃO DOS PROJETOS
    // ==========================================

    function cloneProjects() {

        originalItems.forEach(item => {

            const clone = item.cloneNode(true);

            clone.setAttribute("aria-hidden", "true");

            clone.querySelectorAll("a, button").forEach(element => {
                element.setAttribute("tabindex", "-1");
            });

            track.appendChild(clone);

        });

    }

    // Primeiro conjunto duplicado
    cloneProjects();


    // ==========================================
    // MEDIDAS DO CARROSSEL
    // ==========================================

    function getLoopWidth() {

        const firstOriginal = originalItems[0];
        const firstClone = track.children[originalItems.length];

        if (!firstClone) return 0;

        return firstClone.getBoundingClientRect().left -
               firstOriginal.getBoundingClientRect().left;

    }

    // Garante espaço suficiente para o loop,
    // mesmo quando existem poucos projetos.
    function ensureLoopSpace() {

        let loopWidth = getLoopWidth();

        while (
            loopWidth > 0 &&
            track.scrollWidth < carousel.clientWidth + loopWidth
        ) {

            cloneProjects();

        }

    }

    function getStep() {

        const firstItem = originalItems[0];

        if (!firstItem) return 300;

        const styles = window.getComputedStyle(track);

        const gap = parseFloat(styles.columnGap) || 0;

        return firstItem.getBoundingClientRect().width + gap;

    }


    // ==========================================
    // ANIMAÇÃO AUTOMÁTICA
    // ==========================================

    function animate(timestamp) {

        if (!isAutoPlaying || isHovered || !isVisible) {
            animationId = null;
            return;
        }

        if (!lastTimestamp) {
            lastTimestamp = timestamp;
        }

        const delta = Math.min(timestamp - lastTimestamp, 50);

        lastTimestamp = timestamp;

        carousel.scrollLeft += AUTO_SPEED * (delta / INTERVAL);

        const loopWidth = getLoopWidth();

        if (loopWidth > 0 && carousel.scrollLeft >= loopWidth) {

            carousel.scrollLeft -= loopWidth;

        }

        animationId = requestAnimationFrame(animate);

    }


    function startAutoPlay() {

        if (!isAutoPlaying || isHovered || !isVisible) return;

        if (animationId !== null) return;

        lastTimestamp = 0;

        animationId = requestAnimationFrame(animate);

    }


    function stopAnimation() {

        if (animationId !== null) {

            cancelAnimationFrame(animationId);

            animationId = null;

        }

        lastTimestamp = 0;

    }


    // ==========================================
    // CONTROLE PLAY / PAUSE
    // ==========================================

    function updatePlayButton() {

        if (!playButton) return;

        const icon = playButton.querySelector("[data-pause-icon]");

        if (icon) {

            icon.textContent = isAutoPlaying ? "Ⅱ" : "▶";

        }

        playButton.setAttribute(
            "aria-label",
            isAutoPlaying
                ? "Pausar rolagem automática"
                : "Iniciar rolagem automática"
        );

        playButton.setAttribute(
            "aria-pressed",
            String(!isAutoPlaying)
        );

    }


    function pauseAutoPlay() {

        isAutoPlaying = false;

        stopAnimation();

        updatePlayButton();

    }


    function resumeAutoPlay() {

        isAutoPlaying = true;

        updatePlayButton();

        startAutoPlay();

    }


    if (playButton) {

        playButton.addEventListener("click", () => {

            if (isAutoPlaying) {
                pauseAutoPlay();
            } else {
                resumeAutoPlay();
            }

        });

    }


    // ==========================================
    // NAVEGAÇÃO MANUAL
    // ==========================================

    function moveCarousel(direction) {

        pauseAutoPlay();

        const distance = getStep();

        carousel.scrollTo({

            left: carousel.scrollLeft + distance * direction,

            behavior: "smooth"

        });

    }


    if (prevButton) {

        prevButton.addEventListener("click", () => {
            moveCarousel(-1);
        });

    }


    if (nextButton) {

        nextButton.addEventListener("click", () => {
            moveCarousel(1);
        });

    }


    // ==========================================
    // PAUSA AO PASSAR O MOUSE
    // ==========================================

    carousel.addEventListener("mouseenter", () => {

        isHovered = true;

        stopAnimation();

    });


    carousel.addEventListener("mouseleave", () => {

        isHovered = false;

        startAutoPlay();

    });


    // ==========================================
    // VISIBILIDADE DA ABA
    // ==========================================

    document.addEventListener("visibilitychange", () => {

        isVisible = !document.hidden;

        if (isVisible) {
            startAutoPlay();
        } else {
            stopAnimation();
        }

    });


    // ==========================================
    // TOUCH
    // ==========================================

    carousel.addEventListener("touchstart", () => {

        pauseAutoPlay();

    }, { passive: true });


    // ==========================================
    // SCROLL MANUAL
    // ==========================================

    carousel.addEventListener("wheel", () => {

        pauseAutoPlay();

    }, { passive: true });


    // ==========================================
    // MOVIMENTO REDUZIDO
    // ==========================================

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (reducedMotion.matches) {

        pauseAutoPlay();

    }


    // ==========================================
    // INICIALIZAÇÃO
    // ==========================================

    ensureLoopSpace();

    updatePlayButton();

    startAutoPlay();


    // ==========================================
    // REDIMENSIONAMENTO DA TELA
    // ==========================================

    window.addEventListener("resize", () => {

        ensureLoopSpace();

        const loopWidth = getLoopWidth();

        if (loopWidth > 0 && carousel.scrollLeft >= loopWidth) {

            carousel.scrollLeft %= loopWidth;

        }

    });

});