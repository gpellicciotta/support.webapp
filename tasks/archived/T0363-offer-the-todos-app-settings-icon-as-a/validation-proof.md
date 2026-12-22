# T0363 verification

## Walkthrough & Validation

### Failing test
```bash
../../../node_modules/.bin/vitest run tests/unit/icon.test.js
```

Exit code 1

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0363-offer-the-todos-app-settings-icon-as-a

 ❯ tests/unit/icon.test.js (72 tests | 5 failed) 35ms
   ❯ core icon ids (45)
     × lists unique icon-prefixed kebab-case ids, validation and admin console icons included 9ms
     ❯ _template sprite (11)
       × draws app settings as three horizontal sliders 1ms
     ❯ bright sprite (11)
       × draws app settings as three horizontal sliders 0ms
     ❯ neutral sprite (11)
       × draws app settings as three horizontal sliders 0ms
     ❯ warm sprite (11)
       × draws app settings as three horizontal sliders 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/icon.test.js > core icon ids > lists unique icon-prefixed kebab-case ids, validation and admin console icons included
AssertionError: expected [ 'icon-close', 'icon-more', …(16) ] to deeply equal ArrayContaining{…}

- Expected
+ Received

@@ -1,13 +1,12 @@
- ArrayContaining [
-   "icon-alert",
-   "icon-check",
-   "icon-help",
+ [
    "icon-close",
    "icon-more",
+   "icon-check",
+   "icon-alert",
+   "icon-help",
    "icon-chevron-down",
-   "icon-app-settings",
    "icon-nav-menu",
    "icon-nav-collapse",
    "icon-nav-hide",
    "icon-nav-close",
```

```text
    "icon-refresh",

 ❯ tests/unit/icon.test.js:108:23

 Test Files  1 failed (1)
      Tests  5 failed | 67 passed (72)
   Start at  20:13:45
   Duration  389ms (transform 46%, import 25%, tests 24%, worker 5%)

    106|         expect(new Set(icons).size).toBe(icons.length);
    107|         expect(icons.filter((id) => !/^icon-[a-z0-9]+(-[a-z0-9]+)*$/.t…
    108|         expect(icons).toEqual(expect.arrayContaining([
       |                       ^
    109|             'icon-alert', 'icon-check', 'icon-help', 'icon-close', 'ic…
    110|             'icon-nav-menu', 'icon-nav-collapse', 'icon-nav-hide', 'ic…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/icon.test.js > core icon ids > _template sprite > draws app settings as three horizontal sliders
 FAIL  tests/unit/icon.test.js > core icon ids > bright sprite > draws app settings as three horizontal sliders
 FAIL  tests/unit/icon.test.js > core icon ids > neutral sprite > draws app settings as three horizontal sliders
 FAIL  tests/unit/icon.test.js > core icon ids > warm sprite > draws app settings as three horizontal sliders
AssertionError: the given combination of arguments (undefined and string) is invalid for this assertion. You can use an array, a map, an object, a set, a string, or a weakset instead of a string
 ❯ tests/unit/icon.test.js:127:37
    125|             it('draws app settings as three horizontal sliders', () =>…
    126|                 const glyph = glyphs.find(({ id }) => id === 'icon-app…
    127|                 expect(glyph?.body).toContain('M4 6h9M17 6h3M4 12h3M11…
       |                                     ^
    128|                 for (const [x, y] of [[15, 6], [9, 12], [17, 18]]) {
    129|                     expect(glyph.body).toContain(`<circle cx="${x}" cy…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯
```


### Passing test
```bash
../../../node_modules/.bin/vitest run tests/unit/icon.test.js
```

Exit code 0

```text

 RUN  v5.1.0 /mnt/dev-volume/Dev-Projects/support.webapp/.plan/work/T0363-offer-the-todos-app-settings-icon-as-a


 Test Files  1 passed (1)
      Tests  72 passed (72)
   Start at  20:14:18
   Duration  225ms (import 45%, tests 33%, transform 12%, worker 10%)
```


### Full check
```bash
PATH="$PWD/.venv/bin:$PATH" PLAYWRIGHT_BROWSERS_PATH="$PWD/.venv/browsers" python scripts/devops.py check
```

Exit code 0

```text
[... 2 lines omitted ...]
All 29 markdown files passed linting.
[... 2 lines omitted ...]
All checks passed!
[... 21 lines omitted ...]
============================== 66 passed in 0.65s ==============================
[... 5 lines omitted ...]
 Test Files  63 passed (63)
      Tests  2626 passed (2626)
[... 1487 lines omitted ...]
  50 skipped
  1158 passed (4.0m)
[... 5 lines omitted ...]
 Test Files  3 passed (3)
      Tests  7 passed (7)
[... 154 lines omitted ...]
npm notice name: @gpellicciotta/support.webapp
npm notice version: 0.5.2-pre
npm notice filename: gpellicciotta-support.webapp-0.5.2-pre.tgz
npm notice package size: 1.2 MB
npm notice unpacked size: 2.0 MB
npm notice shasum: 81613f81859eb64568593b4e7a789ee22e0cb6d0
npm notice integrity: sha512-AEsBnGUOK7SrX[...]C7NOFyN6UmzpA==
npm notice total files: 142
npm notice
gpellicciotta-support.webapp-0.5.2-pre.tgz
```


### Before
```bash
node --input-type=module -e 'import {chromium} from "playwright";import {createServer} from "node:http";import {readFile} from "node:fs/promises";const s=createServer(async(q,r)=>{try{const p=new URL(q.url,"http://localhost").pathname;r.setHeader("Content-Type",({html:"text/html",js:"text/javascript",svg:"image/svg+xml",css:"text/css",json:"application/json"})[p.split(".").pop()]||"application/octet-stream");r.end(await readFile("src"+p))}catch{r.writeHead(404).end()}}).listen(0,"127.0.0.1");const b=await chromium.launch({executablePath:process.env.HOME+"/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"});try{for(const width of [390,1280])for(const colorScheme of ["light","dark"]){const p=await b.newPage({viewport:{width,height:844},colorScheme});const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("pageerror",e=>errors.push(String(e)));p.on("requestfailed",q=>errors.push(q.url()));p.on("response",r=>{if(r.status()>=400)errors.push(r.url())});const res=await p.goto("http://127.0.0.1:"+s.address().port+"/demo/visual-style-gallery.html#icon",{waitUntil:"networkidle"});if(res.status()!==200)throw Error(res.status());const item=p.locator("#icon .glyph").filter({hasText:"icon-settings"});await item.evaluate(e=>e.scrollIntoView({block:"center"}));const box=await item.boundingBox();const g=await item.locator("use").evaluate(e=>e.getBBox().width);console.log(width,colorScheme,res.status(),g,errors);if(!g||errors.length||box.x<0||box.x+box.width>width)process.exitCode=1;await p.screenshot({path:"/mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0363-offer-the-todos-app-settings-icon-as-a/before-"+width+"-"+colorScheme+".png",clip:{x:0,y:Math.round(box.y)-50,width,height:Math.round(box.height)+100}});await p.close()}}finally{await b.close();s.close()}'
```

Exit code 0

```text
390 light 200 13.333333015441895 []
390 dark 200 13.333333015441895 []
1280 light 200 13.333333015441895 []
1280 dark 200 13.333333015441895 []
```


### After
```bash
node --input-type=module -e 'import {chromium} from "playwright";import {createServer} from "node:http";import {readFile} from "node:fs/promises";const s=createServer(async(q,r)=>{try{const p=new URL(q.url,"http://localhost").pathname;r.setHeader("Content-Type",({html:"text/html",js:"text/javascript",svg:"image/svg+xml",css:"text/css",json:"application/json"})[p.split(".").pop()]||"application/octet-stream");r.end(await readFile("src"+p))}catch{r.writeHead(404).end()}}).listen(0,"127.0.0.1");const b=await chromium.launch({executablePath:process.env.HOME+"/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"});try{for(const width of [390,1280])for(const colorScheme of ["light","dark"]){const p=await b.newPage({viewport:{width,height:844},colorScheme});const errors=[];p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("pageerror",e=>errors.push(String(e)));p.on("requestfailed",q=>errors.push(q.url()));p.on("response",r=>{if(r.status()>=400)errors.push(r.url())});const res=await p.goto("http://127.0.0.1:"+s.address().port+"/demo/visual-style-gallery.html#icon",{waitUntil:"networkidle"});if(res.status()!==200)throw Error(res.status());const item=p.locator("#icon .glyph").filter({hasText:"icon-app-settings"});await item.evaluate(e=>e.scrollIntoView({block:"center"}));const box=await item.boundingBox();const g=await item.locator("use").evaluate(e=>e.getBBox().width);console.log(width,colorScheme,res.status(),g,errors);if(!g||errors.length||box.x<0||box.x+box.width>width)process.exitCode=1;await p.screenshot({path:"/mnt/dev-volume/Dev-Projects/support.webapp/.plan/tasks/T0363-offer-the-todos-app-settings-icon-as-a/after-"+width+"-"+colorScheme+".png",clip:{x:0,y:Math.round(box.y)-50,width,height:Math.round(box.height)+100}});await p.close()}}finally{await b.close();s.close()}'
```

Exit code 0

```text
390 light 200 13.333333015441895 []
390 dark 200 13.333333015441895 []
1280 light 200 13.333333015441895 []
1280 dark 200 13.333333015441895 []
```

## Gallery captures
- [before 390 light](before-390-light.png)
- [before 390 dark](before-390-dark.png)
- [before 1280 light](before-1280-light.png)
- [before 1280 dark](before-1280-dark.png)
- [after 390 light](after-390-light.png)
- [after 390 dark](after-390-dark.png)
- [after 1280 light](after-1280-light.png)
- [after 1280 dark](after-1280-dark.png)
