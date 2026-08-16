"use client";

import { useEffect, useState, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Trust } from "@/components/Trust";
import { Programs } from "@/components/Programs";
import { Facilities } from "@/components/Facilities";
import { Stats } from "@/components/Stats";
import { Testimonials } from "@/components/Testimonials";
import { Footer } from "@/components/Footer";
import { ProductMarquee } from "@/components/ProductMarquee";
import { Brands } from "@/components/Brands";
import { Menu } from "@/components/Menu";
import { Modal } from "@/components/Modal";
import { Loader } from "@/components/Loader";

function setupInview() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target as HTMLElement;
          const y = parseFloat(el.dataset.inviewY || "0");
          const scale = parseFloat(el.dataset.inviewScale || "1");
          const rotate = parseFloat(el.dataset.rotate || "0");
          const delay = parseInt(el.dataset.inviewDelay || "0", 10);
          el.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotate}deg)`;
          el.style.opacity = "0";
          el.style.transition = `transform 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms, opacity 900ms cubic-bezier(0.2,0.9,0.2,1) ${delay}ms`;
          requestAnimationFrame(() => {
            el.style.transform = `translateY(0) scale(1) rotate(${rotate}deg)`;
            el.style.opacity = "1";
          });
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.15 },
  );

  document.querySelectorAll(".inview").forEach((el) => {
    const el2 = el as HTMLElement;
    const y = parseFloat(el2.dataset.inviewY || "0");
    const scale = parseFloat(el2.dataset.inviewScale || "1");
    const rotate = parseFloat(el2.dataset.rotate || "0");
    el2.style.transform = `translateY(${y}px) scale(${scale}) rotate(${rotate}deg)`;
    el2.style.opacity = "0";
    io.observe(el2);
  });

  return io;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  const handleLoaderFinish = useCallback(() => setShowLoader(false), []);

  useEffect(() => {
    if (showLoader) return;

    const heroClips = document.querySelectorAll("#heroTitle .clip");
    heroClips.forEach((c, i) => {
      setTimeout(() => c.classList.add("in"), i * 140);
    });
    const tagClips = document.querySelectorAll("#heroTagline .clip");
    tagClips.forEach((c, i) => {
      setTimeout(() => c.classList.add("in"), 350 + i * 110);
    });

    const io = setupInview();

    const stackedIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const clips = e.target.querySelectorAll(".clip");
            clips.forEach((c: Element, i: number) =>
              setTimeout(() => c.classList.add("in"), i * 120),
            );
            stackedIO.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    document.querySelectorAll(".h-stacked, .fac-title").forEach((h) => {
      const clips = h.querySelectorAll(".clip");
      clips.forEach((c) => c.classList.remove("in"));
      stackedIO.observe(h);
    });

    const trustIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const clips = e.target.querySelectorAll(".clip");
            clips.forEach((c, i) =>
              setTimeout(() => c.classList.add("in"), i * 80),
            );
            trustIO.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    const ghostHeading = document.getElementById("ghostHeading");
    if (ghostHeading) trustIO.observe(ghostHeading);

    const facBody = document.querySelector(".fac-body");
    let facIO: IntersectionObserver | null = null;
    if (facBody) {
      const text = facBody.textContent || "";
      const words = text.split(" ");
      facBody.innerHTML = words
        .map((w: string) => `<span class="fadeword">${w}</span>`)
        .join(" ");
      const facWords = facBody.querySelectorAll(".fadeword");
      facIO = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              facWords.forEach((w, i) => {
                setTimeout(() => w.classList.add("in"), 250 + i * 28);
              });
              facIO?.unobserve(e.target);
            }
          });
        },
        { threshold: 0.3 },
      );
      facIO.observe(facBody);
    }

    return () => {
      io.disconnect();
      stackedIO.disconnect();
      trustIO.disconnect();
      facIO?.disconnect();
    };
  }, [showLoader]);

  return (
    <>
      {showLoader && (
        <Loader onFinish={handleLoaderFinish} />
      )}
      <main>
        <Navbar onOpenMenu={() => setMenuOpen(true)} />
        <Hero
          onOpenModal={() => setModalOpen(true)}
        />
        <ProductMarquee />
        <Trust />
        <Programs />
        <Facilities />
        <Stats />
        <Testimonials />
        <Brands />
        <Footer />
      </main>
      <Menu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
