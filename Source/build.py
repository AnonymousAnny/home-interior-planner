from pathlib import Path

source = Path(__file__).resolve().parent
scripts = ['core', 'house', 'art', 'interior', 'interior_ui', 'ceiling', 'house3d', 'costs', 'controls']
template = (source / 'planner.html').read_text(encoding='utf-8')
code = '\n'.join((source / (name + '.js')).read_text(encoding='utf-8') for name in scripts)
html = template.replace('/* SCRIPT */', code)
for name in ('Bedroom and Balcony Planner.html', 'index.html'):
    out = source.parent / name
    out.write_text(html, encoding='utf-8')
    print(out)
