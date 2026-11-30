// 🎨 Table themes and card decks — 100 of each.
//  • Themes: 10 from completed sets, 70 to buy (cheap → very expensive), 12 for reaching each VIP table tier,
//    8 for prestige stars. A theme colours the felt, rim, roulette board and wheel, craps and the CHIPS.
//  • Decks: 15 classics/set decks, 65 to buy, 12 VIP, 8 prestige. A deck sets the card faces and backs, the deal
//    animation and the win burst (and the chips if your table theme is the plain Lodge).
// Everything is applied as CSS variables on <body> (css/15-themes.css reads them). Slots keeps its seasonal look.

const hsl=(h,s,l)=>`hsl(${((h%360)+360)%360},${s}%,${l}%)`;
const STAR_N=['Rising Star','Twin Stars','Triple Crown','Four Seasons','High Five','Six Pack','Lucky Seven','Infinity'];
// Win animations: how a theme's particles fly when you win (css/15-themes.css @keyframes th*).
const TH_ANIM={fountain:'Fountain',rain:'Rain',ring:'Shockwave',float:'Drift',spiral:'Spiral',zig:'Zigzag',pulse:'Pulse',comet:'Comets'};
const TH_GAMES={slots:'🎰 Slots',roulette:'🎡 Roulette',blackjack:'🃏 Blackjack',poker:'♠️ Poker',craps:'🎲 Craps',pinball:'🕹️ Pinball',all:'🌟 Every game'};
// Felt colours: [hue, saturation, lightness] for the top of the felt (it darkens downward); rim is the trim colour.
function tVars(h,s,l,rim,acc){ const k2=hsl(h+150,55,46), k3=hsl(h+210,55,42);
  return {t1:hsl(h,s,l),t2:hsl(h,Math.min(90,s+4),Math.max(5,l*.55)),t3:hsl(h,Math.min(95,s+8),Math.max(3,l*.22)),r1:rim,r2:`color-mix(in srgb,${rim} 45%,#000)`,re1:hsl(352,72,48),re2:hsl(352,72,24),
    bk1:hsl(h,14,20),bk2:hsl(h,20,7),z1:hsl(h+120,60,40),z2:hsl(h+120,70,18),wh:((h-150+360)%360)+'deg',k:[hsl(h,s,Math.min(52,l+14)),acc||k2,k3,`color-mix(in srgb,${rim} 70%,#000)`,rim]}; }
const TTHEMES={lodge:{name:'Lodge',icon:'🌲',free:1,fx:['🌲','✨','💰'],anim:'fountain'}};
// The ten set themes (finish the set to unlock): [felt1, felt2, felt3, rim, rim2, hue, particles, animation, bonus game]
const SET_T={golf:['#3aa860','#1c6a3a','#0c3a1e','#ffffff','#c8a45c',150,['⛳','🏌️','🟢'],'comet','pinball'],neon:['#4a1a7a','#240c44','#10041e','#ff3ad0','#3affd0',270,['💜','⚡','✨'],'pulse','slots'],
  security:['#4a5664','#2a323c','#14181e','#7fd0ff','#8a929e',210,['🔒','🛡️','💰'],'ring','blackjack'],pennants:['#1e3a7a','#12244a','#08122a','#ffffff','#e0203a',225,['🚩','🏆','⭐'],'zig','craps'],
  cabin:['#6a3a1a','#4a2410','#2a1408','#c06a2a','#f3ead8',25,['🦌','🌲','🔥'],'float','poker'],holiday:['#a81a2a','#6a0e18','#3a060c','#3ad08a','#ffd84a',355,['❄️','🎁','⭐'],'rain','slots'],
  arcade:['#0e5a6a','#08343e','#041a20','#ff3ad0','#ffd84a',190,['👾','🕹️','💥'],'zig','pinball'],art:['#6a1a3a','#3a0e22','#1e0610','#ffd84a','#c8962a',330,['🎨','🖼️','✨'],'spiral','roulette'],
  crowns:['#4a1a8a','#2a0e52','#14062a','#ffd84a','#fff3b0',275,['👑','💎','✨'],'fountain','blackjack'],watches:['#1a2a4a','#0e182e','#060c18','#cfd9e0','#8a929e',220,['⌚','⏱️','✨'],'spiral','roulette']};
for(const [k,v] of Object.entries(SET_T)){ const set=SETS.find(s=>s.id===k); TTHEMES[k]={name:set?set.name:k,icon:set?set.icon:'🎨',set:k,cat:'set',fx:v[6],anim:v[7],bonus:{g:v[8],p:2.5},
  v:{t1:v[0],t2:v[1],t3:v[2],r1:v[3],r2:v[4],re1:hsl(352,72,48),re2:hsl(352,72,24),bk1:hsl(v[5],18,22),bk2:hsl(v[5],24,7),z1:hsl(v[5]+120,60,40),z2:hsl(v[5]+120,70,18),wh:((v[5]-150+360)%360)+'deg',k:[v[3],v[4],v[0],v[1],hsl(v[5]+180,60,50)]}}; }
// 70 themes to buy, cheapest first. Every name matches its colours, particles and animation.
// [name, icon, hue, sat, light, rim, particles, animation, bonus game]
const SHOP_T=[
 ['Pine Cabin','🌲',130,35,26,'#c8a45c',['🌲','🍂','🪵'],'float','poker'],
 ['Backyard BBQ','🍖',0,10,18,'#ff5a2a',['🔥','🌭','🍖'],'fountain','craps'],
 ['Diner Booth','🍔',355,55,34,'#f4f4f4',['🍔','🍟','🥤'],'fountain','slots'],
 ['Bowling Alley','🎳',230,50,30,'#ff5a5a',['🎳','💥','⭐'],'ring','pinball'],
 ['Denim','👖',215,45,32,'#e0a040',['👖','🧵','⭐'],'zig','blackjack'],
 ['Lemonade Stand','🍋',55,70,36,'#fff3a0',['🍋','💛','🧊'],'rain','roulette'],
 ['Bubblegum','🫧',325,60,42,'#ffd0ee',['🫧','🍬','💗'],'float','slots'],
 ['Mint Chip','🍨',150,45,36,'#7a4a2a',['🍨','🍃','🍫'],'rain','poker'],
 ['Rainy Day','☔',210,25,30,'#9fd0e8',['💧','☔','🌧️'],'rain','craps'],
 ['Campfire','🔥',20,65,26,'#ffb03a',['🔥','✨','🪵'],'float','blackjack'],
 ['Sunflower Field','🌻',48,70,34,'#5aa03a',['🌻','🐝','🌼'],'spiral','roulette'],
 ['Lavender Farm','🪻',270,35,38,'#e8d0ff',['🪻','🦋','💜'],'float','slots'],
 ['Cherry Blossom','🌸',340,45,40,'#ffe0ea',['🌸','🌸','🍃'],'rain','poker'],
 ['Pumpkin Patch','🎃',28,75,32,'#5a8a2a',['🎃','🍂','🌽'],'fountain','pinball'],
 ['Sandy Beach','🏖️',42,50,42,'#3ac0d0',['🐚','🌴','☀️'],'ring','roulette'],
 ['Tropical Lagoon','🏝️',178,65,32,'#ffe08a',['🐠','🌴','🌺'],'spiral','slots'],
 ['Coral Reef','🪸',8,70,44,'#3ad0d0',['🪸','🐠','🫧'],'float','craps'],
 ['Deep Sea','🐋',205,70,22,'#3affd0',['🐋','🫧','🐙'],'float','blackjack'],
 ['Arctic Ice','🧊',195,55,44,'#ffffff',['❄️','🧊','🐧'],'rain','poker'],
 ['Northern Lights','🌌',165,70,20,'#ff6ad0',['🌌','✨','💚'],'comet','roulette'],
 ['Desert Sunset','🌵',22,70,38,'#7a3a7a',['🌵','☀️','🦂'],'ring','craps'],
 ['Red Canyon','🏜️',12,55,32,'#8ad0f0',['🪨','🦅','🌵'],'zig','pinball'],
 ['Rainforest','🦜',135,65,24,'#ff6a2a',['🦜','🌿','🐸'],'spiral','slots'],
 ['Bamboo Garden','🎋',95,45,30,'#f0e6c0',['🎋','🐼','🍃'],'rain','blackjack'],
 ['Zen Garden','☯️',40,12,36,'#7a9a7a',['☯️','🪨','🍵'],'pulse','poker'],
 ['Tea House','🍵',85,35,26,'#d04a3a',['🍵','🏮','🌸'],'float','roulette'],
 ['Lantern Festival','🏮',10,80,30,'#ffd84a',['🏮','✨','🧧'],'float','craps'],
 ['Coffee House','☕',25,40,22,'#f0e0c8',['☕','🥐','🤎'],'float','slots'],
 ['Chocolate Shop','🍫',20,45,20,'#ff8ab0',['🍫','🍓','💝'],'fountain','blackjack'],
 ['Candy Shop','🍭',300,60,40,'#7af0ff',['🍭','🍬','🧁'],'spiral','pinball'],
 ['Laser Tag','🔦',280,70,18,'#3aff6a',['⚡','💥','🔦'],'zig','pinball'],
 ['Rock Concert','🎸',0,0,10,'#ff3a3a',['🎸','🤘','⚡'],'comet','slots'],
 ['Jazz Club','🎷',230,45,18,'#e0b040',['🎷','🎺','🎶'],'float','poker'],
 ['Disco Floor','🪩',285,65,28,'#c8c8ff',['🪩','✨','🕺'],'ring','roulette'],
 ['Street Graffiti','🎨',80,60,30,'#ff3ad0',['🎨','💥','🎤'],'zig','craps'],
 ['Movie Premiere','🎬',345,60,18,'#f6f6f6',['🎬','🍿','⭐'],'comet','blackjack'],
 ['Circus Tent','🎪',0,75,36,'#fff3e0',['🎪','🤡','🎈'],'fountain','roulette'],
 ['Carnival Night','🎡',200,60,22,'#ffb03a',['🎡','🎠','🎈'],'spiral','slots'],
 ['Fireworks Show','🎆',240,50,14,'#ff5aa0',['🎆','🎇','✨'],'ring','craps'],
 ['Haunted House','👻',270,40,14,'#7aff6a',['👻','🦇','🕸️'],'float','poker'],
 ['Witching Hour','🧙',285,55,18,'#ff8a2a',['🧙','🔮','🌙'],'spiral','roulette'],
 ['Vampire Castle','🧛',350,70,16,'#d8d8d8',['🦇','🩸','🌙'],'comet','blackjack'],
 ['Dragon Den','🐉',140,60,16,'#ffb03a',['🐉','🔥','💎'],'fountain','pinball'],
 ['Wizard Tower','🔮',250,55,24,'#7ad0ff',['🔮','✨','📜'],'spiral','slots'],
 ['Pirate Ship','🏴‍☠️',25,45,20,'#e0c050',['🏴‍☠️','⚓','🪙'],'rain','craps'],
 ['Treasure Cave','💰',35,40,16,'#ffd84a',['💰','🪙','💎'],'fountain','slots'],
 ['Wild West Saloon','🤠',35,45,36,'#7a2a1a',['🤠','🌵','🐎'],'zig','poker'],
 ['Prospector Mine','⛏️',25,20,24,'#b0b8c0',['⛏️','🪙','🪨'],'rain','roulette'],
 ['Speedway','🏁',0,0,22,'#e0203a',['🏁','🏎️','💨'],'comet','pinball'],
 ['Stadium Lights','🏟️',125,55,28,'#ffffff',['🏟️','🏈','📣'],'ring','craps'],
 ['Ski Chalet','⛷️',210,30,40,'#e03a3a',['⛷️','❄️','☕'],'rain','blackjack'],
 ['Safari Lodge','🦁',38,50,30,'#5a7a3a',['🦁','🦒','🌾'],'zig','roulette'],
 ['Steampunk Works','⚙️',30,40,22,'#c88a3a',['⚙️','🔩','💨'],'spiral','pinball'],
 ['Art Deco','🍸',45,20,12,'#e8c060',['🍸','🎷','✨'],'pulse','poker'],
 ['Riviera','🛥️',200,60,34,'#f6ebcb',['🛥️','🌊','🍾'],'float','slots'],
 ['Paris Cafe','🗼',210,30,30,'#f0b0c0',['🗼','🥐','🌹'],'float','roulette'],
 ['Tokyo Neon','🗾',330,80,22,'#3affff',['🏮','🍣','⚡'],'comet','slots'],
 ['Vegas Strip','🎰',50,85,28,'#ff3ad0',['🎰','💵','✨'],'fountain','craps'],
 ['Havana Nights','🌺',15,60,28,'#3ad0a0',['🌴','🎺','🌺'],'zig','poker'],
 ['Masquerade','🎭',300,40,16,'#e0e0ff',['🎭','🪶','✨'],'spiral','blackjack'],
 ['Pharaoh Tomb','🏺',42,50,28,'#3a9ae0',['🏺','🪲','☀️'],'pulse','roulette'],
 ['Greek Marble','🏛️',40,10,44,'#c8a45c',['🏛️','🫒','⚡'],'pulse','craps'],
 ['Moon Base','🌙',250,25,16,'#f0f0a0',['🌙','🚀','⭐'],'float','pinball'],
 ['Mars Colony','🪐',15,70,28,'#ffd0a0',['🚀','🪐','🔴'],'comet','slots'],
 ['Supernova','💥',330,80,18,'#ffe08a',['💥','☄️','✨'],'ring','blackjack'],
 ['Black Hole','🕳️',260,40,6,'#a07aff',['🕳️','🌀','✨'],'spiral','poker'],
 ['Crystal Cavern','🔷',190,70,28,'#e0ffff',['💠','🔷','✨'],'pulse','roulette'],
 ['Pearl Lagoon','🦪',180,25,40,'#ffffff',['🦪','🫧','✨'],'float','slots'],
 ['Champagne Room','🍾',45,35,28,'#fff0b0',['🍾','🥂','✨'],'fountain','craps'],
 ['Billionaire Yacht','🛳️',230,75,22,'#ffd84a',['🛳️','💵','🍾'],'ring','all']];
