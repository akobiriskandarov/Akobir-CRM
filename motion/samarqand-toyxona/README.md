# Samarqandda to'yxona tanlash — motion video (1080x1920, 30 fps, 54 s, v2)

Three.js 2.5D sahna, headless Chromium'da kadrma-kadr render, ffmpeg bilan yig'iladi.

Ishga tushirish (shu papkada):
1. Manba ZIP'ni `png/` ga oching; `model/` ga Real-ESRGAN v0.2.5.0 relizidan `realesr-general-x4v3.pth` va `realesr-general-wdn-x4v3.pth` ni yuklang.
2. `mkdir -p up cut && pip install onnx onnxruntime scipy opencv-python-headless && npm i three`
3. `cp node_modules/three/build/three*.js web/ && ln -sfn ../cut web/cut && cp ref/hall_ref.jpg cut/`
4. `python3 src/up.py && python3 src/cut.py && python3 src/bg.py`
5. `node src/render.js out work 0 1` (parallel: `work 0 4` ... `work 3 4`), so'ng `python3 src/audio.py`
6. `ffmpeg -framerate 30 -i out/f%05d.jpg -i fx.wav -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -shortest video.mp4`

v2: ovozsiz (`-i fx.wav` va `-c:a` shart emas), `audio.py` faqat v1 vaqtlariga mos. Shrift: Montserrat Black/Bold.

**Ovozga moslash:** `web/dur.json` ga 9 sahnaning soniyalarini yozing, standart qiymat:
`[4,5.6,5.8,4.9,4.9,4.8,15,6.4,2.5]`. Animatsiya va effektlar shunga qarab cho'ziladi yoki qisqaradi.

Tez ko'rish: `node src/render.js st stills 1.8,14.2,40 fast`
