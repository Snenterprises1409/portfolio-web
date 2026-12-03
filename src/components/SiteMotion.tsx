import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import SplitType from "split-type";

gsap.registerPlugin(ScrollTrigger);

const easing = "power4.out";

export function SiteMotion() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.05,
      easing: (progress) => Math.min(1, 1.001 - 2 ** (-10 * progress)),
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
    });
    const raf = (time: number) => lenis.raf(time * 1000);
    const updateScrollTrigger = () => ScrollTrigger.update();

    lenis.on("scroll", updateScrollTrigger);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.off("scroll", updateScrollTrigger);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const main = document.querySelector<HTMLElement>(".site-motion-main");
    if (!main) return;

    const splits: SplitType[] = [];
    const context = gsap.context(() => {
      const firstSection = main.querySelector("section");

      main.querySelectorAll<HTMLElement>(".stats-strip").forEach((statsSection) => {
        const items = statsSection.querySelectorAll<HTMLElement>(".stat-item");
        const icons = statsSection.querySelectorAll<HTMLElement>(".stat-icon-wrap");
        if (!items.length) return;

        const clearStatStyles = () => {
          gsap.set(items, { clearProps: "transform,opacity" });
          gsap.set(icons, { clearProps: "transform,opacity" });
        };

        const timeline = gsap.timeline({
          scrollTrigger: { trigger: statsSection, start: "top 84%", once: true },
          onComplete: clearStatStyles,
        });
        timeline.from(items, {
          y: 18,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
        });
        timeline.from(icons, {
          scale: 0.82,
          rotation: -8,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          transformOrigin: "50% 50%",
          ease: "power3.out",
        }, "<0.08");
      });

      main.querySelectorAll<HTMLElement>("h1, h2").forEach((heading) => {
        const split = new SplitType(heading, { types: "words", wordClass: "motion-word" });
        splits.push(split);
        const words = split.words;
        if (!words?.length) return;

        const isOpeningHeading = heading.tagName === "H1" && heading.closest("section") === firstSection;
        gsap.from(words, {
          yPercent: 115,
          opacity: 0,
          filter: "blur(5px)",
          duration: 0.95,
          stagger: 0.055,
          delay: isOpeningHeading ? 0.12 : 0,
          ease: easing,
          onComplete: () => gsap.set(words, { clearProps: "transform,filter,opacity" }),
          ...(!isOpeningHeading
            ? { scrollTrigger: { trigger: heading, start: "top 88%", once: true } }
            : {}),
        });
      });

      main.querySelectorAll<HTMLElement>("section").forEach((section) => {
        const paragraphs = Array.from(section.querySelectorAll<HTMLElement>("p"))
          .filter((paragraph) => !paragraph.closest(".reference-card, figure, .form-panel"));
        if (paragraphs.length) {
          gsap.from(paragraphs, {
            y: 22,
            opacity: 0,
            filter: "blur(3px)",
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            onComplete: () => gsap.set(paragraphs, { clearProps: "transform,filter,opacity" }),
            scrollTrigger: { trigger: section, start: "top 76%", once: true },
          });
        }

        const cards = section.querySelectorAll<HTMLElement>(".reference-card, .gradient-card, figure, .form-panel");
        if (cards.length) {
          gsap.from(cards, {
            y: 30,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            onComplete: () => gsap.set(cards, { clearProps: "transform,opacity" }),
            scrollTrigger: { trigger: cards[0]!, start: "top 88%", once: true },
          });
        }

        const listItems = section.querySelectorAll<HTMLElement>(":scope > ul > li, :scope > div > div > ul > li");
        if (listItems.length) {
          gsap.from(listItems, {
            x: 14,
            opacity: 0,
            duration: 0.65,
            stagger: 0.07,
            ease: "power3.out",
            onComplete: () => gsap.set(listItems, { clearProps: "transform,opacity" }),
            scrollTrigger: { trigger: listItems[0]!, start: "top 90%", once: true },
          });
        }

        const images = section.querySelectorAll<HTMLImageElement>("img");
        images.forEach((image) => {
          gsap.fromTo(
            image,
            { clipPath: "inset(0 0 100% 0)", scale: 1.04 },
            {
              clipPath: "inset(0 0 0% 0)",
              scale: 1,
              duration: 1.05,
              ease: "power3.inOut",
              clearProps: "clipPath,scale",
              scrollTrigger: { trigger: image, start: "top 90%", once: true },
            },
          );

          if (window.matchMedia("(min-width: 768px)").matches) {
            gsap.fromTo(
              image,
              { yPercent: -2 },
              {
                yPercent: 2,
                ease: "none",
                scrollTrigger: {
                  trigger: image.closest("figure") ?? section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1,
                },
              },
            );
          }
        });
      });

      const openingActions = firstSection?.querySelectorAll<HTMLElement>("a.btn-fx, button.btn-fx");
      if (openingActions?.length) {
        gsap.from(openingActions, {
          y: 18,
          opacity: 0,
          duration: 0.75,
          stagger: 0.12,
          delay: 0.34,
          ease: "power3.out",
          onComplete: () => gsap.set(openingActions, { clearProps: "transform,opacity" }),
        });
      }
    }, main);

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(refreshFrame);
      splits.forEach((split) => split.revert());
      context.revert();
    };
  }, [pathname]);

  return null;
}
