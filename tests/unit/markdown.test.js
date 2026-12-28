// Unit tests for markdown.js: block and inline constructs, unsafe input, heading offsets, link policy, and code copying.
import { Window } from 'happy-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseBlocks, parseInline, renderMarkdown } from '../../src/js/markdown.js';

let window;
let document;

// Renders Markdown into a fresh container of the injected document and returns that container.
function render(markdown, options = {}) {
    const root = document.createElement('div');
    root.className = 'markdown';
    root.append(...renderMarkdown(markdown, { document, ...options }));
    document.body.append(root);
    return root;
}

// Returns the tag names of an element's child elements, in lower case.
function tags(element) {
    return [...element.children].map(child => child.tagName.toLowerCase());
}

describe('markdown', () => {
    beforeEach(() => {
        window = new Window();
        document = window.document;
    });

    describe('parseBlocks', () => {
        it('keeps the block shapes of plan\'s parser', () => {
            const blocks = parseBlocks('# Title\n\nParagraph with `code`.\n\n- one\n- two\n\n```sh\nplan status\n```');
            expect(blocks.map(block => block.type)).toEqual(['heading', 'paragraph', 'list', 'code']);
            expect(blocks[0]).toMatchObject({ level: 1, text: 'Title' });
            expect(blocks[2]).toMatchObject({ ordered: false });
            expect(blocks[3]).toMatchObject({ lang: 'sh', text: 'plan status' });
        });

        it('reads a table with its column alignment', () => {
            const [table] = parseBlocks('| Name | Count | Note |\n| :--- | ---: | :-: |\n| a | 1 | x |\n| b | 22 | y |');
            expect(table.type).toBe('table');
            expect(table.align).toEqual(['left', 'right', 'center']);
            expect(table.head).toEqual(['Name', 'Count', 'Note']);
            expect(table.rows).toEqual([['a', '1', 'x'], ['b', '22', 'y']]);
        });

        it('keeps an escaped pipe and a pipe in a code span inside one table cell', () => {
            const [table] = parseBlocks('| A | B |\n| --- | --- |\n| `x | y` | a \\| b |');
            expect(table.rows).toEqual([['`x | y`', 'a | b']]);
        });
    });

    describe('parseInline', () => {
        it('reads code, strong, emphasis, strikethrough, and links', () => {
            const tokens = parseInline('`c` **b** *i* _u_ ~~s~~ [l](https://example.com)');
            expect(tokens.filter(token => token.type !== 'text').map(token => token.type))
                .toEqual(['code', 'strong', 'em', 'em', 'del', 'link']);
        });
    });

    describe('renderMarkdown', () => {
        it('returns nodes of the injected document, never of the global one', () => {
            const nodes = renderMarkdown('Hello', { document });
            expect(nodes).toHaveLength(1);
            expect(nodes[0].ownerDocument).toBe(document);
        });

        it('renders headings and paragraphs', () => {
            const root = render('# One\n\n## Two\n\nFirst line\nsame paragraph.\n\nSecond paragraph.');
            expect(tags(root)).toEqual(['h1', 'h2', 'p', 'p']);
            expect(root.querySelector('p').textContent).toBe('First line same paragraph.');
        });

        it('renders bold, italic, strikethrough, and inline code', () => {
            const root = render('A **bold** and *italic* and _also italic_ and ~~gone~~ and `x = 1`.');
            const p = root.querySelector('p');
            expect(p.querySelector('strong').textContent).toBe('bold');
            expect([...p.querySelectorAll('em')].map(em => em.textContent)).toEqual(['italic', 'also italic']);
            expect(p.querySelector('del').textContent).toBe('gone');
            expect(p.querySelector('code').textContent).toBe('x = 1');
        });

        it('adds no underline, since Markdown has none', () => {
            const root = render('__strong__ and <u>not underlined</u>');
            expect(root.querySelector('u')).toBeNull();
            expect(root.querySelector('strong').textContent).toBe('strong');
        });

        it('renders emphasis inside strong text', () => {
            const root = render('**bold with *italic* inside**');
            expect(root.querySelector('strong em').textContent).toBe('italic');
        });

        it('renders ordered and unordered lists', () => {
            const root = render('- one\n- two\n\n1. first\n2. second');
            expect(tags(root)).toEqual(['ul', 'ol']);
            expect(tags(root.querySelector('ul'))).toEqual(['li', 'li']);
            expect(root.querySelector('ol').textContent).toBe('firstsecond');
        });

        it('keeps items separated by blank lines in one list', () => {
            const root = render('- a\n\n- b\n\n  more of b\n\nAfter');
            expect(tags(root)).toEqual(['ul', 'p']);
            expect(tags(root.querySelector('ul'))).toEqual(['li', 'li']);
            expect(root.querySelector('li:last-child > p').textContent).toBe('more of b');
        });

        it('keeps the start number of an ordered list', () => {
            const root = render('3. third\n4. fourth');
            expect(root.querySelector('ol').getAttribute('start')).toBe('3');
        });

        it('renders nested lists inside their parent item', () => {
            const root = render('- fruit\n  - apple\n  - pear\n- vegetables\n  1. leek\n     - young');
            const top = root.querySelector(':scope > ul');
            expect(tags(top)).toEqual(['li', 'li']);
            const [fruit, vegetables] = top.children;
            expect(fruit.firstChild.textContent).toBe('fruit');
            expect([...fruit.querySelectorAll(':scope > ul > li')].map(li => li.textContent)).toEqual(['apple', 'pear']);
            expect(vegetables.querySelector(':scope > ol > li').firstChild.textContent).toBe('leek');
            expect(vegetables.querySelector(':scope > ol > li > ul > li').textContent).toBe('young');
        });

        it('renders block quotes with their own blocks', () => {
            const root = render('> Quoted **text**\n> on two lines.\n>\n> - a list');
            const quote = root.querySelector('blockquote');
            expect(tags(quote)).toEqual(['p', 'ul']);
            expect(quote.querySelector('p').textContent).toBe('Quoted text on two lines.');
        });

        it('renders horizontal rules', () => {
            const root = render('Above\n\n---\n\nBelow');
            expect(tags(root)).toEqual(['p', 'hr', 'p']);
        });

        it('renders a table with header cells, body cells, and alignment inside a scroll box', () => {
            const root = render('| Name | Count |\n| :--- | ---: |\n| **a** | 1 |\n| b | 22 |');
            const box = root.firstElementChild;
            expect(box.classList.contains('markdown__table')).toBe(true);
            expect(box.getAttribute('tabindex')).toBe('0');
            const table = box.querySelector('table');
            expect([...table.querySelectorAll('thead th')].map(th => th.textContent)).toEqual(['Name', 'Count']);
            expect([...table.querySelectorAll('thead th')].every(th => th.getAttribute('scope') === 'col')).toBe(true);
            expect(table.querySelectorAll('tbody tr')).toHaveLength(2);
            expect(table.querySelector('tbody td strong').textContent).toBe('a');
            const counts = [...table.querySelectorAll('tr > :nth-child(2)')];
            expect(counts.map(cell => cell.dataset.align)).toEqual(['right', 'right', 'right']);
            expect(table.querySelector('tr > :first-child').dataset.align).toBe('left');
        });

        it('fills short table rows and drops extra cells', () => {
            const root = render('| A | B |\n| - | - |\n| 1 |\n| 1 | 2 | 3 |');
            const rows = [...root.querySelectorAll('tbody tr')];
            expect(rows.map(row => row.children.length)).toEqual([2, 2]);
        });

        it('renders a fenced code block with its language label and a Copy button', () => {
            const root = render('```js\nconst a = 1;\n  return a;\n```');
            const block = root.firstElementChild;
            expect(block.classList.contains('markdown__code')).toBe(true);
            expect(block.querySelector('.markdown__code-lang').textContent).toBe('js');
            const pre = block.querySelector('pre');
            expect(pre.getAttribute('tabindex')).toBe('0');
            expect(pre.querySelector('code').textContent).toBe('const a = 1;\n  return a;');
            const copy = block.querySelector('button.markdown__copy');
            expect(copy.getAttribute('type')).toBe('button');
            expect(copy.textContent).toBe('Copy');
        });

        it('renders a code block without a language and keeps Markdown inside it as text', () => {
            const root = render('```\n# not a heading\n**not bold**\n```');
            const block = root.firstElementChild;
            expect(block.querySelector('.markdown__code-lang')).toBeNull();
            expect(block.querySelector('h1, strong')).toBeNull();
            expect(block.querySelector('code').textContent).toBe('# not a heading\n**not bold**');
        });

        it('copies the code text and announces the copy', async () => {
            const writeText = vi.fn().mockResolvedValue(undefined);
            const announce = vi.fn();
            const root = render('```sh\nnpm test\n```', { clipboard: { writeText }, announce });
            root.querySelector('.markdown__copy').click();
            await vi.waitFor(() => expect(announce).toHaveBeenCalled());
            expect(writeText).toHaveBeenCalledWith('npm test');
            expect(announce).toHaveBeenCalledWith('Copied the code.');
        });

        it('shows Copied on the button for 2 seconds after a copy', async () => {
            const timers = [];
            const setTimeout = vi.fn((callback, delay) => {
                timers.push({ callback, delay });
                return timers.length;
            });
            const announce = vi.fn();
            const root = render('```\nx\n```', { clipboard: { writeText: () => Promise.resolve() }, announce, setTimeout });
            const copy = root.querySelector('.markdown__copy');
            copy.click();
            await vi.waitFor(() => expect(copy.textContent).toBe('Copied'));
            expect(timers.map(timer => timer.delay)).toEqual([2000]);
            timers[0].callback();
            expect(copy.textContent).toBe('Copy');
        });

        it('announces a failed copy', async () => {
            const writeText = vi.fn().mockRejectedValue(new Error('denied'));
            const announce = vi.fn();
            const root = render('```\nx\n```', { clipboard: { writeText }, announce });
            root.querySelector('.markdown__copy').click();
            await vi.waitFor(() => expect(announce).toHaveBeenCalled());
            expect(announce).toHaveBeenCalledWith('Could not copy the code.', { politeness: 'assertive' });
        });

        it('takes its Copy texts from options.labels', async () => {
            const announce = vi.fn();
            const labels = { copy: 'Kopiëren', copied: 'Code gekopieerd.', copyFailed: 'Kopiëren mislukt.' };
            const root = render('```\nx\n```', { clipboard: { writeText: () => Promise.resolve() }, announce, labels });
            const copy = root.querySelector('.markdown__copy');
            expect(copy.textContent).toBe('Kopiëren');
            copy.click();
            await vi.waitFor(() => expect(announce).toHaveBeenCalledWith('Code gekopieerd.'));
        });
    });

    describe('unsafe input', () => {
        // Returns the text of each inline code element under the root.
        function codes(root) {
            return [...root.querySelectorAll('code')].map(code => code.textContent);
        }

        // Expects every inline code element to hold text only, with no element of the input inside it.
        function expectTextOnly(root) {
            expect([...root.querySelectorAll('code')].every(code => code.children.length === 0)).toBe(true);
        }

        it('shows a script element as written, as one piece of inline code', () => {
            const root = render('<script>alert(1)</script>');
            expect(root.querySelector('script')).toBeNull();
            expect(tags(root)).toEqual(['p']);
            expect(codes(root)).toEqual(['<script>alert(1)</script>']);
            expect(root.textContent).toBe('<script>alert(1)</script>');
            expectTextOnly(root);
        });

        it('shows a tag with an inline event handler as written, as inline code', () => {
            const root = render('Look <img src=x onerror="alert(1)"> here');
            expect(root.querySelector('img')).toBeNull();
            expect(root.querySelector('[onerror]')).toBeNull();
            expect(codes(root)).toEqual(['<img src=x onerror="alert(1)">']);
            expect(root.textContent).toBe('Look <img src=x onerror="alert(1)"> here');
            expectTextOnly(root);
        });

        it('keeps Markdown inside an element as written, in one piece of inline code', () => {
            const root = render('Click <b onclick="alert(1)">**here**</b> now');
            expect(root.querySelector('b, strong, [onclick]')).toBeNull();
            expect(codes(root)).toEqual(['<b onclick="alert(1)">**here**</b>']);
        });

        it('shows a tag on its own as its own piece of inline code', () => {
            const root = render('Line<br>break and </div> end');
            expect(codes(root)).toEqual(['<br>', '</div>']);
            expect(root.textContent).toBe('Line<br>break and </div> end');
        });

        it('keeps a quoted attribute with an angle bracket inside one piece of inline code', () => {
            const root = render('See <img alt="a > b" src="x"> and <a title=\'c > d\'>e</a> here');
            expect(root.querySelector('img, a')).toBeNull();
            expect(codes(root)).toEqual(['<img alt="a > b" src="x">', '<a title=\'c > d\'>e</a>']);
            expect(root.textContent).toBe('See <img alt="a > b" src="x"> and <a title=\'c > d\'>e</a> here');
            expectTextOnly(root);
        });

        it('keeps nested elements of the same name in one piece of inline code, up to the matching end tag', () => {
            const root = render('<div><div>one</div> **two**</div> after');
            expect(root.querySelector('div div, strong')).toBeNull();
            expect(codes(root)).toEqual(['<div><div>one</div> **two**</div>']);
            expect(root.textContent).toBe('<div><div>one</div> **two**</div> after');
            expectTextOnly(root);
        });

        it('shows an element that never closes as one piece of inline code up to the end of its block', () => {
            const root = render('Before <p>a <p>b</p> **c**\n\nNext **block**');
            expect(root.querySelector('p p')).toBeNull();
            expect(codes(root)).toEqual(['<p>a <p>b</p> **c**']);
            expect(root.querySelector('p').textContent).toBe('Before <p>a <p>b</p> **c**');
            expect([...root.querySelectorAll('strong')].map(strong => strong.textContent)).toEqual(['block']);
            expectTextOnly(root);
        });

        it('keeps a comment with an angle bracket inside one piece of inline code', () => {
            const root = render('a <!-- x > **y** --> b');
            expect(root.querySelector('strong')).toBeNull();
            expect(codes(root)).toEqual(['<!-- x > **y** -->']);
            expect(root.textContent).toBe('a <!-- x > **y** --> b');
            expectTextOnly(root);
        });

        it('skips an end tag inside a comment when it matches the enclosing element', () => {
            const root = render('<div><!-- </div> --> **two**</div> then **after**');
            expect(codes(root)).toEqual(['<div><!-- </div> --> **two**</div>']);
            expect([...root.querySelectorAll('strong')].map(strong => strong.textContent)).toEqual(['after']);
            expect(root.textContent).toBe('<div><!-- </div> --> **two**</div> then after');
            expectTextOnly(root);
        });

        it('skips a start tag inside a comment when it matches the enclosing element', () => {
            const root = render('<span><!-- <span> --> **one**</span> then **after**');
            expect(codes(root)).toEqual(['<span><!-- <span> --> **one**</span>']);
            expect([...root.querySelectorAll('strong')].map(strong => strong.textContent)).toEqual(['after']);
            expect(root.textContent).toBe('<span><!-- <span> --> **one**</span> then after');
            expectTextOnly(root);
        });

        // Each element holds tag text of its own name inside a part that the scanner must skip whole.
        it.each([
            ['a comment', '<div><!-- <div> </div> --></div>'],
            ['a declaration', '<div><!DOCTYPE <div </div ></div>'],
            ['a declaration with a double-quoted end tag', '<div><!DOCTYPE x SYSTEM "> </div> "></div>'],
            ['a declaration with a single-quoted end tag', '<div><!DOCTYPE x SYSTEM \'> </div> \'></div>'],
            ['a declaration with a quoted internal subset', '<div><!DOCTYPE div [<!ENTITY x "<div></div>">]> **inside**</div>'],
            ['a declaration with a comment in its internal subset', '<div><!DOCTYPE x [<!-- it\'s ]> </div> -->]></div>'],
            ['a processing instruction', '<div><?x a="<div></div>"?></div>'],
            ['a processing instruction with a quoted end tag', '<div><?x a="</div>"?></div>'],
            ['a CDATA section', '<div><![CDATA[<div></div>]]></div>'],
            ['a CDATA section with an end tag', '<div><![CDATA[</div>]]></div>'],
            ['a double-quoted attribute value', '<div><b title="<div></div>">x</b></div>'],
            ['a single-quoted attribute value', '<div><b title=\'<div></div>\'>x</b></div>'],
            ['a quoted attribute value of the element itself', '<div title="<div></div>">x</div>'],
            ['script content', '<div><script><div></div></script></div>'],
            ['script content with a quoted end tag', '<div><script>"</div>"</script></div>'],
            ['script content with a start tag of its own name', '<script>if (a<b) "<script>"</script>'],
            ['style content', '<div><style><div></div></style></div>'],
            ['textarea content', '<div><textarea><div></div></textarea></div>'],
            ['textarea content with an end tag', '<div><textarea></div></textarea></div>'],
            ['title content', '<div><title><div></div></title></div>'],
            ['script content ended by an end tag in another case', '<div><SCRIPT></div></Script></div>'],
            ['void and self-closing tags', '<div><br><div/><img src="x"/></div>'],
            ['tag names in another case', '<DIV><div></Div></div>']
        ])('skips %s while it looks for the matching end tag', (_, element) => {
            const markdown = `${element} **two**`;
            expect(parseInline(markdown)).toEqual([
                { type: 'html', text: element },
                { type: 'text', text: ' ' },
                { type: 'strong', text: 'two' }
            ]);
            const root = render(markdown);
            expect(codes(root)).toEqual([element]);
            expect([...root.querySelectorAll('strong')].map(strong => strong.textContent)).toEqual(['two']);
            expect(root.textContent).toBe(`${element} two`);
            expectTextOnly(root);
        });

        it.each([
            ['comment', '<div><!-- </div> **x**'],
            ['declaration', '<div><!DOCTYPE </div **x**'],
            ['declaration internal subset', '<div><!DOCTYPE x [<!ENTITY y "z"> </div> **x**'],
            ['quoted declaration value', '<div><!DOCTYPE x "> </div> **x**'],
            ['processing instruction', '<div><?x </div> **x**'],
            ['CDATA section', '<div><![CDATA[</div> **x**'],
            ['quoted attribute value', '<div><b title="</div> **x**'],
            ['script element', '<div><script></div> **x**'],
            ['start tag', 'a <div title="x **x**'],
            ['element', '<div>a <div>b</div> **x**']
        ])('runs an unclosed %s to the end of its block', (_, element) => {
            const root = render(`${element}\n\nNext **block**`);
            const start = element.indexOf('<');
            expect(codes(root)).toEqual([element.slice(start)]);
            expect(root.querySelector('p').textContent).toBe(element);
            expect([...root.querySelectorAll('strong')].map(strong => strong.textContent)).toEqual(['block']);
            expectTextOnly(root);
        });

        it('scans 10,000 nested, unclosed, or quoted tags within a second', () => {
            const inputs = [
                '<div>'.repeat(10000),
                '<div><b title="'.repeat(10000),
                '<a <b '.repeat(10000),
                '<!-- <?x <![CDATA[ <script> '.repeat(10000),
                '<!DOCTYPE x [<!ENTITY y "'.repeat(10000),
                '<div><!DOCTYPE x [ ]> '.repeat(10000),
                '<div></div>'.repeat(10000),
                '</div><br/>'.repeat(10000)
            ];
            const started = performance.now();
            for (const input of inputs) {
                parseInline(`${input} **two**`);
            }
            expect(performance.now() - started).toBeLessThan(1000);
        });

        it('shows HTML inside table cells, quotes, and list items as inline code', () => {
            const root = render('| <b>x</b> |\n| --- |\n| <i>y</i> |\n\n> <em>q</em>\n\n- <span>z</span>');
            expect(root.querySelector('b, i, span')).toBeNull();
            expect(root.querySelector('blockquote em')).toBeNull();
            expect(root.querySelector('th code').textContent).toBe('<b>x</b>');
            expect(root.querySelector('td code').textContent).toBe('<i>y</i>');
            expect(root.querySelector('blockquote code').textContent).toBe('<em>q</em>');
            expect(root.querySelector('li code').textContent).toBe('<span>z</span>');
            expectTextOnly(root);
        });

        it('shows a javascript: link as written, as inline code', () => {
            const root = render('[click](javascript:alert(1)) and [data](data:text/html,x) and [vb](VBScript:x)');
            expect(root.querySelector('a')).toBeNull();
            expect(codes(root)).toEqual(['[click](javascript:alert(1))', '[data](data:text/html,x)', '[vb](VBScript:x)']);
            expect(root.textContent).toBe('[click](javascript:alert(1)) and [data](data:text/html,x) and [vb](VBScript:x)');
        });

        it('refuses a javascript: link hidden behind spaces or upper case', () => {
            const root = render('[a]( JavaScript:alert(1)) [b](java\tscript:alert(1))');
            expect(root.querySelector('a')).toBeNull();
        });

        it('makes http, https, mailto, and relative links', () => {
            const root = render('[a](http://e.com) [b](https://e.com/x) [c](mailto:me@e.com) [d](/help) [e](docs/x.md) [f](#top)');
            expect([...root.querySelectorAll('a')].map(a => a.getAttribute('href')))
                .toEqual(['http://e.com', 'https://e.com/x', 'mailto:me@e.com', '/help', 'docs/x.md', '#top']);
        });

        it('opens external links in a new tab without an opener', () => {
            const root = render('[a](https://e.com) [b](/help)');
            const [external, local] = root.querySelectorAll('a');
            expect(external.getAttribute('target')).toBe('_blank');
            expect(external.getAttribute('rel')).toBe('noopener noreferrer');
            expect(local.hasAttribute('target')).toBe(false);
        });

        it('refuses a protocol-relative link', () => {
            const root = render('[a](//evil.example/x) [b](/\\evil.example/x)');
            expect(root.querySelector('a')).toBeNull();
            expect(codes(root)).toEqual(['[a](//evil.example/x)', '[b](/\\evil.example/x)']);
        });
    });

    describe('options.headingOffset', () => {
        it('shifts heading levels', () => {
            const root = render('# One\n\n### Three', { headingOffset: 1 });
            expect(tags(root)).toEqual(['h2', 'h4']);
        });

        it('never passes level six', () => {
            const root = render('##### Five\n\n###### Six', { headingOffset: 2 });
            expect(tags(root)).toEqual(['h6', 'h6']);
        });
    });

    describe('options.link', () => {
        it('can refuse a link, which then shows as written, as inline code', () => {
            const root = render('[keep](https://a.example) [drop](https://b.example)', {
                link: href => (href.includes('b.example') ? null : href)
            });
            expect([...root.querySelectorAll('a')].map(a => a.textContent)).toEqual(['keep']);
            expect(root.querySelector('p > code').textContent).toBe('[drop](https://b.example)');
            expect(root.textContent).toBe('keep [drop](https://b.example)');
        });

        it('shows a refused link inside a table cell, quote, and list item as inline code', () => {
            const root = render('| [a](https://b.example) |\n| --- |\n\n> [q](https://b.example)\n\n- [l](https://b.example)', {
                link: () => null
            });
            expect(root.querySelector('a')).toBeNull();
            expect(['th', 'blockquote', 'li'].map(tag => root.querySelector(`${tag} code`).textContent))
                .toEqual(['[a](https://b.example)', '[q](https://b.example)', '[l](https://b.example)']);
        });

        it('can rewrite a link', () => {
            const root = render('[topic](help:getting-started)', { link: href => href.replace(/^help:/, '/help/') });
            expect(root.querySelector('a').getAttribute('href')).toBe('/help/getting-started');
        });

        it('still refuses an unsafe link that the callback returns', () => {
            const root = render('[x](https://a.example)', { link: () => 'javascript:alert(1)' });
            expect(root.querySelector('a')).toBeNull();
            expect(root.querySelector('code').textContent).toBe('[x](https://a.example)');
        });
    });
});