SHOP_T.forEach(([name,icon,h,s,l,rim,fx,anim,g],i)=>{ TTHEMES['t'+i]={name,icon,cat:'shop',price:Math.round(10000*Math.pow(1.25,i)),fx,anim,bonus:{g,p:g==='all'?3:Math.round((1+i*3/69)*2)/2},v:tVars(h,s,l,rim)}; });
// VIP rooms match their table: Silver, Gold, Diamond … Galaxy.
const VIP_T=[[0,0,40,['🥈','✨','🪙'],'pulse'],[45,60,26,['🥇','💰','✨'],'fountain'],[190,50,30,['💎','✨','🤍'],'ring'],[150,65,24,['💚','🟢','✨'],'spiral'],[352,70,24,['❤️','🔴','✨'],'comet'],
  [220,70,26,['💙','🔵','✨'],'rain'],[280,55,26,['💜','🟣','✨'],'float'],[260,10,9,['🖤','⚫','✨'],'pulse'],[210,20,34,['🏆','🤍','✨'],'ring'],[280,55,20,['👑','💎','🪙'],'fountain'],[255,60,16,['🌌','🪐','✨'],'spiral'],[320,60,18,['🌠','💫','✨'],'comet']];
VIP_T.forEach(([h,s,l,fx,anim],i)=>{ const j=i+1, V=vipAt(j); TTHEMES['vip'+j]={name:V.name+' Suite',icon:V.icon,cat:'vip',tier:j,fx,anim,bonus:{g:'all',p:1+j*.25},v:tVars(h,s,l,V.color)}; });
// Prestige-star themes.
const STAR_T=[[28,80,34,'#ffe08a',['🌅','⭐','✨'],'fountain'],[210,50,26,'#e0f0ff',['⭐','⭐','💫'],'spiral'],[25,55,22,'#ffffff',['🏇','🏆','🌹'],'ring'],[120,45,26,'#ffb0d0',['🌸','☀️','🍂','❄️'],'float'],
  [0,75,30,'#ffffff',['🖐️','⭐','💥'],'zig'],[200,70,30,'#ffd84a',['💪','🔥','⭐'],'comet'],[140,70,22,'#ffd84a',['🍀','7️⃣','🪙'],'rain'],[260,50,8,'#ffffff',['♾️','🌌','💫'],'spiral']];
STAR_T.forEach(([h,s,l,rim,fx,anim],i)=>{ const n=i+1; TTHEMES['star'+n]={name:STAR_N[i],icon:'⭐'.repeat(Math.min(n,3)),cat:'star',stars:n,fx,anim,bonus:{g:'all',p:1+n*.5},v:tVars(h,s,l,rim)}; });

// Decks
const DANIM=['deal','dkArc','dkFlicker','dkSlide','dkFlip','dkDrop','dkSpin','dkPaint','dkShine','dkTick','dkFade','dkPixel'];
const DANIM_N={deal:'Classic deal',dkArc:'Arc toss',dkFlicker:'Neon flicker',dkSlide:'Slide in',dkFlip:'Flip over',dkDrop:'Drop in',dkSpin:'Spin in',dkPaint:'Paint on',dkShine:'Shine',dkTick:'Tick in',dkFade:'Fade in',dkPixel:'Pixel step'};
// Card backs: two colours in a pattern.
function backCSS(type,a,b){ return {radial:`radial-gradient(circle,${a},${b})`,stripes:`repeating-linear-gradient(45deg,${a} 0 6px,${b} 6px 12px)`,vstripes:`repeating-linear-gradient(90deg,${a} 0 5px,${b} 5px 10px)`,
  checker:`repeating-conic-gradient(${a} 0 25%,${b} 0 50%) 0 0/10px 10px`,conic:`conic-gradient(from 0deg,${a},${b},${a})`,dots:`radial-gradient(${a} 2px,transparent 2.5px) 0 0/9px 9px,${b}`,diag:`linear-gradient(135deg,${a},${b})`,
  plaid:`repeating-linear-gradient(0deg,${a} 0 4px,transparent 4px 10px),repeating-linear-gradient(90deg,${a} 0 4px,transparent 4px 10px),${b}`,
  waves:`radial-gradient(circle at 50% 0,transparent 5px,${a} 6px,${a} 7px,transparent 8px) 0 0/14px 8px,${b}`,sunburst:`repeating-conic-gradient(from 0deg at 50% 50%,${a} 0 15deg,${b} 15deg 30deg)`}[type]; }
// A deck: face tinted toward its colour (light or dark), suits in its ink, its own back, mark and deal.
function dVars(a,b,line,dark,back,mark,anim){ return {cf1:dark?`color-mix(in srgb,${b} 80%,#000)`:`color-mix(in srgb,${a} 8%,#fbf7ee)`,cf2:dark?`color-mix(in srgb,${b} 60%,#000)`:`color-mix(in srgb,${a} 18%,#e8dcc4)`,
  ci:dark?line:`color-mix(in srgb,${b} 40%,#141008)`,cr:dark?`color-mix(in srgb,${a} 40%,#ff5a6a)`:'#b81e2c',cb:backCSS(back,a,b),cl:line,cm:`'${mark}'`,da:anim,k:[a,b,line,`color-mix(in srgb,${a} 50%,${b})`,line]}; }
