"""Original MoveTroop animated movement illustrations. Run with Python + Pillow."""
from PIL import Image,ImageDraw
from math import sin,cos,pi,sqrt,hypot
from pathlib import Path
out=Path(__file__).parent/'public'
S=3
bg='#101C18'; lime='#B7FF00'; skin='#F2AC78'; shade='#BF7853'; hair='#241D26'; white='#F0F6E6'; teal='#579895'; dark='#315957'; grey='#426258'
def pt(x,y):return (round(x*S),round(y*S))
def dot(p,r,c):
 x,y=p;d.ellipse((pt(x-r,y-r),pt(x+r,y+r)),fill=c)
def bar(a,b,w,c):
 d.line([pt(*a),pt(*b)],fill=c,width=round(w*S))
 for p in [a,b]:dot(p,w/2,c)
def poly(P,c):d.polygon([pt(*p) for p in P],fill=c)
def mid(a,b,f=.5):return tuple(x+(y-x)*f for x,y in zip(a,b))
def joint(a,b,L,sign=1):
 x,y=b[0]-a[0],b[1]-a[1];m=max(.01,hypot(x,y));h=sign*sqrt(max(0,L*L-m*m/4))
 return (a[0]+x*.5+y*h/m,a[1]+y*.5-x*h/m)
def arc(x,y,r,a,b):
 d.arc((pt(x-r,y-r),pt(x+r,y+r)),a,b,fill=lime,width=2*S)
 for angle,turn in [(b,1)]:
  t=angle*pi/180;end=(x+r*cos(t),y+r*sin(t))
  for i in [-1,1]:bar(end,(end[0]+turn*6*sin(t)+i*4*cos(t),end[1]-turn*6*cos(t)+i*4*sin(t)),2,lime)
def hand(k,t,u):
 # Enlarged view for fine movements.
 if k==12:
  angle=1.35*sin(t);x,y=150,130
  bar((150,207),(150,132),28,shade)
  arc(150,90,69,190,343);arc(150,90,69,8,159)
  bar((150,133),(150+36*sin(angle),133-36*cos(angle)),26,skin)
  x+=36*sin(angle);y=133-36*cos(angle)
  for i in range(-2,3):
   a=angle+i*.22
   bar((x+i*5*cos(angle),y+i*5*sin(angle)),(x+(38-4*abs(i))*sin(a),y-(38-4*abs(i))*cos(a)),8,skin)
  dot((x,y),18,skin)
 else:
  bar((149,207),(149,135),39,shade)
  bar((149,135),(149,94),62,skin)
  for i in range(4):
   x=126+i*15;y=92+u*4
   end=(x+(i-1.5)*(1-u)*10,y-((54-abs(i-1)*7)*(1-u)+12*u))
   bar((x,y),end,14,shade);bar(end,(end[0]+u*2,end[1]+u*30),13,skin)
  bar((125,123),(111+u*7,102),18,shade)
  bar((111+u*7,102),(94+u*68,79+u*20),16,skin)
