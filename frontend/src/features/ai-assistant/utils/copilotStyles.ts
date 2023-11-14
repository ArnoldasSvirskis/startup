const COPILOT_STYLES_ID = "copilotkitnext-styles";
const COPILOT_SCOPE_SELECTOR = ":where([data-enn-assistant-root])";

const COLOR_TOKENS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
];

const patchColorVar = (css: string, token: string) =>
  css.replace(new RegExp(`(?<!hsl\\()var\\(--${token}\\)`, "g"), `hsl(var(--${token}))`);

const patchCopilotColorTokens = (css: string) =>
  COLOR_TOKENS.reduce((acc, token) => patchColorVar(acc, token), css);

const splitSelectors = (value: string) => {
  const selectors: string[] = [];
  let current = "";
  let inString: string | null = null;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];

    if (inString) {
      current += char;
      if (char === "\\" && i + 1 < value.length) {
        current += value[i + 1];
        i += 1;
        continue;
      }
      if (char === inString) {
        inString = null;
      }
      continue;
    }

    if (char === "\"" || char === "'") {
      inString = char;
      current += char;
      continue;
    }

    if (char === "(") {
      parenDepth += 1;
      current += char;
      continue;
    }
    if (char === ")") {
      parenDepth = Math.max(0, parenDepth - 1);
      current += char;
      continue;
    }
    if (char === "[") {
      bracketDepth += 1;
      current += char;
      continue;
    }
    if (char === "]") {
      bracketDepth = Math.max(0, bracketDepth - 1);
      current += char;
      continue;
    }

    if (char === "," && parenDepth === 0 && bracketDepth === 0) {
      if (current.trim()) {
        selectors.push(current);
      }
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) {
    selectors.push(current);
  }

  return selectors;
};

const isCopilotRootSelector = (selector: string) =>
  /^\[data-enn-assistant-root\]/.test(selector);

