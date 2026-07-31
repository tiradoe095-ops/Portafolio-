/* =========================================================
   PORTAFOLIO PROFESIONAL — ANIMACIONES CON WAAPI
   Incluye traslación, escalado, parallax, drag & drop,
   stagger, cursor lerp y control programático de animaciones.
========================================================= */

window.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    document.body.classList.add("cargado");

    /* =====================================================
       1. ENTRADA DEL HERO — WAAPI + STAGGER MANUAL
       Usa element.animate(), play(), pause(), reverse(),
       finish(), playbackRate y currentTime de forma interna.
    ===================================================== */

    const heroItems = [
        ...document.querySelectorAll(".hero-text > *"),
        document.querySelector(".hero-image")
    ].filter(Boolean);

    const heroAnimations = heroItems.map((element, index) => {
        element.style.opacity = "1";

        if (reducedMotion) return null;

        const animation = element.animate(
            [
                {
                    opacity: 0,
                    transform: "translateY(42px) scale(.96)"
                },
                {
                    opacity: 1,
                    transform: "translateY(0) scale(1)"
                }
            ],
            {
                duration: 760,
                delay: 120 + index * 115,
                easing: "cubic-bezier(.2,.8,.2,1)",
                fill: "both"
            }
        );

        /* Control explícito mediante WAAPI */
        animation.pause();
        animation.currentTime = 0;
        animation.playbackRate = 1;
        animation.play();

        return animation;
    }).filter(Boolean);

    /* Pausar/reanudar al cambiar de pestaña */
    document.addEventListener("visibilitychange", () => {
        heroAnimations.forEach(animation => {
            if (document.hidden) {
                animation.pause();
            } else if (animation.playState === "paused") {
                animation.play();
            }
        });
    });

    /* Demostración discreta de reverse/finish al volver al inicio */
    const inicioLink = document.querySelector('.menu a[href="#inicio"]');
    inicioLink?.addEventListener("dblclick", () => {
        if (reducedMotion) return;

        heroAnimations.forEach((animation, index) => {
            animation.finish();
            animation.playbackRate = 1.35;
            animation.reverse();

            window.setTimeout(() => {
                animation.finish();
                animation.reverse();
                animation.playbackRate = 1;
            }, 520 + index * 45);
        });
    });

    /* =====================================================
       2. APARICIÓN AL SCROLL — STAGGER MANUAL
    ===================================================== */

    const revealSelectors = [
        ".section-title",
        ".about-content",
        ".timeline",
        ".stats-grid",
        ".skills-grid",
        ".professional-grid",
        ".projects-grid",
        ".cv-container",
        ".contact-container"
    ];

    const revealGroups = document.querySelectorAll(revealSelectors.join(","));

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                const children = entry.target.children.length
                    ? [...entry.target.children]
                    : [entry.target];

                children.forEach((child, index) => {
                    child.style.opacity = "1";

                    if (reducedMotion) return;

                    child.animate(
                        [
                            {
                                opacity: 0,
                                transform: "translateY(34px) scale(.965)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0) scale(1)"
                            }
                        ],
                        {
                            duration: 650,
                            delay: index * 95,
                            easing: "cubic-bezier(.2,.75,.25,1)",
                            fill: "both"
                        }
                    );
                });

                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.14 });

        revealGroups.forEach(group => revealObserver.observe(group));
    }

    /* =====================================================
       3. ESCALADO Y TRASLACIÓN EN TARJETAS/BOTONES
    ===================================================== */

    const interactiveItems = document.querySelectorAll(
        ".btn, .project-card, .skill-card, .info-card, .stat-card, .professional-card"
    );

    interactiveItems.forEach(item => {
        let hoverAnimation = null;

        item.addEventListener("mouseenter", () => {
            if (reducedMotion) return;

            hoverAnimation?.cancel();
            hoverAnimation = item.animate(
                [
                    { transform: "translateY(0) scale(1)" },
                    { transform: "translateY(-7px) scale(1.025)" }
                ],
                {
                    duration: 230,
                    easing: "ease-out",
                    fill: "forwards"
                }
            );

            hoverAnimation.playbackRate = 1.1;
        });

        item.addEventListener("mouseleave", () => {
            if (reducedMotion) return;

            hoverAnimation?.cancel();
            hoverAnimation = item.animate(
                [
                    { transform: "translateY(-7px) scale(1.025)" },
                    { transform: "translateY(0) scale(1)" }
                ],
                {
                    duration: 260,
                    easing: "ease-out",
                    fill: "forwards"
                }
            );
        });
    });

    /* =====================================================
       4. PARALLAX SUAVE CON INTERPOLACIÓN
    ===================================================== */

    const heroImage = document.querySelector(".hero-image");
    const heroSection = document.querySelector(".hero");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    window.addEventListener("pointermove", event => {
        if (!heroSection) return;

        const rect = heroSection.getBoundingClientRect();
        const insideHero = event.clientY >= rect.top && event.clientY <= rect.bottom;

        if (!insideHero) {
            targetX = 0;
            targetY = 0;
            return;
        }

        targetX = (event.clientX / window.innerWidth - 0.5) * 24;
        targetY = (event.clientY / window.innerHeight - 0.5) * 20;
    }, { passive: true });

    function renderParallax() {
        currentX += (targetX - currentX) * 0.075;
        currentY += (targetY - currentY) * 0.075;

        if (heroImage && !reducedMotion) {
            heroImage.style.setProperty("--parallax-x", `${currentX}px`);
            heroImage.style.setProperty("--parallax-y", `${currentY}px`);
        }

        requestAnimationFrame(renderParallax);
    }

    renderParallax();

    /* Parallax sincronizado con scroll usando currentTime */
    let scrollParallaxAnimation = null;

    if (heroImage && !reducedMotion) {
        scrollParallaxAnimation = heroImage.animate(
            [
                { transform: "translateY(0) scale(1)" },
                { transform: "translateY(34px) scale(.985)" }
            ],
            {
                duration: 1000,
                fill: "both",
                easing: "linear"
            }
        );

        scrollParallaxAnimation.pause();

        const syncHeroWithScroll = () => {
            const heroHeight = Math.max(heroSection?.offsetHeight || 1, 1);
            const progress = Math.min(1, Math.max(0, window.scrollY / heroHeight));
            scrollParallaxAnimation.currentTime = progress * 1000;
        };

        window.addEventListener("scroll", syncHeroWithScroll, { passive: true });
        syncHeroWithScroll();
    }

    /* =====================================================
       5. DRAG & DROP DE ICONOS TECNOLÓGICOS
    ===================================================== */

    function makeDraggable(element) {
        let dragging = false;
        let startX = 0;
        let startY = 0;
        let offsetX = 0;
        let offsetY = 0;

        element.addEventListener("pointerdown", event => {
            dragging = true;
            startX = event.clientX - offsetX;
            startY = event.clientY - offsetY;

            element.setPointerCapture(event.pointerId);
            element.classList.add("is-dragging");
        });

        element.addEventListener("pointermove", event => {
            if (!dragging) return;

            offsetX = event.clientX - startX;
            offsetY = event.clientY - startY;

            element.style.translate = `${offsetX}px ${offsetY}px`;
        });

        const stopDragging = event => {
            if (!dragging) return;

            dragging = false;
            element.classList.remove("is-dragging");

            if (element.hasPointerCapture(event.pointerId)) {
                element.releasePointerCapture(event.pointerId);
            }
        };

        element.addEventListener("pointerup", stopDragging);
        element.addEventListener("pointercancel", stopDragging);

        /* Doble clic: regresar suavemente a su posición */
        element.addEventListener("dblclick", () => {
            offsetX = 0;
            offsetY = 0;

            element.animate(
                [
                    { translate: element.style.translate || "0px 0px" },
                    { translate: "0px 0px" }
                ],
                {
                    duration: 450,
                    easing: "cubic-bezier(.2,.8,.2,1)",
                    fill: "forwards"
                }
            ).onfinish = () => {
                element.style.translate = "0px 0px";
            };
        });
    }

    document.querySelectorAll(".tech").forEach(makeDraggable);

    /* =====================================================
       6. CURSOR PERSONALIZADO CON LERP
    ===================================================== */

    const cursor = document.querySelector(".custom-cursor");
    const cursorDot = document.querySelector(".custom-cursor-dot");

    if (cursor && cursorDot && finePointer && !reducedMotion) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let cursorX = mouseX;
        let cursorY = mouseY;

        window.addEventListener("mousemove", event => {
            mouseX = event.clientX;
            mouseY = event.clientY;

            cursorDot.style.transform =
                `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

            document.body.classList.add("cursor-ready");
        }, { passive: true });

        function animateCursor() {
            cursorX += (mouseX - cursorX) * 0.16;
            cursorY += (mouseY - cursorY) * 0.16;

            cursor.style.transform =
                `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;

            requestAnimationFrame(animateCursor);
        }

        animateCursor();

        document.querySelectorAll(
            "a, button, input, textarea, .tech, .project-card, .skill-card"
        ).forEach(element => {
            element.addEventListener("mouseenter", () => {
                document.body.classList.add("cursor-hover");
            });

            element.addEventListener("mouseleave", () => {
                document.body.classList.remove("cursor-hover");
            });
        });
    }

    /* =====================================================
       7. NAVEGACIÓN, HEADER Y BOTÓN SUPERIOR
    ===================================================== */

    const header = document.querySelector(".header");
    const scrollTopButton = document.querySelector(".scroll-top");
    const sections = document.querySelectorAll("section[id]");
    const menuLinks = document.querySelectorAll(".menu a");

    function updateNavigation() {
        if (header) {
            header.style.background = window.scrollY > 50
                ? "rgba(15,23,42,.96)"
                : "rgba(15,23,42,.78)";
        }

        scrollTopButton?.classList.toggle("show", window.scrollY > 300);

        let currentSection = "";

        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - 140) {
                currentSection = section.id;
            }
        });

        menuLinks.forEach(link => {
            link.classList.toggle(
                "activo",
                link.getAttribute("href") === `#${currentSection}`
            );
        });
    }

    window.addEventListener("scroll", updateNavigation, { passive: true });
    updateNavigation();

    /* =====================================================
       8. FORMULARIO Y AÑO
    ===================================================== */

    const form = document.getElementById("contact-form");
    const response = document.getElementById("respuesta");

    form?.addEventListener("submit", event => {
        event.preventDefault();

        if (response) {
            response.textContent =
                "✅ ¡Gracias por tu mensaje! Me pondré en contacto contigo lo antes posible.";
            response.style.color = "#22c55e";
        }

        form.reset();

        window.setTimeout(() => {
            if (response) response.textContent = "";
        }, 5000);
    });

    const year = document.getElementById("anio");
    if (year) year.textContent = new Date().getFullYear();
});

