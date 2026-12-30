"""Cassius Vane, painted in hard planes of light. Four faces side by side, as js/portrait.js wants them (calm, talk, happy, upset).
python tools/vane_face.py outdir   (needs playwright and pillow)"""
import sys,os,math,io
from playwright.sync_api import sync_playwright
from PIL import Image
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
L0,L1,L2,L3,L4,INK,RED,HOT='#e8cbb6','#c99e88','#8f5f58','#532f3c','#25131f','#0d070c','#c0182c','#ff3a4a'
H0,H1,H2,H3='#f2f2f8','#b9bccb','#6d7084','#2f303f'
P=lambda d,f,o=1,x='':f'<path d="{d}" fill="{f}" opacity="{o}" {x}/>'
S=lambda d,c,w,o=1:f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def back():
    d=''.join(f'<circle cx="{x}" cy="{y}" r="{r:.1f}" fill="#7c1020"/>' for x,y,r in ((c*26+(q%2)*13,q*22,max(0,11-abs(math.hypot(c*26-560,q*22-250)-250)*.085)) for q in range(36) for c in range(31)) if r>1)
    t=''.join(S(f'M{560+math.sin(a)*330:.0f} {250-math.cos(a)*330:.0f}L{560+math.sin(a)*(300 if i%5 else 280):.0f} {250-math.cos(a)*(300 if i%5 else 280):.0f}','#e0303f',3 if i%5 else 8,.8) for i in range(60) for a in [i*math.pi/30])
    return '<rect width="768" height="768" fill="#2a0912"/>'+P('M0 0H300L60 768H0Z','#14060c')+d+t
def bust():
    return (P('M250 560 L236 700 L540 700 L522 560 Z',L3)+P('M250 560 L240 690 L330 700 L352 640 Z',L2)+P('M384 640 L522 560 L540 710 L400 720 Z',L4)+
      P('M20 768 L70 672 L226 610 L300 768 Z','#17161f')+P('M748 768 L700 672 L542 606 L460 768 Z','#0b0a11')+P('M20 768 L70 672 L226 610 L236 640 L96 690 L52 768 Z','#3a3a4e')+
      P('M226 616 L212 540 L262 500 L300 640 L384 744 L384 768 L262 768 Z','#22212e')+P('M546 612 L560 536 L508 500 L470 640 L384 744 L384 768 L512 768 Z','#0f0e16')+
      P('M262 500 L300 640 L384 744 L352 744 L276 660 L244 520 Z',RED)+P('M508 500 L470 640 L384 744 L416 744 L494 660 L528 520 Z','#6b0c1a')+
      P('M384 744 L352 720 L366 768 H402 L416 720 Z','#e9e9f2')+P('M384 744 L372 768 H396 Z',RED)+S('M212 540 L262 500','#5b5b74',5)+S('M560 536 L508 500',HOT,5,.8))
HEAD='M226 292 C220 214 262 150 384 146 C506 150 548 214 542 292 L550 380 L536 452 L500 552 L438 628 L384 648 L330 628 L268 552 L232 452 L218 380 Z'
def head(st):
    jaw=10 if st=='talk' else 0
    a=P('M222 356 L200 344 L196 400 L214 458 L236 462 Z',L1)+P('M214 372 L206 398 L222 440 Z',L3)+P('M546 356 L568 344 L572 400 L554 458 L532 462 Z',L4)+S('M568 346 L572 400 L556 456',HOT,5)
    a+='<clipPath id="h"><path d="'+HEAD+'"/></clipPath><g clip-path="url(#h)">'+P(HEAD,L1)
    # planes: lit forehead, the far side in the dark, cheek and jaw cut like a stone
    a+=P('M226 292 L250 210 L330 176 L372 214 L360 306 L300 318 L236 330 Z',L0)+P('M372 150 L560 150 L560 700 L396 700 L404 610 L420 560 L398 520 L412 470 L402 400 L416 330 L396 250 Z',L3)
    a+=P('M470 160 L560 160 L560 700 L450 700 L500 560 L520 450 L506 372 L520 300 Z',L4)
    a+=P('M236 392 L262 402 L322 408 L334 428 L300 456 L248 446 Z',L0)+P('M440 404 L508 396 L516 420 L468 452 L436 430 Z',L2)
    a+=P('M240 450 L304 460 L330 520 L322 566 L296 572 L262 520 Z',L2)+P('M250 462 L300 470 L316 520 L306 552 L272 512 Z',L3)+P('M452 456 L520 448 L500 540 L462 590 L452 520 Z',INK,.8)
    a+=P('M322 566 L384 590 L384 648 L330 628 L284 574 Z',L1)+P('M352 598 L398 598 L392 634 L364 632 Z',L0)+P('M384 604 L384 648 L338 632 L352 640 Z',L2)
    # the brow bone and the holes under it
    a+=P('M236 330 L300 318 L366 340 L402 340 L470 318 L536 330 L528 388 L470 404 L420 384 L404 366 L364 366 L346 386 L296 404 L240 388 Z',L4)
    a+=P('M250 392 L300 408 L348 392 L330 414 L286 418 Z',L2)+P('M424 392 L470 408 L524 392 L506 416 L458 418 Z','#3b1c28')
    a+=S('M368 306 L374 330 M396 306 L392 330',L4,5)+S('M300 250 Q340 240 366 254 M296 276 Q336 268 362 280',L2,4,.8)
    # nose
    a+=P('M364 344 L386 340 L392 440 L404 476 L384 490 L352 482 L344 468 L362 440 Z',L0)+P('M386 340 L406 350 L416 440 L428 470 L414 488 L384 490 L404 474 L392 440 Z',L3)+P('M344 470 L352 484 L384 492 L416 488 L428 472 L410 478 L396 474 L384 482 L368 476 Z',L4)
    # folds from nose to mouth
    a+=S('M338 470 L312 512 L310 536',L3,7)+S('M432 472 L456 512 L458 534',INK,7)
    # the scar: two hands of a clock, one long, one short, both from one pin
    a+=P('M296 262 L304 262 L300 430 L292 470 L288 430 Z','#f7ded0')+P('M298 262 L304 262 L300 430 L292 470 L296 420 Z','#9c3a44')+P('M294 412 L300 404 L250 446 L238 462 L252 440 Z','#f7ded0')+P('M298 410 L300 404 L250 446 L238 462 Z','#9c3a44')+f'<circle cx="297" cy="408" r="6" fill="#7a2030"/>'
    a+='</g>'
    # hard light along the far edge
    a+=S('M540 250 L544 292 L552 380 L538 452 L502 552 L440 628 L400 642',HOT,6)
    return a