const DECKS={classic:{name:'Classic',icon:'🂠',free:1}};
const SET_D={golf:['#f6fbf2','#dcebd2','#1a3a1e','#b02a2a','repeating-linear-gradient(45deg,#1c6a3a 0 6px,#2a8a4a 6px 12px)','#ffffff','⛳','dkArc'],
  neon:['#1a0c2a','#2a124a','#3affd0','#ff3ad0','radial-gradient(circle,#4a1a7a,#10041e)','#ff3ad0','777','dkFlicker'],
  security:['#eef2f6','#cfd9e0','#1a2a3a','#3a5aaa','repeating-linear-gradient(90deg,#4a5664 0 4px,#3a444e 4px 8px)','#7fd0ff','🛡️','dkSlide'],
  pennants:['#fbf6ee','#ece0cc','#12244a','#e0203a','repeating-linear-gradient(0deg,#e0203a 0 6px,#ffffff 6px 12px)','#12244a','🚩','dkFlip'],
  cabin:['#f3e6cc','#e0c8a0','#3a2010','#a02a1a','repeating-linear-gradient(0deg,#a0302a 0 5px,#3a1a10 5px 7px,#a0302a 7px 12px)','#f3ead8','🦌','dkDrop'],
  holiday:['#fff8f0','#f3e2d0','#1a4a22','#c81a2a','repeating-linear-gradient(45deg,#c81a2a 0 6px,#ffffff 6px 12px)','#1a7a3a','🎄','dkSpin'],
  arcade:['#101820','#1a2a3a','#3affd0','#ff8a3a','repeating-linear-gradient(90deg,#ff3ad0 0 4px,#ffd84a 4px 8px,#3affd0 8px 12px)','#ffffff','🕹️','dkPixel'],
  art:['#fbf3e6','#ecdcc0','#2a1a24','#8a1a3a','radial-gradient(circle,#6a1a3a,#1e0610)','#ffd84a','🖼️','dkPaint'],
  crowns:['#fff8e6','#f0dfb0','#2a0e52','#a01a4a','radial-gradient(circle,#4a1a8a,#14062a)','#ffd84a','👑','dkShine'],
  watches:['#eef2f8','#cfd6e0','#0e182e','#5a3a8a','conic-gradient(from 0deg,#1a2a4a,#3a4a6a,#1a2a4a)','#cfd9e0','⌚','dkTick']};
for(const [k,v] of Object.entries(SET_D)){ const T=TTHEMES[k]; DECKS[k]={name:T.name+' Deck',icon:T.icon,set:k,cat:'set',v:{cf1:v[0],cf2:v[1],ci:v[2],cr:v[3],cb:v[4],cl:v[5],cm:`'${v[6]}'`,da:v[7],k:T.v.k}}; }
// [name, mark, colour A, colour B, line, dark face?, back pattern, deal animation]
const BUY_D={midnight:['Midnight','🌑','#2a2a5a','#07071a','#9aa0ff',1,'radial','dkFade',250000],goldfoil:['Gold Foil','✨','#ffe27a','#a07a1a','#fff6c0',0,'diag','dkShine',1e6],
  diamond:['Diamond Cut','💎','#bff6ff','#5aa0c8','#ffffff',0,'checker','dkSpin',5e6],glow:['Glow in the Dark','🟢','#3aff6a','#061206','#3aff6a',1,'dots','dkFlicker',2e6],pixel:['8-Bit','👾','#ff3ad0','#2a1a6a','#ffd84a',1,'checker','dkPixel',500000]};
Object.entries(BUY_D).forEach(([k,[n,mk,a,b,l,dk,bk,an,p]])=>{ DECKS[k]={name:n,icon:mk,cat:'shop',price:p,v:dVars(a,b,l,dk,bk,mk,an)}; });
const SHOP_D=[
 ['Picnic Plaid','🧺','#c0302a','#f6f0e0','#ffffff',0,'plaid','deal'],['Lumberjack','🪓','#b0201a','#1a1a1a','#f0e0c0',0,'plaid','dkDrop'],['Cow Spots','🐄','#1a1a1a','#f6f6f6','#e0a040',0,'dots','dkSlide'],
 ['Sea Breeze','⚓','#1e4a8a','#f6f6f6','#e0203a',0,'stripes','dkSlide'],['Lemon Drop','🍋','#fff6a0','#f0c020','#ffffff',0,'dots','dkDrop'],['Watermelon','🍉','#e04a5a','#2a8a3a','#1a1a1a',0,'vstripes','dkFlip'],
 ['Blueberry','🫐','#6a7aff','#1a1a5a','#c0c8ff',1,'dots','dkFade'],['Peppermint','🍬','#e0202a','#ffffff','#e0202a',0,'sunburst','dkSpin'],['Cotton Candy','🍭','#ffb0d8','#a0d8ff','#ffffff',0,'diag','dkShine'],
 ['Autumn Leaf','🍁','#e0701a','#6a1a0a','#ffc04a',0,'radial','dkDrop'],['Spring Meadow','🌼','#fff0a0','#3a8a2a','#fff0a0',0,'dots','dkArc'],['Ocean Wave','🌊','#bff0ff','#0a4a7a','#bff0ff',0,'waves','dkSlide'],
 ['Night Owl','🦉','#ffd84a','#0e0e24','#ffd84a',1,'dots','dkFade'],['Starry Night','⭐','#f0d040','#1a3a8a','#f0e070',1,'conic','dkSpin'],['Sunrise','🌅','#ff8a3a','#ffd04a','#ffffff',0,'sunburst','dkShine'],
 ['Thunderstorm','⚡','#4a4a5a','#10101a','#ffe04a',1,'diag','dkFlicker'],['Snowfall','❄️','#ffffff','#6a9ad0','#ffffff',0,'dots','dkDrop'],['Bamboo','🎋','#7aaa3a','#3a5a1a','#f0f0c0',0,'vstripes','dkSlide'],
 ['Koi Pond','🐟','#ff8a3a','#1a5a8a','#ffffff',0,'waves','dkArc'],['Lotus','🪷','#f6b0cc','#8a3a6a','#fff0f6',0,'radial','dkShine'],['Desert Dunes','🏜️','#f0c080','#a06a3a','#6a3a1a',0,'waves','dkSlide'],
 ['Cactus Bloom','🌵','#4a9a4a','#2a5a2a','#ff8ab0',0,'checker','dkPixel'],['Giraffe','🦒','#e0a040','#5a3010','#f6e0b0',0,'dots','dkArc'],['Zebra','🦓','#f6f6f6','#111111','#f6f6f6',0,'stripes','dkSlide'],
 ['Leopard','🐆','#3a2010','#d09a40','#2a1a0a',0,'dots','dkArc'],['Peacock','🦚','#3ad0a0','#0a2a5a','#3ad0a0',1,'radial','dkShine'],['Flamingo','🦩','#ff7aa0','#ffc8d8','#ffffff',0,'diag','dkArc'],
 ['Treasure Map','🗺️','#d0a870','#6a4a2a','#3a1a0a',0,'radial','dkDrop'],['Lighthouse','🗼','#e0202a','#f6f6f6','#1a2a4a',0,'stripes','dkTick'],['Bowling Night','🎳','#e0202a','#1a1a1a','#ffffff',1,'checker','dkSpin'],
 ['Soda Fountain','🥤','#3ad0d0','#e02a3a','#ffffff',0,'checker','dkFlip'],['Jukebox','🎵','#ff3a8a','#ffd84a','#3affff',1,'sunburst','dkFlicker'],['Jazz Age','🎷','#c8962a','#141414','#f0d080',1,'vstripes','dkFade'],
 ['Disco Ball','🪩','#e0e0f0','#6a6a80','#ffffff',0,'checker','dkShine'],['Rockstar','🎸','#d0202a','#121212','#ffffff',1,'diag','dkFlicker'],['Graffiti','🎨','#ff3ad0','#3ad0ff','#ffff4a',0,'dots','dkPaint'],
 ['Comic Book','💥','#e0202a','#ffe04a','#1a1a1a',0,'dots','dkPaint'],['Big Top','🎪','#e0202a','#ffe04a','#ffffff',0,'sunburst','dkSpin'],['Magician','🎩','#6a2a9a','#10041e','#e0c050',1,'radial','dkFade'],
 ['Haunted','👻','#a0ffa0','#120a1a','#a0ffa0',1,'waves','dkFlicker'],["Witch's Brew",'🧪','#9aff4a','#1a2a10','#c0ff6a',1,'dots','dkFlicker'],['Vampire','🦇','#8a0a1a','#10060a','#e0e0e0',1,'diag','dkFade'],
 ['Dragon Scale','🐉','#2a8a4a','#0a2a1a','#e0c050',1,'waves','dkArc'],["Knight's Crest",'⚔️','#2a3a8a','#c0c0c0','#ffd84a',0,'checker','dkFlip'],['Castle Stone','🏰','#7a7a7a','#4a4a4a','#e0d0a0',0,'checker','dkDrop'],
 ['Samurai','⛩️','#c0202a','#f6f0e0','#1a1a1a',0,'sunburst','dkSlide'],['Viking','🛡️','#3a5a7a','#8a6a3a','#f0e0c0',0,'vstripes','dkDrop'],['Pharaoh','☥','#2a6ab0','#c8a03a','#ffd84a',0,'radial','dkShine'],
 ['Aztec Sun','🌞','#d07a2a','#2a8a8a','#ffd84a',0,'sunburst','dkPixel'],['Art Nouveau','❦','#7a9a6a','#2a3a2a','#e0c890',0,'radial','dkPaint'],['Steampunk','⚙️','#a06a2a','#2a1a10','#e0a050',1,'conic','dkTick'],
 ['Explorer','🧭','#c8a46a','#3a5a3a','#f0e0c0',0,'radial','dkArc'],['Retro Wave','🌆','#ff3a8a','#2a1a7a','#3affff',1,'diag','dkSlide'],['Checkered Flag','🏁','#111111','#f6f6f6','#e0202a',0,'checker','dkSlide'],
 ['Rocket Launch','🚀','#e0e0e0','#3a5a8a','#e0202a',0,'diag','dkArc'],['Alien','👽','#6aff8a','#0a1a14','#6aff8a',1,'radial','dkSpin'],['Nebula','🌌','#c06ae0','#2a1a6a','#ff8ad8',1,'conic','dkShine'],
 ['Black Ice','🧊','#9fe0ff','#0a0e16','#9fe0ff',1,'diag','dkSlide'],['Rose Gold','🌹','#f0b0a0','#a0605a','#fff0e0',0,'radial','dkShine'],['Champagne','🥂','#fff0c0','#c8a050','#ffffff',0,'dots','dkFade'],
 ['Velvet Rope','🎟️','#a0102a','#2a0410','#e0c050',1,'radial','dkFade'],['Marble','🏛️','#f6f6f6','#a8a8b4','#5a5a66',0,'diag','dkPaint'],['Jade Empire','🀄','#3ab07a','#0a3a2a','#f0e0a0',0,'checker','dkArc'],
 ['Carbon Fiber','◼️','#3a3a3a','#161616','#a0a0a8',1,'checker','dkSlide'],['Billionaire','💵','#3a8a4a','#0a2a14','#ffd84a',1,'vstripes','dkShine']];
