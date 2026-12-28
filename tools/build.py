"""Build a double-clickable static walk. No remote imports or fetches at runtime."""
from pathlib import Path
import subprocess,shutil
root=Path(__file__).resolve().parents[1]
src=root/'src'
exe=root/'tools/esbuild.exe'
if not exe.is_file():exe=shutil.which('esbuild')
if not exe:raise SystemExit('Please install esbuild (tested with 0.25.10) or put esbuild.exe in tools/')
bundle=subprocess.check_output([str(exe),'src/main.js','--bundle','--minify','--charset=utf8','--legal-comments=inline','--target=es2020'],cwd=root).decode('utf8')
styles=(src/'style.css').read_text('utf8')+'\n'+(src/'panoramas.css').read_text('utf8')
doc=(src/'walk.html').read_text('utf8').replace('/*CSS*/',styles).replace('<!--PANOS-->',(src/'panoramas.html').read_text('utf8'))
lic=(root/'vendor/LICENSE').read_text('utf8')
code="""/*\n%s\n*/\nwindow.addEventListener('error',function(e){if(!document.body.dataset.ready){document.querySelector('#phase').textContent='请使用支持 WebGL 2 的新版 Chrome 或 Edge，开启硬件加速后重新打开。';document.getElementById('track').hidden=true}});\n"""%lic
doc=doc.replace('/*APP*/',code+bundle.replace('</script>','<\\/script>'))
(root/'index.html').write_text(doc,encoding='utf8')
print('Built',len(doc.encode('utf8')),'bytes')
