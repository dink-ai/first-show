#!/usr/bin/env python3
"""Build single-file previews + zip for 第一场.

Asset inlining rule (the bug this fixes): source references like
  href="assets/xiaomo-full.png"   (inside a JS template literal)
must become
  href="${__XM_FULL}"
keeping quotes AND ${}. Replacing with a bare __XM_FULL makes the
browser request a relative URL named __XM_FULL -> broken image.
"""
import base64, hashlib, pathlib, re, sys, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path.home() / "workspace/goals/goal/files"

ASSETS = {
    "assets/xiaomo-full.png": ("__XM_FULL", "image/png"),
    "assets/xiaomo-avatar.jpg": ("__XM_AVATAR", "image/jpeg"),
    "audio/mo-li-hua.mp3": ("__AUDIO_MLH", "audio/mpeg"),
}

def data_uri(rel, mime):
    raw = (ROOT / rel).read_bytes()
    return f"data:{mime};base64," + base64.b64encode(raw).decode(), raw

def bundle_js():
    decls, raws = [], {}
    for rel, (var, mime) in ASSETS.items():
        uri, raw = data_uri(rel, mime)
        raws[var] = raw
        decls.append(f"const {var}='{uri}';")
    mods = []
    for path in sorted(ROOT.glob("src/**/*.js")):
        mid = path.relative_to(ROOT).as_posix()
        code = path.read_text()
        # asset refs inside template literals: keep quotes + ${}
        for rel, (var, _mime) in ASSETS.items():
            code = code.replace(f'"{rel}"', f'"${{{var}}}"')
            code = code.replace(f"'{rel}'", f"'${{{var}}}'")
        # sync endpoint -> invalid.local in previews
        code = code.replace("https://116.62.5.251.sslip.io/api/public/reports",
                            "https://invalid.local/api/public/reports")
        exports = []
        def imp(m):
            names, src = m.group(1), m.group(2)
            target = (path.parent / src).resolve().relative_to(ROOT.resolve()).as_posix()
            return f"const {{{names}}}=__require('{target}');"
        code = re.sub(r"import\s*\{([^}]+)\}\s*from\s*'([^']+)';", imp, code, flags=re.S)
        def exp(m):
            exports.append(m.group(2)); return m.group(1) + m.group(2)
        code = re.sub(r"export\s+(async\s+function\s+|function\s+|const\s+|let\s+|class\s+)([A-Za-z_$][\w$]*)", exp, code)
        tail = "\n".join(f"exports.{n}={n};" for n in exports)
        mods.append(f"__mods['{mid}']=function(module,exports,__require){{\n{code}\n{tail}\n}};")
    runtime = ("const __mods={},__cache={};function __require(id){if(__cache[id])return __cache[id].exports;"
               "const m={exports:{}};__cache[id]=m;__mods[id](m,m.exports,__require);return m.exports;}")
    return "\n".join(decls + [runtime] + mods + ["__require('src/app.js');"]), raws

def build_html(prelude):
    html = (ROOT / "index.html").read_text()
    for css in ["styles/tokens.css", "styles/ui.css", "styles/learning.css", "styles/scene3d.css"]:
        html = re.sub(rf'<link rel="stylesheet" href="\./{re.escape(css)}[^"]*" />',
                      "<style>\n" + (ROOT / css).read_text() + "\n</style>", html)
    js, raws = bundle_js()
    html = html.replace('<script type="module" src="./src/app.js"></script>',
                        f"<script>{prelude}</script><script>\n{js}\n</script>")
    return html, raws

PREVIEWS = {
    "第一场-首访效果预览.html": "try{localStorage.removeItem('first-show-why-seen')}catch(e){}",
    "第一场-改版预览.html": "try{localStorage.setItem('first-show-why-seen','1')}catch(e){}",
    "第一场-收束调查效果预览.html": (
        "localStorage.setItem('first-show-why-seen','1');localStorage.removeItem('first-show-final-survey');\n"
        "localStorage.setItem('first_show_sync_pref_v1',JSON.stringify({enabled:false,decided:true}));\n"
        "(function(){var k='first_show_passport_v1';var st={};try{st=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}\n"
        "st.stamps={'concert-hall':true,'china-in-songs':true,'film-to-symphony':true};\n"
        "localStorage.setItem(k,JSON.stringify(st));})();location.hash='#final-survey';"),
}

def verify(name, html, raws):
    errs = []
    if re.search(r'(?:href|src)=__(?:XM|AUDIO)', html):
        errs.append("bare asset variable (broken-image bug)")
    if 'href="${__XM_FULL}"' not in html:
        errs.append("stage image href not ${__XM_FULL}")
    if html.count('src="${__XM_AVATAR}"') < 3:
        errs.append("avatar src refs missing")
    if 'src="${__AUDIO_MLH}"' not in html:
        errs.append("audio src not inlined var")
    if "sslip" in html:
        errs.append("sslip residue")
    for var, raw in raws.items():
        m = re.search(rf"const {var}='data:[^;]+;base64,([A-Za-z0-9+/=]+)'", html)
        if not m:
            errs.append(f"{var} data URI missing"); continue
        dec = base64.b64decode(m.group(1), validate=True)
        if hashlib.sha256(dec).digest() != hashlib.sha256(raw).digest():
            errs.append(f"{var} decode mismatch")
    if errs:
        sys.exit(f"VERIFY FAIL {name}: " + "; ".join(errs))
    print(f"OK {name}: {len(html.encode())} bytes, assets decode-match")

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, prelude in PREVIEWS.items():
        html, raws = build_html(prelude)
        verify(name, html, raws)
        (OUT / name).write_text(html)
    zip_path = OUT / "first-show-改版1225.zip"
    files = [p for p in sorted(ROOT.rglob("*")) if p.is_file()]
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for p in files:
            z.write(p, p.relative_to(ROOT).as_posix())
    with zipfile.ZipFile(zip_path) as z:
        names = z.namelist()
        assert "assets/xiaomo-full.png" in names and "assets/xiaomo-avatar.jpg" in names, names
        assert z.testzip() is None
    print(f"OK {zip_path.name}: {zip_path.stat().st_size} bytes, {len(names)} entries")

if __name__ == "__main__":
    main()