SHOP_D.forEach(([n,mk,a,b,l,dk,bk,an],i)=>{ DECKS['d'+i]={name:n,icon:mk,cat:'shop',price:Math.round(15000*Math.pow(1.24,i)),v:dVars(a,b,l,dk,bk,mk,an)}; });
VIP_T.forEach((x,i)=>{ const j=i+1, V=vipAt(j), T=TTHEMES['vip'+j]; DECKS['vipd'+j]={name:V.name+' Deck',icon:V.icon,cat:'vip',tier:j,v:dVars(V.color,T.v.t3,V.color,j%2===0||j>=8,['radial','diag','checker','conic'][j%4],V.icon,DANIM[(j*5)%DANIM.length])}; });
STAR_T.forEach((x,i)=>{ const n=i+1, T=TTHEMES['star'+n]; DECKS['stard'+n]={name:STAR_N[i]+' Deck',icon:'⭐',cat:'star',stars:n,v:dVars(x[3],T.v.t3,x[3],1,['sunburst','dots','radial','conic'][i%4],T.fx[0],['dkShine','dkSpin','dkFlip','dkPaint','dkArc','dkFlicker','dkDrop','dkFade'][i])}; });

/* ---------- Owning and applying ---------- */
const myTier=()=>typeof vipIndex==='function'?vipIndex(S.vipBest):0, myStars=()=>S.prestige||0;
const tierName=j=>typeof vipAt==='function'?vipAt(j).name:'Tier '+j;
function ownOk(it,k,list){ if(!it) return false; if(it.free) return true; if(it.set) return !!(S.lodge.sets&&S.lodge.sets[it.set]); if(it.tier) return myTier()>=it.tier; if(it.stars) return myStars()>=it.stars; return (list||[]).includes(k); }
function themeOk(k){ return ownOk(TTHEMES[k],k,S.themes); }
function deckOk(k){ return ownOk(DECKS[k],k,S.decks); }
function curTheme(){ return themeOk(S.ctheme)?S.ctheme:'lodge'; }
function curDeck(){ return deckOk(S.cdeck)?S.cdeck:'classic'; }
const itemPrice=it=>nice(it.price*Math.max(starOff(),wealthX()/(it.v&&it.v.cf1?1600:5000)));   // the priciest theme/deck ≈ 60% of the $1T vault
function deckPrice(k){ return itemPrice(DECKS[k]); }
const lockWhy=it=>it.set?'🧩 '+(TTHEMES[it.set]||{}).name:it.tier?'🎟️ '+tierName(it.tier):it.stars?'⭐'.repeat(Math.min(3,it.stars))+(it.stars>3?' ×'+it.stars:''):'';
const BODY_VARS=['t1','t2','t3','r1','r2','re1','re2','bk1','bk2','z1','z2','wh','cf1','cf2','ci','cr','cb','cl','cm','da','k1','k2','k3','k4','k5'];
function themeStyle(key,it){const n=(key+' '+it.name).toLowerCase();
  if(/pine|lodge|cabin|campfire|rustic|wood|forest|bamboo|coffee|tea house/.test(n))return 'timber';
  if(/neon|arcade|cyber|laser|electric|matrix|bowling|pixel/.test(n))return 'neon';
  if(/sea|ocean|lagoon|coral|beach|tropical|aqua|rainy|water/.test(n))return 'ocean';
  if(/snow|winter|arctic|ice|frost|holiday|northern/.test(n))return 'frost';
  if(/galaxy|star|space|moon|cosmic|nebula|solar|infinity/.test(n))return 'cosmic';
  if(/royal|crown|gold|diamond|luxury|platinum|vip|palace|emerald|ruby/.test(n))return 'deco';
  if(/diner|bbq|denim|vintage|retro|disco|lemonade|bubblegum|mint/.test(n))return 'retro';
  if(/flower|lavender|cherry|garden|pumpkin|sunflower|golf/.test(n))return 'botanical';
  if(/desert|canyon|sunset|volcano|lava|fire/.test(n))return 'ember';
  return ({fountain:'deco',rain:'frost',ring:'retro',float:'ocean',spiral:'cosmic',zig:'neon',pulse:'botanical',comet:'ember'})[it.anim]||'deco';
}
function themeApply(){ const on=S.mode==='casino'&&S.ctab!=='ranks', b=document.body, T=TTHEMES[curTheme()], D=DECKS[curDeck()];
  if(S.mode==='casino')b.dataset.venue=S.ctab;else delete b.dataset.venue;
  if(on){b.dataset.tstyle=themeStyle(curTheme(),T);b.dataset.tgame=S.ctab;}else{delete b.dataset.tstyle;delete b.dataset.tgame;}
  BODY_VARS.forEach(v=>b.style.removeProperty('--'+v));
  if(on&&T.v){ b.dataset.ttheme=curTheme(); for(const [k,v] of Object.entries(T.v)) if(k!=='k') b.style.setProperty('--'+k,v); } else delete b.dataset.ttheme;
  if(on&&D.v){ b.dataset.cdeck=curDeck(); for(const [k,v] of Object.entries(D.v)) if(k!=='k'&&k!=='fx') b.style.setProperty('--'+k,v); } else delete b.dataset.cdeck;
  const chips=on?(T.v?T.v.k:D.v?D.v.k:null):null;   // the table theme colours the chips; otherwise the deck does
  if(chips){ b.dataset.chips='1'; chips.forEach((c,i)=>b.style.setProperty('--k'+(i+1),c)); } else delete b.dataset.chips; }
const bonusTxt=it=>it&&it.bonus?`+${it.bonus.p}% ${TH_GAMES[it.bonus.g]}`:'';
// Original scalable resort illustration. No remote images, so each theme stays crisp on Retina screens.
const VENUES={slots:['Jingle Arcade','slot'],blackjack:['The Fireside Club','card'],roulette:['The Grand Salon','wheel'],poker:['The Library Lounge','card'],craps:['The Hazard Room','dice'],pinball:['The Neon Arcade','pin']};

