import React from "react";
import parse, { domToReact, Element, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import { publicWebsite } from "@/lib/public-directory";

const allowed = new Set(["p", "div", "span", "br", "strong", "em", "b", "i", "u", "s", "sub", "sup", "ol", "ul", "li", "h2", "h3", "h4", "blockquote", "pre", "code", "hr", "a"]);
const hidden = new Set(["script", "style", "iframe", "object", "embed", "template", "noscript", "svg", "math", "form"]);

const options: HTMLReactParserOptions = {
  replace(node) {
    if (!(node instanceof Element)) return;
    const tag = node.name.toLowerCase();
    if (hidden.has(tag) || tag === "img") return <></>;
    const children = domToReact(node.children as DOMNode[], options);
    if (!allowed.has(tag)) return <>{children}</>;
    if (tag === "a") {
      const href = publicWebsite(node.attribs.href);
      return href ? <a href={href} rel="noopener noreferrer">{children}</a> : <>{children}</>;
    }
    if (tag === "br" || tag === "hr") return React.createElement(tag);
    return React.createElement(tag, null, children);
  },
};

export default function renderPublicRichText(html: string) {
  return parse(html, options);
}