def training(k,u):
 # Side view, facing right. Teal shows equipment. The moving load is orange.
 seated=k<=30
 x=121 if seated else 145
 y=110 if seated else 103
 if k==32:x-=23*u;y+=24*u
 shoulder=(x+(14*u if k==32 else 0),y-45)
 head=(shoulder[0]+2,shoulder[1]-18)
 orange='#FF834C'
 def machine(a,b,w=6):bar(a,b,w,grey)
 def weight(p):
  dot(p,9,hair);dot(p,6,white);dot(p,3,grey)
 bar((29,184),(276,184),1,grey)
 if seated:
  machine((87,178),(189,178));machine((128,176),(128,121),9)
  if k in [26,28,30]:bar((103,63),(103,117),10,dark)
  bar((105,120),(151,120),9,dark)
 if k<32:
  xx=62 if k in [26,30] else 236
  machine((xx,22),(xx,180),9);machine((xx-13,178),(xx+16,178))
  for j in range(6):machine((xx-9,166-8*j),(xx+9,166-8*j),5)
  bar((xx-10,117-u*33),(xx+10,117-u*33),6,orange)
 if k==26:
  machine((62,22),(162,22));handp=(144+27*u,75-6*u)
  machine((162,22),handp);dot((162,22),5,white)
 if k==27:
  handp=(170-34*u,78+6*u)
  bar(handp,(236,117),2,white);dot((236,117),6,grey)
 if k==29:
  machine((236,22),(144,22));dot((144,22),6,white)
  handp=(144,28+41*u)
  bar(handp,(144,22),3,white);bar((134,handp[1]),(154,handp[1]),6,orange)
 if k==30:
  handp=(132+5*u,62-38*u)
  machine((62,54),handp)
 if k in [31,33]:
  angle=.38+1.91*u;handp=(x+24*sin(angle),y-22+24*cos(angle))
  if k==31:
   bar(handp,(236,176),2,white);dot((236,176),6,grey)
 if k==32:handp=(shoulder[0]+43,shoulder[1]+2)
 if k==34:handp=(x+14,y-45-41*u)
 if k==28:handp=(x+10,110)
 for s in [-1,1]:
  hip=(x+3*s,y)
  foot=(x+3*s+42,173) if seated else (145+s*5,174)
  if k==27:foot=(203+s*2,149);machine((198,138),(209,159))
  knee=(x+39+3*s,111) if seated else joint(hip,foot,36,1)
  if k==28:
   angle=u*1.28
   foot=(knee[0]+59*sin(angle),111+59*cos(angle))
   machine(knee,foot);dot(knee,5,grey)
  bar(hip,knee,15,dark if s<0 else teal);bar(knee,foot,11,dark if s<0 else teal)
  bar(foot,(foot[0]+12,foot[1]+4),8,lime)
  if k==28:dot((foot[0]+6,foot[1]-6),8,hair);dot((foot[0]+6,foot[1]-6),5,orange)
 if k==29:bar((130,101),(157,101),8,grey)
 if k==33:bar((145,178),handp,3,orange)
 bar((x,y-5),shoulder,26,lime)
 bar((x-6,y-3),(x+8,y-3),13,teal)
 bar(shoulder,head,11,skin)
 dot(head,12,skin);dot((head[0]+11,head[1]+2),2,skin)
 dot((head[0]+7,head[1]-1),1.4,hair)
 bar((head[0]-7,head[1]-7),(head[0]+7,head[1]-10),9,hair)
 dot((head[0]-8,head[1]-2),6,hair)
 elbow=joint(shoulder,handp,25,-1)
 if k in [31,33]:elbow=(x,y-22)
 if k in [30,34]:elbow=(x+17,handp[1]+22)
 if k==29:elbow=(140+6*u,handp[1]+21)
 bar(shoulder,elbow,10,skin);bar(elbow,handp,8,skin)
 bar(shoulder,mid(shoulder,elbow,.4),12,lime);dot(handp,5,skin)
 if k==34:weight(handp)
 if k in [26,27,31]:dot(handp,3,hair)