function themeSubject(key,it){
  // Each shop edition has an illustrated subject as well as its palette and family landscape.
  const subjects=['cabin','grill','burger','bowling','denim','lemon','bubble','icecream','rain','fire','flower','sprig','blossom','pumpkin','shell','palm','coral','whale','snow','aurora','cactus','canyon','bird','bamboo','zen','tea','lantern','coffee','chocolate','candy','bolt','guitar','sax','disco','paint','film','tent','ferris','fireworks','ghost','hat','castle','dragon','tower','ship','treasure','western','mine','race','stadium','ski','elephant','gear','cocktail','yacht','tower','lantern','slot','palm','mask','pyramid','temple','rocket','planet','comet','vortex','crystal','shell','champagne','yacht'];
  const shapes={
    cabin:'M4 24 24 5 44 24H39V43H9V24ZM18 43V30H27V43M12 26H17V31H12ZM31 26H36V31H31Z',
    grill:'M8 22H40Q39 36 24 36T8 22ZM13 36 9 46M35 36 40 46M24 36V46M14 15Q9 9 15 3M24 15Q19 9 25 3M34 15Q29 9 35 3',
    burger:'M5 21Q5 5 24 5T43 21ZM4 26H44M5 32H43Q42 43 35 43H13Q6 43 5 32ZM11 16h2M20 12h2M30 15h2M36 12h2',
    bowling:'M13 4Q8 4 9 10L13 19Q4 32 12 43H24Q30 32 21 19L25 10Q26 4 21 4ZM11 12H23M13 16H21M30 28A9 9 0 1 0 48 28A9 9 0 1 0 30 28M35 24h1M41 24h1M39 28h1',
    denim:'M12 3H36L43 44H29L24 21 19 44H5ZM12 9H36M24 9V20M13 9Q13 18 19 18M35 9Q35 18 29 18',
    lemon:'M7 24Q8 11 18 10L24 4 30 10Q40 11 41 24T30 38L24 44 18 38Q8 37 7 24ZM24 13V35M13 24H35M17 17 31 31M31 17 17 31',
    bubble:'M7 33A13 13 0 1 0 33 33A13 13 0 1 0 7 33M27 12A9 9 0 1 0 45 12A9 9 0 1 0 27 12M13 24Q18 19 22 21',
    icecream:'M13 23H35L24 46ZM10 22A14 14 0 1 1 38 22ZM17 29L30 37M31 29L21 38',
    rain:'M5 17Q8 9 17 12 20 3 29 7 38 7 39 15 47 19 42 26H6Q1 22 5 17ZM12 31 8 39M24 31 20 41M36 31 32 39',
    fire:'M24 2Q12 16 20 25 7 18 7 32 7 46 24 46T41 32Q41 20 31 14 34 28 24 29 31 17 24 2ZM24 28Q15 36 24 43 33 36 24 28Z',
    flower:'M24 17A7 7 0 1 0 24 31A7 7 0 1 0 24 17M24 3Q15 6 20 17M24 3Q33 6 28 17M45 24Q42 15 31 20M45 24Q42 33 31 28M24 45Q15 42 20 31M24 45Q33 42 28 31M3 24Q6 15 17 20M3 24Q6 33 17 28',
    sprig:'M24 45V4M24 32Q6 35 7 20 21 20 24 32ZM24 25Q42 28 41 13 27 13 24 25ZM24 15Q11 17 12 4 21 4 24 15Z',
    blossom:'M24 24Q10 2 5 16 1 28 24 24Q46 2 43 16 47 29 24 24Q12 46 9 36 6 24 24 24Q36 46 39 36 42 24 24 24M24 24V6',
    pumpkin:'M24 10V3Q32 1 33 7M24 10Q3 6 4 28 4 44 24 44T44 28Q45 6 24 10ZM24 10Q12 20 16 36L24 44M24 10Q36 20 32 36L24 44',
    shell:'M24 43 5 24Q1 6 24 6T43 24ZM24 43 12 12M24 43V7M24 43 36 12M24 43 5 24M24 43 43 24',
    palm:'M24 45Q29 28 25 16M25 16Q9 3 3 19 12 12 25 16M25 16Q30 1 45 9 31 8 25 16M25 16Q42 13 45 25 34 18 25 16M25 16Q13 14 10 29 20 19 25 16',
    coral:'M24 45V7M24 35 10 25V10M24 25 36 15V4M10 25 3 20M36 15 45 10M24 42 39 34V23M24 19 17 13V3',
    whale:'M3 25Q13 5 32 16L44 9 41 21 46 29 32 27Q20 44 3 30ZM11 24h1M18 15Q15 8 12 4M18 15Q21 8 24 4',
    snow:'M24 3V45M3 24H45M9 9 39 39M39 9 9 39M18 8 24 14 30 8M18 40 24 34 30 40M8 18 14 24 8 30M40 18 34 24 40 30',
    aurora:'M2 31Q12 6 18 19T32 8 46 14M2 36Q12 11 18 24T32 13 46 19M2 41Q12 16 18 29T32 18 46 24',
    cactus:'M20 45V29H10Q5 29 5 23V14H11V23H20V7Q20 2 24 2T28 7V20H37V10H43V21Q43 26 37 26H28V45Z',
    canyon:'M3 45V18L12 16 15 6H33L36 15 45 17V45M3 27 14 25 17 15H31L34 24 45 26M3 35 17 33 20 23H28L31 32 45 34',
    bird:'M5 35Q9 17 25 18L31 7Q41 5 43 15L48 17 40 21Q39 40 19 40ZM24 20Q9 8 3 14 9 26 24 28',
    bamboo:'M12 45V4M24 45V2M36 45V6M8 14H16M20 20H28M32 12H40M8 30H16M20 36H28M32 28H40M24 16 10 5M36 24 47 12',
    zen:'M3 34Q16 20 29 34T47 34M3 40Q16 26 29 40T47 40M15 26Q14 15 24 13 34 15 33 26ZM20 13Q16 4 24 3 32 4 28 13Z',
    tea:'M10 15H38V30Q38 40 24 40T10 30ZM38 20H43Q47 20 45 28L38 31M5 45H43M18 10Q14 4 20 1M28 10Q24 4 30 1',
    lantern:'M17 4H31M24 4V10M13 10H35Q44 24 35 37H13Q4 24 13 10ZM15 10Q9 24 15 37M24 10V37M33 10Q39 24 33 37M17 37H31M24 37V45',
    coffee:'M8 17H37V30Q37 40 23 40T8 30ZM37 20H43Q48 20 45 29L37 31M3 44H43M15 12Q9 5 17 2M25 12Q19 5 27 2',
    chocolate:'M10 3H38V45H10ZM10 17H38M10 31H38M24 3V45M13 6H21V14H13ZM27 20H35V28H27Z',
    candy:'M24 23A15 15 0 1 0 24 22M24 23V46M24 9Q4 23 24 33 40 21 25 14 13 20 24 26',
    bolt:'M27 2 6 27H21L17 46 43 18H27Z',
    guitar:'M30 6 36 2 45 7 33 22 29 18 18 30Q24 43 13 46 1 48 2 35 3 25 16 26L29 14ZM12 33 17 39M27 12 35 20',
    sax:'M31 3H41V9H35L25 25Q31 38 19 45 4 48 3 34L8 20H17L14 32Q12 38 18 40 25 40 21 29ZM18 18 29 25',
    disco:'M24 4V9M24 9A18 18 0 1 0 24 45A18 18 0 1 0 24 9M7 22H41M7 32H41M24 9Q12 27 24 45Q36 27 24 9M14 12 34 42',
    paint:'M24 5Q3 5 3 25T24 44Q39 45 41 35 43 29 36 27 28 26 33 20 44 9 24 5ZM12 18h2M20 11h2M30 12h2M11 28h2M19 36h2',
    film:'M4 12H44V44H4ZM4 20H44M4 12 9 3 45 8 44 17M13 4 17 13M25 6 29 15M36 8 40 17M20 27 31 33 20 39Z',
    tent:'M4 44 24 3 44 44ZM24 3V44M12 44 24 23 36 44M24 3L39 7 24 11',
    ferris:'M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4M24 4V44M4 24H44M10 10 38 38M38 10 10 38M24 24 10 46H38Z',
    fireworks:'M24 2V15M24 33V46M2 24H15M33 24H46M7 7 17 17M31 31 41 41M41 7 31 17M17 31 7 41M24 20 28 24 24 28 20 24Z',
    ghost:'M7 43V20Q7 4 24 4T41 20V43L33 37 24 44 15 37ZM17 20h2M29 20h2M21 30h6',
    hat:'M6 39H43L34 33 26 4 19 20 14 33ZM15 33H35M26 10 35 12',
    castle:'M4 44V14H14V4H20V14H28V4H34V14H44V44ZM18 44V30Q24 24 30 30V44M8 22H12M36 22H40',
    dragon:'M5 38Q8 15 24 21L33 5 41 9 35 17 45 22 34 26Q30 44 14 44ZM24 23 8 4 13 22 4 19 5 32M34 13h2',
    tower:'M12 45H36V17L24 3 12 17ZM8 17H40M18 45V31H30V45M20 22H28V27H20Z',
    ship:'M3 33H45L36 43H12ZM24 4V33M23 5L5 29H23ZM27 8 42 29H27Z',
    treasure:'M4 18Q4 5 24 5T44 18V44H4ZM4 18H44M4 27H44M19 20H29V31H19ZM9 20V44M39 20V44',
    western:'M3 31Q5 24 14 25L18 8H30L34 25Q43 24 45 31 36 40 24 40T3 31ZM14 25H34M18 15H30',
    mine:'M5 38H43L36 18H12ZM8 42H40M11 42v3M37 42v3M14 18 24 6 34 18M24 6V18',
    race:'M4 29 11 16H30L38 29H45V39H3V29ZM12 29H34M10 39a5 5 0 1 0 10 0M28 39a5 5 0 1 0 10 0',
    stadium:'M3 16H45V39H3ZM8 22H40V34H8ZM3 16V4M45 16V4M2 5H13M35 5H46M24 22V34',
    ski:'M9 4 37 41Q44 47 46 40M19 4 42 34Q47 39 48 32M4 10 34 44M14 8 44 42',
    elephant:'M5 16Q12 4 30 9L40 15V38Q40 44 33 44V29H27V43H20V29H12V43H5ZM36 18h1M24 13Q14 12 15 23 23 28 27 21',
    gear:'M24 5 29 5 31 11 37 10 41 16 37 21 43 24 41 31 34 32 32 38 25 39 21 33 14 36 9 30 12 24 6 21 9 14 15 14 18 7ZM24 15A9 9 0 1 0 24 33A9 9 0 1 0 24 15',
    cocktail:'M6 5H42L25 26V42H36M13 42H25M12 12H36M29 5 38 0',
    yacht:'M3 32H45L38 42H10ZM17 32V22H34V32M23 22V15H29V22M27 15V5M7 45H44',
    slot:'M6 4H42V44H6ZM11 11H37V28H11ZM19 11V28M28 11V28M14 34H34M42 15H48V28',
    mask:'M4 10Q15 7 24 13 33 7 44 10V29Q34 45 24 35 14 45 4 29ZM10 19 19 22 10 25ZM38 19 29 22 38 25Z',
    pyramid:'M2 42 24 5 46 42ZM24 5 30 42M9 31H32M16 20H27',
    temple:'M3 15 24 3 45 15ZM6 17H42M10 18V39M19 18V39M29 18V39M38 18V39M4 40H44M2 45H46',
    rocket:'M24 3Q37 16 35 31H13Q11 16 24 3ZM13 25 5 38 13 35M35 25 43 38 35 35M20 34 24 46 28 34M24 14a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
    planet:'M24 6A18 18 0 1 0 24 42A18 18 0 1 0 24 6M3 34Q-2 26 21 18T45 15Q50 22 27 30T3 34',
    comet:'M31 5A13 13 0 1 0 44 18A13 13 0 1 0 31 5M20 26 2 44M18 19 4 29M28 31 17 46',
    vortex:'M24 24Q30 17 34 24T24 36Q10 36 10 24T24 10Q43 10 43 24T24 46Q2 46 2 24T24 2',
    crystal:'M24 3 39 16 36 36 24 45 12 36 9 16ZM24 3 24 45M9 16 24 22 39 16M12 36 24 22 36 36',
    champagne:'M17 3H31L34 13 28 28H20L14 13ZM24 28V44M14 44H34M17 12H31',
    crown:'M4 12 15 23 24 5 33 23 44 12 39 38H9ZM9 32H39',
    trophy:'M14 4H34V22Q34 32 24 32T14 22ZM14 9H5Q4 22 15 24M34 9H43Q44 22 33 24M24 32V42M12 44H36',
    star:'M24 3 30 17 45 18 34 29 37 44 24 36 11 44 14 29 3 18 18 17Z',
    shield:'M24 3 43 10V27Q40 40 24 46 8 40 5 27V10ZM24 8V40M10 24H38',
    clock:'M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4M24 9V24L34 30M24 40V43M5 24H8M40 24H43',
  };
  const idx=/^t(\d+)$/.exec(key);let name=idx?subjects[+idx[1]]:({lodge:'cabin',golf:'trophy',neon:'bolt',security:'shield',pennants:'trophy',cabin:'fire',holiday:'snow',arcade:'slot',art:'paint',crowns:'crown',watches:'clock',star1:'star',star2:'mask',star3:'trophy',star4:'flower',star5:'star',star6:'bolt',star7:'star',star8:'vortex'})[key];
  if(!name&&key.startsWith('vip'))name=['trophy','crown','crystal','sprig','flower','planet','crystal','vortex','clock','crown','aurora','comet'][(+key.slice(3)||1)-1];
  const path=shapes[name]||shapes.star;return `<g transform="translate(59 20) scale(1)" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="27" fill="rgba(0,0,0,.62)" stroke-width=".8"/><path d="${path}"/></g>`;
}
function resortThemeArt(key,it){
  const family=themeStyle(key,it), a=it.v?.t1||'#244737', b=it.v?.t3||'#101f19', c=it.v?.r1||'#d8b477';
  let seed=0;for(const ch of key)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
  const line=(x1,y1,x2,y2,w=1)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="${w}" fill="none"/>`;
  const sun=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity=".7"/>`;
  const mountains=`<path d="M0 84 51 29 78 60 109 16 166 84Z" fill="${b}"/><path d="M35 47 51 29 63 43 57 40 51 46 46 42ZM92 37 109 16 131 45 117 36 109 40 103 33Z" fill="currentColor" opacity=".65"/>`;
  const pine=(x,y,h)=>`<path d="M${x} ${y-h}l-${h*.27} ${h*.45}h${h*.12}l-${h*.25} ${h*.35}h${h*.27}v${h*.2}h${h*.14}v-${h*.2}h${h*.28}l-${h*.25}-${h*.35}h${h*.12}Z" fill="currentColor" opacity=".65"/>`;
  let motif='';
  if(family==='timber')motif=mountains+[[-4,93,42],[18,91,55],[141,91,46],[162,94,60]].map(v=>pine(...v)).join('');
  else if(family==='ocean')motif=sun(119,25,16)+`<path d="M0 54Q30 42 60 55T120 55T180 54V94H0Z" fill="${b}"/><path d="M0 67Q30 55 60 67T120 67T180 67M0 79Q30 67 60 79T120 79T180 79" fill="none" stroke="currentColor" stroke-width="2"/><path d="M55 58V18L31 54ZM59 58V28L79 56Z" fill="currentColor"/>`;
  else if(family==='cosmic')motif=Array.from({length:26},(_,i)=>sun((seed+i*53)%166,(seed+i*17)%91, i%5===0?1.5:.7)).join('')+`<ellipse cx="112" cy="45" rx="38" ry="8" transform="rotate(-21 112 45)" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="112" cy="45" r="21" fill="${a}" stroke="currentColor" stroke-width="1.2"/><path d="M12 79Q52 10 94 30" stroke="currentColor" stroke-dasharray="3 5" fill="none"/>`;
  else if(family==='frost')motif=mountains+Array.from({length:6},(_,i)=>{const x=(seed+i*29)%166,y=7+(i*17)%65;return `<g transform="translate(${x} ${y})">${line(-5,0,5,0)}${line(0,-5,0,5)}${line(-3,-3,3,3)}${line(-3,3,3,-3)}</g>`}).join('');
  else if(family==='retro')motif=`<circle cx="118" cy="43" r="31" stroke="currentColor" stroke-width="2" fill="${b}"/><circle cx="118" cy="43" r="22" stroke="currentColor" opacity=".5" fill="none"/><circle cx="118" cy="43" r="8" fill="currentColor"/><path d="M0 15H44L78 49H166V55H75L41 21H0ZM0 29H39L73 63H166V69H70L36 35H0ZM0 43H34L68 77H166V83H65L31 49H0Z" fill="currentColor" opacity=".62"/>`;
  else if(family==='neon')motif=`<path d="M0 78H180M0 59H180M0 40H180M83 38 10 94M83 38 50 94M83 38 116 94M83 38 156 94" stroke="currentColor" opacity=".35"/><path d="M24 48 48 10 80 48 119 8 149 47" fill="none" stroke="currentColor" stroke-width="3"/><path d="M23 52 48 16 80 52 119 14 149 52" fill="none" stroke="#fff" opacity=".65"/>`;
  else if(family==='botanical')motif=Array.from({length:6},(_,i)=>{let x=12+i*27,y=22+(seed+i*19)%40;return `<path d="M${x} 94Q${x-13} 64 ${x} ${y}" stroke="currentColor" fill="none" stroke-width="2"/><ellipse cx="${x-5}" cy="${y+15}" rx="8" ry="3" transform="rotate(40 ${x-5} ${y+15})" fill="currentColor" opacity=".65"/><g transform="translate(${x} ${y})">${[0,90,180,270].map(r=>`<ellipse cx="0" cy="-5" rx="3" ry="6" transform="rotate(${r})" fill="currentColor"/>`).join('')}<circle r="3" fill="${b}"/></g>`}).join('');
  else if(family==='ember')motif=sun(119,28,20)+`<path d="M0 73 41 44 67 62 101 35 166 70V94H0Z" fill="${b}"/><path d="M0 81 40 62 68 80 107 58 166 81V94H0Z" fill="currentColor" opacity=".48"/><path d="M18 72Q1 53 15 37Q12 58 29 47 46 72 18 84Z" fill="currentColor"/>`;
  else motif=`<path d="M0 94 83 8 166 94M12 94 83 20 154 94M30 94 83 38 136 94M48 94 83 57 118 94" stroke="currentColor" stroke-width="2" fill="none"/><path d="M83 8 111 48 83 85 55 48Z" fill="${b}" stroke="currentColor" stroke-width="2"/><path d="M83 20 99 48 83 73 67 48Z" fill="currentColor" opacity=".5"/>`;
  return `<svg viewBox="0 0 166 94" aria-hidden="true" focusable="false" style="color:${c}" xmlns="http://www.w3.org/2000/svg"><rect width="166" height="94" rx="3" fill="${a}"/><g opacity=".52">${motif}</g>${themeSubject(key,it)}<path d="M3 3H163V91H3Z M7 7H159V87H7Z" stroke="currentColor" stroke-width=".8" fill="none" opacity=".8"/><path d="M9 12h12M9 12v12M157 82h-12M157 82V70" stroke="currentColor" stroke-width="2"/><text x="156" y="85" text-anchor="end" font-size="6" font-family="monospace" fill="currentColor">${(seed%999).toString().padStart(3,'0')}</text></svg>`;
}
function venueIcon(kind){
  const paths={slot:'M5 5h38v30H5zM9 11h30v15H9zM19 11v15M29 11v15M15 39h18M43 13h6v12M48 10h4',card:'M10 5h29v36H10zM5 11h5M17 14l7-5 7 5-7 6zM23 24v8M19 28h8',wheel:'M25 3a21 21 0 1 0 0 42 21 21 0 1 0 0-42zM25 10a14 14 0 1 0 0 28 14 14 0 1 0 0-28zM25 3v42M4 24h42M10 9l30 30M40 9 10 39',dice:'M4 6h28v28H4zM23 16h23v27H23zM10 12h3v3h-3zM22 25h3v3h-3zM29 22h3v3h-3zM39 35h3v3h-3z',pin:'M5 3h40v42H5zM17 10h16M13 18h5M30 18h5M12 34l10 6M38 34l-10 6M23 23h4v4h-4z'};
  return `<svg viewBox="0 0 52 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="${paths[kind]||paths.card}"/></svg>`;
}
const ROOM_COPY={
  slots:['The Golden Arcade','Walnut cabinets · stained glass · brass fixtures'],
  blackjack:['The Fireside Club','Private lounge · leather and emerald velvet'],
  roulette:['The Grand Salon','Marble arches · crystal chandeliers'],
  poker:['The Library Lounge','Walnut shelves · vintage card tables'],
  craps:['The Hazard Room','Classic Vegas · ruby and brass'],
  pinball:['The Neon Arcade','Neon cabinets · retro checkerboard'],
};
function themeChipHTML(){ const T=TTHEMES[curTheme()], D=DECKS[curDeck()], slots=S.ctab==='slots';
  const [venue,kind]=VENUES[S.ctab]||['Fourth & Gold','card'];const [room,subtitle]=ROOM_COPY[S.ctab]||[venue,'Fourth & Gold Resort'];
  return `<span class="room-picture" aria-hidden="true"><img src="assets/venues/${S.ctab}.jpg?v=1" alt="" width="543" height="362" decoding="async"><i class="room-light"></i><span aria-hidden="true" class="room-motion room-motion-${S.ctab}">${Array.from({length:5},(_,i)=>`<i style="--n:${i}"></i>`).join('')}</span></span><span class="room-sign"><small>Fourth &amp; Gold · Resort</small><strong>${room}</strong><span>${subtitle}</span></span><span class="room-theme"><span class="room-theme-art">${resortThemeArt(curTheme(),T)}</span><span><small>Theme · tap to change</small><b>${esc(T.name)}</b><span>${slots?'Cabinet':esc(D.name)+' deck'}</span></span><i aria-hidden="true">Style ›</i>${T.bonus?'<b class="th-bonus-tag">'+bonusTxt(T)+'</b>':''}</span>`; }
