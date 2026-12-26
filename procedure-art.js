'use strict';
// Each panel is a drawing in a 280 × 244 space. All anatomy, instruments and
// leaders use the same coordinates. The labels are real text, not baked pixels.
const procedureArt = (() => {
  const ink='#335968',edge='#64808a',white='#fff',teal='#008d85',dark='#006863',
    amber='#e38121',red='#d85351',sky='#4695c3',lime='#79d3bb',none='none';
  const enamel='url(#enamel)',ivory='url(#ivory)',rosa='url(#gum)',base='url(#base)',
    alloy='url(#alloy)',mint='url(#mint)',cer='url(#cer)',dentin='url(#dentin)',wax='url(#wax)';
  const grad=(id,cs,h=false)=>`<linearGradient id="${id}" x1="0" x2="${h?100:34}%" y2="${h?0:100}%">${cs.map((c,i)=>`<stop offset="${100*i/(cs.length-1)}%" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const defs='<defs>'+grad('enamel',['#f6edd8','#fff','#fffef7','#efdebc'])+
    grad('ivory',['#ecd6b5','#fffaf0','#ebc89d'])+
    grad('gum',['#fcb9a8','#ee8c90','#d77882'])+grad('base',['#ffe4c6','#f1c59b','#f4d7ad'])+
    grad('alloy',['#617889','#d1e2e9','#fff','#aec6cf','#6e8296'],true)+
    grad('mint',['#a3eee4','#5dcebf','#27aca8'])+grad('dentin',['#fff1be','#f4c377','#dea35f'])+
    grad('cer',['#fff','#e3faff','#a9dbe9'])+grad('wax',['#ffcdc2','#ff9297','#dc6473'])+
    '<pattern id="bone" width="24" height="21" patternUnits="userSpaceOnUse"><path d="M-3 7L9 2L14 8L24 5M14 8L12 18L6 23M12 18L24 27" fill="none" stroke="#c98c62" stroke-width="2" opacity=".4"/><circle cx="5" cy="12" r="2.5" fill="#fef2d6" opacity=".84"/></pattern></defs>';
  const style=(fill,stroke,w)=>`fill="${fill}" stroke="${stroke}" stroke-width="${w}"`;
  const p=(d,f=none,c=ink,w=3,more='')=>`<path d="${d}" ${style(f,c,w)} ${more}/>`;
  const r=(x,y,b,h,f=white,c=ink,w=3,rad=6)=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${rad}" ${style(f,c,w)}/>`;
  const o=(x,y,b,h,f=white,c=ink,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${b}" ry="${h}" ${style(f,c,w)}/>`;
  const dot=(x,y,b,f,c=none,w=0)=>o(x,y,b,b,f,c,w);
  const l=(x1,y1,x2,y2,c=ink,w=3)=>p('M'+x1+' '+y1+'L'+x2+' '+y2,none,c,w);
  const g=(a,x=0,y=0,s=1,angle=0,sy=s)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s} ${sy})">${a}</g>`;
  const fade=(a,n=.5)=>`<g opacity="${n}">${a}</g>`;
  const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const txt=(x,y,t,c=ink,size=22,b=650)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${b}" fill="${c}" text-anchor="middle">${t}</text>`;
  const dash=(path,c=teal,w=3)=>p(path,none,c,w,'stroke-dasharray="7 6"');
  const arr=(x,y,X,Y,c=teal,w=6)=>{
    const a=Math.atan2(Y-y,X-x)*180/Math.PI;
    return g(p('M-14 -9L0 0L-14 9',none,white,w+3)+l(-Math.hypot(X-x,Y-y),0,-1,0,white,w+3)+
      l(-Math.hypot(X-x,Y-y),0,-2,0,c,w)+p('M-14 -9L0 0L-14 9',none,c,w),X,Y,1,a);
  };
  const dim=(x,y,X,Y,c=teal)=>l(x,y,X,Y,white,8)+l(x,y,X,Y,c,4)+[0,1].map(i=>g(p('M-9 -6L0 0L-9 6',none,c,4)+l(1,-12,1,12,c,3),i?X:x,i?Y:y,1,Math.atan2(Y-y,X-x)*180/Math.PI+(i?0:180))).join('');
  const tick=(x,y,s=1)=>g(dot(0,0,26,teal,white,4)+p('M-12 0L-3 9L13 -10',none,white,6),x,y,s);
  const mark=(x,y,rad=22,c=amber)=>dot(x,y,rad+2,none,white,6)+dot(x,y,rad,none,c,5);
  const flash=(x,y,s=1,c=amber)=>g(p('M0 -12V-31 M-11 -9L-25 -20 M11 -9L25 -20',none,c,6),x,y,s);
  const glow=(x,y,s=1)=>g(p('M0 -23Q3 -3 19 0Q3 3 0 23Q-3 3 -19 0Q-3 -3 0 -23Z',white,teal,2.5),x,y,s);
  const stop=(x,y,s=1)=>g(dot(0,0,25,none,red,5)+l(-14,-14,14,14,red,5),x,y,s);
  const floor=()=>fade(o(140,220,110,10,'#93c9cb',none),.32);

  // Lateral view. Cervical margin at y=136. Bone and gingiva are separate layers.
  const molar='M-32 0C-35 -19 -51 -52 -37 -70Q-26 -84 -6 -74Q2 -70 13 -76Q39 -86 42 -60C45 -38 32 -20 32 0Q3 10 -32 0Z';
  const roots='M-31 -4C-34 24 -33 58 -24 85Q-18 101 -12 74C-7 45 -5 30 0 29C10 28 9 80 20 89C30 99 36 23 31 -4Z';
  const ging='M7 134 Q24 125 39 132 T82 131 T129 134 T174 131 T217 133 T273 131 L273 158Q234 165 199 157 T114 161 T7 158Z';
  const bone='M7 146H273V215Q273 230 256 230H24Q7 230 7 215Z';
  const bed=(bare=false)=>p(bone,base,'#ce9e77',2)+p(bone,'url(#bone)',none)+
    (bare?p('M7 134Q44 123 97 134Q108 138 113 117Q121 141 102 157H7ZM273 133Q242 124 184 134Q172 138 167 117Q160 141 179 157H273Z',rosa,'#b95e68',2):p(ging,rosa,'#c16d73',2));
  const root=(x=140,y=136,s=1)=>g(p(roots,ivory,'#997b5e',2.6)+p('M-22 5Q-24 42 -20 62M22 9L23 54',none,'#fff9ed',4),x,y,s);
  const crown=(x=140,y=136,s=1,f=enamel,c='#8a7969')=>g(p(molar,f,c,2.7)+p('M-32 -63Q-27 -72 -13 -64M19 -66Q28 -71 31 -59',none,white,6)+p('M-11 -57Q0 -51 12 -59',none,c,2),x,y,s);
  const tooth=(x=140,y=136,s=1,f=enamel)=>root(x,y,s)+crown(x,y,s,f);
  const stubShape='M-33 0L-33 -11L-25 -13L-18 -52Q-1 -62 20 -53L26 -13L33 -11V0Q0 8 -33 0Z';
  const stump=(x=140,y=136,s=1,f=dentin)=>root(x,y,s)+g(p(stubShape,f,'#9e7246',2.8)+l(-12,-45,-17,-19,'#fff0bd',4),x,y,s);
  const neighbors=(small=false)=>[53,227].map(x=>small?stump(x,136,.93):tooth(x,136,.94)).join('');
  const rowTeeth=(middle='',sides=true,open=false)=>bed(open)+(sides?neighbors():'')+middle;
  const bridge=(y=136,temp=false)=>r(38,y-55,204,36,temp?ivory:cer,'#668b9d',2,12)+[53,140,227].map((x,i)=>crown(x,y+(i===1?-2:0),.96,temp?ivory:cer,temp?'#a57e59':sky)).join('');
  const healedBridge=(lift=0,temp=false)=>bed()+neighbors(true)+bridge(135-lift,temp);
  const cutTooth=(fill='',depth=0)=>{
    const body=p(molar,enamel,edge,2.6)+p(roots,ivory,'#a48867',2.6)+
      p('M-30 -53Q-26 -66 -11 -58Q2 -49 16 -60Q35 -67 27 -37L21 -8L20 55L7 10L-6 10L-20 55L-22 -7Z',dentin,'#dfb675',1.5)+
      p('M-17 -23L-8 -17Q0 -14 16 -23L12 -3L20 72L5 15L0 8L-6 18L-20 71L-13 -5Z','#f3918e','#bc5e67',1.7);
    const level=-39+depth;
    return g(body+(fill?p('M-18 -76Q-2 -67 19 -77L14 '+level+'Q0 '+(level+7)+' -14 '+level+'Z',fill,'#98683c',2.3):''),140,125,1.21);
  };
  const broken=(f='#976549',dep=0)=>bed()+cutTooth(f,dep);
  const overlay=(x,y,s=1,wide=false,col=mint)=>g(p(wide?'M-44 -11Q-46 -28 -33 -32Q-21 -38 -4 -29Q3 -26 16 -33L18 9H-18L-21 -10Z':'M-17 -29Q-2 -21 18 -29L14 5Q0 11 -14 5Z',col,dark,2.6)+p(wide?'M-34 -24L-24 -26':'M-9 -20L8 -20',none,white,3),x,y,s);
  const cavity=(fill=white,wide=false)=>bed()+neighbors()+root()+p('M108 136C104 111 88 83 105 64Q111 55 124 60L127 100H153L157 60Q184 51 182 84Q181 98 172 136Q141 145 108 136Z',enamel,'#92785f',3)+
    (wide?p('M91 55H125V86H97Z','#f5fcfc',none)+l(101,86,126,86,'#92785f',3):'')+(fill===white?'':overlay(140,94,1,wide,fill));
  const cap=(x,y,s=1,f=cer)=>g(p('M-35 0C-36 -16 -52 -49 -39 -69Q-26 -86 -6 -75Q3 -71 15 -76Q43 -84 43 -54Q42 -30 35 0L29 -9L20 -52Q0 -61 -20 -52L-29 -9Z',f,'#477f95',2.7)+p('M-32 -64Q-28 -72 -16 -66',none,white,5),x,y,s);
  const capFit=(y=136,f=cer)=>bed()+stump()+cap(140,y,1.02,f);
  const rowGap=()=>rowTeeth();
  const enamelChunk=(x,y,s=1,col=cer)=>g(p('M-46 27L-18 -2L15 26Q-5 29 -46 27Z',col,teal,2.6),x,y,s);
  const spot=(x,y,w=14)=>o(x,y,w,7,'#ec654e','#bc4335',1.4);

  // Front teeth, labial view. A gap, a chipped edge and a veneer are different contours.
  const incisor=(x,y,s=1,f=enamel,chip=false)=>g(p('M-33 18Q-32 -4 -8 0Q24 -6 32 17Q40 42 35 97Q34 106 29 107'+(chip?'L7 87L-14 108':'Q3 111 -26 108')+'Q-35 108 -35 99Q-39 46 -33 18Z',f,'#977c67',2.7)+p('M-23 20Q-28 38 -25 67',none,white,6)+l(23,32,25,78,'#e0ceae',2),x,y,s);
  const front=(mode='',right=enamel)=>p('M9 32Q11 18 28 18H250Q272 18 272 32V80Q236 91 206 78T150 78T83 81T9 78Z',rosa,'#c67978',2)+
    incisor(49,64,.95)+incisor(225,66,1,right)+(mode==='gap'?'':incisor(135,62,1.16,mode==='dark'?'#ddbc83':mode==='blue'?cer:enamel,mode==='chip'));
  const shell=(x=135,y=63,s=1.14,f=cer)=>g(p('M-32 20Q-29 -5 0 0Q32 -3 33 22Q39 64 33 103Q0 111 -33 104Q-40 64 -32 20Z',f,teal,2.5)+p('M-20 22Q-26 51 -21 74',none,white,7),x,y,s);
  const chipped=()=>front('chip');
  const sideView=(space=0,sheet=true,color=cer)=>p('M45 30Q67 13 113 24L179 27L169 84L53 100Z',rosa,'#c47979',2.3)+
    p('M80 67Q109 46 143 67Q147 100 168 144L175 203Q169 214 156 207C148 167 61 122 80 67Z',ivory,'#957964',3)+
    (sheet?g(p('M144 67C169 87 184 139 187 202Q183 214 174 206Q166 133 155 114Z',color,teal,3),space,0):'');
  const wing=(x=140,y=60,s=1,col=alloy)=>g(p('M13 44H41Q52 7 95 21Q112 43 99 86Q54 95 42 68H13Z',col,edge,3)+incisor(0,0,1.1,cer),x,y,s);
  const wingIn=(raised=0)=>front('gap')+wing(135,63+raised,1.05);
  const mouth=(type='',x=140,y=117,s=1)=>{
    const opening='M-120 -13Q-71 -49 0 -44T120 -13Q77 55 0 58Q-80 58 -120 -13Z';
    return g(p('M-124 -13C-74 -29 -40 -81 0 -61Q40 -81 124 -13Q61 90 0 86Q-63 90 -124 -13Z',rosa,'#bd646d',3)+p(opening,'#843f52','#aa5e66',2)+
      (type==='empty'?p('M-92 -18Q-20 -40 86 -18Q16 -6 -85 -5Z',rosa,none):
       type==='rim'?r(-94,-31,188,47,wax,'#a94c5d',2,18):
       row(6,i=>g(incisor(0,0,i===2||i===3?.51:.43,i===3&&type==='blue'?cer:enamel,type==='chip'&&i===2),[-80,-51,-18,18,51,80][i],[-24,-32,-37,-37,-32,-24][i],1,[-12,-7,0,0,7,12][i])))+
      p('M-78 36Q-9 72 78 36',none,'#ffc6bd',6),x,y,s);
  };

  // Titanium implant, gingival components and the overlying prosthesis.
  const screw=(x=140,y=152,s=1)=>g(
    p('M-20 3H20L17 42L11 70Q0 87 -11 70L-17 42Z',alloy,'#446075',2.6)+
    row(8,i=>{const a=21-i*.98,b=10+i*8;return p('M-'+a+' '+b+'L'+a+' '+(b-6)+'L'+(a-3)+' '+(b-1)+'L-'+(a-4)+' '+(b+4)+'Z',alloy,'#52687a',1.7)})+
    r(-21,-5,42,10,alloy,ink,2,3)+o(0,-5,20,4,'#7593a5',ink,2)+o(0,-5,10,2.6,'#3d5162',none),x,y,s);
  const socket=(x=140,y=147,s=1)=>g(p('M-19 -11L-12 64Q0 87 12 64L19 -11','#bb8066','#995b43',2.7)+o(0,-9,19,5,'#845848',none),x,y,s);
  const healing=(x=140,y=148,s=1)=>g(p('M-13 3L-23 -25L-22 -36H22L23 -25L13 3Z',alloy,ink,2.4)+o(0,-36,22,6,alloy,ink,2.2)+o(0,-36,7,2.6,ink,none),x,y,s);
  const abutment=(x=140,y=148,s=1)=>g(p('M-10 2L-26 -18L-17 -62H17L26 -18L10 2Z',alloy,edge,2.5)+r(-11,-64,22,5,'#607484',edge,1),x,y,s);
  const settled=(cover=true)=>screw(140,151,.93)+(cover?healing(140,148):r(122,141,36,9,alloy,edge,2));
  const implantCrown=(y=135,f=cer)=>screw(140,151,.94)+abutment(140,150)+cap(140,y,1,f);
  const hole=(x,y,s=1)=>g(o(0,0,14,6,'#516372','#a1bbc0',3)+o(0,0,7,3,ink,none),x,y,s);
  const button=(x,y,s=1)=>g(r(-11,-2,22,20,alloy,edge,2,3)+r(-21,-13,42,16,alloy,ink,2.5,7)+o(0,-12,20,6,'#a1b5c3',ink,2.3)+hole(0,-12,.62),x,y,s);
  const positions=(f)=>f==='overdenture'?[76,204]:f==='archFixed'?[38,106,174,242]:f==='partial'?[55,225]:[140];
  function hardware(f,type='screw',y=153){
    return positions(f).map(x=>screw(x,y,.82)+(type==='button'?button(x,y-14,.82):type==='posts'?abutment(x,y,.75):
      type==='heal'?healing(x,y,.82):type==='transfer'?peg(x,y,.85):type==='cover'?r(x-15,y-10,30,10,alloy,edge,2):'')).join('');
  }
  const peg=(x,y,s=1)=>g(r(-13,-82,26,82,alloy,edge,2.6)+r(-17,-20,34,12,mint,teal,2.2)+p('M-13 -82H0L13 -68V-55H-13Z',cer,edge,2.4),x,y,s);
  const rail=(y=101,s=1)=>g(r(-93,0,186,23,alloy,ink,3,6)+[-64,64].map(x=>r(x-12,-6,24,50,alloy,ink,2,7)+hole(x,-4,.82)).join(''),140,y,s);
  const series=(f,y=130,col=cer)=>{
    return r(12,y-39,256,48,f==='archFixed'?alloy:rosa,edge,2,16)+row(7,i=>crown(30+i*36.5,y-18+(i<2||i>4?-5:2),.46,col));
  };
  const archMouth=(f,y=129,col=cer)=>bed()+hardware(f,f==='archFixed'?'posts':'button')+series(f,y,col);
  // Occlusal arch and prosthetic appliances, with room at the front for a handle.
  const archPath='M30 22C-7 158 54 219 140 219S286 158 250 22Q241 5 200 20C183 49 232 150 140 150S97 49 80 20Q42 4 30 22Z';
  const coords=[[52,43,-5],[49,83,5],[58,122,-19],[77,156,-36],[105,179,-54],[140,187,0],[175,179,54],[203,156,36],[222,122,19],[231,83,-5],[228,43,5]];
  const occ=(x,y,a=0,f=enamel,s=.94)=>g(r(-21,-20,42,40,f,'#9c8a72',2.3,14)+p('M-11 -9L-6 -2L-12 10M-6 -2L6 2L11 -10M6 2L13 11',none,'#cfbb98',2.4),x,y,s,a);
  const arch=(kind='bare',col=rosa)=>{
    const ids=kind==='partial'?[0,1,3,4,5,6,7]:kind==='missing'?[0,1,3,4,5,6,7,8,9,10]:kind==='denture'?[2,8,9,10]:kind==='full'?coords.map((_,i)=>i):[];
    return p(archPath,col,'#b56369',2.6)+p('M44 27Q11 184 139 202Q264 183 236 27',none,'#ffffff5c',5)+
      ids.map(i=>{const [x,y,a]=coords[i];return i>2&&i<8?g(r(-16,-19,32,38,enamel,'#9d8770',2.6,10)+p('M-8 6H8',none,'#d4c6bc',3),x,y,a===0?1:.92,a===0?0:a+(a>0?-90:90)):occ(x,y,a,kind==='denture'?cer:enamel)}).join('');
  };
  const framework=(clasps=true)=>p('M63 86C80 168 175 185 208 141L222 78',none,ink,17)+
    p('M63 86C80 168 175 185 208 141L222 78',none,'#b5ccd7',12)+
    p('M63 86C80 168 175 185 208 141L222 78',none,white,2.5)+
    (clasps?p('M66 91C78 59 23 44 25 88M221 141C256 141 228 187 202 168',none,ink,9)+p('M66 91C78 59 23 44 25 88M221 141C256 141 228 187 202 168',none,'#d6e4ea',5):'')+
    row(2,i=>g(r(-13,-45,26,79,alloy,edge,2,8)+row(4,j=>dot(0,j*18-33,6,'#f6f5f2',edge,1.8)),i?228:56,i?78:120,i?1:.39,i?2:-17));
  const partial=()=>p('M43 102Q57 93 74 105L86 138L51 148ZM201 24Q258 1 257 50L245 133L200 131Z',rosa,'#c7857b',2)+framework()+[2,8,9,10].map(i=>occ(...coords[i],cer)).join('');
  const tray=(impression=false,custom=false)=>r(119,185,42,57,alloy,edge,2.8,10)+
    p(archPath,custom?cer:alloy,ink,3)+p('M52 42C27 153 85 188 140 188S253 153 228 42',none,impression?mint:'#7893a0',impression?55:35)+
    (impression?p('M52 42C27 153 85 188 140 188S253 153 228 42',none,'#138d87',13)+p('M52 42C27 153 85 188 140 188S253 153 228 42',none,'#82e1d5',6):
      coords.map(([x,y])=>dot(x,y,6,white,'#587685',2)).join(''));
  const toothTray=()=>tray(true)+row(coords.length,i=>{const [x,y,a]=coords[i];return g(r(-16,-14,32,28,'#2fa99d','#10766b',2,9)+p('M-8 -7L0 0L9 -7M0 0V8',none,lime,3),x,y,.93,a)});
  const baseShape='M23 17Q33 -16 61 -6Q91 2 116 -7Q145 -15 169 -5Q208 -1 229 -9Q260 -12 261 27Q241 70 143 62Q33 68 23 17Z';
  const teethStrip=(color=enamel)=>row(7,i=>g(incisor(0,0,.55,color),32+i*36,22-Math.abs(3-i)*3,1,i*2.7-8));
  const plate=(style='teeth',y=32,flip=false,f='full')=>{
    const clr=style==='model'?'#ead1a2':style==='wax'||style==='rim'?wax:rosa;
    return g(p(baseShape,clr,'#b47172',2.7)+p('M38 14Q47 -2 65 9M162 8Q203 15 226 5',none,'#fff1e0',4)+
      (style==='rim'?r(28,30,224,47,wax,'#ba5b67',2.8,9)+l(140,32,140,76,ink,3)+l(71,40,71,76,ink,2)+l(209,40,209,76,ink,2):
      style==='model'||style==='base'?'':teethStrip(style==='wax'?ivory:enamel))+
      (f==='overdenture'?hole(77,15,.75)+hole(203,15,.75):f==='archFixed'?row(4,i=>hole(42+65*i,12,.7)):f==='partial'?p('M27 49Q12 89 60 68M253 49Q268 89 220 68',none,edge,7):''),0,y,1,0,flip?-1:1);
  };
  const biteRims=(f='full',sep=0,style='rim')=>plate(style,44-sep,false)+plate(style,205+sep,true,f);
  const impressionOn=()=>p('M14 75Q37 21 87 57T161 63T270 59V132H14Z',rosa,'#bd6d72',3)+p('M17 118Q81 133 148 127T260 118L260 169H17Z',mint,teal,3)+r(13,158,254,23,alloy,edge,3)+r(116,181,48,55,alloy,edge,2.6);
  const claspSide=(up=0)=>rowTeeth()+g(r(83,111,121,33,rosa,'#ba696b',2,12)+crown(140,115,.82,cer)+p('M96 114Q59 96 29 110Q47 136 89 122L193 122Q240 136 252 108',none,ink,10)+p('M96 114Q59 96 29 110Q47 136 89 122L193 122Q240 136 252 108',none,'#d4e4ef',6),0,-up);
  const caliper=(x,y,s=1,a=0)=>g(r(-85,-21,170,23,alloy,ink,2.3,3)+r(-73,-23,18,59,alloy,edge,2.5)+r(55,-23,18,59,alloy,edge,2.5)+row(11,i=>l(-49+i*10,-18,-49+i*10,i%3===0?-3:-9,ink,2)),x,y,s,a);
  const shade=(x=169,y=65,s=1)=>g(row(3,i=>g(r(-12,-106,24,115,alloy,edge,2)+incisor(0,-128,.76,[white,'#fff5dd','#edd5a5'][i]),0,128,1,(i-1)*29))+dot(0,126,6,ink),x,y,s);
  const tablet=(drawing)=>r(10,14,260,198,ink,ink,2,13)+r(18,23,244,178,'#eff8fa',white,2,6)+g(drawing,39,24,.72)+r(105,212,70,17,alloy,ink,2,2)+l(74,231,206,231,ink,8);
  const film=(drawing)=>r(9,15,262,216,'#365468','#264351',3,20)+g(drawing,18,14,.88);
  const lens=(x=138,y=101,s=1)=>g(l(35,36,80,82,ink,24)+l(42,43,80,82,teal,17)+dot(0,0,56,'#cff4f644',ink,6)+dot(0,0,51,none,white,3)+p('M-37 -12Q-30 -34 -14 -35',none,white,7),x,y,s);
  const calendar=(x=140,y=116,s=1)=>g(r(-76,-79,152,155,white,ink,4,14)+r(-75,-78,150,43,mint,ink,2,10)+l(-49,-89,-49,-66,ink,9)+l(49,-89,49,-66,ink,9)+row(12,i=>r(-56+(i%4)*31,-16+Math.floor(i/4)*28,17,16,i===6?amber:'#c6e5e4',none,0,4))+tick(59,57,1.28),x,y,s);
  const clock=(x=140,y=120,s=1)=>g(dot(0,0,78,white,teal,8)+row(12,i=>g(l(0,-67,0,-53,ink,4),0,0,1,i*30))+p('M0 -38V0L32 15',none,ink,8)+dot(0,0,7,amber),x,y,s);
  const note=(x=140,y=125,s=1)=>g(r(-72,-92,144,183,cer,ink,4,14)+r(-60,-81,120,158,white,edge,2)+r(-32,-101,64,33,alloy,ink,3,8)+row(3,i=>g(r(-46,-7,17,17,white,teal,3,3)+p('M-45 -2L-37 7L-24 -11',none,teal,4)+l(-8,0,42,0,edge,5),0,-40+i*44)),x,y,s);
  const pills=(x=141,y=120,s=1)=>g(r(-41,-55,82,131,white,edge,3,14)+r(-46,-78,92,34,alloy,ink,3)+r(-41,-27,82,67,mint,teal,3,3)+p('M-20 5H20M0 -15V25',none,white,13)+g(r(-40,-14,80,28,white,edge,3,14)+p('M0 -14H-25A14 14 0 0 0 -25 14H0Z',red,red,2),42,62,1,-28),x,y,s);


  // Tool origins are their working tips, so the head stays at the illustrated contact.
  const grip=p('M-10 -49L-14 -99Q-16 -113 0 -115Q16 -113 14 -99L10 -49Z',alloy,ink,2.8)+row(4,i=>l(-10,-57-7*i,10,-57-7*i,edge,2));
  const probe=(x,y,a=40,s=1)=>g(p('M0 0L-12 -19L0 -49',none,ink,4)+grip,x,y,s,a);
  const mirror=(x,y,a=40,s=1)=>g(l(0,-26,0,-53,ink,7)+grip+dot(0,0,28,alloy,edge,3)+dot(0,0,22,'#c9edf7',ink,2)+p('M-15 0L1 -15M-12 12L12 -12',none,white,5),x,y,s,a);
  const drill=(x,y,a=20,mode='cut',s=1)=>g(
    p('M-18 -72L-17 -99L30 -117Q46 -111 43 -93L13 -75Z',alloy,ink,2.8)+
    r(-16,-90,32,34,alloy,ink,2.6,8)+r(-7,-57,14,16,alloy,ink,2,2)+l(0,-43,0,-12,edge,6)+
    (mode==='polish'?p('M-7 -23H7L18 -3Q0 5 -18 -3Z',mint,teal,2.6):
      mode==='bone'?p('M-9 -43H9V-8L0 0L-9 -8Z',alloy,ink,2.7)+row(4,i=>l(-8,-7-i*8,8,-15-i*8,ink,2.3)):
      r(-5,-26,10,26,alloy,ink,2.4,5)),x,y,s,a);
  const syringe=(x,y,a=49,s=1)=>g(p('M0 0V-35',none,edge,3)+r(-6,-46,12,14,alloy,ink,2,3)+
    r(-12,-119,24,75,cer,ink,3,4)+r(-10,-85,20,38,lime,none,1,3)+row(6,i=>l(-10,-58-9*i,-3,-58-9*i,ink,1.7))+
    l(-22,-119,22,-119,ink,5)+r(-6,-146,12,27,alloy,ink,2.2,1)+l(-18,-146,18,-146,ink,7),x,y,s,a);
  const scan=(x=140,y=72,a=12,s=1)=>g(fade(p('M-28 -35L-36 -1L33 -1L28 -35Z','#66defb',sky,2),.65)+
    p('M-35 -36V-58Q-26 -69 -3 -69H38L63 -86H123Q140 -67 125 -41L60 -44L36 -34Z',cer,ink,3)+l(-21,-35,19,-35,teal,8)+dot(75,-67,6,teal),x,y,s,a);
  const brush=(x,y,a=40,s=1,c=teal)=>g(l(0,-7,0,-108,c,7)+l(0,-51,0,-112,c,13)+
    r(-5,-29,10,16,alloy,edge,1.8,2)+o(0,-6,7,8,amber,'#c17420',1.8),x,y,s,a);
  const lamp=(x,y,a=36,s=1)=>g(fade(p('M-11 -37L-33 0H33L11 -37Z','#53a4ff','#458ed8',1),.65)+
    p('M0 -44V-58L24 -82',none,ink,16)+p('M0 -44V-58L24 -82',none,'#94b8c9',7)+
    r(-16,-43,32,9,sky,ink,2.6)+o(4,-64,36,11,'#ffa335','#c5731d',3)+r(6,-126,40,49,white,ink,3,13)+dot(26,-103,7,teal),x,y,s,a);
  const torque=(x,y,s=1,a=0)=>g(r(-6,-63,12,63,alloy,ink,2.4,0)+r(-18,-104,36,54,alloy,ink,3)+
    row(6,i=>l(-14,-59-i*7,14,-59-i*7,edge,2))+r(-18,-115,106,19,alloy,ink,3),x,y,s,a);
  const tweezer=(x,y,a=27,s=1)=>g(p('M-12 0Q-24 -93 0 -126Q23 -94 12 0',none,ink,6)+p('M-12 -8Q-18 -96 0 -119Q18 -96 12 -8',none,'#b3ccdc',3.6),x,y,s,a);
  const cutter=(x,y,a=36,s=1)=>g(p('M0 0Q-19 -24 -8 -61H4Z','#e0edf0',ink,2.5)+grip,x,y,s,a);
  const pressure=(x,y,a=10,s=1)=>g(p('M-12 0V-32Q-12 -50 0 -55V-90',none,ink,6)+r(-18,-6,33,7,alloy,edge,2.4,2)+grip,x,y,s,a);
  const toothbrush=(x,y,a=-17,s=1)=>g(r(-33,-31,174,15,mint,teal,2,7)+r(-39,-40,83,23,mint,ink,2.3,8)+
    row(8,i=>r(-34+i*9,-17,8,20,i%3?white:cer,sky,1.3,2)),x,y,s,a);
  const interbrush=(x,y,a=0,s=1)=>g(l(-32,0,71,0,ink,4)+row(18,i=>l(-26+i*4,-8-i*.28,-25+i*4,8+i*.28,teal,3.3))+r(56,-11,85,22,mint,ink,2,7),x,y,s,a);
  const bluePaper=(y=104)=>g(r(18,-6,211,13,'#567dc8','#2f5189',2,3)+p('M199 -7H255L269 -31M199 7H255L269 29',none,edge,7),0,y);
  const floss=(x=96,y=132,a=-9,s=1)=>g(p('M-52 -76 Q0 -45 0 0 Q8 -71 41 -107',none,ink,7)+p('M-52 -76 Q0 -45 0 0 Q8 -71 41 -107',none,white,3.5),x,y,s,a);
  const clipFloss=()=>p('M13 61C20 176 119 151 138 133C151 114 151 68 193 29',none,teal,5)+
    p('M11 63C18 179 116 155 139 134',none,white,2);
  const rubber=(inner)=>r(10,8,260,224,'#57c5c3',teal,3,15)+row(5,i=>l(31+i*54,11,33+i*54,21,white,4))+
    o(140,122,128,86,'#24989e',dark,3)+inner;
  const swab=(x,y,s=1,a=45)=>g(l(0,-6,0,-121,'#97764c',7)+o(0,-11,14,21,'#fef5df','#bc9066',2.3)+o(0,-6,12,10,'#ecb35c',none),x,y,s,a);
  const splash=(x,y,s=1)=>g(p('M0 0Q-10 -18 -26 -18M-7 7L-24 11M8 -9L11 -23',none,sky,4)+dot(-30,-24,4,sky)+dot(13,-33,3,sky),x,y,s);
  const gauze=(x=140,y=86,s=1)=>g(r(-62,-28,124,56,white,edge,3,8)+row(12,i=>l(-55+i*10,-24,-55+i*10,24,'#bbe0e1',2))+row(5,i=>l(-56,-20+i*10,56,-20+i*10,'#b9d8db',2)),x,y,s,-4);
  const stitches=(n=3,x=140,y=132)=>g(l(-44,0,44,0,'#a3434d',4)+row(n,i=>g(p('M-6 -8Q-11 5 5 11M6 -9L-6 11M-7 -4L-13 -16M-7 -4L-18 -7',none,ink,3.4)+dot(-7,-4,4,ink),i*26-(n-1)*13,0)),x,y);
  const scissors=(x,y,a=28)=>g(p('M-15 4L8 -51L28 -88M15 4L-8 -51L-28 -88',none,ink,7)+dot(0,-32,6,alloy,edge,2)+[-31,31].map(i=>dot(i,-96,15,none,edge,7)).join(''),x,y,1,a);
  const camera=()=>r(56,49,81,32,ink,ink,3)+r(19,70,236,143,edge,ink,4,15)+r(28,92,218,108,ink,none,1)+dot(137,139,64,alloy,ink,3)+dot(137,139,54,'#2b586a',white,3)+dot(137,139,39,'#346f7c',ink,5)+dot(116,126,12,white)+r(202,78,32,14,white,none,1)+flash(209,60,1.2);
  const talk=(x=220,y=60,s=1)=>g(p('M-41 -28H41Q51 -28 51 -16V16Q51 28 38 28H-12L-34 44V28H-40Q-51 28 -51 16V-16Q-51 -28 -41 -28Z',white,teal,3)+row(3,i=>dot(-22+i*22,0,5,teal)),x,y,s);
  const soup=()=>p('M26 126Q36 218 140 218T254 126Z',cer,ink,3)+o(140,126,114,30,'#ffcf83',ink,3)+row(8,i=>o(60+(i%4)*44,117+Math.floor(i/4)*16,9,5,i%3===0?teal:white,none))+g(l(0,0,86,-64,ink,12)+o(0,0,29,12,alloy,ink,3),158,107)+p('M81 82Q66 69 82 56T82 25M110 80Q94 65 109 49T109 19',none,'#7fb6b8',6);
  const profile=(open=0)=>p('M51 8Q125 0 166 26L180 77L205 103Q207 112 180 112L181 128L193 140L179 147L192 157L178 168Q204 207 160 218H88L52 200Z','#ffdcc0','#ae775f',3)+p('M129 72Q144 81 151 70M113 199Q136 206 159 200',none,'#a36d55',3)+p('M136 146Q166 130 192 140L179 147L191 156Q164 160 136 146Z',rosa,'#ac5b56',2)+
    (open?g(r(-28,-14,56,28,wax,'#c25c66',2,6)+l(-27,0,27,0,ink,2),140,147,1,open):'');
  const plaster=(y=142)=>r(24,y,230,44,'#ffe8bc','#ac8761',2.5,6)+p('M34 '+y+'q0 -65 28 -45t60 3t60 4q39 -40 62 38Z',ivory,'#ac8761',3);
  const mill=(inner)=>r(11,22,258,200,alloy,edge,3,17)+r(28,41,187,158,white,ink,3,13)+row(3,i=>dot(242,65+32*i,8,[teal,amber,white][i],ink,2))+g(inner,122,159,.85)+drill(127,97,0,'cut',.57)+splash(124,99,.64)+r(46,176,150,14,alloy,edge,2);


  const under=(scene,s=.8,dx=0,dy=0)=>g(scene,140*(1-s)+dx,122*(1-s)+dy,s);
  const heads=(scene,y=100)=>g(scene,0,y,1,0,-1);
  const occlude=(f,paper=false,low=0)=>{
    let upper=row(3,i=>g(crown(53+i*87,0,.9),0,12,1,0,-1));
    const target=f==='bridge'?bridge(153):f==='archFixed'?series(f,155):f==='partial'?series(f,155,ivory):f==='full'||f==='overdenture'?series(f,155,ivory):
      neighbors()+crown(140,136,1,['implant','crown','adhesive'].includes(f)?cer:enamel)+(f==='inlay'?overlay(140,95,1,true):f==='filling'?overlay(140,95):'');
    const lineY=f==='bridge'?77:['full','overdenture','archFixed','partial'].includes(f)?94:58;
    return g(upper,0,19)+g((f==='implant'?implantCrown():f==='archFixed'?hardware(f,'posts'):'')+target,0,113-lineY+low,1,0,.94)+(paper?bluePaper(108):'');
  };
  const contactDots=(frontTeeth=false)=>frontTeeth?spot(139,182,13)+spot(226,161,8):spot(125,70)+spot(204,79,10);
  const patientNote=(f)=>f==='implant'?rowGap():f==='overdenture'?arch('bare')+button(100,178)+button(180,178):arch('bare')+row(4,i=>hole(...coords[[1,4,6,9][i]].slice(0,2),1.15));
  const ledger=(target)=>note(90,122,1)+under(target,.43,64,36)+tick(229,59,.83);
  const radiograph=(f)=>{
    const toothImage=p(molar,'#dfecf4','#b5cdda',3)+p(roots,'#d4e1df','#b5cdda',3);
    return film(fade(p(bone,'#7c9ba9',none)+p(bone,'url(#bone)',none),.46)+
      (f==='implant'?g(toothImage,53,130,.91)+g(toothImage,227,130,.91):p('M12 135Q118 97 265 134',none,'#d6e9ef',8))+
      p('M15 211Q102 186 259 219',none,'#ffc471',7)+dim(f==='archFixed'?205:135,f==='implant'?127:119,f==='archFixed'?205:135,190,'#84fff0'));
  };
  const recordBite=lower=>g(lower,26,58,.81)+heads(row(3,i=>crown(59+81*i,0,.88)),14)+r(22,85,236,20,mint,teal,2.4);
  const closeBite=(f)=>['veneer','composite','adhesive'].includes(f)?
    under(front(f==='composite'?'chip':'blue'),.86)+bluePaper(186):under(occlude(f,true),.89);
  const singleBefore=(f)=>f==='crown'?broken('#875442',8):f==='inlay'?cavity():f==='filling'?broken('#a66745'):f==='bridge'?healedBridge(26):f==='partial'?arch('partial'):f==='adhesive'?front('gap'):f==='veneer'?front('dark'):chipped();
  const after=(f)=>f==='crown'?capFit():f==='implant'?rowTeeth(implantCrown()):f==='inlay'?cavity(mint,true):f==='filling'?cavity(mint):f==='bridge'?healedBridge():f==='adhesive'?wingIn():f==='partial'?claspSide():f==='veneer'?front()+shell():f==='composite'?chipped()+enamelChunk(158,165,.84):f==='full'?biteRims(f,6,'teeth'):archMouth(f);
  const gumsOnly=(f)=>f==='implant'?rowGap():bed();
  const neg=(f)=>f==='bridge'?bed()+neighbors(true):f==='crown'?bed()+stump()+neighbors():f==='inlay'?cavity(white,true):front();
  const rimUnit=(f,y)=>plate('rim',y,true,f);
  const fittedUnit=(f,y)=>plate('teeth',y,true,f);
  const modelBase=f=>f==='partial'?partial():f==='overdenture'?arch('bare')+button(100,178)+button(180,178):f==='archFixed'?arch('bare')+row(4,i=>peg([48,113,169,234][i],[100,189,189,100][i],.68)):plate('teeth',80);
  const artScene=(id,f)=>{
    const one=f==='implant',fixed=f==='archFixed',over=f==='overdenture',local=f==='partial',glue=f==='adhesive',comp=f==='composite',facing=f==='veneer',onlay=f==='inlay',post=f==='crown';
    const jaws=()=>gumsOnly(f),targets=()=>patientNote(f);
    const x=one?140:fixed?106:76;
    const planned=()=>one?rowTeeth(implantCrown()):archMouth(f);
    const view=(a)=>one?a:g(a,0,0,.77)+under(targets(),.36,85,65);
    const current=(surface='heal')=>jaws()+(one?settled(surface!=='cover'):hardware(f,surface));
    const healed=()=>current('heal');
    const restored=()=>after(f);
    const inspect=()=>singleBefore(f);
    const faceFront=facing||comp||glue;
    const toothSet=()=>f==='bridge'?rowGap():post||onlay||f==='filling'?broken('#885932',post?14:onlay?4:0):inspect();
    const jig=()=>plate('rim',41)+rimUnit(f,211);
    const baseBite=()=>plate('wax',32)+plate('wax',210,true,f);
    const meal=()=>modelBase(f);
    const planGum=()=>arch('bare')+positions(f).map((_,i)=>{let pt=coords[(over?[4,6]:[1,4,6,9])[i]];return dot(pt[0],pt[1],12,white,teal,4)+dot(pt[0],pt[1],4,teal)}).join('');
    const D=(a,A,b,B,caption,link='next')=>({a,A,b,B,caption,link});
    switch(id){
      case 1:return {photo:'consult.webp',caption:'指出缺牙位置，说说最影响吃饭或说话的地方。'};
      case 2:return D(pills(84,141,.84)+note(197,105,.86),'带上用药清单',ledger(targets())+pills(42,182,.49),'核对病史和药物','把常用药和过敏史一起告诉医生，别自行停药。');
      case 3:return D(rowGap()+probe(95,134,-32)+mirror(184,98,38,.88),'看牙龈和邻牙',rowGap()+heads(crown(140,0,.92),11)+dim(144,91,144,131),'量上下空间','缺口两侧和对面的牙，都会影响新牙的位置。');
      case 4:return D(tablet(targets()),'确定缺牙区',radiograph(f),'测可用骨高度','片中标出骨边界和需避开的结构。橙线示意下颌神经管。');
      case 5:return D(rowGap()+fade(crown(140,134,1,cer),.72)+dash('M140 29V221'),'先定牙冠位置',tablet(planned()+dash('M140 28V230',dark,4)),'再定植入方向','从未来牙冠的位置向下看，规划人工牙根的方向。');
      case 6:return D(view(jaws()+spot(105,139,22)+probe(112,137,-24)+mark(105,139,25)),'先查炎症',view(bed()+p('M86 150Q137 110 194 150L186 175Q135 163 94 175Z','#fff2c5','#bd885c',2)+row(14,i=>dot(105+(i%7)*11,145+Math.floor(i/7)*12,5,white,'#b68a64',1.5))+arr(140,47,140,117)),'骨量不足再评估','先处理炎症。图右为可能需要的局部补骨，并非人人要做。');
      case 7:return D(under(one?rowGap()+mark(140,122,34):planGum(),.87)+tick(229,43,.89),'核对手术区域',r(9,14,262,214,mint,teal,3,18)+o(140,122,112,71,'#ffe0c5',white,5)+mouth('empty',140,115,.77)+swab(184,119,.94,33),'消毒并铺巾','确认手术范围后，医生清洁口周并隔开手术区。');
      case 8:return D(jaws()+mark(x-22,139,20)+syringe(x-18,141,44),'在局部打麻药',jaws()+fade(o(x,131,45,21,'#5bccc2',teal,3),.7)+probe(x+8,135,20)+tick(227,49),'确认麻醉效果','麻木后医生会先测试感觉。仍有锐痛就举手示意。');
      case 9:return D(view(jaws()+dash('M109 136H172',red,4)+cutter(148,136,24)),'沿计划处打开',view(rowTeeth('',one,true)+arr(128,103,88,95)+arr(153,103,193,95)+mark(140,150,24)),'轻轻分开牙龈','图示常规翻瓣，让医生看清牙龈下方的骨面。');
      case 10:return D(view(rowTeeth('',one,true)+dash('M140 91V216')+drill(140,155,0,'bone',1.13)),'先定位和导向',view(rowTeeth('',one,true)+socket(140,150,.91)+drill(140,193,0,'bone',1.38)+splash(136,143)+p('M206 76L156 132',none,sky,6)),'逐步成形并冲洗','钻针沿计划方向工作，蓝色水流帮助冲洗降温。');
      case 11:return D(view(rowTeeth('',one,true)+socket(140,153,.9)+screw(140,33,.88)+arr(140,106,140,132)),'对准预备好的窝',jaws()+(one?screw(140,152,.92):hardware(f))+torque(x,147,.88)+p('M'+(x-54)+' 66q25 -25 53 -5',none,teal,6)+flash(x+7,61,.68),'放入并检查稳定','有螺纹的部分留在骨内，医生检查刚放入时的稳定性。');
      case 12:return D(healed()+mark(x,121,29),'愈合帽露出口内',current('cover')+stitches(3,x,132),'小盖埋在牙龈下','两种常见的愈合方式。是否需要再次打开牙龈取决于选哪一种。','or');
      case 13:return D(current('cover')+stitches(3,x)+gauze(x,109,.71)+arr(x,32,x,75),'按医嘱保护伤口',under(soup(),.78,-31,10)+note(210,74,.58),'按医嘱饮食护理','保护手术区，按医嘱清洁和进食，出血不止应及时急诊。');
      case 14:return D(current('cover')+stitches(3,x)+mirror(x+7,105,37,.76),'查看切口',current('cover')+stitches(2,x)+scissors(x+11,131,33),'需拆线时取出','医生检查愈合和有无受压，再按缝线类型处理。');
      case 15:return D(jaws()+fade(o(x,186,28,40,'#fdf7e4',none),.9)+(one?screw(x,151,.9):hardware(f))+clock(219,52,.54),'骨组织在愈合',current('cover')+row(5,i=>g(dot(-26,0,4,teal)+dot(26,0,4,teal),x,157+i*13))+arr(x-55,186,x-34,186)+arr(x+55,186,x+34,186),'逐渐形成骨结合','观察螺纹周围。骨与种植体的结合需要时间。');
      case 16:return D(current('cover')+probe(x,137,35)+mirror(x-12,98,-24,.68),'看牙龈和稳定性',film((one?screw(140,91,1.3):hardware(f,'screw',91))+p('M15 90Q150 77 265 90V201H15Z','url(#bone)',none)+lens(133,124,1.13)),'按需拍片复核','结合口内检查与影像，确认是否可以进入修复阶段。');
      case 17:return D(current('cover')+mark(x,142,19)+cutter(x,129,21,.83),'显露埋藏接口',healed()+arr(x,34,x,91)+mark(x,120,23),'换上愈合基台','埋入式愈合后，医生让小柱穿出牙龈，引导牙龈成形。');
      case 18:return D(healed()+arr(113,66,113,103)+arr(167,66,167,103),'先看牙龈开口',rowTeeth(implantCrown(132,ivory))+p('M97 129Q107 146 119 141M161 141Q174 146 182 129',none,teal,5),'用临时牙引导','临时牙的轮廓会影响牙龈怎样围住将来的牙冠。');
      case 19:return D(rowTeeth(screw(140,150,.95)+peg(140,150))+mark(140,132,19),'接上定位杆',rowTeeth(screw(140,150,.95)+peg(140,150))+scan(140,72,-5,.79),'口扫记录接口','扫描杆把牙龈内的接口方向传给电脑，也可采用托盘印模。');
      case 20:return D(recordBite(healed()),'记录上下牙位置',under(rowGap(),.82,-24,-24)+shade(165,60,.91),'对照邻牙选色','自然合牙确定新牙高度，再看周围牙齿的颜色。','and');
      case 21:return D(screw(140,135,1.17)+abutment(140,133,1.65)+mark(140,131,25),'基台连接牙根',mill(cap(0,0,1.06)),'按模型做牙冠','先设计中间的连接件，再按邻牙和咬合形态加工牙冠。');
      case 22:return D(rowTeeth(implantCrown(84))+arr(190,49,190,96),'把冠试放到位',planned()+floss(95,133)+mark(183,91,19),'查接口和牙缝','试戴时先确认戴到底，再用牙线检查两侧的松紧。');
      case 23:return D(closeBite(f),'轻咬留下印记',planned()+contactDots()+arr(79,32,199,32),'左右滑动再核对','看有色印记的位置，找出先接触或妨碍滑动的地方。');
      case 24:return D(planned()+hole(140,69,.67)+torque(140,67,.54),'螺丝固定后封孔',planned()+spot(169,132,9)+probe(170,132,39)+mark(170,132,17),'粘接后清边缘','两种固定方法。医生会按连接方式处理，再复查咬合。','or');
      case 25:return D(planned()+toothbrush(139,124,-30,.85),'刷净牙龈边缘',planned()+interbrush(178,124,-25,.71)+mark(181,123,17),'再清洁牙缝','选适合牙缝的工具，沿牙冠两侧清洁到靠近牙龈的位置。');
      case 26:return D(restored()+probe(one?174:96,136,28)+mirror(121,76,-40,.72),'查牙龈和连接',calendar(102,105,.87)+under(restored(),.5,63,51),'记录变化并复诊','复诊时检查种植牙周围、连接件和咬合，安排后续维护。');


      // Conventional and resin-bonded bridges.
      case 27:return D(rowGap()+dim(95,84,185,84),'量两牙间的缺口',rowGap()+mirror(142,105,38)+p('M100 134Q142 148 180 133',none,teal,5),'看下方牙床形状','缺口宽度和牙床轮廓一起决定中间假牙的形状。','and');
      case 28:return D(rowGap()+probe(87,134,22)+probe(196,134,-20),'分别检查两颗基牙',radiograph('implant')+mark(61,161,38)+mark(216,161,38),'看片评估牙根支持','两端的真牙都要检查，牙根周围的骨也要一起看。');
      case 29:return D(rowGap()+fade(bridge(),.45)+row(2,i=>arr(54+173*i,18,54+173*i,53)),'选支撑牙',tablet(healedBridge()+mark(141,87,45)),'设计桥体跨度','两端借助真牙支撑，中间连着补缺口的假牙。');
      case 30:return D(toothSet()+spot(faceFront?81:50,faceFront?65:137,15)+mark(faceFront?81:50,faceFront?65:137,20),'找到龋坏或炎症',under(toothSet(),.8,-12,13)+probe(faceFront?95:70,faceFront?88:145,25,.84)+tick(217,48),'先处理再复评','先让患牙和周围组织恢复到适合修复的状态。');
      case 31:return D(under(toothSet(),.81,-18,-3)+shade(166,53,.83),'比色片靠近邻牙',g(incisor(0,0,1.24,enamel),85,49)+g(incisor(0,0,1.24,ivory),190,49)+glow(200,63,.9)+tick(135,205,.76),'比较亮度和色调','把色片和天然牙放在相近的位置，再看整体是否协调。');
      case 32:return D(toothSet()+syringe(faceFront?97:91,faceFront?61:139,faceFront?78:41,faceFront?.95:1),'需要时局部麻醉',toothSet()+fade(o(99,faceFront?62:137,53,19,lime,teal,3),.76)+probe(91,faceFront?61:139,faceFront?74:29,.96),'先确认感觉','医生会按牙齿和牙龈的敏感情况决定是否麻醉。');
      case 33:return D(rowGap()+drill(84,84,22,'cut',.8)+dash('M194 131L205 83Q224 74 247 86L254 131',amber,4),'修整两端的牙',bed()+neighbors(true)+[53,227].map(x=>arr(x,17,x,65)).join(''),'找共同戴入方向','两端必须能沿同一个方向就位，连在一起的牙桥才能戴到底。');
      case 34:return D(neg(f)+probe(facing?107:post?111:81,facing?67:133,facing?-64:26)+mark(facing?107:post?111:81,facing?67:133,18),'轻柔移开牙龈',neg(f)+p(facing?'M96 81Q136 37 173 80':post?'M102 128Q139 149 178 127':'M23 128Q53 147 86 126M194 126Q221 147 258 126',none,teal,6)+lens(facing?133:post?135:81,facing?73:129,.85),'露出完整边缘','把被牙龈挡住的交界露出来，才容易清楚记录。');
      case 35:return D(bed()+neighbors(true)+scan(72,84,-4,1)+arr(126,112,200,112),'从一端扫到另一端',tablet(bed()+neighbors(true)+dash('M15 122Q134 175 265 122',teal,5)),'保留整个缺口','记录两端修整后的形状，也要包括中间牙床。');
      case 36:return D(tablet(neg(f)), '记录修整的一侧',facing?under(front(),.89,0,-14)+r(24,167,231,18,mint,teal,2.4)+arr(139,224,139,191):recordBite(neg(f))+dim(257,50,257,154),'记录自然咬合','另一排牙的形状和两排牙合拢的位置也要记下来。');
      case 37:return D(healedBridge(46,true)+arr(141,98,141,127),'戴入临时桥',healedBridge(0,true)+mark(86,130,20)+mark(196,130,20),'两端得到保护','临时桥先护住修整后的两颗真牙，帮助维持间隙。');
      case 38:return D(under(cap(54,159)+crown(139,159,.95,cer)+cap(226,159),.94)+dash('M92 115H103M174 115H188',teal,6),'两端牙冠和中间假牙',bridge(162)+mark(97,119,14)+mark(182,119,14),'连成一座桥','两端是中空的冠，中间的假牙下方没有天然牙根。');
      case 39:return D(healedBridge(32,true)+arr(139,105,139,56),'取下临时桥',healedBridge()+probe(85,134,24)+mark(85,134,17)+mark(193,134,17),'试戴并查两端','两端都要坐稳，不能咬一边时另一边翘起来。');
      case 40:return D(glue?wingIn()+mark(136,61,27):healedBridge()+mark(140,135,28),'看桥体和牙床接触',mouth(glue?'blue':'',140,134,.92)+talk(219,41,.82),'微笑并试着说话','桥体要顺着牙床，试戴时留意压痛、外观和发音。','and');
      case 41:return D(closeBite(f),'合牙咬有色薄纸',restored()+contactDots(faceFront)+arr(66,faceFront?214:30,203,faceFront?214:30),'左右移动查碰点','纸会留下接触印记，医生据此找出咬得过早的地方。');
      case 42:return D(bed()+neighbors(true)+g(bridge(110),0,-8)+p('M28 103Q56 117 78 103M205 103Q226 117 252 103',none,teal,6),'两端放粘固材料',healedBridge()+probe(195,134,31)+spot(195,134,9)+mark(195,134,17),'清掉边缘多余材料','就位后清理牙缝和牙龈边缘，再检查合牙感觉。');
      case 43:return D(glue?wingIn()+g(clipFloss(),0,194,1,0,-1):healedBridge()+clipFloss(),'从侧面引入牙线',restored()+interbrush(145,glue?59:137,-8,.81)+mark(145,glue?59:137,19),'清洁桥体下方','连在一起的假牙，要从侧面清到桥底和旁边的真牙。');
      case 44:return D(healedBridge()+mirror(72,136,-18,.85)+probe(203,130,15),'检查两端真牙',healedBridge()+lens(140,137,1.08)+calendar(231,50,.46),'再查桥底和牙龈','复诊要看牙桥是否稳固，也要检查真牙和桥底卫生。');
      case 45:return D(front('gap')+dim(88,129,183,129),'量前牙缺口',front('gap')+fade(p('M198 86Q258 58 252 147L193 150Z',mint,teal,4),.87)+mirror(177,153,42,.75),'看邻牙背面','从舌侧看，绿色区域示意可供翼板粘接的牙面。');
      case 46:return D(wing(75,54,1.22)+mark(164,119,42),'设计背面的翼板',wingIn()+g(incisor(0,0,.84),223,231,1,0,-1)+mark(219,140,20),'查对面牙会否碰撞','翼板藏在邻牙后方，需要给对面的牙留出活动空间。');
      case 47:return D(front('gap')+glow(222,108,1.35),'条件好可保留原面',front('gap')+drill(215,117,-28,'cut',.92)+dash('M202 93V145H239',amber,5),'必要时少量修整','在有空间的前提下，尽量保留邻牙背面的牙釉质。','or');
      case 48:return D(toothTray(),'取下牙列印模',front('gap')+fade(incisor(135,64,1.12,ivory),.9)+arr(139,232,139,201),'按需用临时牙','记录形状之后，等正式牙桥时可按需要先遮住缺口。');
      case 49:return D(incisor(61,53,1.27,cer)+g(r(0,0,88,75,alloy,edge,3,21),155,85)+arr(142,123,110,123),'假牙和薄翼板',wing(82,53,1.25)+mark(125,120,18),'在背面连起来','从舌侧看，假牙通过后方的翼板连到旁边的真牙。');
      case 50:return D(wingIn(44)+arr(137,101,137,67),'试放牙桥',wingIn()+probe(200,129,15)+mark(214,132,26),'查看翼板边缘','试戴时核对翼板是否贴住，检查咬合时是否会碰撞。');
      case 51:return D(rubber(incisor(120,61,1.1))+brush(129,125,29),'隔湿并处理釉质',wing(77,73,1.12)+brush(160,128,34),'处理翼板内面','两个表面分别清洁处理，随后才用粘接材料连接。','and');
      case 52:return D(wingIn()+arr(218,211,218,152),'粘牢翼板',wingIn()+floss(181,157,-16,.95)+tick(58,205,.73),'核对牙缝和咬合','从背面确认翼板贴合，清掉多余材料，再轻轻合牙。');
      case 53:return D(wingIn(15)+mark(232,101,26)+flash(230,66,.97,red),'松动或翘起',wingIn()+lens(203,110,.93)+probe(200,137,-52),'医生检查粘接处','感觉假牙翘动要尽快就诊，医生会判断能否再粘。');


      // Removable partial denture. Top views show the path of placement and the metalwork.
      case 54:return D(arch('partial')+mark(58,122,23)+mark(227,78,36),'先找缺牙区',arch('partial')+mirror(76,150,-14,.9)+probe(199,151,13),'逐颗看剩下的牙','从上面看牙列，确认缺口两侧和末端可以利用的支撑。');
      case 55:return D(toothTray(),'先取初印模',rowGap()+dash('M93 20V148M184 20V148')+arr(137,32,137,113),'在模型上找方向','把牙齿的倾斜位置转到模型上，寻找假牙进出的方向。');
      case 56:return D(arch('partial')+framework()+mark(56,82,30),'卡环抱住真牙',claspSide()+mark(86,110,20)+mark(193,110,20),'由支托分担压力','卡环帮助固定，支托承力，连接部分把两侧连起来。','and');
      case 57:return D(arch('full')+mark(57,122,24)+under(note(),.36,3,-44),'拔牙前先记录',claspSide(12)+arr(141,17,141,44),'按需当天戴入','即刻义齿要提前制作。拔牙后牙床会变化，还需要调整。');
      case 58:return D(rowGap()+drill(78,74,-24,'cut',.64)+mark(78,74,16),'预留支托的位置',rowGap()+l(94,87,94,117,teal,6)+arr(123,66,123,118),'修出引导面','小凹槽给支托留出空间，旁边的平面帮助假牙进出。','and');
      case 59:return D(arch('partial')+probe(78,156,23)+mark(76,157,19),'复核修整后的牙',toothTray()+mark(218,78,35),'再取工作印模','这次把支托的位置、剩余牙和缺牙区牙床一起记录。');
      case 60:return D(arch('partial',ivory)+dash('M58 80Q69 206 211 149L230 42'),'在模型上画设计',floor()+framework(),'按设计加工支架','支架上有抱住牙齿的卡环，也有连接缺牙区的金属部分。');
      case 61:return D(arch('partial')+framework()+arr(137,54,137,127),'先单独试支架',rowGap()+p('M26 96Q38 122 87 104L193 104Q243 125 255 96',none,edge,9)+p('M34 98Q50 113 82 103L192 103',none,white,3)+probe(81,104,15,.84)+mark(81,104,16),'检查支托和卡环','先让金属支架坐稳，找出压住牙龈或妨碍合牙的位置。');
      case 62:return D(arch('partial')+framework()+mark(225,76,46),'找末端无牙区',arch('partial')+framework()+p('M202 23Q252 13 253 40V119Q220 151 198 118Z',mint,teal,3)+arr(149,62,195,62),'用支架辅助取模','缺口后方没有真牙时，可能要补记这块牙床的承托形态。');
      case 63:return D(under(occlude(f),.9)+r(53,98,170,19,wax,'#b16471',2),'记录余牙怎样咬',under(arch('partial'),.8,-19,0)+shade(163,52,.81),'参照真牙选色','让人工牙和原来留下的牙一起工作，颜色也相协调。','and');
      case 64:return D(arch('partial')+partial()+mark(227,81,33),'试排缺失的牙',mouth('',140,138,.97)+talk(210,42,.92),'试读几个短句','确认外观和咬合，也要感觉舌头能否轻松活动。');
      case 65:return D(local?arch('partial',wax)+partial():plate('wax',90,false,f),'先在蜡上定位置',local?floor()+partial():plate('teeth',88,false,f)+glow(223,50)+glow(72,62,.67),'换成正式基托','保留试牙确认的位置，换成耐用的基托，修整并磨光。');
      case 66:return D(claspSide()+spot(112,142,13)+probe(106,141,-19,.96),'查基托下的压点',closeBite(f),'咬纸核对两侧','先看下面有没有压痛，再看上面是否某一侧先碰到。');
      case 67:return D(claspSide(34)+arr(83,21,83,58)+arr(196,21,196,58),'沿同一方向戴入',claspSide()+arr(83,83,83,26)+arr(196,83,196,26),'从两侧平稳取下','照医生示范用手指就位，不要用上下牙强行咬入。');
      case 68:return D(under(partial(),.83,-13,23)+toothbrush(187,109,-61,.74),'摘下刷洗假牙',arch('partial')+toothbrush(78,106,-15,.91)+mark(54,87,29),'再刷卡环旁的真牙','把假牙拿出口外洗，口内和卡环接触的位置也要刷。');
      case 69:return D(under(soup(),.81,18,19)+under(meal(),.39,-80,-61),'软食切成小块',mouth('',126,139,.92)+talk(217,51,.99),'慢慢吃，练习说话','从容易咀嚼的小块软食开始，再用朗读练习发音。','and');
      case 70:return D(under(local?arch('partial'):meal(),.83)+spot(local?213:144,local?101:over?176:101,15)+mark(local?213:144,local?101:over?176:101,22),'说清哪一处疼',g(local?claspSide():fittedUnit(f,174),6,-5,.96,-4)+arr(55,121,55,60)+arr(222,88,222,147),'复现翘动的方向','请告诉医生是张口时松还是咬下去时翘，别自己磨假牙。');
      case 71:return D(arch('partial')+lens(72,119,.92)+probe(79,92,42,.85),'复查支撑牙',claspSide()+p('M97 141Q126 158 187 142',none,teal,7)+calendar(215,35,.35),'复核基托贴合度','医生检查真牙是否健康，假牙底面与牙床之间是否出现空隙。','and');

      // Full denture. The two impressions, bite blocks and trial teeth are drawn independently.
      case 72:return D(floor()+biteRims('full',12,'teeth'),'带旧假牙来对照',arch('bare')+mirror(100,162,33)+mark(51,68,26),'摘下检查牙床','旧牙的边缘和受压位置有助于找出不稳、疼痛的原因。');
      case 73:return D(arch('bare')+spot(173,179,20)+mark(172,179,27),'先处理破溃或炎症',arch('bare')+tick(174,177,.82)+clock(142,70,.56),'等组织恢复再取模','在同一处看牙床变化。常规取模前先确认组织已稳定。');
      case 74:return D(tray(),'试选合适的托盘',tray(true)+arr(141,99,141,156),'放印模材料取形','软材料装在托盘里，医生在口内取得牙床的大致轮廓。');
      case 75:return D(arch('bare',ivory)+dash('M35 28Q4 208 140 210T246 28'),'在初模型上定范围',tray(false,true)+p('M29 27Q3 215 140 219Q275 215 252 27',none,teal,6),'定制一副托盘','第二副托盘是按你的牙床外形做的，边界也可以逐处调整。');
      case 76:return D(tray(false,true)+p('M28 32Q1 215 140 216Q280 215 252 32',none,amber,11),'在托盘边缘加材料',mouth('rim',140,127,.88)+arr(56,60,19,36)+arr(224,60,261,36)+arr(140,182,140,227),'按提示活动唇颊舌','材料还软时，噘嘴、微笑和伸舌帮助定出假牙边界。');
      case 77:return D(impressionOn()+arr(62,220,62,188)+arr(216,220,216,188),'稳定托盘取终印模',tray(true)+lens(133,164,.91),'查边缘和细节','终印模要记清软组织表面及活动边缘，医生会检查有无遗漏。');
      case 78:return D(floor()+plaster(152)+under(arch('bare',ivory),.47,1,-76),'制作工作模型',rimUnit(f,203)+arr(138,49,138,111),'在底板上加蜡堤','粉色蜡堤先代替缺失的牙，用来寻找上下颌的位置。');
      case 79:return D(profile(1)+arr(93,148,163,148),'用蜡堤托起嘴唇',rimUnit(f,210)+p('M12 126H268',none,teal,5)+dash('M140 45V222',ink,3),'标中线和牙列平面','调节蜡堤的厚度、高度，对照微笑时嘴唇的位置。');
      case 80:return D(profile(1)+dim(232,108,232,216),'看鼻底到下巴距离',under(jig(),.86,-13)+dim(254,66,254,180),'调整合嘴的高度','医生增减上下蜡堤的高度，观察放松、吞咽和发音。');
      case 81:return D(jig()+arr(68,222,147,222)+arr(216,222,166,222),'引导下颌到稳定位置',jig()+l(140,38,140,213,teal,4)+r(65,117,150,11,mint,dark,2,4),'重复后固定记录','轻轻合嘴几次，能回到同一位置后再把关系记录下来。');
      case 82:return D(under(jig(),.82)+r(61,115,158,15,mint,teal,2),'保持合嘴时的位置',r(22,12,235,19,alloy,ink,3)+r(22,207,235,19,alloy,ink,3)+r(21,28,15,180,alloy,ink,3)+dot(29,62,16,alloy,ink,3)+r(65,30,171,33,ivory,edge,2)+r(65,185,171,21,ivory,edge,2)+under(jig(),.72,8),'转到咬合架','咬合架帮助技师在口外模拟上下颌的位置。');
      case 83:return D(under(mouth(),.7,-22,-26)+shade(179,86,.75),'结合嘴唇挑牙色',under(modelBase(f),.65,0,51)+row(3,i=>incisor(62+i*78,20,.61+.10*i,[white,enamel,ivory][i])),'比较大小和外形','选前牙时看笑容，选后牙时还要考虑牙床承受的力量。','and');
      case 84:return D(rimUnit(f,216)+g(incisor(0,0,.53),140,92,1,0,-1)+tweezer(141,52,22,.38)+arr(141,102,141,130),'把人工牙排到蜡上',plate('wax',172,true,f)+glow(213,60),'先排出整列牙','用蜡固定时还可以移动牙齿，方便试戴后调整。');
      case 85:return D(baseBite(),'试戴蜡基托和人工牙',mouth('',129,130,.95)+talk(215,35,.79)+glow(62,48,.69),'照镜子微笑、说话','戴着试排牙看露牙量，读几个熟悉的词，找出不自然的位置。');
      case 86:return D(baseBite()+bluePaper(121),'轻合检查两边',baseBite()+spot(69,119)+spot(212,119)+arr(140,75,140,109),'看接触是否均衡','指出是否只有一侧先碰到，必要时重新排牙或再试一次。');
      case 87:return D(arch('bare')+mark(198,146,24)+spot(198,146,12),'检查底面受压区',plate('teeth',179,true)+p('M22 150Q50 209 138 195T260 150',none,teal,5)+probe(225,175,-16),'调整过长的边缘','说清静止时就疼，还是张口或伸舌时才磨到。');
      case 88:return D(biteRims('full',3,'teeth')+bluePaper(120),'用咬合纸找高点',biteRims('full',3,'teeth')+row(4,i=>spot([47,86,192,231][i],122,10))+arr(85,19,195,19),'调到左右均衡','检查闭口和滑动时两排牙是否接触平稳，避免一边被撬起。');
      case 89:return D(plate('teeth',65)+arr(57,212,57,159)+arr(220,212,220,159),'双侧扶稳再就位',plate('teeth',57)+arr(57,153,57,213)+arr(220,153,220,213),'轻轻解除吸附','图以上颌为例。请在镜子前跟医生练习戴入和取下。');
      case 90:return D(under(arch('bare'),.81,-10,8)+toothbrush(121,150,-45,.8),'取下后清洁牙床',r(23,92,234,130,cer,sky,3,24)+under(plate('teeth',162,true),.8,0,26)+r(19,83,242,22,alloy,edge,3,9)+p('M114 9A41 41 0 1 0 163 64Q109 70 114 9Z','#ffd372','#b08b4e',2),'夜间按医嘱存放','通常睡前摘下，按材料要求清洗和保存。即刻义齿另问首夜安排。');
      case 91:return D(plate('teeth',151,true)+p('M17 196Q100 171 147 190T269 191V228H17Z',rosa,'#b8736e',2)+dim(145,155,145,187),'牙床变化出现缝隙',plate('teeth',151,true)+p('M23 145Q135 171 257 145L261 187Q190 196 60 186L23 184Z',mint,teal,3)+p('M23 184Q145 193 259 186V228H23Z',rosa,'#b8736e',2),'按需在底面加衬','加衬是在假牙朝向牙床的一面补一层材料，重新评估贴合。');


      // Implant-retained removable and fixed full arches.
      case 92:return D(biteRims('full',10,'teeth'),'先看旧义齿支撑',planGum()+mirror(138,156,10,.81),'评估整排牙床','检查牙床和软组织，也要看嘴唇需要多少支撑。');
      case 93:return D(bed()+hardware(f,'button')+arr(76,36,76,96)+arr(204,36,204,96),'独立按扣',bed()+hardware(f)+rail(105)+mark(139,117,23),'连接杆','以两种常见连接为例。选哪种还要看空间和手能否摘戴。','or');
      case 94:return D(tablet(arch('full')),'先模拟排牙',tablet(planGum()),'再规划植入分布','绿色圈表示预计的支撑位置。图中数量仅为举例。');
      case 95:return D(under(fixed?archMouth(f,112,ivory):bed()+hardware(f,'heal')+plate('teeth',129,true,f),.9),'评估过渡牙',jaws()+hardware(f,'heal')+clock(145,54,.52),'也可能先等愈合','临时牙能否使用，取决于稳固程度和伤口情况。','or');
      case 96:return D(healed()+dim(123,111,123,151),'核对牙龈高度',bed()+hardware(f,'button')+mark(77,127,24),'安装匹配的连接件','连接件需要露出合适的高度，给上方假牙留出空间。');
      case 97:return D(bed()+hardware(f,'transfer')+mark(77,110,23),'装上取模部件',tray(true)+hole(93,175,1.11)+hole(187,175,1.11),'同时记录牙床和接口','假牙下面要贴合牙床，里面的配件也要对准接口。');
      case 98:return D(bed()+hardware(f)+rail(53)+arr(75,111,75,139)+arr(203,111,203,139),'试放连接杆',bed()+hardware(f)+rail(101)+probe(122,128,9)+mark(132,127,20),'留出杆下空间','以杆式为例，核对两端能否自然就位，杆下也要能清洁。');
      case 99:return D(bed()+hardware(f)+rail(102)+fade(series(f,76,ivory),.82)+arr(140,68,140,94),'在杆上再排牙',baseBite()+mark(138,120,26),'重新试咬和试说','支架占用一部分空间，所以还要再次检查牙位和舒适度。');
      case 100:return D(bed()+hardware(f,'button')+series(f,70)+[76,204].map(z=>r(z-23,57,46,21,mint,dark,2)+arr(z,82,z,107)).join(''),'假牙内的帽对准按扣',archMouth(f,124)+mark(77,127,23)+mark(204,127,23),'两边扣好再试松紧','示例中的小帽在假牙里面，口中的按扣与它相配。');
      case 101:return D(archMouth(f)+spot(148,137)+probe(154,141,33)+mark(147,139,21),'检查牙床受压',under(archMouth(f),.87)+bluePaper(72)+row(3,i=>g(crown(0,0,.59),66+i*72,17,1,0,-1)),'扣稳后检查咬合','扣稳了也要看假牙会不会压疼、翘动或只咬到一边。');
      case 102:return D(arch('bare')+hole(100,177)+hole(180,177)+toothbrush(161,167,-58,.92),'取下刷洗内侧凹槽',bed()+hardware(f,'button')+toothbrush(80,115,-28,1.14),'再刷口中的按扣','分开洗两部分。练习用手对准扣回，不要靠用力咬合压入。');
      case 103:return D(archMouth(f,137)+mark(48,112,22),'整排连在一起',archMouth(f,137)+l(122,71,122,143,white,5)+l(122,71,122,143,teal,2.3),'也可分段设计','是否连成整体、是否补人工牙龈，都要结合修复空间决定。','or');
      case 104:return D(bed()+hardware(f,'transfer')+dash('M36 64H245M38 84H243',teal,4),'每个接口装定位件',tablet(planGum()+dash('M49 84L105 178L175 178L231 84',teal,4)),'核对彼此的位置','一整排牙需要同时对准多处连接点。数量与位置仅为示意。');
      case 105:return D(bed()+hardware(f,'posts')+r(15,100,250,25,alloy,edge,3)+hole(106,104),'先放稳底板',bed()+hardware(f,'posts')+r(14,94,252,36,wax,'#ae5465',3)+r(17,49,246,49,wax,'#a04c5f',3)+l(140,50,140,98,ink,3),'再用蜡堤记录','这时固定在口里的底板和蜡堤，是用来找咬合位置的。');
      case 106:return D(bed()+hardware(f,'posts')+r(17,86,246,29,alloy,ink,3)+positions(f).map(z=>hole(z,92,.83)).join(''),'试合整排支架',archMouth(f,121,ivory)+lens(155,121,.98),'试戴树脂样牙','不同材料的试戴物不同，都要检查能否自然贴合各接口。','or');
      case 107:return D(mouth('',138,132)+talk(219,39,.78),'试笑容和发音',archMouth(f,114)+interbrush(142,123,0,.82)+mark(142,125,18),'试清洁工具能否通过','正式制作前，试一试能不能从假牙下方清到每个接口。','and');
      case 108:return D(tablet(series(f,168,ivory)+dash('M28 155H254',teal,4)),'按确认的外形设计',series(f,154)+drill(139,97,26,'polish',.83)+glow(69,86),'加工整排牙并抛光','保留确认过的排列，精修人工牙和人工牙龈的轮廓。');
      case 109:return D(bed()+hardware(f,'posts')+swab(167,104,.8,31),'先清洁各个接口',archMouth(f,81)+positions(f).map(z=>arr(z,85,z,108,teal,4)).join(''),'整排对准后试合','先试合每个连接点，检查有没有一端放下另一端翘起的情况。');
      case 110:return D(archMouth(f,125)+torque(106,72,.56)+hole(106,66,.53)+tick(237,34,.82),'螺丝紧固再封孔',archMouth(f)+spot(164,120,12)+probe(166,121,34)+mark(167,123,18),'粘接后清掉溢出物','固定方式按设计选择。以后需要拆卸时由医生处理。','or');
      case 111:return D(archMouth(f,108)+interbrush(113,124,0,1.12)+arr(74,23,199,23),'逐段清洁桥底',planGum()+mark(227,79,22)+interbrush(223,80,170,.89),'检查后方盲区','从一侧到另一侧，逐个清到连接处。注意别漏掉最里面的位置。');


      // Posterior teeth. A transparent cutaway distinguishes pulp, dentine and restorations.
      case 112:return D(toothSet()+mirror(138,73,48,.7)+flash(78,98,.79,red),'找出疼痛区域',film(under(cutTooth('#aa6c46',post?14:onlay?5:0),.96))+mark(139,100,25),'检查牙髓和牙根','结合冷热感觉、叩诊和必要的牙片，判断缺损到了哪一层。');
      case 113:return D(cavity(mint,true)+arr(103,18,108,52),'只覆盖薄弱部分',capFit()+arr(219,49,180,83),'用牙冠包绕四周','对比局部覆盖和全冠。需要保护的范围取决于剩余牙体。','or');
      case 114:return D(broken('#935d40',10)+mark(140,109,22,red),'先看牙髓状态',bed()+cutTooth()+mark(116,204,20)+probe(179,132,20),'再查牙根和牙龈','有牙髓、根尖或牙周问题时，医生先评估能否稳定保留。','and');
      case 115:return D(under(capFit(),.84,0,8)+caliper(140,51,.76),'测量可用空间',crown(76,166,1.23,cer,sky)+crown(202,166,1.23,ivory)+glow(48,62)+glow(230,61),'对比瓷的透光和遮色','选材时一起考虑咬合、材料厚度和牙齿本身的颜色。');
      case 116:return D(toothSet()+drill(142,49,33,'cut',.43),'清理龋坏和旧材料',broken('#f4fbfb',post?14:onlay?5:0)+probe(135,post?92:79,32,.74)+mark(140,post?94:78,20),'检查实际深度','棕色表示待处理的区域。清理后再看剩余牙壁和牙髓的距离。');
      case 117:return D(bed()+root()+p('M119 209L128 145L153 145L161 209',none,'#c67565',7)+p('M107 137L101 98L117 114L149 123L174 102L173 137Z',dentin,'#b98554',3)+mark(138,121,24),'根管治疗后缺损大',bed()+root()+l(161,210,157,176,'#ca7e67',7)+l(118,210,127,145,'#ca7e67',7)+p('M153 182L140 93L154 90L162 181Z',alloy,ink,2.7)+arr(146,28,146,79),'固位不足才考虑桩','桩伸入已经治疗过的牙根内，帮助上方重建的部分固定。','if');
      case 118:return D(bed()+root()+p('M107 137L102 91L126 109L134 122L170 94L173 137Z',dentin,'#9c6731',3)+pressure(136,96,22,.78),'在缺损处补材料',bed()+stump()+p('M112 96Q124 74 158 84L167 101L136 121Z',mint,teal,3)+dash('M101 130L96 83Q96 40 141 55Q183 40 185 85L177 130',sky,3),'先重建支撑核心','绿色是补起的核心，蓝色虚线示意外面将来戴的牙冠。');
      case 119:return D(bed()+tooth()+g(dash(stubShape,teal,4),140,136)+drill(166,88,23,'cut',.8)+splash(178,78,.59),'修整四周和咬合面',bed()+stump()+g(dash(molar,teal,3),140,136)+dim(139,60,139,82),'为牙冠留出厚度','对照原来牙齿的虚线轮廓，可以看到四周和顶部留出的空间。');
      case 120:return D(under(neg(f),.85,0,12)+scan(facing?115:142,facing?78:97,-5,.75),'分角度记录牙面',tablet(neg(f)+mark(facing?138:post?135:146,facing?73:post?123:78,31)),'核实边缘完整','口扫把口内形状记录到电脑。医生也可选择传统印模。');
      case 121:return D(bed()+stump()+cap(140,82,1,ivory)+arr(188,33,188,83),'先套临时冠',capFit(136,ivory)+clock(227,54,.52),'等待正式牙冠','临时冠保护刚修整的基牙。当天做完的病例可能省略这步。');
      case 122:return D(tablet(capFit(92)+dash('M100 137H180')),'按模型设计内外形',mill(cap(0,0,1.12,cer))+glow(227,39,.76),'加工和精修瓷冠','内面要贴住牙齿，外面要有合适的形状和咬合高度。');
      case 123:return D(capFit(96,ivory)+arr(197,98,197,38),'取下临时冠',bed()+stump()+brush(124,91,-31,.8)+mirror(189,103,34,.77),'清理临时材料','清掉内侧残留，重新看看真牙和旁边的牙龈。');
      case 124:return D(capFit()+mark(111,126,16)+probe(107,129,-18,.98),'逐处检查冠边',bed()+neighbors()+stump()+cap(140,136,1.04)+floss(95,132)+mark(183,89,16),'核对两侧的牙缝','先确认冠没有悬空，再检查与两边牙齿接触的松紧。');
      case 125:return D(mouth('blue')+mark(155,113,29),'与邻牙比较长度颜色',mouth('blue',133,140,.87)+talk(211,43,.94),'说几句话试发音','前牙试戴时先看笑容，再说熟悉的句子。有想改的地方先提。','and');
      case 126:return D(g(cap(0,0,1.47),126,87,1,0,-1)+brush(122,121,34),'处理牙冠内面',capFit()+p('M112 124L120 85Q142 76 159 85L169 124',none,teal,4)+arr(140,15,140,49),'按试好的方向固定','清洁并处理接触面后，粘固材料把牙冠与基牙连接起来。');
      case 127:return D(capFit()+spot(174,129,9)+probe(174,129,26)+mark(174,129,17),'清理边缘溢出物',closeBite(f),'再咬纸复查','清除缝隙里多出的材料，再检查固定后有没有变高。');
      case 128:return D(bed()+neighbors()+stump()+cap(140,136,1.02)+floss(96,128,1)+mark(96,97,18),'试牙线能否通过',restored()+toothbrush(149,124,-36,.95),'沿着牙冠边缘刷','真牙和牙冠交界的一圈，以及两边牙缝，都需要清洁。','and');
      case 129:return D(restored()+mirror(169,98,37)+probe(105,126,-28),'复核边缘和牙龈',calendar(89,105,.82)+under(restored(),.52,61,35),'复诊说清哪些不适','告诉医生冷热刺激后会痛多久、咬哪边不舒服。持续痛或肿胀应及时就诊。');
      case 130:return D(cavity()+mark(115,72,17)+mark(167,72,17),'逐个看牙尖',cavity()+dash('M113 62L119 93L110 113',red,5)+arr(93,15,111,51,amber),'找薄弱或有裂纹处','图中橙圈是牙尖，红色虚线示意需要进一步检查的裂纹。');
      case 131:return D(cavity(mint),'嵌体补中间',cavity(mint,true),'高嵌体盖住牙尖','看绿色区域。两种方式保留的原牙范围不同。','or');
      case 132:return D(broken('#f3faf9',11)+mark(140,103,21),'缺损靠近牙髓',broken('#f3faf9',11)+p('M125 88Q141 96 155 88',none,teal,7)+pressure(136,85,33,.72),'按需保护深处','粉红色代表牙髓。医生会先判断怎样保留和保护它。');
      case 133:return D(cavity()+drill(128,98,0,'cut',.89)+splash(149,73,.68),'修顺缺损边界',cavity()+overlay(140,42)+dash('M123 43V97M157 43V97')+arr(140,58,140,85),'留出整块戴入方向','修复体在口外做成一块，需要能够沿一个方向放到底。');
      case 134:return D(cavity()+drill(115,72,-16,'cut',.68)+mark(113,76,17),'修整要保护的牙尖',cavity(mint,true)+arr(85,17,110,51),'让高嵌体跨过牙尖','普通嵌体主要位于中间，高嵌体还会覆盖图示的薄弱牙尖。');
      case 135:return D(under(cavity(),.79,-12,3)+shade(179,51,.91),'比对剩余牙面',cavity(ivory)+lens(138,88,.98),'看颜色的过渡','参考要修的这颗牙和邻牙，一起确定材料颜色。');
      case 136:return D(cavity()+pressure(140,91,13,.78),'放入临时材料',cavity('#fed78e')+clock(220,43,.43),'封住缺口等制作','需要送外加工时，可先临时保护暴露的牙面。');
      case 137:return D(tablet(cavity(mint,true)+dash('M97 85H126V103H156V60',ink,3)),'设计沟窝和覆盖范围',mill(overlay(13,-18,1.73,true)),'切削并精修','图示数字化制作。加工出的嵌体应和缺损形状互相匹配。');
      case 138:return D(cavity()+overlay(140,44)+arr(140,58,140,82),'取掉临时材料试放',cavity(mint)+lens(157,81,.99),'仔细看边缘','放到底后查看有没有缝隙或翘动，试戴时按医生提示合牙。');
      case 139:return D(rubber(occ(138,122,0,enamel,2.9)+r(118,99,41,45,ivory,'#a98264',3,8))+brush(136,102,25,.86),'隔开唾液处理牙面',g(overlay(0,0,2.89,true),164,106,1,0,-1)+brush(151,99,41,.85),'处理嵌体内面','让两个接触面都清洁，再按所选材料准备粘接。','and');
      case 140:return D(cavity(mint)+pressure(140,64,26,.56)+arr(109,16,109,46),'就位后保持稳定',cavity(mint)+lamp(136,73,60,.76),'按材料需要固化','就位时保持稳定，图示用灯光帮助粘接材料固化。');
      case 141:return D(cavity(mint,true)+spot(99,86,8)+probe(97,84,-20,.72),'清除多余粘接材料',cavity(mint,true)+floss(96,131,-10)+tick(216,35,.81),'查看牙缝是否通畅','清除牙缝和边缘的残留，让牙线能顺利通过。');
      case 142:return D(cavity(mint,true)+drill(126,67,38,'polish',.72),'磨光调过的牙面',cavity(mint,true)+glow(149,38,.83)+glow(75,45,.56),'检查表面是否平顺','调过的区域再次抛光，让修复体与真牙的交界更顺滑。');


      // Cosmetic restorations and chairside composite.
      case 143:return D(mouth(comp?'chip':'',135,115,.98)+mark(comp?126:164,comp?131:112,21),'指出想改善的地方',under(camera(),.74,12,9)+under(inspect(),.29,-89,-60),'留下原始记录','先看微笑时的样子，指出在意的缺角、颜色或缝隙。');
      case 144:return D(inspect()+mirror(162,121,43,.96)+probe(73,75,-28,.68),'检查釉质和牙龈',inspect()+g(incisor(0,0,.78),135,239,1,0,-1)+mark(135,173,24),'看上下前牙接触','牙面能否粘牢，以及下牙会不会碰撞修复边缘，都要先看。','and');
      case 145:return D(front('dark')+shade(189,94,.75),'颜色问题先查原因',chipped()+enamelChunk(158,165,.85,mint)+mark(155,179,21),'小缺角可评估树脂','先弄清改变目标，再比较其他保留牙体的方法。','or');
      case 146:return D(mouth()+dash('M140 15V230')+p('M36 91Q140 199 244 91',none,teal,4),'对照中线和笑线',front()+dim(96,213,175,213)+dim(188,65,188,183),'确定长度和宽度','按微笑时唇线的位置，规划前牙要加长还是改变宽度。');
      case 147:return D(under(front('blue'),.87)+p('M91 63Q139 29 183 65V196H91Z','#f7bdb377','#c5817f',3),'先在模型上做轮廓',mouth('blue')+talk(212,45,.85),'转入口内看效果','试着微笑和说话。模拟能预看形状，正式瓷片的颜色还要另试。');
      case 148:return D(front('dark')+mark(136,124,33),'确认原牙底色',g(sideView(27,true),8,0,.95)+row(3,i=>arr(263,96+30*i,193,113+30*i,amber,4)),'权衡遮色和透光','从侧面看，薄瓷片下方的牙色也会影响最终外观。');
      case 149:return D(sideView(0,false)+dash('M153 61Q210 144 185 214',teal,5)+drill(159,118,48,'cut',1.1),'按轮廓修整表面',sideView(36)+arr(218,126,183,126),'给瓷片留出空间','侧面图里，蓝色为瓷片，下面的真牙尽量保留釉质。');
      case 150:return D(front()+shell(135,91,1.13,ivory)+arr(134,86,134,48),'放上临时贴面',front()+shell(135,62,1.13,ivory)+clock(222,58,.55),'先试用牙形','正式瓷片制作期间，临时片可保护牙面、试长度和发音。');
      case 151:return D(tablet(front()+dash('M92 66Q131 38 176 66V188H92Z')),'按每颗牙单独设计',shell(58,60,.98)+shell(140,51,1.17)+shell(226,62,.96)+glow(183,42,.82),'分别做出薄瓷片','每片瓷对应一颗牙，边缘和两侧的接触要逐一匹配。');
      case 152:return D(front()+swab(132,123,.89,37),'清洁原牙表面',front()+shell(135,61,1.17)+tweezer(139,83,7,.6)+mark(177,147,18),'单片和多片试合','先查每一片是否贴住，再看多片一起放时会不会互相挡住。');
      case 153:return D(shell(116,55,1.38)+o(119,124,26,41,'#ffe0a4','#c68d30',2.2)+brush(116,117,50,1.17),'片内放试色糊剂',front()+shell(135,64,1.14,'#fff2d2')+shade(222,109,.61),'放回牙面比色','正式粘接前一起看颜色。试色仅作预览，固化后可能略有差别。');
      case 154:return D(g(shell(0,0,1.48),115,46)+splash(127,110,1.4)+p('M230 42L155 104',none,sky,8),'洗净试色材料',shell(114,46,1.48)+brush(124,136,36,1.24)+glow(191,145,.76),'在口外处理瓷内面','这是瓷片朝向真牙的一面。医生会根据瓷的种类分别处理。');
      case 155:return D(rubber(incisor(64,85,.75)+incisor(138,55,1.18)+incisor(214,85,.75)),'隔开唾液和邻牙',rubber(incisor(140,55,1.24))+brush(143,137,22,1.13),'清洁并处理真牙','隔湿后医生只在准备粘接的牙面上操作。');
      case 156:return D(sideView(44)+arr(211,144,177,144),'从正面对准牙面',sideView()+pressure(175,139,71,.84)+mark(155,85,18),'沿试戴方向放稳','从侧面看，薄片沿着真牙表面贴合，边缘不能翘起。');
      case 157:return D(restored()+o(174,96,9,19,'#ffc46d',amber,2)+lamp(148,136,34,.99),'先让瓷片稳定',restored()+probe(176,98,49,1.04)+mark(175,96,20),'清理挤出的树脂','沿牙龈和牙缝去掉多余材料，同时稳住瓷片。');
      case 158:return D(restored()+lamp(143,136,34,1.05)+splash(128,132,.78),'按要求充分照光',restored()+drill(171,163,45,'polish',1.08)+glow(92,180,.82),'再磨光边缘','待粘接材料固化，医生检查接缝并磨光粗糙处。');
      case 159:return D(restored()+bluePaper(188),'咬住薄纸作标记',sideView()+g(incisor(0,0,.65),167,251,1,0,-1)+arr(72,220,139,220)+mark(169,196,19),'下巴向前滑动','注意前伸时下牙会不会先撞到瓷片切端，调过的部位还要抛光。');
      case 160:return D(restored()+lens(110,96,.88)+probe(170,84,48,.9),'复查颜色和牙龈',restored()+floss(181,169,-3)+tick(65,208,.71),'确认牙线能通过','检查是否有崩角、染色或清洁不到的地方。');
      case 161:return D(broken('#956541')+mark(102,57,22)+mark(173,58,22),'先看两边牙壁',broken(mint)+tick(220,63),'适合时直接填补','绿色为直接充填的树脂。牙尖薄弱时医生还要评估覆盖保护。','if');
      case 162:return D(inspect()+(comp?arr(236,212,159,178):arr(229,20,167,50)),'确定要修补的牙',rubber(comp?g(incisor(0,0,1,enamel,true),140,64):occ(138,122,0,enamel,2.9))+(comp?mark(157,160,19):o(136,120,21,17,'#8c5735',ink,2)),'用隔湿材料隔开','图示用橡皮障隔开唾液，只露出要操作的牙面。');
      case 163:return D(broken('#feeac4',12)+mark(141,100,26,red),'检查牙髓附近',cutTooth(white,10)+p('M124 88Q141 93 155 88',none,teal,8)+lens(137,91,.94),'判断能否继续补牙','深龋离牙髓很近。医生会先判断是否需要保护、观察或另做治疗。');
      case 164:return D(bed()+neighbors()+root()+p('M109 136L99 76L133 115L157 61Q183 52 181 83L171 136Z',enamel,edge,3)+p('M102 131Q87 92 96 50',none,edge,8)+arr(47,35,86,51),'用成形片围出侧壁',bed()+neighbors()+root()+crown()+p('M102 131Q87 92 96 50',none,edge,8)+p('M78 144L96 115L108 144Z',amber,'#a5501b',2)+mark(94,132,22),'小楔子帮助贴紧','牙缝侧缺了一面时，用薄片暂时代替这面牙壁，帮助树脂成形。');
      case 165:return D(comp?chipped()+swab(147,174,.9,29):cavity()+swab(138,95,.8,19),'清洁待粘接区域',comp?chipped()+brush(145,164,42)+p('M119 187L143 163L169 186',none,teal,5):cavity()+p('M125 67L130 98H152L156 68',none,teal,4)+brush(140,97,20,.86),'薄薄涂上粘接材料','医生处理牙面，让后续补上的树脂能与真牙结合。');
      case 166:return D(cavity()+r(125,84,30,16,mint,teal,2)+pressure(141,80,17,.7),'在缺损内分次填入',cavity(mint)+probe(139,70,-36,.72),'恢复表面的沟和尖','树脂在口中塑形，补回侧壁和咬东西用的牙面。');
      case 167:return D(comp?chipped()+enamelChunk(158,165,.84,mint)+lamp(159,182,22,1.11):cavity()+r(126,79,28,22,mint,teal,2)+lamp(138,83,49,.77),'让灯光照到这一层',restored()+glow(comp?142:137,comp?181:51,.91)+tick(220,55,.87),'材料变硬后再检查','光固化树脂可能分几层放入，塑形和照光会重复进行。');
      case 168:return D(cavity(mint)+g(r(-7,-61,14,82,alloy,ink,2),93,91,1,-7)+arr(72,72,69,20),'取出成形片和楔子',cavity(mint)+floss(95,132)+mark(93,114,18),'用牙线检查松紧','去除临时辅助材料，检查牙缝里有没有多出的树脂。');
      case 169:return D(cavity(mint)+drill(141,74,21,'polish',.75)+glow(105,46,.61),'抛光修补表面',cavity(mint)+toothbrush(136,78,-14,.83),'练习清洁修补处','等麻木消退后再咀嚼，刷牙时记得清到修补边缘。','and');
      case 170:return D(chipped()+mark(155,178,26),'看原来的小缺角',chipped()+enamelChunk(158,165,.83,mint)+dash('M93 189H177'),'标出要补回的范围','以小缺角为例。绿色表示加上的树脂，可与覆盖整个正面比较。');
      case 171:return D(chipped()+swab(158,166,.89,30),'先清洁牙面',chipped()+drill(161,174,39,'polish',1.02)+mark(161,174,19),'修顺需要连接的边','局部需要修整时，医生沿缺损边界处理，尽量保留牙釉质。');
      case 172:return D(chipped()+fade(r(142,95,48,116,cer,sky,3,10),.7)+arr(228,201,194,170),'放透明成形片',chipped()+p('M122 187L143 163L168 186Z',mint,teal,2)+l(182,98,182,206,sky,4),'先形成侧面轮廓','成形片帮助隔开邻牙，给以后牙线通过留出位置。');
      case 173:return D(chipped()+enamelChunk(158,165,.73,mint)+pressure(154,174,25),'在缺角处加树脂',front()+enamelChunk(158,165,.78,cer)+dash('M94 190H177',teal,3),'修出自然的切端','一层层恢复长度、弧度和透光，逐步接近旁边牙的外形。');
      case 174:return D(front()+drill(151,189,48,'polish')+dim(98,218,173,218),'修整长度和圆角',mouth('',140,127,.91)+talk(211,36,.76),'微笑，试着读句子','对镜看看两边的长度，再感觉是否挡嘴或碰到舌尖。');
      case 175:return D(front()+drill(160,182,34,'polish',1.12)+glow(107,166,.73),'把交界磨光',front()+g(r(-21,-19,42,38,cer,sky,3)+p('M-11 -5V-11H-4',none,sky,3),143,197,1,19)+stop(143,196,1.4),'避免用前牙咬硬物','抛光后还要保护修补区，不用前牙开包装或咬冰块。','and');

      default:throw Error('Missing clinical diagram for '+f+' '+id);
    }
  };
  const frame=(w,h,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif" stroke-linecap="round" stroke-linejoin="round">${defs}${content}</svg>`;
  const svg=(d,tall=false)=>{
    const center=d.link==='if'?txt(0,8,'按需',dark,21):d.link==='or'?txt(0,10,'或',dark,26):d.link==='and'?txt(0,11,'＋',dark,34):g(arr(-13,0,13,0,teal,7),0,0,1,tall?90:0);
    const panel=(art,label,x,y)=>g(art+txt(140,291,label,'#144f54',Math.min(27,266/label.length)),x,y);
    return tall
      ?frame(336,662,panel(d.a,d.A,28,6)+g(center,168,334)+panel(d.b,d.B,28,352))
      :frame(640,326,panel(d.a,d.A,12,9)+g(center,320,133)+panel(d.b,d.B,348,9));
  };
  return (f,step)=>{
    const d=artScene(step.scene,f);
    // Choose the more diagnostic panel for a small preview of shared actions.
    const preview=[2,55,78,79,80,83,92,94].includes(step.scene)?d.b:d.a;
    const connector={or:'或',and:'，同时',if:'，视情况决定是否继续，',next:'，随后'};
    const alt=d.photo?'患者指出缺牙一侧，医生倾听病史':d.A+connector[d.link]+d.B;
    return d.photo?{caption:d.caption,alt,photo:d.photo}:
      {caption:d.caption,alt,svg:svg(d),thumb:frame(300,260,g(preview,10,9)),portrait:()=>svg(d,true)};
  };
})();