def eyes(st):
    o=''
    for s,x in ((-1,300),(1,470)):
        far=s>0;k={'calm':0,'talk':2,'happy':-3,'upset':5}[st];q=lambda v:x+s*v
        # inner corner low, lid flat and heavy
        white=f'M{q(-36)} {382+k*.4} L{q(-10)} {362-k} L{q(24)} {358-k} L{q(42)} {368} L{q(20)} {383+k*.5} L{q(-12)} {388+k*.5} Z'
        o+=f'<clipPath id="e{s+1}"><path d="{white}"/></clipPath>'+P(white,'#d8c9c4' if not far else '#8f7f86')
        o+=f'<g clip-path="url(#e{s+1})"><circle cx="{x-s*2}" cy="{369-k*.3}" r="13.5" fill="{INK}"/><circle cx="{x-s*2}" cy="{369-k*.3}" r="11" fill="{RED if not far else HOT}"/><circle cx="{x-s*2}" cy="{370-k*.3}" r="6.5" fill="{"#ff8a5c" if not far else "#ffd0a0"}"/><rect x="{x-s*2-2}" y="350" width="4" height="40" fill="{INK}"/>'+P(f'M{q(-40)} 356 L{q(46)} 346 L{q(46)} {362-k} L{q(-10)} {368-k} L{q(-40)} {384-k} Z',INK,.55)+'</g>'
        o+=P(f'M{q(-40)} {386} L{q(-10)} {362-k} L{q(24)} {357-k} L{q(50)} {362} L{q(24)} {350-k} L{q(-12)} {354-k} Z',INK)+S(f'M{q(-34)} 388 L{q(-10)} {393+k*.5} L{q(22)} {388+k*.5}',INK,3.5)
        if far:o+=f'<circle cx="{x-2}" cy="369" r="26" fill="{HOT}" opacity=".20"/><circle cx="{x-2}" cy="369" r="15" fill="{HOT}" opacity=".22"/>'
        # brows like two blades
        b={'calm':0,'talk':-2,'happy':-12 if far else 0,'upset':6}[st]
        o+=P(f'M{q(-52)} {354+b*.6} L{q(-46)} {332+b} L{q(6)} {316+b*.4} L{q(66)} {318+b*.2} L{q(82)} {332} L{q(56)} {328+b*.2} L{q(4)} {334+b*.4} L{q(-30)} {346+b} Z',H3 if far else '#3c3a48')
        o+=P(f'M{q(-46)} {333+b} L{q(6)} {316+b*.4} L{q(66)} {318+b*.2} L{q(8)} {323+b*.4} Z',H2 if far else H1)
    return o