function themeChip(){ if(S.mode!=='casino'||S.ctab==='ranks') return; const old=document.getElementById('themeChip'); if(old){ old.innerHTML=themeChipHTML(); return; }
  const tbl=S.ctab==='slots'?document.querySelector('#view .cab'):(document.getElementById('hotRow')||document.querySelector('#view .tblmin')); if(!tbl) return;   // after the hot row, so that row never has to move
  tbl.insertAdjacentHTML(S.ctab==='slots'?'beforebegin':'afterend',`<button id="themeChip" data-a="themePick">${themeChipHTML()}</button>`); }
// Slots: the falling flakes become the theme's particles.
function thSlots(){ const sn=document.querySelector('#view .cab .snow'); if(!sn) return; const T=TTHEMES[curTheme()], fx=curTheme()==='lodge'?null:T.fx;
  sn.querySelectorAll('b').forEach((e,i)=>{ if(fx&&i%2===0){ e.textContent=fx[(i/2)%fx.length]; e.className='e'; } else { e.textContent=''; e.className=''; } }); }
// Change the look without redrawing the screen (no mid-spin or mid-hand glitches).
function themeRefresh(){ themeApply(); themeChip(); thSlots(); if(typeof PB!=='undefined'&&PB.st) PB.st.pal=null; }
const _renderTh=render; render=function(){ _renderTh(); themeApply(); themeChip(); thSlots(); };

