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
<div id="app"><div class="boot">BovariCRM yuklanmoqda…</div></div>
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
