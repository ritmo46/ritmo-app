#!/usr/bin/env bash
# Genera la web de Ritmo en la carpeta site/ (con GPS y mapa real al abrirla desde un móvil por HTTPS).
set -e
cd "$(dirname "$0")/.."
echo "export const BUILD = '$(TZ=Europe/Madrid date +"%d/%m %H:%M")';" > src/version.ts
rm -rf dist site; CI=1 npx expo export --platform web >/dev/null
mkdir site; cp dist/_expo/static/js/web/index-*.js site/app.js; cp web/index.html web/politica-privacidad.html site/; cp web/icon-*.png web/manifest.webmanifest site/
python3 - <<'P'
import os,base64
s=open('site/app.js').read()
for root,_,fs in os.walk('dist/assets'):
    for f in fs:
        p=os.path.join(root,f); u='/'+p[len('dist/'):].replace(os.sep,'/')
        mime='font/ttf' if f.endswith('.ttf') else 'image/png'
        s=s.replace('"'+u+'"','"data:%s;base64,%s"'%(mime,base64.b64encode(open(p,'rb').read()).decode()))
open('site/app.js','w').write(s)
P
sed -i "s#src=\"app.js\"#src=\"app.js?v=$(date +%s)\"#" site/index.html
echo "Listo: carpeta site/"
