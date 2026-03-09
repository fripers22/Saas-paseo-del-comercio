/**
 * Hook para sincronizar altura del header y clase del body
 */
import { useEffect } from "react";

export const useHeaderHeightSync = () => {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const body = document.body;
    body.classList.add("home-page");

    const updateHeaderHeight = () => {
      const headerEl = document.querySelector(".site-header");
      const height = headerEl ? headerEl.getBoundingClientRect().height : 72;
      document.documentElement.style.setProperty(
        "--home-header-height",
        `${Math.round(height)}px`
      );
    };

    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      body.classList.remove("home-page");
      document.documentElement.style.removeProperty("--home-header-height");
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);
};
