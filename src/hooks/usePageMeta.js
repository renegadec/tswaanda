import { useEffect } from "react";

function setMetaContent(selector, value) {
  const element = document.head.querySelector(selector);
  if (element) element.setAttribute("content", value);
}

/** Keeps the document title and basic social metadata in sync with the route. */
export default function usePageMeta({ title, description, ogTitle, ogDescription }) {
  useEffect(() => {
    document.title = title;
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', ogTitle || title);
    setMetaContent('meta[property="og:description"]', ogDescription || description);
  }, [title, description, ogTitle, ogDescription]);
}
