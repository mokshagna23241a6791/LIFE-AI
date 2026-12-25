"""Create a mobile source listing from tracked files only."""
import subprocess, pathlib, textwrap
files=subprocess.check_output(['git','ls-files','-z']).decode().strip('\0').split('\0')
files.sort(key=lambda f:(0 if f=='README.md' else 1 if f.startswith(('src/','public/','server.','scripts/')) else 2,f))
out=['LIFE AI • Project reader','Use Find to jump to a filename. Long lines wrap for mobile. The ZIP contains the exact source and binary assets.','']
sections=[]
for i,f in enumerate(files,1):
    p=pathlib.Path(f)
    title=f'{i:02}  {f}'
    out.append(title)
    sections.append('\n\n━━ '+title+' ━━\n')
    if p.suffix in ('.jpg','.woff2'):
        sections.append('Binary asset in ZIP')
    else:
        for line in p.read_text().splitlines():
            sections.extend(textwrap.wrap(line,80,replace_whitespace=False,drop_whitespace=False) or [''])
pathlib.Path('../LIFE-AI-Reader.txt').write_text('\n'.join(out+sections))