def mouth(st):
    if st=='calm':return P('M318 548 L352 536 L380 540 L410 534 L462 512 L472 500 L466 520 L414 548 L380 552 L348 550 Z',INK)+P('M338 556 L382 560 L424 550 L408 570 L374 574 Z',L2)+S('M470 498 L482 488',INK,5)+S('M312 546 L318 556',L4,5)
    if st=='talk':return P('M322 540 L354 528 L382 532 L412 526 L458 510 L444 556 L412 588 L372 592 L338 574 Z',INK)+P('M334 541 L382 540 L446 520 L440 536 L384 554 L342 552 Z','#eee4dc')+''.join(S(f'M{x} {540-(x-384)*.12:.0f} v13','#6b4a50',2) for x in (354,370,388,406,424))+P('M352 572 L384 562 L424 560 L408 584 L372 588 Z','#8a1c2c')+P('M340 590 L384 606 L428 588 L410 612 L364 614 Z',L2,.8)
    if st=='happy':return P('M304 524 L340 532 L384 534 L430 524 L484 486 L476 520 L440 566 L392 584 L348 574 L318 550 Z',INK)+P('M316 531 L342 538 L384 540 L432 530 L474 500 L466 522 L436 556 L392 572 L352 564 L326 546 Z','#f1e8e0')+S('M322 545 L352 551 L392 555 L436 543 L468 516','#5a3a42',3.5)+''.join(S(f'M{x} {539-(max(0,x-430))*.7:.0f} L{x-2} {570-abs(x-388)*.42:.0f}','#6b4a50',2.4) for x in (338,354,371,389,408,426,444))+S('M482 486 L498 470 M300 522 L290 510',INK,6)+S('M494 452 Q510 476 496 506',INK,5)
    return P('M312 566 L330 536 L362 524 L384 530 L408 522 L446 530 L464 562 L440 578 L384 572 L336 582 Z',INK)+P('M324 562 L338 541 L364 532 L384 537 L408 530 L438 538 L450 560 L432 567 L384 562 L340 570 Z','#efe5dd')+S('M328 555 L384 550 L448 552','#5a3a42',3.5)+''.join(S(f'M{x} 536 v30','#6b4a50',2.4) for x in (346,362,379,397,415,432))+S('M340 510 L326 498 M430 508 L446 496',L4,6)
def hair():
    h=P('M222 330 L214 250 L238 168 L300 104 L392 80 L486 104 L540 170 L556 252 L546 330 L528 290 L520 240 L480 206 L420 196 L340 200 L280 218 L246 256 L238 296 Z',H2)
    h+=P('M222 330 L214 250 L226 206 L250 246 L238 296 Z',H3)+P('M546 330 L556 252 L544 204 L518 244 L528 290 Z','#15151f')
    # swept straight back, in blades, no fringe
    for i,(x0,y0,x1,y1,w,c) in enumerate(((250,238,236,120,26,H1),(272,220,270,84,30,H0),(304,206,312,58,34,H0),(340,200,362,44,34,H1),(376,197,416,44,34,H0),(414,197,470,56,34,H1),(450,203,520,84,32,H2),(482,214,560,124,28,H3),(506,236,580,176,22,'#15151f'))):
        dx,dy=x1-x0,y1-y0;l=math.hypot(dx,dy);nx,ny=-dy/l,dx/l
        h+=P(f'M{x0-nx*w*.5:.0f} {y0-ny*w*.5:.0f} L{x0+dx*.5-nx*w*.75:.0f} {y0+dy*.5-ny*w*.75:.0f} L{x1} {y1} L{x0+dx*.5+nx*w*.75:.0f} {y0+dy*.5+ny*w*.75:.0f} L{x0+nx*w*.5:.0f} {y0+ny*w*.5:.0f} Z',c)
        h+=S(f'M{x0:.0f} {y0:.0f} L{x0+dx*.8:.0f} {y0+dy*.8:.0f}',H3 if i<6 else INK,3,.7)
    # one strand that would not obey
    h+=P('M356 196 L392 192 L410 232 L404 296 L390 340 L394 286 L384 238 Z',H0)+P('M392 192 L410 232 L404 296 L390 340 L400 286 L396 236 Z',H2)
    h+=S('M556 252 L580 178 M546 330 L556 252',HOT,5,.9)
    return h
LAYERS=[('background',lambda s:back()),('coat and collar',lambda s:bust()),('head and light',head),('eyes and brows',eyes),('mouth',mouth),('hair',lambda s:hair())]
ST=['calm','talk','happy','upset']
def svg(inner,w=768):return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{w}" viewBox="0 0 768 768">{inner}</svg>'
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={'width':1536,'height':1536})
        def shot(inner,w):
            pg.set_viewport_size({'width':w,'height':w});pg.set_content('<body style="margin:0;background:transparent">'+svg(inner,w));return Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA')
        sheet=Image.new('RGB',(1536,384))
        for i,s in enumerate(ST):sheet.paste(shot(''.join(f(s) for _,f in LAYERS),768).resize((384,384),Image.LANCZOS).convert('RGB'),(i*384,0))
        sheet.save(OUT+'/vane-faces.webp',quality=92,method=6);sheet.save(OUT+'/vane-faces.png')
        for i,(n,f) in enumerate(LAYERS):
            if n in('eyes and brows','mouth'):
                for s in ST:shot(f(s),1536).save(f'{OUT}/L{i}_{n} {s}.png')
            else:shot(f('calm'),1536).save(f'{OUT}/L{i}_{n}.png')
        b.close()