/* ---------- The picker: tabs for themes / cards, filters for owned / shop / VIP / stars ---------- */
const TP={kind:'theme',cat:'mine'};
const TP_CATS=[['mine','✅ Mine'],['shop','🛒 Shop'],['set','🧩 Sets'],['vip','🎟️ VIP'],['star','⭐ Stars']];
function themePick(){ const isT=TP.kind==='theme', LIST=isT?TTHEMES:DECKS, ok=isT?themeOk:deckOk, cur=isT?curTheme():curDeck();
  const items=Object.entries(LIST).filter(([k,it])=>TP.cat==='mine'?ok(k):(it.cat||'')===TP.cat).sort((a,b)=>(a[1].price||0)-(b[1].price||0));
  const own=Object.keys(LIST).filter(ok).length;
  modal(`<div class="fgm-k">Appearance</div>
    <div class="th-tabs"><button class="${isT?'on':''}" data-a="tpKind" data-v="theme">Table themes</button><button class="${isT?'':'on'}" data-a="tpKind" data-v="deck">Card decks</button></div>
    <div class="th-cats">${TP_CATS.map(([k,l])=>`<button class="${TP.cat===k?'on':''}" data-a="tpCat" data-v="${k}">${l}</button>`).join('')}</div>
    ${(()=>{ const it=LIST[cur]; return isT?`<div class="th-now"><b>${it.icon} ${esc(it.name)}</b><span>${(it.fx||[]).join(' ')} ${TH_ANIM[it.anim]||''}${it.sym?`<br>🎰 ${it.sym.join(' ')}`:''}</span><em>${it.bonus?bonusTxt(it)+' wins':'No bonus'}</em></div>`
      :`<div class="th-now"><b>${it.icon} ${esc(it.name)}</b><span>${it.v?DANIM_N[it.v.da]||'':'Classic deal'}</span><em>Chips follow your table</em></div>`; })()}
    <div class="tchips"><span>${own} / ${Object.keys(LIST).length} unlocked</span><span>🎟️ ${esc(tierName(myTier()))}</span><span>⭐ ${myStars()}</span></div>
    <label class="theme-search">Search this collection<input id="themeSearch" type="search" placeholder="Find a theme..." autocomplete="off"></label><div class="th-grid">${items.map(([k,it],i)=>{ const have=ok(k), buy=!have&&it.price; return `<button data-style="${isT?themeStyle(k,it):'deck'}" class="th-tile ${cur===k?'on':''} ${have?'':'lock'}" style="--d:${Math.min(i,24)*20}ms;${isT&&it.v?`--a:${it.v.t1};--b:${it.v.t3};--c:${it.v.r1}`:''}${!isT&&it.v?`--bk:${it.v.cb};--bl:${it.v.cl};--mk:${it.v.cm}`:''}" data-a="${have?(isT?'themeSet':'deckSet'):buy?(isT?'themeBuy':'deckBuy'):'themeLocked'}" data-v="${k}">
      ${isT?`<div class="th-art">${resortThemeArt(k,it)}${have?'':'<span class="th-art-lock">Locked</span>'}</div>`:`<b class="th-card"></b>`}<small>${esc(it.name)}</small>${isT&&it.bonus?`<u>+${it.bonus.p}% ${TH_GAMES[it.bonus.g].split(' ')[0]}</u>`:''}${have?'':buy?`<em>${k$(itemPrice(it))}</em>`:`<em>${lockWhy(it)}</em>`}</button>`; }).join('')||'<div class="gd-empty">Nothing here yet</div>'}</div>`); const search=document.getElementById('themeSearch');if(search)search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();document.querySelectorAll('#fgModal .th-tile').forEach(b=>{b.hidden=!!q&&!b.querySelector('small')?.textContent.toLowerCase().includes(q);});}); }
Object.assign(ACT,{
  themePick:()=>themePick(), tpKind:el=>{ TP.kind=el.dataset.v; themePick(); }, tpCat:el=>{ TP.cat=el.dataset.v; themePick(); },
  themeSet:el=>{ S.ctheme=el.dataset.v; save(); tone(700,.04,'square',.03); themeRefresh(); themePick(); },
  deckSet:el=>{ S.cdeck=el.dataset.v; save(); tone(800,.04,'square',.03); document.querySelectorAll('.pcard').forEach(c=>c.classList.add('nodeal')); themeRefresh(); themePick(); },
  themeBuy:el=>{ const k=el.dataset.v, it=TTHEMES[k], pr=itemPrice(it); if(pr>S.bank){ toast('Not enough in the bankroll','loss'); return; }
    setBank(-pr); S.spent=(S.spent||0)+pr; S.themes=(S.themes||[]).concat(k); S.ctheme=k; TB.stk=0; save(); try{ fx.confetti(80); }catch(e){} toast(`${it.icon} ${it.name} — yours!`,'gold'); themeRefresh(); themePick(); },
  deckBuy:el=>{ const k=el.dataset.v, it=DECKS[k], pr=itemPrice(it); if(pr>S.bank){ toast('Not enough in the bankroll','loss'); return; }
    setBank(-pr); S.spent=(S.spent||0)+pr; S.decks=(S.decks||[]).concat(k); S.cdeck=k; TB.stk=0; save(); try{ fx.confetti(80); }catch(e){} toast(`${it.icon} ${it.name} — yours!`,'gold'); document.querySelectorAll('.pcard').forEach(c=>c.classList.add('nodeal')); themeRefresh(); themePick(); },
  themeLocked:el=>{ const it=TTHEMES[el.dataset.v]||DECKS[el.dataset.v]; toast(it&&it.set?`🧩 Finish the ${TTHEMES[it.set].name} set`:it&&it.tier?`🎟️ Reach the ${tierName(it.tier)} table`:it&&it.stars?`⭐ Prestige ${it.stars}× to unlock`:'Locked','gold'); },
});

/* ---------- Wins: the theme's particles fly in its own pattern, and its bonus pays a little extra ---------- */
function deckWinFx(big){ const T=TTHEMES[curTheme()], D=DECKS[curDeck()], I=(T.fx||['✨']).concat(D.v&&S.ctab!=='slots'?[D.icon]:[]), A=T.anim||'fountain';
  const host=document.querySelector('#view .felt,#view .pb-stage,#view .reelwin'); if(!host) return; const r=host.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height*.45;
  const n=big?22:12; for(let i=0;i<n;i++){ const e=document.createElement('span'); e.className='dk-burst a-'+A; e.textContent=I[i%I.length]; let x=cx, y=cy, dx=(Math.random()-.5)*r.width*1.1, dy=-80-Math.random()*r.height*.6;
    if(A==='rain'){ x=r.left+Math.random()*r.width; y=r.top-30; dx=(Math.random()-.5)*40; dy=r.height*.8+Math.random()*80; }
    else if(A==='ring'){ const a=i/n*Math.PI*2, R=r.width*.55; dx=Math.cos(a)*R; dy=Math.sin(a)*R*.8; }
    else if(A==='spiral'){ const a=i/n*Math.PI*4, R=40+i*(r.width*.45/n); dx=Math.cos(a)*R; dy=Math.sin(a)*R; }
    else if(A==='float'){ x=r.left+Math.random()*r.width; y=r.bottom-20; dx=(Math.random()-.5)*60; dy=-r.height*.7-Math.random()*60; }
    else if(A==='zig'){ x=r.left+(i%2?r.width*.15:r.width*.85); dx=(i%2?1:-1)*r.width*.7; dy=-40-i*12; }
    else if(A==='pulse'){ x=r.left+r.width*(.15+.7*Math.random()); y=r.top+r.height*(.15+.7*Math.random()); dx=0; dy=0; }
    else if(A==='comet'){ x=r.left-20; y=r.top+Math.random()*r.height*.6; dx=r.width+40; dy=r.height*.35; }
    e.style.left=(x-13)+'px'; e.style.top=y+'px'; e.style.setProperty('--dx',dx+'px'); e.style.setProperty('--dy',dy+'px'); e.style.setProperty('--rot',((Math.random()-.5)*540)+'deg');
    e.style.animationDelay=(i*(A==='rain'||A==='comet'?60:25))+'ms'; document.body.appendChild(e); setTimeout(()=>e.remove(),2200+i*60); } }
function thBonusPop(add){ const host=document.querySelector('#view .felt,#view .pb-stage,#view .reelwin'); const e=document.createElement('div'); e.className='th-bpop';
  e.textContent=`${TTHEMES[curTheme()].icon} +${fmt$(add)} theme bonus`; if(host){ const r=host.getBoundingClientRect(); e.style.left=(r.left+r.width/2)+'px'; e.style.top=(r.top+16)+'px'; } document.body.appendChild(e); setTimeout(()=>e.remove(),2200); }
const TB={stk:0,g:'',open:false,busy:false};
const _setBankDk=setBank;
setBank=function(delta){ const r=_setBankDk.apply(this,arguments); if(TB.busy) return r;
  const g=S.ctab, inGame=S.mode==='casino'&&['slots','roulette','blackjack','poker','craps','pinball'].includes(g); if(!inGame) return r;
  if(TB.g!==g){ TB.g=g; TB.stk=0; TB.open=false; }
  if(delta<0){ const more=TB.open&&g==='blackjack'&&typeof BJ!=='undefined'&&BJ.phase==='play'; TB.stk=(more||g==='craps'?TB.stk:0)-delta; TB.open=true; return r; }
  if(delta>0){ deckWinFx(delta>=(S.chip||1000)*5);
    const profit=g==='craps'?delta/2:delta-TB.stk; TB.stk=0; TB.open=false;
    const B=TTHEMES[curTheme()].bonus; if(B&&profit>0&&(B.g==='all'||B.g===g)){ const add=Math.round(profit*B.p/100); if(add>0){ TB.busy=true; try{ _setBankDk(add); }finally{ TB.busy=false; } S.thBonus=(S.thBonus||0)+add; thBonusPop(add); } } }
  return r; };

