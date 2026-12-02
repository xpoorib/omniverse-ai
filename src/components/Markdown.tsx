import { useMemo } from "react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import hljs from "highlight.js";
import "highlight.js/styles/github-dark.css";

marked.setOptions({ breaks: true, gfm: true });

export default function Markdown({ content }: { content: string }) {
  const html = useMemo(() => {
    const raw = marked.parse(content) as string;
    const clean = DOMPurify.sanitize(raw);
    // Highlight code blocks
    const div = document.createElement("div");
    div.innerHTML = clean;
    div.querySelectorAll("pre code").forEach((block) => {
      try { hljs.highlightElement(block as HTMLElement); } catch { /* noop */ }
    });
    return div.innerHTML;
  }, [content]);
  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />;
}