const scopeCopilotSelector = (selector: string) => {
  const trimmed = selector.trim();
  if (!trimmed) return trimmed;

  if (isCopilotRootSelector(trimmed)) {
    return trimmed;
  }

  if (/^(:root|:host|html|body)(?=[\s>+~.#:\[]|$)/.test(trimmed)) {
    return trimmed.replace(/^(:root|:host|html|body)/, COPILOT_SCOPE_SELECTOR);
  }

  if (/^\.dark(?=[\s>+~.#:\[]|$)/.test(trimmed)) {
    return trimmed.replace(/^\.dark(?=[\s>+~.#:\[]|$)/, `.dark ${COPILOT_SCOPE_SELECTOR}`);
  }

  return `${COPILOT_SCOPE_SELECTOR} ${trimmed}`;
};

const scopeCopilotSelectors = (selectorText: string) =>
  splitSelectors(selectorText).map(scopeCopilotSelector).join(",");

const finalizeCopilotCss = (css: string) => {
  const rootSelector = `(^|[}\\s{])(:root|:host)(?=[\\s>+~.#:\\[]*\\{)`;
  const htmlBodySelector = `(^|[}\\s{])(html|body)(?=[\\s>+~.#:\\[]*\\{)`;
  const darkSelector =
    `(^|[}\\s{])\\.dark(?!\\s*:where\\(\\[data-enn-assistant-root\\])(?=[\\s>+~.#:\\[]*\\{)`;

  return css
    .replace(new RegExp(rootSelector, "g"), `$1${COPILOT_SCOPE_SELECTOR}`)
    .replace(new RegExp(htmlBodySelector, "g"), `$1${COPILOT_SCOPE_SELECTOR}`)
    .replace(new RegExp(darkSelector, "g"), `$1.dark ${COPILOT_SCOPE_SELECTOR}`);
};

const scopeCopilotCss = (css: string) => {
  let i = 0;
  const length = css.length;
  const output: string[] = [];

  const consumeComment = () => {
    const end = css.indexOf("*/", i + 2);
    const endIndex = end === -1 ? length : end + 2;
    output.push(css.slice(i, endIndex));
    i = endIndex;
  };

  const consumeString = (quote: string) => {
    output.push(quote);
    i += 1;
    while (i < length) {
      const char = css[i];
      output.push(char);
      if (char === "\\") {
        i += 1;
        if (i < length) {
          output.push(css[i]);
          i += 1;
        }
        continue;
      }
      if (char === quote) {
        i += 1;
        return;
      }
      i += 1;
    }
  };

  const skipString = (start: number) => {
    const quote = css[start];
    let index = start + 1;
    while (index < length) {
      const char = css[index];
      if (char === "\\") {
        index += 2;
        continue;
      }
      if (char === quote) {
        return index + 1;
      }
      index += 1;
    }
    return index;
  };

  const skipComment = (start: number) => {
    const end = css.indexOf("*/", start + 2);
    return end === -1 ? length : end + 2;
  };

  const consumeRawBlock = () => {
    let depth = 1;
    while (i < length && depth > 0) {
      const char = css[i];
      if (char === "/" && css[i + 1] === "*") {
        consumeComment();
        continue;
      }
      if (char === "\"" || char === "'") {
        consumeString(char);
        continue;
      }
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
      }
      output.push(char);
      i += 1;
    }
  };

  const findNextBlockStart = () => {
    let index = i;
    while (index < length) {
      const char = css[index];
      if (char === "\"" || char === "'") {
        index = skipString(index);
        continue;
      }
      if (char === "/" && css[index + 1] === "*") {
        index = skipComment(index);
        continue;
      }
      if (char === "{") {
        return index;
      }
      index += 1;
    }
    return index;
  };

  const processRules = () => {
    while (i < length) {
      const char = css[i];
      if (/\s/.test(char)) {
        output.push(char);
        i += 1;
        continue;
      }
      if (char === "/" && css[i + 1] === "*") {
        consumeComment();
        continue;
      }
      if (char === "\"" || char === "'") {
        consumeString(char);
        continue;
      }
      if (char === "}") {
        output.push(char);
        i += 1;
        return;
      }
      if (char === "@") {
        processAtRule();
        continue;
      }

      const selectorStart = i;
      const selectorEnd = findNextBlockStart();
      const selectorText = css.slice(selectorStart, selectorEnd);
      const scopedSelectors = scopeCopilotSelectors(selectorText);
      output.push(scopedSelectors || selectorText);
      output.push("{");
      i = Math.min(selectorEnd + 1, length);
      consumeRawBlock();
    }
  };

  const processAtRule = () => {
    const atStart = i;
    i += 1;
    const nameStart = i;
    while (i < length && /[a-zA-Z0-9_-]/.test(css[i])) {
      i += 1;
    }
    const name = css.slice(nameStart, i);

    while (i < length) {
      const char = css[i];
      if (char === "\"" || char === "'") {
        i = skipString(i);
        continue;
      }
      if (char === "/" && css[i + 1] === "*") {
        i = skipComment(i);
        continue;
      }
      if (char === ";") {
        output.push(css.slice(atStart, i + 1));
        i += 1;
        return;
      }
      if (char === "{") {
        output.push(css.slice(atStart, i + 1));
        i += 1;
        const isRawAtRule =
          name === "property" || name === "font-face" || name.endsWith("keyframes");
        if (isRawAtRule) {
          consumeRawBlock();
        } else {
          processRules();
        }
        return;
      }
      i += 1;
    }
  };

  processRules();
  return finalizeCopilotCss(output.join(""));
};

const removeCopilotGlobalStyles = (doc: Document) => {
  const markers = [
    "[data-copilot-sidebar]",
    "[data-popup-chat]",
    "[data-sidebar-chat]",
    "copilotkit",
  ];

  for (const style of Array.from(doc.querySelectorAll("style"))) {
    const content = style.textContent ?? "";
    if (markers.some((marker) => content.includes(marker))) {
      style.remove();
    }
  }

  for (const link of Array.from(doc.querySelectorAll("link[rel=\"stylesheet\"]"))) {
    const href = link.getAttribute("href") ?? "";
    if (href.includes("copilot")) {
      link.remove();
    }
  }
};

const getScopedCopilotCss = (css: string) => scopeCopilotCss(patchCopilotColorTokens(css));

export { COPILOT_STYLES_ID, getScopedCopilotCss, removeCopilotGlobalStyles };
