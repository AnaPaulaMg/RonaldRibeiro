/* =========================================================
   Ronald Ribeiro — Fotografia & Estúdio
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    initMobileMenu();
    initActiveLink();
    initReveal();
    initCounters();
    initGallery();
    initLightbox();
    initCountdown();

    document.getElementById("year").textContent = new Date().getFullYear();
});

/* ---------- Cabeçalho muda ao rolar ---------- */
function initHeader() {
    const header = document.getElementById("header");

    const update = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 40);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
}

/* ---------- Menu mobile ---------- */
function initMobileMenu() {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    const setOpen = (open) => {
        toggle.classList.toggle("is-open", open);
        nav.classList.toggle("is-open", open);
        document.body.classList.toggle("no-scroll", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };

    toggle.addEventListener("click", () => {
        setOpen(!nav.classList.contains("is-open"));
    });

    // Fecha o menu ao clicar em um link
    nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
    });

    // Fecha com a tecla Esc
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("is-open")) {
            setOpen(false);
        }
    });
}

/* ---------- Destaca o link da seção visível ---------- */
function initActiveLink() {
    const links = document.querySelectorAll(".nav__link");
    const sections = document.querySelectorAll("main section[id]");

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                links.forEach((link) => {
                    const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
                    link.classList.toggle("is-active", isCurrent);
                });
            });
        },
        { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
}

/* ---------- Animação ao aparecer na tela ---------- */
function initReveal() {
    const elements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    elements.forEach((el) => observer.observe(el));
}

/* ---------- Contadores animados ---------- */
function initCounters() {
    const counters = document.querySelectorAll("[data-count]");

    const animate = (el) => {
        const target = Number(el.dataset.count);
        const duration = 1800;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target).toLocaleString("pt-BR");

            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target.toLocaleString("pt-BR");
            }
        };

        requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animate(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.6 }
    );

    counters.forEach((counter) => observer.observe(counter));
}

/* ---------- Filtro da galeria ---------- */
function initGallery() {
    const buttons = document.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(".gallery__item");

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            buttons.forEach((btn) => {
                const isActive = btn === button;
                btn.classList.toggle("is-active", isActive);
                btn.setAttribute("aria-selected", String(isActive));
            });

            items.forEach((item) => {
                const show = filter === "todas" || item.dataset.category === filter;
                item.classList.toggle("is-hidden", !show);
            });
        });
    });
}

/* ---------- Lightbox (foto ampliada) ---------- */
function initLightbox() {
    const lightbox = document.getElementById("lightbox");
    const image = document.getElementById("lightboxImg");
    const caption = document.getElementById("lightboxCaption");
    const btnClose = document.getElementById("lightboxClose");
    const btnPrev = document.getElementById("lightboxPrev");
    const btnNext = document.getElementById("lightboxNext");
    const allItems = Array.from(document.querySelectorAll(".gallery__item"));

    let visibleItems = [];
    let currentIndex = 0;

    const show = (index) => {
        currentIndex = (index + visibleItems.length) % visibleItems.length;
        const item = visibleItems[currentIndex];
        const img = item.querySelector("img");

        image.src = img.src;
        image.alt = img.alt;
        caption.textContent = item.querySelector("figcaption")?.textContent || "";
    };

    const open = (item) => {
        // Navega apenas pelas fotos visíveis da mesma galeria
        const grid = item.closest(".gallery__grid");
        visibleItems = Array.from(grid.querySelectorAll(".gallery__item"))
            .filter((el) => !el.classList.contains("is-hidden"));
        show(visibleItems.indexOf(item));
        lightbox.hidden = false;
        document.body.classList.add("no-scroll");
        btnClose.focus();
    };

    const close = () => {
        lightbox.hidden = true;
        document.body.classList.remove("no-scroll");
    };

    allItems.forEach((item) => {
        item.addEventListener("click", () => open(item));
    });

    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", () => show(currentIndex - 1));
    btnNext.addEventListener("click", () => show(currentIndex + 1));

    // Fecha ao clicar fora da foto
    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) close();
    });

    // Navegação pelo teclado
    document.addEventListener("keydown", (event) => {
        if (lightbox.hidden) return;

        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft") show(currentIndex - 1);
        if (event.key === "ArrowRight") show(currentIndex + 1);
    });

    // Deslizar no celular
    let touchStartX = 0;

    lightbox.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener("touchend", (event) => {
        const diff = event.changedTouches[0].clientX - touchStartX;

        if (Math.abs(diff) > 50) {
            show(diff > 0 ? currentIndex - 1 : currentIndex + 1);
        }
    });
}

/* ---------- Contagem regressiva para o Natal ---------- */
function initCountdown() {
    const elements = document.querySelectorAll("[data-countdown]");
    if (!elements.length) return;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let christmas = new Date(now.getFullYear(), 11, 25);
    if (today > christmas) christmas = new Date(now.getFullYear() + 1, 11, 25);

    const days = Math.round((christmas - today) / 86400000);

    let html;
    if (days === 0) html = "Hoje é <strong>Natal</strong>!";
    else if (days === 1) html = "Falta <strong>1</strong> dia para o Natal";
    else html = `Faltam <strong>${days}</strong> dias para o Natal`;

    elements.forEach((el) => {
        el.innerHTML = html;
    });
}
