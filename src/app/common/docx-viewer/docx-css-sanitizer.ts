import postcss from 'postcss';

// DOCX styles are user-controlled. Keep ordinary formatting, but reject CSS
// constructs that can fetch resources or create rules outside the parsed rule.
const SAFE_PROPERTY = /^(?:--docx-[a-z0-9-]+|-?[a-z][a-z0-9-]*)$/i;
const UNSAFE_CSS_SYNTAX = /\\|\/\*|@/;
const RESOURCE_FUNCTION = /(?:url|image(?:-set)?|cross-fade|element|paint|expression|attr)\s*\(/i;
const RESOURCE_SCHEME = /https?:|javascript:|data:|blob:|\/\//i;
const UNSAFE_SELECTOR = /\\|:host\b|::part\b|::slotted\b/i;

function safeDeclaration(property: string, value: string): boolean {
  return (
    SAFE_PROPERTY.test(property) &&
    !UNSAFE_CSS_SYNTAX.test(value) &&
    !RESOURCE_FUNCTION.test(value) &&
    !RESOURCE_SCHEME.test(value)
  );
}

function formatValue(property: string, value: string, fonts?: Map<string, string>): string {
  // Word's automatic spacing multiplies a font's normal line box, whereas a
  // unitless CSS line-height multiplies its em size.
  if (property === 'line-height' && /^\d+(?:\.\d+)?$/.test(value)) {
    return 'calc(' + value + ' * var(--word-line, 1.2))';
  }
  if (!fonts || (property !== 'font-family' && !property.endsWith('-font'))) {
    return value;
  }
  const families = value
    .split(',')
    .map((family) => {
      const name = family
        .trim()
        .replace(/^["']|["']$/g, '')
        .toLowerCase();
      const exact = fonts.get(name);
      if (exact) {
        return exact + ', ' + family;
      }
      return family;
    })
    .join(', ');
  // Keep the requested face first. Prefer a locally installed Noto substitute
  // when a Word font is absent, instead of the browser's narrow default serif.
  if (
    property === 'font-family' &&
    !/(?:^|,\s*)(?:serif|sans-serif|monospace|system-ui|inherit|initial|unset)(?:,|$)/i.test(
      families,
    )
  ) {
    return families + ', "Noto Serif", Palatino, Georgia, serif';
  }
  return families;
}

export function sanitizeDocxStyles(styles: string[], fonts?: Map<string, string>): string[] {
  return styles.map((css) => {
    try {
      const parsed = postcss.parse(css);
      const safe = postcss.root();

      for (const node of parsed.nodes) {
        // docx-preview uses ordinary rules for document formatting. Dropping
        // at-rules also excludes @import and remote @font-face resources.
        if (node.type !== 'rule' || UNSAFE_SELECTOR.test(node.selector)) {
          continue;
        }

        // The renderer emits the default paragraph style as ".docx p".
        // An explicit paragraph style must win even if its rule comes first.
        const selector = node.selector.replace(/^\.docx p, /, ':where(.docx) p, ');
        const rule = postcss.rule({selector});
        for (const child of node.nodes) {
          if (child.type !== 'decl') {
            continue;
          }
          // The numbering renderer terminates bullets/counters with an
          // escaped tab or space. Normalise just that suffix before filtering.
          const value =
            child.prop === 'content'
              ? child.value.replace(/\\(?:9|a0)"$/i, '\u00a0"')
              : child.value;
          if (safeDeclaration(child.prop, value)) {
            rule.append(
              postcss.decl({prop: child.prop, value: formatValue(child.prop, value, fonts)}),
            );
          }
        }
        if (rule.nodes.length > 0) {
          safe.append(rule);
        }
      }
      return safe.toString();
    } catch {
      return '';
    }
  });
}

export function sanitizeDocxInlineStyles(root: HTMLElement, fonts?: Map<string, string>): void {
  for (const element of root.querySelectorAll<HTMLElement>('[style]')) {
    const original = element.style;
    const safe = document.createElement('span').style;
    for (let index = 0; index < original.length; index++) {
      const property = original.item(index);
      const value = original.getPropertyValue(property);
      if (safeDeclaration(property, value)) {
        safe.setProperty(property, formatValue(property, value, fonts));
      }
    }
    if (safe.length > 0) {
      element.setAttribute('style', safe.cssText);
    } else {
      element.removeAttribute('style');
    }
  }
}
