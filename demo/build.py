"""demo/index.html ni yig'adi: static/ dagi haqiqiy interfeys + brauzer ichidagi soxta server."""
from pathlib import Path

root = Path(__file__).resolve().parent
static = root.parent / "bovari_crm" / "static"
css = (static / "style.css").read_text()
app = (static / "app.js").read_text()
reps = [
    ("h('button', { class: 'btn', onclick: () => window.print() }, '🖨 Chop etish / PDF')", "null"),
    ("await Notification.requestPermission(); e.target.remove();", "try { await Notification.requestPermission(); } catch (x) { /* */ } e.target.remove();"),
    ("body {\n  font:", "body {\n  font:"),
]
for old, new in reps:
    assert old in app or old in css, old
    app = app.replace(old, new)
css += """
.demo-panel { position: fixed; left: 16px; bottom: 16px; z-index: 90; }
.demo-in { width: 270px; background: var(--surface); color: var(--text); border: 2px solid var(--accent); border-radius: 12px; padding: 12px; box-shadow: 0 12px 40px rgba(0,0,0,.25); }
@media (max-width: 860px) { .demo-panel { left: 12px; bottom: calc(82px + env(safe-area-inset-bottom)); } .demo-in { width: calc(100vw - 24px); } .cart-fab.show { bottom: calc(134px + env(safe-area-inset-bottom)); }
.demo-panel > .btn { background: rgba(20,26,42,.62); -webkit-backdrop-filter: blur(18px) saturate(180%); backdrop-filter: blur(18px) saturate(180%); border: 1px solid rgba(255,255,255,.2); border-radius: 18px; }
.demo-in { background: var(--glass-light); -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%); border-radius: 20px; } }
[data-ui=dark] .demo-in { --glass-light: rgba(24,30,44,.84); }
.demo-lb { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: .4px; margin: 10px 0 6px; }
"""


# ---- «Kompyuter versiyasi» (telefonda): html.desk bo'lsa telefon qoidalari o'chadi, kompyuter qoidalari yoqiladi
import re


def _blocks(text):
    """Yuqori darajadagi @media bloklarini topadi: (boshi, oxiri, shart, ichi)."""
    out, i = [], 0
    while True:
        m = re.compile(r"@media([^{]*)\{").search(text, i)
        if not m:
            return out
        depth, j = 1, m.end()
        while depth:
            depth += {"{": 1, "}": -1}.get(text[j], 0)
            j += 1
        out.append((m.start(), j, m.group(1).strip(), text[m.end():j - 1]))
        i = j


def _scope(body, on):
    """Blok ichidagi har bir selektorga html.desk / html:not(.desk) shartini qo'shadi (@keyframes tegilmaydi)."""
    suffix = ".desk" if on else ":not(.desk)"
    res, i = [], 0
    while i < len(body):
        k = body.find("{", i)
        if k < 0:
            res.append(body[i:])
            break
        head = body[i:k]
        depth, j = 1, k + 1
        while depth:
            depth += {"{": 1, "}": -1}.get(body[j], 0)
            j += 1
        if head.strip().startswith("@"):
            res.append(body[i:j])
        else:
            lead = head[: len(head) - len(head.lstrip())]
            sels = []
            for sel in head.strip().split(","):
                sel = sel.strip()
                m = re.match(r"^(:root|html(?:\[[^\]]*\])*|\[data-ui=[a-z]+\])", sel)
                if m:
                    first = "html" if m.group(1) == ":root" else m.group(1)
                    sels.append(first + suffix + sel[m.end():])
                else:
                    sels.append("html" + suffix + " " + sel)
            res.append(lead + ", ".join(sels) + " " + body[k:j])
        i = j
    return "".join(res)


def desk_css(text):
    extra = []
    for a, b, cond, body in reversed(_blocks(text)):
        if "max-width: 860px" in cond:
            text = text[:a] + "@media " + cond + " {" + _scope(body, False) + "}" + text[b:]
        elif "min-width: 861px" in cond:
            rest = re.sub(r"\(min-width: 861px\)( and )?", "", cond).strip()
            scoped = _scope(body, True)
            extra.append(("@media " + rest + " {" + scoped + "}") if rest else scoped)
    return text + "\n/* kompyuter versiyasi telefonda */\n" + "\n".join(extra) + """
html.desk body { min-width: 0; overflow-x: hidden; }
html.desk #app { width: 1400px; zoom: var(--dz, 1); }
html.desk #toasts { zoom: max(var(--dz, 1), .6); }
"""


css = desk_css(css)
app = app.replace(
    "const isMobile = () => !document.documentElement.classList.contains('desk') && window.matchMedia('(max-width: 860px)').matches;",
    "const isMobile = () => !document.documentElement.classList.contains('desk') && window.matchMedia('(max-width: 860px)').matches;")

html = f"""<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BovariCRM demo</title>
<style>
{css}
</style>
</head>
<body>
<div id="app"><div class="boot">BovariCRM…</div></div>
<div id="toasts"></div>
<script>
{(root / "mock.js").read_text()}
</script>
<script>
{app}
</script>
<script>
{(root / "panel.js").read_text()}
</script>
</body>
</html>
"""
(root / "index.html").write_text(html)
print("demo/index.html:", len(html), "bayt")
