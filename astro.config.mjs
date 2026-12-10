// @ts-check
import { defineConfig } from 'astro/config';

/** Wraps every highlighted code block in a toolbar with the language name and a copy button.
 *  Done at build time so the layout does not shift when the page loads. */
function rehypeCodeBlocks() {
  /** @type {Record<string, string>} */
  const LABELS = { abap: 'ABAP', sql: 'SQL', cds: 'CAP CDS', 'cap-cds': 'CAP CDS', 'abap-cds': 'ABAP CDS', 'rap-bdl': 'RAP BDL', 'abap-sql': 'ABAP SQL', 'hana-sql': 'SAP HANA SQL', java: 'Java', text: 'Text', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript', json: 'JSON', yaml: 'YAML', yml: 'YAML', bash: 'Shell', sh: 'Shell', xml: 'XML', http: 'HTTP', python: 'Python', py: 'Python' };
  /** @param {any} node @param {(n: any, i: number, p: any) => void} fn @param {any} [parent] */
  const walk = (node, fn, parent) => {
    (node.children || []).forEach((/** @type {any} */ c, /** @type {number} */ i) => { fn(c, i, node); walk(c, fn, node); });
  };
  return (/** @type {any} */ tree) => {
    walk(tree, (node, i, parent) => {
      // Tables scroll sideways on small screens: make them reachable by keyboard.
      if (node.type === 'element' && node.tagName === 'table') { node.properties = { ...node.properties, tabIndex: 0 }; return; }
      if (node.type !== 'element' || node.tagName !== 'pre' || parent?.properties?.className?.includes?.('codeblock')) return;
      const lang = String(node.properties?.dataLanguage || '').toLowerCase();
      const label = LABELS[lang] || (lang && lang !== 'plaintext' ? lang.toUpperCase() : 'Code');
      parent.children[i] = {
        type: 'element', tagName: 'div', properties: { className: ['codeblock'] },
        children: [
          { type: 'element', tagName: 'div', properties: { className: ['codebar'] }, children: [
            { type: 'element', tagName: 'span', properties: {}, children: [{ type: 'text', value: label }] },
            { type: 'element', tagName: 'button', properties: { type: 'button', className: ['copy'], dataCopy: '' }, children: [{ type: 'text', value: 'Copy' }] },
          ] },
          { ...node, properties: { ...node.properties, tabIndex: 0 } },
        ],
      };
    });
  };
}

export default defineConfig({
  site: 'https://sapfde.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
      // SAP CDS has no Shiki grammar; SQL highlighting reads well for it. The label still says CDS.
      langAlias: { cds: 'sql', 'cap-cds': 'sql', 'abap-cds': 'abap', 'rap-bdl': 'abap', 'abap-sql': 'abap', 'hana-sql': 'sql' },
      wrap: false,
    },
    rehypePlugins: [rehypeCodeBlocks],
  },
});
