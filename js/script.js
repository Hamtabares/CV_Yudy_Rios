/* =========================================================
   CV PORTFOLIO — Yudi Rios Sierra
   JavaScript Vanilla
   ========================================================= */
(() => {
    "use strict";

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Loader inicial ---------- */
    const loader = $("#loader");
    const hideLoader = () => {
        if (!loader || loader.classList.contains("is-hidden")) return;
        loader.classList.add("is-hidden");
        document.body.classList.remove("is-locked");
        setTimeout(() => loader.remove(), 700);
    };
    document.body.classList.add("is-locked");
    window.addEventListener("load", () => setTimeout(hideLoader, prefersReducedMotion ? 0 : 500));
    setTimeout(hideLoader, 3500); // respaldo por si algún recurso tarda demasiado

    /* ---------- Año del footer ---------- */
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Foto de perfil (fallback con iniciales) ---------- */
    const avatarImg = $("#avatarImg");
    if (avatarImg) {
        const setFallback = () => avatarImg.closest(".avatar").classList.add("has-fallback");
        if (avatarImg.complete && avatarImg.naturalWidth === 0) setFallback();
        avatarImg.addEventListener("error", setFallback);
    }

    /* ---------- Navbar sticky + progreso + botón volver arriba ---------- */
    const navbar = $("#navbar");
    const progress = $("#scrollProgress");
    const backToTop = $("#backToTop");

    let ticking = false;
    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;

        navbar.classList.toggle("is-scrolled", y > 20);
        backToTop.classList.toggle("is-visible", y > 600);
        if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    };
    window.addEventListener("scroll", () => {
        if (!ticking) {
            requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });

    /* ---------- Menú responsive ---------- */
    const toggle = $("#navToggle");
    const menu = $("#navMenu");

    const setMenu = (open) => {
        menu.classList.toggle("is-open", open);
        navbar.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        document.body.classList.toggle("is-locked", open);
    };

    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("is-open")) {
            setMenu(false);
            toggle.focus();
        }
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth >= 1100 && menu.classList.contains("is-open")) setMenu(false);
    });

    /* ---------- Smooth scrolling ---------- */
    $$('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            const id = link.getAttribute("href");
            if (id.length < 2) return;
            const target = $(id);
            if (!target) return;

            e.preventDefault();
            if (menu.classList.contains("is-open")) setMenu(false);

            const top = target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight + 1;
            window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
            history.replaceState(null, "", id);
        });
    });

    /* ---------- Scroll Spy (sección activa automática) ---------- */
    const navLinks = $$(".navbar__link");
    const sections = navLinks
        .map((link) => $(link.getAttribute("href")))
        .filter(Boolean);

    const setActive = (id) => {
        navLinks.forEach((link) => {
            const active = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    };

    const spy = () => {
        const offset = navbar.offsetHeight + window.innerHeight * 0.3;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let current = sections[0]?.id;

        if (atBottom) {
            current = sections[sections.length - 1].id;
        } else {
            sections.forEach((sec) => {
                if (sec.getBoundingClientRect().top <= offset) current = sec.id;
            });
        }
        setActive(current);
    };
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();

    /* ---------- Reveal animations ---------- */
    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    /* ---------- Contadores animados ---------- */
    const animateCounter = (el) => {
        const target = parseInt(el.dataset.count, 10) || 0;
        if (prefersReducedMotion) {
            el.textContent = target;
            return;
        }
        const duration = 1600;
        const start = performance.now();
        const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(eased * target);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    const counters = $$("[data-count]");
    if ("IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });
        counters.forEach((c) => counterObserver.observe(c));
    } else {
        counters.forEach((c) => (c.textContent = c.dataset.count));
    }

    /* ---------- Typed text effect ---------- */
    const typedEl = $("#typed");
    if (typedEl && !prefersReducedMotion) {
        const words = (typedEl.dataset.words || typedEl.textContent).split("|").map((w) => w.trim()).filter(Boolean);
        let wordIndex = 0;
        let charIndex = words[0].length;
        let deleting = true;

        const type = () => {
            const word = words[wordIndex];
            charIndex += deleting ? -1 : 1;
            typedEl.textContent = word.slice(0, charIndex);

            let delay = deleting ? 45 : 85;
            if (!deleting && charIndex === word.length) {
                delay = 2000;
                deleting = true;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = 400;
            }
            setTimeout(type, delay);
        };
        if (words.length > 1) setTimeout(type, 2600);
    }

    /* ---------- Microinteracción: brillo que sigue al cursor ---------- */
    $$(".skill-card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${e.clientX - r.left}px`);
            card.style.setProperty("--my", `${e.clientY - r.top}px`);
        });
    });

    /* ---------- Formulario de contacto (mailto, compatible con GitHub Pages) ---------- */
    const form = $("#contactForm");
    const status = $("#formStatus");
    const CONTACT_EMAIL = "Yudy.35n@gmail.com"; // [EMAIL]

    const validators = {
        name: (v) => (v.trim().length >= 2 ? "" : "Ingresa tu nombre."),
        email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Ingresa un correo válido."),
        message: (v) => (v.trim().length >= 10 ? "" : "El mensaje debe tener al menos 10 caracteres."),
    };

    const validateField = (field) => {
        const error = validators[field.name]?.(field.value) ?? "";
        const group = field.closest(".form__group");
        group.classList.toggle("is-invalid", Boolean(error));
        group.querySelector(".form__error").textContent = error;
        return !error;
    };

    if (form) {
        const fields = $$("input, textarea", form);
        fields.forEach((f) => f.addEventListener("blur", () => validateField(f)));
        fields.forEach((f) => f.addEventListener("input", () => {
            if (f.closest(".form__group").classList.contains("is-invalid")) validateField(f);
        }));

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const valid = fields.map(validateField).every(Boolean);
            if (!valid) {
                status.style.color = "#f87171";
                status.textContent = "Revisa los campos marcados.";
                return;
            }

            const { name, email, message } = Object.fromEntries(new FormData(form));
            const subject = encodeURIComponent(`Contacto desde el portafolio — ${name}`);
            const body = encodeURIComponent(`${message}\n\n—\n${name}\n${email}`);
            window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

            status.style.color = "";
            status.textContent = "¡Gracias! Se abrirá tu cliente de correo para enviar el mensaje.";
            form.reset();
        });
    }
})();