def frame(k,t):
 global d
 im=Image.new('RGB',(300*S,200*S),bg);d=ImageDraw.Draw(im)
 a=sin(t);u=(1-cos(t))/2
 dot((150,100),91,'#172B21');dot((150,100),77,'#1D3325')
 if k>=26:training(k,u);return im
 if k in (9,12):hand(k,t,u);return im
 walk=k in [0,3,19,20,21]
 seated=k in [1,4,7]
 side=walk or seated or k in [6,8,10,11,14,16,22,25]
 bar((28,183),(272,183),1,grey)
 d.ellipse((pt(84,178),pt(218,189)),fill='#07120D')
 if walk:
  if k in [0,19]:
   dot((233,46),14,'#638246')
   for x,h in [(40,53),(257,65),(24,36),(278,43)]:
    bar((x,176),(x,158),4,grey)
    poly([(x,166-h),(x-18,164),(x+18,164)],'#35533A')
  if k==3:
   for x in [38,219]:
    for dx in (0,26):bar((x+dx,60),(x+dx,120),3,grey)
    for y in (60,90,120):bar((x,y),(x+26,y),3,grey)
  if k==20:
   for x in [54,240]:
    for y in [121,143,165]:
     bar((x-17,y),(x+17,y),4,grey)
     for dx in [-15,15]:bar((x+dx,y-6),(x+dx,y+6),9,grey)
    bar((x,107),(x,181),3,grey)
  for i in range(6):
   x=34+((i*40-t/pi*40)%240);bar((x,189),(x+10,189),2,grey)
 if seated:
  for x in [84,143]:bar((x,117),(x,181),5,grey)
  bar((82,116),(82,66),7,grey);bar((82,116),(146,116),8,grey)
  if k==7:bar((75,38),(75,181),3,grey)
 if k in [6,8,24]:
  xx=220 if k==6 else 225
  bar((xx,30 if k==6 else 92),(xx,182),6,grey)
  if k!=6:bar((xx-15,92),(xx+15,92),5,grey)
 x,y=150,102
 if side:x=141
 if seated:x,y=116,105
 if k==7:x+=45*u;y-=4*u+6*sin(pi*u)
 if k==6:x=149+9*u;y+=2*u
 if k==8:y-=10*u
 if walk:y+=3*a*a
 if k in [2,5,15,17]:x+=a*18;y+=3*a*a
 if k==24:x+=a*14;y+=5
 if k in [14,25,18]:y+=2
 lean={6:18+11*u,7:15*sin(pi*u),11:3-6*u}.get(k,2 if walk else 0)
 sh=(x+lean,y-sqrt(48**2-lean**2))
 def leg(s):
  far=s<0
  h=(x+(s*2 if side else s*7),y)
  heel=0;toe=0
  fx=x+(2*s if side else 12*s);fy=175
  if walk:
   stride={21:17,19:27,3:19}.get(k,24)
   fx+=s*a*stride;fy-=max(0,s*cos(t))*12
  if seated:
   fx=161+s*2
   if k==4:heel=9*u
  if k==8:heel=10*u
  if k==6:fx=135+s*2
  if k in [14,16,25]:
   f=max(0,s*a)
   fx+=f*(10 if k==16 else 29);fy-=f*(24 if k==16 else 1)
   if k==25:toe=f*9
   if k==14:heel=f*8
  if k in [2,5,15,17]:
   fx=150+s*13+18*sin(t+s*.61)
  if k==24:fx=150+s*26
  if k==18:fx+=s*max(0,s*a)*17;fy-=max(0,s*a)*6
  ankle=(fx,fy-heel)
  knee=joint(h,ankle,37.6,1) if side else mid(h,ankle)
  if k in (1,4):knee=(fx,106)
  if k==7:knee=mid((fx+6*sin(pi*u),106+32*u),knee,.24)
  col=dark if far and side else teal
  bar(h,knee,15,col);bar(knee,ankle,11,col)
  bar(mid(knee,ankle,.74),ankle,10,white)
  end=(fx+(13 if side else 7*s),fy+4-toe)
  bar((fx-2,fy+3-heel),end,8,'#799A57' if far and side else lime)
  bar((fx-3,fy+6-heel),(end[0]+1,end[1]+3),2,white)
 def arm(s):
  far=side and s<0
  c=shade if far else skin
  X,Y=sh
  X+=s*(2 if side else 15)
  if k==1:X+=5*sin(t);Y-=7*u
  if k==11:X-=9*u
  p=(X,Y);el=(X+s*4,Y+22);w=(X+s*6,Y+43)
  if side:el=(X-2,Y+22);w=(X+5,Y+43)
  if walk or k==16:
   f=-s*a;el=(X+17*f,Y+21-6*f*f);w=(el[0]+14+8*f,el[1]+11-12*f)
  if k in [1,4]:w=(x+31,Y+39);el=(X+7,Y+23)
  if k==7:w=(X+39,Y+12);el=(X+20,Y+12)
  if k==6:w=(215,67+2*s);el=joint(p,w,24,-1)
  if k==10:
   el=(X,Y+22);angle=2.48*u+.12;w=(X+sin(angle)*24,Y+22+cos(angle)*24)
  if k==13:
   ang=.12+max(0,s*a)*1.5
   el=(X+s*22*sin(ang),Y+22*cos(ang));w=(X+s*45*sin(ang),Y+45*cos(ang))
  if k==17:
   f=a*a;el=(X+s*14,Y+21);w=(x+s*(37-34*f),Y+30-20*f)
  if k==23:el=(X+s*(8+15*u),Y+10);w=(x+s*(12+40*u),Y+3)
  if k==22:
   f=.89*a;el=(X+22*sin(f),Y+22*cos(f));w=(X+45*sin(f),Y+45*cos(f))
  if k==5:
   f=s*a;el=(X+s*19,Y+5+12*f);w=(X+s*35,Y-5+27*f)
  if k in [2,18]:
   f=s*a;el=(X+s*(14+7*f),Y+16);w=(el[0]+s*10,Y+10-20*f if k!=18 else Y+32+10*f)
  bar(p,el,10,c);bar(el,w,8,c);dot(w,5,c)
  bar(p,mid(p,el,.45),13,'#85B743' if far else lime)
  if k==10:
   dot(w,8,hair);dot(w,5,white);dot(w,2,grey)
 leg(-1);leg(1)
 if side:arm(-1)
 sx,sy=sh
 bar((x,y-1),(sx,sy+4),27 if side else 33,lime)
 bar((x-7,y-4),(x+7,y-4),14,teal)
 bar((sx,sy),(sx,sy-14),12,skin)
 dot((sx,sy-22),13,hair)
 dot((sx+(4 if side else 0),sy-19),11,skin)
 if side:
  dot((sx+14,sy-18),2,skin);dot((sx-4,sy-24),7,hair)
  dot((sx+10,sy-21),1.3,hair)
 else:
  for j in [-1,1]:dot((sx+j*5,sy-20),1.3,hair)
 bar((sx-8,sy-29),(sx+8,sy-31),8,hair)
 bar((sx-5,sy+11),(sx+4,sy+11),2,'#405E24')
 if k==23:
  polyline=[(x-12-40*u,sy+3),(x,sy+3+20*(1-u)),(x+12+40*u,sy+3)]
  d.line([pt(*p) for p in polyline],fill='#FF834C',width=4*S)
 if not side:arm(-1)
 arm(1)
 if k==1:arc(85,60,12,40,330)
 if k==11:
  bar((98,60),(72,60),2,lime);poly([(67,60),(76,55),(76,65)],lime)
 if k in [4,8]:
  xx=132 if k==4 else 110
  bar((xx,172),(xx,151),2,lime);poly([(xx,146),(xx-5,154),(xx+5,154)],lime)
 return im

pal=Image.new('P',(1,1))
colors=[bg,'#172B21','#1D3325',lime,skin,shade,hair,white,teal,dark,grey,'#FF834C','#07120D','#638246','#35533A','#799A57','#85B743','#405E24','#8F9A65','#628B19','#846450','#CCDDAC','#3B4430','#82553F','#9BCC27','#CC925D','#2E3D2C','#7EA89D','#C5EB63','#6E9259','#977967','#243829']
pal.putpalette([int(c[j:j+2],16) for c in colors for j in (1,3,5)])
import sys
for k in range(int(sys.argv[1]) if len(sys.argv)>1 else 0,35):
 frames=[frame(k,2*pi*i/28).resize((300,200),Image.Resampling.LANCZOS).quantize(palette=pal,dither=Image.Dither.NONE) for i in range(28)]
 stem=out/f'move-{k:02}'
 frames[0].save(str(stem)+'.png')
 frames[0].save(str(stem)+'.gif',save_all=True,append_images=frames[1:],duration=70 if k in [0,2,3,16,18,19,20] else 110,loop=0,optimize=True)


