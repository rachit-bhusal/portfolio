"""Build editable and print editions with python-docx, Node and Tectonic."""
from pathlib import Path
import json,zipfile,subprocess
from docx import Document
from docx.shared import Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
out=Path('public/cv')
papers=json.loads(subprocess.check_output(['node','-e',"import('./src/profile.ts').then(x=>console.log(JSON.stringify(x.studies)))"]))
links={'rbhusal@atu.edu':'mailto:rbhusal@atu.edu','linkedin.com/in/rachit-bhusal':'https://www.linkedin.com/in/rachit-bhusal/','github.com/rachit-bhusal':'https://github.com/rachit-bhusal'}
work="""#Experience
+Graduate Research Assistant
=Arkansas Tech University | Jan 2026 - Present
*Develop AquaScan with Dr. Robin Ghosh, connecting a Flutter client to a fish disease classifier and a retrieval-augmented language model.
*Helped evaluate seven categories on 700 test images. The model achieved 81.3% top-1 accuracy and 95.1% top-3 accuracy.
+Graduate Research Assistant
=Arkansas Tech University | Sep 2025 - Jan 2026
*Reviewed grant materials, organized proposals and tracked compliance for the Office of Research and Sponsored Programs.
+Frontend Developer at Omnicom Media Group
=Resolution Digital, Nepal | Feb 2024 - Sep 2025
*Integrated third-party APIs into client websites and led conversion experiments in VWO for Torrens University.
*Delivered web interfaces for H&R Block, Bingo Industries and Clean Energy Council Australia.
+Software Developer at OLE Nepal
=Kathmandu, Nepal | Aug 2023 - Dec 2023
*Built interactive E-Paath lessons for grades 1-3 with JavaScript, SoundJS, PreloadJS and Handlebars.
+Frontend Developer at MeroSiksha
=Level 9 Technologies, Nepal | Aug 2021 - Aug 2022
*Built reusable Next.js and TypeScript components, integrated REST APIs and tested React workflows with Cypress.
+Software Engineer at YoungInnovations
=Nepal
#Leadership
+Vice President, Graduate Student Council
=Arkansas Tech University
*Support the President in coordinating council activities, recruiting graduate students and organizing events.
*Connect students with university representatives and help plan initiatives for the graduate community."""
side="""#Contact
Russellville, Arkansas, USA
@rbhusal@atu.edu
#Profile
@linkedin.com/in/rachit-bhusal
@github.com/rachit-bhusal
#Education
+MS in Information Technology
Arkansas Tech University
=Fall 2025 - Present
+BSc (Honours) in Computing
London Metropolitan University
Islington College, Kathmandu
=Graduated October 2022
#Honors and Awards
+Best Presenter Award
IEEE UEMCON 2026
New York, United States
AquaScan Research Presentation"""
tech="""#Technical Skills
+Languages and interfaces
Python, TypeScript, JavaScript, SQL, Dart, React, Next.js, Flutter, Tailwind CSS
+Backend and data
FastAPI, Node.js, REST, MySQL, Oracle Database, GoldenGate, FAISS
+AI and computer vision
PyTorch, TensorFlow, OpenCV, ONNX Runtime, YOLO11, SAM 3, CNNs, SNNs, RAG"""
res="""#Research Experience
+AquaScan | IEEE UEMCON 2026
First author. Published and presented in New York.
+Computer vision
Co-authored an IEEE UEMCON 2026 paper on shrimp counting and investigated bias in length estimates. Developing PixelForensics for localizing image edits.
+Wearable signal compression
Implemented software to compare spiking and convolutional codecs."""
intro="""!Rachit Bhusal
:Software Engineer & AI Researcher
~I build web and mobile applications and study computer vision at Arkansas Tech University. My work connects image classification, retrieval and mobile software for aquaculture."""
academic="""#Research Interests
Computer vision for aquaculture, image forensics, neuromorphic computing and efficient signal compression.
#Campus Involvement
Designed event materials and helped organize academic and social programs for graduate students."""
def record(n,authors,desc):
 p=papers[n]
 return '+'+p['title'].replace('–','-')+'\n='+authors+'\n'+desc
