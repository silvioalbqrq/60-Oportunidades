# -*- coding: utf-8 -*-
"""Regressao estrutural do 60-Oportunidades (sem bloqueios, main, chips, versao unica)."""
import json, os, re, sys
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
falhas = []
def checar(c, m):
    print(("  ok  " if c else "  FALHA  ") + m)
    if not c: falhas.append(m)
def ler(p): return open(os.path.join(REPO, p), encoding="utf-8").read()
html = ler("index.html"); app = ler("app.js"); sw = ler("sw.js"); p22 = ler("oportunidade-22.html")
checar("oncontextmenu" not in html and "contextmenu" not in app and "debugger" not in app, "sem bloqueios anti-inspecao (index/app)")
checar("oncontextmenu" not in p22 and "contextmenu" not in p22, "sem bloqueios na pagina 22")
checar('id="conteudo" tabindex="-1"' in html and html.count("<main") == 1, "um unico <main> focavel")
checar('for="searchInput"' in html, "busca com <label>")
checar(html.count('aria-pressed=') >= 8 and 'setAttribute("aria-pressed"' in app, "chips com aria-pressed inicial/sincronizado")
checar('id="liveCount"' in html and 'aria-live="polite"' in html, "contador em regiao viva")
checar('aria-expanded="false"' in html and 'aria-controls="mainNav"' in html, "menu com aria-expanded/controls")
checar("noindex" not in html, "sem noindex")
checar("https://fonts.googleapis.com" not in html and "https://fonts.googleapis.com" not in p22, "fontes locais nas duas paginas")
versoes = set(re.findall(r'(?:styles\.css|app\.js|logo\.svg|favicon\.svg)\?v=([\w.-]+)', html)) | {re.search(r'<meta name="asset-v" content="([\w.-]+)"', html).group(1)}
swv = re.search(r'const VERSION = "([\w.-]+)"', sw).group(1)
checar(len(versoes) == 1 and swv in versoes, f"versao unica nos assets ({versoes} / sw={swv})")
man = json.loads(ler("site.webmanifest"))
checar(man.get("start_url") == "./" and man.get("scope") == "./", "manifest relativo ao subcaminho")
print(f"\n{len(falhas)} falha(s)." if falhas else "\nTudo certo.")
sys.exit(1 if falhas else 0)
