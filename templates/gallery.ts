import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";

import PhotoSwipeDynamicCaption from "photoswipe-dynamic-caption-plugin";
import "photoswipe-dynamic-caption-plugin/photoswipe-dynamic-caption-plugin.css";

// Each [data-gallery] element is one lightbox; its links are the slides.
document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  const galleryId = gallery.getAttribute("data-gallery");
  const lightbox = new PhotoSwipeLightbox({
    gallery: `[data-gallery="${galleryId}"]`,
    children: "a",
    pswpModule: () => import("photoswipe"),
    showHideAnimationType: "none",
    zoomAnimationDuration: false,
    initialZoomLevel: "fit",
    secondaryZoomLevel: "fit",
  });

  // Each link carries its own caption element, so captions stay with their
  // photo whatever order or layout the template uses.
  new PhotoSwipeDynamicCaption(lightbox, {
    type: "auto",
    captionContent: (slide: { data: { element?: HTMLElement } }) =>
      slide.data.element?.querySelector('[class*="pswp-caption-content"]')
        ?.innerHTML ?? "",
  });

  lightbox.init();
});