/* ---------- Slots: every theme has its own 7 reel symbols ---------- */
// Order: Wild, Bonus (scatter), then the five picture symbols from highest to lowest pay. A K Q J stay as letters.
const SLOT_SYM={golf:'🏆 ⛳ 🦅 🏌️ 🧢 🐦 🟢',neon:'🌈 🎁 💜 ⚡ 🔮 💡 🎶',security:'🛡️ 🗝️ 💰 🔒 🚨 📹 🔑',pennants:'🏆 🎟️ 🚩 🏈 ⚾ 🏀 📣',cabin:'🦌 🎁 🔥 🪵 🌲 🍄 🦉',
  holiday:'🎄 🎁 ⭐ 🔔 🎅 ❄️ 🍪',arcade:'🕹️ 🪙 👾 🍒 👻 🍄 💥',art:'🖼️ 🎟️ 🎨 🗿 🖌️ 🏺 ✏️',crowns:'👑 💎 💍 🏰 ⚜️ 🗡️ 🛡️',watches:'⌚ ⏳ 💎 ⏱️ ⏰ 🕰️ 🔩',
  t0:'🌲 🪵 🐻 🦌 🍂 🍄 🌰',t1:'🔥 🧺 🥩 🌭 🍔 🌽 🧂',t2:'🍔 🎟️ 🥧 🍟 🥤 🍳 🥞',t3:'🎳 🎟️ 🏆 👟 🥤 🍕 🧦',t4:'👖 🧵 🧢 👢 🧥 ✂️ 🪡',
  t5:'🍋 💵 🥤 🧊 🍓 🍉 🌞',t6:'🫧 🎁 🍬 💗 🦄 🧁 🎀',t7:'🍨 🍒 🍫 🍦 🥄 🍃 🧇',t8:'🌈 ☔ ⛈️ 🐸 👢 🌂 💧',t9:'🔥 🏕️ 🍢 🔦 🎸 🪵 ⭐',
  t10:'🌻 🐝 🌞 🍯 🐞 🌼 🌱',t11:'🪻 🧺 🦋 🐝 🫖 🌿 💜',t12:'🌸 🎐 🏯 🍡 🐦 🍃 🌙',t13:'🎃 🌽 🍎 🥧 🧺 🍂 🌾',t14:'☀️ 🐚 🏄 🦀 🍹 🌴 🏐',
  t15:'🌺 🐚 🐬 🐠 🥥 🍍 🌴',t16:'🪸 🐚 🐢 🐠 🦞 🐡 🫧',t17:'🐋 🐚 🦈 🐙 🦑 🐟 🫧',t18:'🧊 🐧 🐻‍❄️ 🦭 🐋 ❄️ 🐟',t19:'🌌 🔭 🦌 🐺 🏔️ ❄️ ✨',
  t20:'🌵 🏜️ 🐍 🦂 🦅 🌄 🪨',t21:'🦅 🗺️ 🐎 🌵 🦎 🪨 🥾',t22:'🦜 🌿 🐆 🐒 🐸 🦋 🍌',t23:'🐼 🎋 🏮 🍵 🦗 🍃 🎍',t24:'☯️ 🔔 🪷 🪨 🍵 🎍 🐟',
  t25:'🍵 🧧 🫖 🍘 🥟 🍙 🍡',t26:'🏮 🧧 🐉 🎆 🥮 🎐 🍊',t27:'☕ 🧾 🥐 🍩 🧁 🥯 🫘',t28:'🍫 🎁 💝 🍓 🍪 🍰 🥜',t29:'🍭 🎁 🍬 🧁 🍩 🍫 🍡',
  t30:'🔦 🎯 💥 ⚡ 🛡️ 🔴 🟢',t31:'🎸 🎟️ 🤘 🥁 🎤 🔊 ⚡',t32:'🎷 🎟️ 🎺 🎹 🎻 🍸 🎶',t33:'🪩 🎟️ 🕺 💃 🎶 👠 ✨',t34:'🎨 📻 🛹 🎤 🧢 👟 💥',
  t35:'🎬 🎟️ 🏆 ⭐ 🍿 📸 🎥',t36:'🎪 🎟️ 🦁 🤡 🐘 🎈 🍿',t37:'🎡 🎟️ 🎠 🎢 🧸 🎈 🍭',t38:'🎆 🧨 🎇 💥 ✨ 🌟 🎉',t39:'👻 🗝️ 💀 🦇 🕸️ 🕯️ 🎃',
  t40:'🧙 📜 🔮 🐈‍⬛ 🧹 🌙 🍄',t41:'🧛 ⚰️ 🩸 🦇 🏰 🕯️ 🌙',t42:'🐉 🥚 💎 🔥 🗡️ 🛡️ 🪙',t43:'🧙‍♂️ 📜 🔮 ⚡ 🪄 🧪 ⭐',t44:'🏴‍☠️ 🗺️ 💰 🦜 ⚓ 🗡️ 🪙',
  t45:'💰 🗝️ 👑 💎 🏺 🪙 💍',t46:'🤠 🌵 💰 🐎 🥃 🎲 🪙',t47:'⛏️ 🧨 💎 🪙 🪨 🔦 🚂',t48:'🏁 🏆 🏎️ 🛞 ⛽ 🔧 💨',t49:'🏟️ 🎟️ 🏆 🏈 📣 🌭 🥤',
  t50:'⛷️ 🎿 🏂 ☕ 🧣 🧤 ❄️',t51:'🦁 🗺️ 🐘 🦒 🦓 🦏 🌾',t52:'⚙️ 🗝️ 🎩 🔭 ⏱️ 🔩 💨',t53:'🍸 🎟️ 💎 🎷 🪶 🥂 ✨',t54:'🛥️ 🍾 ☀️ 🕶️ 🌊 🍋 🐚',
  t55:'🗼 🎟️ 🌹 🥐 🍷 🧀 🥖',t56:'🗾 🎟️ 🍣 🏮 🍜 🎌 ⚡',t57:'🎰 🎟️ 💵 🎲 🃏 🍸 💎',t58:'🌺 🎟️ 🎺 💃 🍹 🌴 🥁',t59:'🎭 🎟️ 👑 🪶 🎻 🥂 🌹',
  t60:'🏺 🗝️ 👁️ 🐍 🪲 🐫 ☀️',t61:'🏛️ 📜 ⚡ 🏺 🦉 🫒 🍇',t62:'🌙 🛰️ 👨‍🚀 🚀 🛸 ⭐ 🪨',t63:'🪐 🛰️ 🚀 🔴 👽 🛸 🪨',t64:'💥 🌠 ☄️ ⭐ 🌟 ✨ 🔥',
  t65:'🕳️ 🌀 🌌 🪐 ☄️ 🛸 ⭐',t66:'💠 🗝️ 💎 🔷 🔮 🪨 ✨',t67:'🦪 🐚 🧜‍♀️ 🐬 🐠 🫧 🌊',t68:'🍾 🎟️ 🥂 💎 🍓 🎩 ✨',t69:'🛳️ 🗝️ 💵 💎 🍾 🚁 ⚓',
  vip1:'🥈 🎟️ 🪙 🔔 🍴 🏺 ⚪',vip2:'🥇 🎟️ 💰 🏆 🔔 🪙 🟡',vip3:'💎 🎟️ 💍 👑 🤍 ✨ 🔷',vip4:'🟢 🎟️ 💚 🐍 🍀 🌿 🥝',vip5:'🔴 🎟️ ❤️ 🌹 🍓 🍒 🌶️',vip6:'🔵 🎟️ 💙 🌊 🐋 🫐 🧊',
  vip7:'🟣 🎟️ 💜 🔮 🍇 🦄 🪻',vip8:'⚫ 🎟️ 🖤 🐈‍⬛ 🦇 🕷️ 🌑',vip9:'🏆 🎟️ 💿 🥂 ⌚ 🔗 ⚪',vip10:'👑 🎟️ 💍 🏰 ⚜️ 🦢 🍷',vip11:'🌌 🎟️ 🪐 🌙 ☄️ 🔭 🌠',vip12:'🌠 🎟️ 💫 🌀 ⭐ 🛸 🌟',
  star1:'🌅 ⭐ 🐓 ☀️ 🌄 ☕ 🌤️',star2:'♊ ⭐ 👯 🎭 🪞 🌗 ⚖️',star3:'🏇 ⭐ 🏆 🌹 🐎 🎩 🥃',star4:'🍀 ⭐ 🌸 ☀️ 🍂 ❄️ 🌱',star5:'🖐️ ⭐ 🙌 🎉 👏 🤝 💥',
  star6:'💪 ⭐ 🏋️ 🥇 🥊 🍗 🔥',star7:'🍀 ⭐ 7️⃣ 🌈 🐞 🧲 🪙',star8:'♾️ ⭐ 🌌 🌀 💫 🪐 ☄️'};
for(const k in SLOT_SYM) if(TTHEMES[k]) TTHEMES[k].sym=SLOT_SYM[k].split(' ');
const SYM_K=['WILD','BONUS','SEVEN','BELL','ORN','STOCK','CANE'], SYM_ORIG={}, NAME_ORIG=Object.assign({},SYMNAME);
function symSVG(i,e){ const tier=['#ffd84a','#3ad08a','#ff5a6a','#ffb03a','#6ab0ff','#c88aff','#9aa4b0'][i];
  return `<path d="M50 3 84 17 97 50 84 83 50 97 16 83 3 50 16 17Z" fill="none" stroke="${tier}" stroke-width="1.4" opacity=".7"/><circle cx="50" cy="${i<2?46:48}" r="${i<2?46:40}" style="fill:${tier}" fill-opacity="${i<2?.32:.16}"/>${i<3?`<circle cx="50" cy="48" r="40" fill="none" stroke="${tier}" stroke-width="3" stroke-opacity=".7"/>`:''}
    <text x="50" y="${i<2?62:68}" text-anchor="middle" font-size="${i<2?54:58}">${e}</text>${i<2?`<text x="50" y="95" text-anchor="middle" font-family="Inter Tight,Arial,sans-serif" font-weight="900" font-size="19" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${i?'BONUS':'WILD'}</text>`:''}`; }
function thSymbols(){ const key=S.mode==='casino'&&S.ctab==='slots'?curTheme():'lodge', set=TTHEMES[key]&&TTHEMES[key].sym; if(thSymbols.k===key) return; thSymbols.k=key;
  SYM_K.forEach((id,i)=>{ const el=document.getElementById('s-'+id); if(!el) return; if(!(id in SYM_ORIG)) SYM_ORIG[id]=el.innerHTML;
    if(!set){ el.innerHTML=SYM_ORIG[id]; SYMNAME[id]=NAME_ORIG[id]; } else { el.innerHTML=symSVG(i,set[i]); SYMNAME[id]=i===0?'Wild '+set[i]:i===1?'Bonus '+set[i]:set[i]; } }); }
const _thRefreshS=themeRefresh; themeRefresh=function(){ _thRefreshS(); thSymbols(); };
const _renderSym=render; render=function(){ _renderSym(); thSymbols(); };
// The slot machine's name follows the theme (Lodge keeps "Jingle Jackpot").
function thSlotTitle(){ if(S.mode!=='casino'||S.ctab!=='slots') return; const h=document.querySelector('#view .ghead h2'); if(!h) return; const k=curTheme(); h.textContent=k==='lodge'?'Jingle Jackpot':TTHEMES[k].name+' Slots'; }
const _thRefreshT=themeRefresh; themeRefresh=function(){ _thRefreshT(); thSlotTitle(); };
const _renderSlT=render; render=function(){ _renderSlT(); thSlotTitle(); };