doi=papers[0]['doi']
doi2=papers[1]["doi"]
links[doi2]="https://doi.org/"+doi2
links[doi]='https://doi.org/'+doi
page2="""!Rachit Bhusal
:Research and presentations
#Research Publications
"""+record(0,'R. Bhusal, R. Ghosh, S. Wajiha, A. S. Siddique, Y. Ramena and K. Gosh. IEEE UEMCON, 2026.','First author. Combined a seven-class CNN with fish-presence checks and retrieval from a local knowledge base. The model achieved 0.81 macro-F1 on 700 held-out images.')+'\n@'+doi+"""
#Presentations
+AquaScan | IEEE UEMCON 2026
=New York, United States
Presented the mobile workflow for preliminary fish disease assessment at IEEE UEMCON.
"""+record(1,'K. M. Chirumamilla, R. Ghosh, A. S. Siddique, R. Bhusal, N. K. Sankurabhukta, Y. Ramena and A. Sharma. IEEE UEMCON, 2026.','Co-authored a study using SAM 3 to isolate water and YOLO11x to segment shrimp. Across 154 test images, water isolation reduced mean absolute counting error from 13.0 to 3.8 shrimp per image. The model achieved 98.3% precision, 89.8% recall and 93.9% F1.')+'\n@'+doi2
right2="""#Research Manuscripts
"""+record(2,'A. Sharma, S. Bhandari, R. Bhusal, B. Asiroglu, L. Hong and T. Ensari. Biomimetics manuscript.','Implemented the software and contributed to methodology, validation and analysis. Compared bitstreams on WISDM accelerometer data. At matched signal quality the spiking codec used 53.5% more bits than the CNN.')+'\n'+record(3,'R. Bhusal. Research manuscript, 2026.','Simulated 10,000 ellipses per condition to assess resizing bias. Recovering the two coordinates separately gave a median absolute error of 3.2% for ellipse fitting on 4:3 images.')+"""
#Research in Progress
"""+record(4,'R. Bhusal. Proposed framework.','Designed a mask-agreement rule for selecting hard, soft or no gating. A provenance audit identified only one session, so independent-session validation remains open.')+'\n+'+papers[5]['title']+'\nInvestigating noise, compression, frequency, edge and illumination consistency to localize edits and visualize the evidence in a heatmap.'
prefix,present=page2.split('#Presentations')
pres,pub2=present.split('+'+papers[1]['title'])
page2=prefix+'+'+papers[1]['title']+pub2+'\n#Presentations'+pres.rstrip()
def esc(s):
 return s.replace('&',r'\&').replace('%',r'\%').replace('|',r'\textbar{}')
def build(name,pages,base):
 d=Document()
 sec=d.sections[0]
 sec.page_width=Pt(612);sec.page_height=Pt(792)
 sec.top_margin=sec.bottom_margin=Pt(32)
 sec.left_margin=sec.right_margin=Pt(36)
 d.core_properties.author='Rachit Bhusal'
 d.core_properties.title=name.replace('-',' ')
 tex=[r"""\documentclass[letterpaper]{article}
\usepackage[margin=0.46in,left=0.5in,right=0.5in]{geometry}
\usepackage{fontspec}
\setmainfont{texgyreheros-regular.otf}[BoldFont=texgyreheros-bold.otf]
\usepackage[hidelinks]{hyperref}

\pagestyle{empty}
\setlength{\parindent}{0pt}
\begin{document}
\raggedright"""]
 for j,(left,right) in enumerate(pages):
  if j:
   base=11.25
   p=d.add_paragraph()
   p.paragraph_format.line_spacing=Pt(1);p.paragraph_format.space_after=Pt(0);p.paragraph_format.page_break_before=True
   tex.append(r'\newpage')
  table=d.add_table(rows=1,cols=3)
  table.autofit=False
  widths=(290,20,230) if not j else (260,20,260)
  for i,w in enumerate(widths):
   table.columns[i].width=Pt(w);table.cell(0,i).width=Pt(w)
  for i,col in [(0,left),(2,right)]:
   cell=table.cell(0,i)
   tex.append(r'\begin{minipage}[t]{'+str(widths[i]-11)+r'bp}\vspace{0pt}\raggedright')
   for k,line in enumerate(col.splitlines()):
    mark=line[0];s=line[1:] if mark in '!:#=+*@~' else line
    size,top={'!':(22,0),':':(12,1),'#':(14,10),'+':(base+.5,6),'=':(base-1,1),'@':(base-.5,2),'~':(base,12),'*':(base,4)}.get(mark,(base,2))
    bold=mark in '!#+'
    h=round(size*1.21,1)
    p=cell.add_paragraph() if k else cell.paragraphs[0]
    if mark=='#':p.style='Heading 1'
    pf=p.paragraph_format;pf.space_before=Pt(top if k else 0);pf.space_after=Pt(0);pf.line_spacing=Pt(h)
    t=esc(s)
    if mark=='*':
     pf.left_indent=Pt(12);pf.first_line_indent=Pt(-12);s='•  '+s;t=r'\hangindent=12bp\makebox[12bp][l]{\textbullet}'+t
    r=p.add_run(s);r.font.name='Arial';r.font.size=Pt(size);r.bold=bold
    from docx.shared import RGBColor
    r.font.color.rgb=RGBColor(0,0,0)
    if mark=='@':
     link=OxmlElement('w:hyperlink')
     link.set(qn('r:id'),p.part.relate_to(links[s],RT.HYPERLINK,is_external=True))
     r.underline=True;link.append(r._r);p._p.append(link)
     t=r'\href{'+links[s]+r'}{\underline{'+t+'}}'
    tex.append(r'\vspace{'+str(top if k else 0)+r'bp}{\fontsize{'+str(size)+'bp}{'+str(h)+r'bp}\selectfont '+(r'\bfseries ' if bold else '')+t+r'\par}')
   tex.append(r'\end{minipage}'+(r'\hfill%' if not i else r'\par'))
 tex.append(r'\end{document}')
 d.save(out/(name+'.docx'))
 f=out/(name+'.tex')
 f.write_text('\n'.join(tex),encoding='utf8')
 with zipfile.ZipFile(out/(name+'.zip'),'w',zipfile.ZIP_DEFLATED) as z:z.write(f,'main.tex')
 subprocess.run(['tectonic',str(f)],check=True)
build('Rachit-Bhusal-Resume',[(intro+'\n'+work,side+'\n'+res+'\n'+tech)],10.25)
build('Rachit-Bhusal-Academic-CV',[(intro+'\n'+work.replace('#Experience','#Professional Experience'),side+'\n'+academic+'\n'+tech),(page2,right2)],10.25)





