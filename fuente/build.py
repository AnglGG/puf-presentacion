"""Genera la presentación: python build.py  ->  ../presentacion.html
Con --cdn genera ../presentacion-cdn.html, que carga fuentes y GSAP de Internet.
La primera vez descarga GSAP y las fuentes en vendor/ (hace falta conexión)."""
import base64, io, pathlib, sys, tarfile, urllib.request
P = pathlib.Path(__file__).resolve().parent
V = P / "vendor"
cdn = "--cdn" in sys.argv
PAQUETES = [("gsap", "3.13.0", "gsap-3.13.0"),
            ("@fontsource/ibm-plex-sans", "5.3.0", "fontsource-ibm-plex-sans-5.3.0"),
            ("@fontsource/ibm-plex-mono", "5.3.0", "fontsource-ibm-plex-mono-5.3.0")]
def descargar():
    for nombre, version, carpeta in PAQUETES:
        destino = V / carpeta
        if (destino / "package").is_dir():
            continue
        base = nombre.split("/")[-1]
        url = f"https://registry.npmjs.org/{nombre}/-/{base}-{version}.tgz"
        print("Descargando", nombre, version, "...")
        with urllib.request.urlopen(url) as r:
            datos = r.read()
        destino.mkdir(parents=True, exist_ok=True)
        with tarfile.open(fileobj=io.BytesIO(datos), mode="r:gz") as t:
            t.extractall(destino, filter="data") if sys.version_info >= (3, 12) else t.extractall(destino)
if not cdn:
    descargar()
def b64(p): return base64.b64encode(p.read_bytes()).decode()
if cdn:
    fonts = '@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600&display=block");'
    gsap_tag = ('<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>'
                '<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/MotionPathPlugin.min.js"></script>')
else:
    fonts = ""
    for fam, pkg, w in [("IBM Plex Sans", "fontsource-ibm-plex-sans-5.3.0/package/files/ibm-plex-sans", w) for w in (400, 600, 700)] + \
                        [("IBM Plex Mono", "fontsource-ibm-plex-mono-5.3.0/package/files/ibm-plex-mono", w) for w in (400, 600)]:
        f = V / f"{pkg}-latin-{w}-normal.woff2"
        fonts += f'@font-face{{font-family:"{fam}";font-weight:{w};font-style:normal;font-display:block;src:url(data:font/woff2;base64,{b64(f)}) format("woff2")}}\n'
    gsap = (V / "gsap-3.13.0/package/dist/gsap.min.js").read_text(encoding="utf-8") + "\n" + (V / "gsap-3.13.0/package/dist/MotionPathPlugin.min.js").read_text(encoding="utf-8")
    assert "</script" not in gsap.lower()
    gsap_tag = "<script>" + gsap + "</script>"
S = P / "src"
MIME = {".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml"}
# --clase=<carpeta>: genera <carpeta>/presentacion-clase.html con las fotos de <carpeta>/fotos/<nombre>.jpg
# en lugar de las ilustraciones. Esas fotos no tienen licencia libre: solo para proyectar en clase, nunca en el repo.
CLASE = next((pathlib.Path(a.split("=", 1)[1]) for a in sys.argv if a.startswith("--clase=")), None)
def incrustar(html):  # src="img/x.svg" -> data URI, para que el HTML siga siendo un único archivo
    import re
    def uri(m):
        foto = CLASE / "fotos" / (pathlib.Path(m[1]).stem + ".jpg") if CLASE else None
        if foto and foto.is_file():
            return f'src="data:image/jpeg;base64,{b64(foto)}" style="width:100%;height:100%;object-fit:cover"'
        return f'src="data:{MIME[pathlib.Path(m[1]).suffix]};base64,{b64(S / "img" / m[1])}"'
    return re.sub(r'src="img/([\w.-]+)"', uri, html)
js = (S / "builders.js").read_text(encoding="utf-8") + (S / "engine.js").read_text(encoding="utf-8")
assert "</script" not in js.lower()
out = (S / "presentacion.html").read_text(encoding="utf-8")
for k, v in [("/*FONTS*/", fonts), ("/*VIEWPORT_BASE*/", (P / "viewport-base.css").read_text(encoding="utf-8")), ("/*CSS*/", (S / "deck.css").read_text(encoding="utf-8")),
             ("<!--SLIDES-->", incrustar((S / "slides.html").read_text(encoding="utf-8"))), ("<script>/*GSAP*/</script>", gsap_tag),
             ("/*BUILDERS*/\n/*ENGINE*/", js)]:
    assert k in out, k
    out = out.replace(k, v)
name = "presentacion-cdn.html" if cdn else "presentacion.html"
salida = CLASE / "presentacion-clase.html" if CLASE else P.parent / name
salida.write_text(out, encoding="utf-8")
print("Generado", salida, f"({len(out) // 1024} KB)")