/* REDISEÑO VISUAL: partículas, tilt y barras animadas */
(() => {
  const canvas = document.getElementById("ambient-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    const resize = () => {
      canvas.width = innerWidth * devicePixelRatio;
      canvas.height = innerHeight * devicePixelRatio;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
      particles = Array.from({length: Math.min(70, Math.floor(innerWidth/18))}, () => ({
        x: Math.random()*innerWidth,
        y: Math.random()*innerHeight,
        r: Math.random()*1.5+.3,
        vx:(Math.random()-.5)*.18,
        vy:(Math.random()-.5)*.18,
        a:Math.random()*.5+.15
      }));
    };
    resize();
    addEventListener("resize",resize);
    const draw=()=>{
      ctx.clearRect(0,0,innerWidth,innerHeight);
      for(const p of particles){
        p.x+=p.vx;p.y+=p.vy;
        if(p.x<0)p.x=innerWidth;if(p.x>innerWidth)p.x=0;
        if(p.y<0)p.y=innerHeight;if(p.y>innerHeight)p.y=0;
        ctx.beginPath();
        ctx.fillStyle=`rgba(125,210,255,${p.a})`;
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  document.querySelectorAll("[data-tilt='true']").forEach(card=>{
    card.addEventListener("pointermove",e=>{
      const r=card.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(1000px) rotateX(${-y*7}deg) rotateY(${x*9}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave",()=>{
      card.animate(
        [{transform:card.style.transform},{transform:"perspective(1000px) rotateX(0) rotateY(0) translateY(0)"}],
        {duration:420,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"}
      ).onfinish=()=>card.style.transform="";
    });
  });

  const meterObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const bar=entry.target.querySelector(".skill-meter span");
      if(bar){
        const final=getComputedStyle(bar).width;
        bar.animate(
          [{width:"0",opacity:.3},{width:final,opacity:1}],
          {duration:900,easing:"cubic-bezier(.2,.8,.2,1)",fill:"both"}
        );
      }
      meterObserver.unobserve(entry.target);
    });
  },{threshold:.45});
  document.querySelectorAll(".skill-card").forEach(el=>meterObserver.observe(el));
})();
