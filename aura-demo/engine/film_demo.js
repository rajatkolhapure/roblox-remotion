// ORIGINAL DEMO REEL: "Never wake the guy in back." (11.6 s, 5 shots)
// Proves end-to-end reproducibility of the aura-reel engine with custom choreography, mood flips, slow-mo, SFX, and drop-synced Aura Eyes.
import{library}from"./library.js";
import{mood,THREE,V3,mix,cl,ss,eo,io,key,pulse,bl,exp,sin,cos,PI}from"./setup.js";
import{make,w,g,it,hr}from"./captions.js";

export async function build(F){
 const X=await library(F),{N,J,K,E,add,camAt,flare,rg,GB,GF,KB,CB}=X;
 const DUSK=mood(GB,{sun:[-.65,.32,.45],sc:[2.8,1.9,1.15],hor:[.88,.55,.32],zen:[.16,.18,.34],gnd:[.28,.18,.14],bnc:[.22,.14,.10],fog:[.48,.30,.24],fd:.0018,look:{vig:.62,sat:1.14,con:.54,bloom:.52,exp:1.08}});
 const STORM=mood(KB,{sun:[-.45,.50,.65],sc:[3.2,1.35,.95],hor:[.72,.26,.22],zen:[.10,.08,.18],gnd:[.22,.10,.10],fog:[.34,.14,.14],fd:.0022,rim:[1.9,.65,.35],rimD:[.6,.3,-.7],look:{vig:.68,sat:1.18,con:.60,bloom:.58,exp:1.05}});
 const CHILL=mood(CB,{sun:[.35,.60,-.65],sc:[1.45,1.85,2.55],hor:[.28,.44,.62],zen:[.08,.16,.32],gnd:[.14,.20,.28],fog:[.18,.28,.42],fd:.0020,look:{vig:.58,sat:1.06,con:.52,bloom:.48,exp:1.10}});

 // 1. HOOK (0.0 - 2.2 s): Golden dusk, low-angle slow push-in on Cole standing unbothered
 add(0,2.2,{cast:[N],N:36,R:20,skyR:20,mood:DUSK,pose:(s,ts,q)=>{
  X.base(DUSK,"b",N);
  X.crowd(ts,i=>({hy:.22*sin(i*1.9),hx:.06*cos(i*2.4)}),6);
  X.nox(ts,{hx:.14+.03*sin(ts),eye:.22*bl(ts,1.1),bowl:[2.05,1.6,2.5]});
  X.leaf(ts,[0,13,6],[36,26,32],{n:110});
  return{...camAt([0,11.6,0],[mix(.49,.505,q),mix(.52,.49,q)],mix(23.5,18.2,eo(q)),mix(-.12,.04,q),mix(-.05,.01,q),33,.22),focus:V3(0,8,3)};
 }});

 // 2. TROUBLE (2.2 - 4.2 s): Crimson storm mood, angry loud king shouting with wind & shake
 add(2.2,4.2,{cast:[K,N],N:32,R:18,skyR:20,mood:STORM,wind:[-8,2,-28],pose:(s,ts,q)=>{
  X.base(STORM,"b",K);
  const m=key(s,[[0,0],[.2,.9],[.6,.1],[.9,1],[1.65,.85],[1.9,0]]);
  X.kingAt({hp:[0,-.26,.12],tr:[.20+.07*m,.06*sin(ts*3.2),0],h:[.12-.18*m,0,.03*sin(ts*22)*m]},{L:.95,R:.95,sl:.65,wide:.38*m,m,bl:[.02,.12],br:[.02,.12]});
  X.leaf(ts*1.7,[6,17,4],[18,16,18],{n:64,Sz:.85});
  const c=camAt(X.KE(.2,0),[mix(.51,.49,q),mix(.41,.38,q)],mix(18.0,13.8,eo(s/1.1)),mix(.84,.72,q),mix(.10,.17,q),33,.24);
  X.kick(c,ts,.12*m,15);
  return{...c,focus:V3(8,18,6)};
 }});

 // 3. WARNING (4.2 - 6.0 s): Crisp ice-blue calm mood, kind girl warning softly
 add(4.2,6.0,{cast:[J],N:32,R:18,skyR:18,mood:CHILL,pose:(s,ts,q)=>{
  X.base(CHILL,"f",J);
  X.lamp(1);
  const p=io((s-.35)/.45);
  X.girl(ts,{hx:-.08,hy:.12,hz:.09*p,eye:bl(s,.55),mouth:key(s,[[0,0],[.2,.45],[.6,.1],[.9,.5],[1.5,0]]),smile:.08,brow:.18});
  J.arm[1].ik([mix(2.55,3.55,p),mix(.3,4.35,p)+.10*sin(ts*6.5)*p,mix(.55,2.45,p)],{pole:[1,-.6,-.4],f:[mix(-.1,.55,p),mix(-1,.4,p),mix(.1,.75,p)],p:[-1,0,.1]});
  J.arm[1].setHand(p>.5?"open":"relax");
  X.steam(ts);
  X.flakes(ts,[0,12,-10],[18,16,12],{Sz:.09});
  return{...camAt([.65,12.1,-18.4],[mix(.48,.46,q),mix(.43,.415,q)],mix(18.0,15.2,q),PI+.10,.03,34,.22),focus:V3(0,10,-17)};
 }});

 // 4. TINY MOVE, HUGE EFFECT (6.0 - 8.0 s): Drop #1 at 6.70 s
 const HIT=6.7;
 add(6.0,8.0,{cast:[N,K],N:36,R:32,skyR:30,mood:DUSK,look:{bloom:.62,con:.58},wind:[2,0,14],pose:(s,ts,q)=>{
  X.base(DUSK,"b",N,K,...X.ring);
  X.ring.forEach(r=>r.visible=false);
  const u=ts-HIT,f=u>0?1-exp(-u*2.25):0;
  X.tap(ts,ss(.32,.66,s));
  N.expr({eye:.36});
  X.kingAt({hp:[0,-.2-.55*f,0],tr:[.12-.32*ss(0,.2,u),0,0],h:[.2-.32*ss(0,.15,u),0,0]},{L:1,R:1,m:u>0?.75:.1});
  const dir=V3(.817,0,.577),P=X.world(K.torso,[0,2.42,2.02]).addScaledVector(dir,-1.5);
  K.root.position.addScaledVector(dir,102*f);
  X.leaf(ts,[4,13,14],[46,28,38],{n:140});
  if(u>0){
   flare(0,P,mix(28,8,cl(u*4)),1.7*exp(-u*6),[1.8,1.45,.9]);
   for(let i=0;i<3;i++){
    const r=(u-.045*i)/.72;
    if(r>0&&r<1)rg(i,P.toArray(),mix(.5,26,eo(r)),1.35*(1-r),[0,-2.186,0],[1.8,1.45,.88]);
   }
   E.sp.set({Kind:0,T:ts,S:HIT-.01,E:HIT+.05,Once:1,C:P.toArray(),Box:[.45,.45,.45],V:[9,8,7],Vr:[22,20,22],Life:.85,Sz:.085,Str:.045,G:[0,-22,0],Drag:.8,Col:[3.5,2.6,1.3],Col2:[2.4,1.1,.3]});
   X.land(ts,HIT+.02,[K.root.position.x,0,K.root.position.z],1.6);
  }
  const c=X.mixCam(ts,[[6,camAt([4,11,3],[.5,.48],34,-.12,.02,37,.12)],[HIT,camAt([4,11,3],[.5,.48],30.5,-.05,.03,37,.12)],[HIT+.48,camAt([4,11,3],[.42,.56],52,.11,.06,42,.06),"o"],[8,camAt([4,11,3],[.40,.57],55,.15,.06,42,.06)]]);
  X.kick(c,ts,u>0?.88*exp(-u*6):0,14);
  return{...c,focus:V3(5,9,10),flash:.58*pulse(ts,HIT,.035)};
 }});

 // 5. SLOW-MO JUMP & DROP #2 LANDING (8.0 - 11.6 s)
 const slow=[[8.3,1.15],[8.72,1.1],[8.95,.13],[10.35,.13],[10.55,1.1]];
 add(8.0,11.6,{cast:[N],N:34,R:34,skyR:34,sunSize:.07,mood:DUSK,slow,look:{bloom:.55,vig:.70},wind:t=>[1,t<8.4?0:t<8.95?-24:15,3],pose:(s,ts,q)=>{
  X.base(DUSK,"b",N,...X.ring);
  X.ring.forEach(r=>r.visible=false);
  const j=X.jump(N,ts,{a:8.35,T:1.1,h:15.5});
  N.root.rotation.y=PI-.32;
  N.bowl.visible=false;
  N.expr({eye:mix(.28,.64,j.up),slant:.14*j.up});
  const u=ts-j.land,y=N.root.position.y;
  if(ts>8.33)X.land(ts,8.35,[0,0,0],.95);
  if(u>0){
   X.land(ts,j.land,[0,0,0],1.6);
   for(let i=0;i<2;i++){
    const r=(u-.05*i)/.7;
    if(r>0&&r<1)rg(i,[0,.5,0],mix(2,30,eo(r)),1.15*(1-r),[PI/2,0,0],[1.7,1.35,.9]);
   }
  }
  X.leaf(ts,[0,14+y*.6,4],[42,36,36],{n:190,V:[1.5,2,1]});
  const c=camAt([0,10.5+y*.84,0],[mix(.47,.53,q),.47],key(X.rt,[[8,30],[8.8,28],[9.7,22.5],[10.4,20],[11.6,31]]),key(X.rt,[[8,-.28],[10.4,.35],[11.6,.42]]),key(X.rt,[[8,.12],[8.9,.33],[10.4,.42],[10.8,.2],[11.6,.12]]),44,.15,{roll:.06*j.up});
  X.kick(c,ts,u>0?.78*exp(-u*6):0,13);
  return{...c,focus:V3(0,8+y,2),flash:.25*pulse(ts,j.land,.035)};
 }});

 X.S.sort((a,b)=>a.t0-b.t0);
 const overlay=make([
  [0,.95,[g("NEVER WAKE",114)],365,1],
  [1.0,2.15,[w("the guy in back.",82)],398],
  [2.35,3.0,[g("MOVE OUT!",116)]],
  [3.1,4.1,[g("MY TURN!",116)]],
  [4.35,5.9,[it("He’s not awake...")]],
  [7.0,7.9,[hr("Sit down.",128)]]
 ]);
 return{shots:X.S,enter(){},overlay};
}
