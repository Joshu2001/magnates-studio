"""Generate original fictional article captures. No third-party screenshots are used."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import random
OUT=Path(__file__).resolve().parents[1]/'public/assets/match-cut/articles'
OUT.mkdir(parents=True,exist_ok=True)
fonts=['DejaVuSerif.ttf','DejaVuSans.ttf','DejaVuSerif-Italic.ttf','DejaVuSerif-Bold.ttf','DejaVuSansMono.ttf']
base=Path('/usr/share/fonts/truetype/dejavu')
body=('Researchers examined the surviving correspondence and compared each account with the original archive. '
      'The committee published its findings after reviewing records from several collections. '
      'Witness statements described how the documents were preserved and why earlier copies differed. '
      'Further examination may clarify the sequence of events and the decisions recorded in the margins. ')
for i in range(12):
 rng=random.Random(102+i);im=Image.new('RGB',(1600,1000),(242-i%4*3,239-i%3*3,230-i%2*4));d=ImageDraw.Draw(im)
 font=ImageFont.truetype(str(base/fonts[i%len(fonts)]),[28,32,26,30][i%4]);small=ImageFont.truetype(str(base/'DejaVuSans.ttf'),16)
 d.text((75,40),'ARCHIVE STUDY / ORIGINAL DEMONSTRATION ARTICLE',font=small,fill='#70695e')
 d.line((75,76,1525,76),fill='#817b6d',width=2)
 cols=[1,2,1,3][i%4]; gap=40; colw=(1450-gap*(cols-1))/cols
 def paragraph(text,x,y,w):
  line=''
  for word in text.split():
   nxt=(line+' '+word).strip()
   if d.textlength(nxt,font=font)>w:
    d.text((x,y),line,font=font,fill='#302e29');y+=40;line=word
   else:line=nxt
  if line:d.text((x,y),line,font=font,fill='#302e29')
 for c in range(cols):
  paragraph(body,75+c*(colw+gap),105,colw)
  paragraph(body[80:]+body[:80],75+c*(colw+gap),610,colw)
 # Phrase has the same image-space anchor; before/after context changes per article.
 phrase='World War II';fw=d.textlength(phrase,font=font);x=800-fw/2;y=480
 before=['The records from ','Researchers revisited ','The archive on ','The years after '][i%4]
 after=[' remain under review.',' shaped the inquiry.',' are examined here.',' entered the public record.'][i%4]
 d.text((x-d.textlength(before,font=font),y),before,font=font,fill='#302e29')
 d.text((x,y),phrase,font=font,fill='#302e29');d.text((x+fw,y),after,font=font,fill='#302e29')
 for _ in range(13000):
  x=rng.randrange(1600);y=rng.randrange(1000)
  if rng.random()<.5:d.point((x,y),fill=(215,211,201))
 im.save(OUT/f'page-{i+1}.png',optimize=True)
