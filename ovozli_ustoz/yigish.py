"""Hamma faylni bitta ustoz.html ga yig'adi: python3 yigish.py <chiqish.html>"""
import pathlib, re, sys
d = pathlib.Path(__file__).parent
h = (d / "index.html").read_text("utf-8")
h = re.sub(r'<script src="([\w.]+)"></script>', lambda m: "<script>\n" + (d / m[1]).read_text("utf-8") + "</script>", h)
h = re.sub(r'<link rel="(?:manifest|icon|apple-touch-icon)"[^>]*>', "", h)
pathlib.Path(sys.argv[1]).write_text(h, "utf-8")
