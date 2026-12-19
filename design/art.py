import random as r
r.seed(70)
print("""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 300">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#211c1a"/><stop offset=".63" stop-color="#a64a24"/><stop offset="1" stop-color="#ff9e55"/></linearGradient>
<radialGradient id="gl"><stop stop-color="#ffdc99" stop-opacity=".5"/><stop offset="1" stop-color="#ffc7ab" stop-opacity="0"/></radialGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffbd80"/><stop offset=".4" stop-color="#ff6200"/><stop offset="1" stop-color="#e24600"/></linearGradient>
<g id="wheel"><circle r="32" fill="#141414" stroke="#514440" stroke-width="3"/><circle r="20" stroke="#a097b2" stroke-width="4" fill="#454141"/><circle r="10" fill="#181818"/></g>
</defs>
<path fill="url(#sky)" d="M0 0H800V300H0Z"/>
<circle cx="523" cy="90" r="162" fill="url(#gl)"/><path fill="#fff5bc" d="M539 30A59 59 0 1 0 579 119A65 65 0 0 1 539 30"/>
""")
for i in range(100):
 x=r.randint(15,800);y=r.randint(0,160)
 print(f'<path transform="translate({x} {y}) scale({r.choice([.16,.24,.3,.7,1])})" fill="#ffedcb" d="M0 -6Q0 0 4 0Q0 0 0 6Q0 0 -4 0Q0 0 0 -6"/>')
for x,y in [(255,75),(580,136),(694,55),(150,115),(422,120)]:
 print(f'<path transform="translate({x} {y})" fill="#ffbc86" opacity=".22" d="M-90 0Q-77 -7 -55 -6Q-45 -20 -22 -15Q4 -58 36 -17Q58 -19 62 -6L105 0"/>')
for x in range(0,800,24):
 y=r.randint(150,200); print(f'<path fill="#793921" d="M{x} {y}h25v100h-25"/>')
for x,y,w in [(140,186,310),(421,158,353),(561,124,58),(620,144,52)]:
 print(f'<path fill="#321e18" d="M{x} {y}h{w}V255H{x}Z"/><path stroke="#f88a4d" stroke-width="3" d="M{x-4} {y}h{w+8}"/>')
 for xx in range(x+6,x+w-8,13):
  for yy in range(y+7,235,21):
   col=r.choice(['#ffbb59','#ffe88b','#5c3124','#633223'])
   print(f'<rect x="{xx}" y="{yy}" width="6" height="11" fill="{col}"/>')
print("""<path fill="#32231e" stroke="#be653c" stroke-width="2" d="M590 237V98H586V91H592V80Q594 64 611 60L613 39L615 60Q632 64 634 80V91H640V98H636V237"/>
<circle cx="613" cy="111" r="10" fill="#ffe595"/><path stroke="#271c43" stroke-width="2" d="M613 104v7l6 3"/>
<path stroke="#ffc675" stroke-width="4" stroke-dasharray="5 6" d="M598 84h32M598 136h32M598 153h32M598 170h32"/>
""")
for x in [155,222,258,304,461,512,556,680,712,758,795]:
 y=r.randint(165,218) if x<740 else r.randint(90,140)
 print(f'<path fill="#1e1918" d="M{x} 260l-3 -{255-y}h6L{x+5} 260"/>')
 for i in range(17):
  print(f'<circle fill="#1e1918" cx="{x+r.randint(-22,22)}" cy="{y+r.randint(-20,20)}" r="{r.randint(9,23)}"/>')
print("""<path fill="#131313" d="M0 234Q360 245 800 227V300H0"/>
<path stroke="#533226" stroke-width="2" d="M200 265H650M550 282H790M680 256H800M140 282H340"/>
<ellipse cx="413" cy="273" rx="180" ry="9" fill="#090909"/>
<g transform="translate(30 -7)">
<use href="#wheel" x="271" y="247"/><use href="#wheel" x="465" y="247"/>
<path fill="url(#gold)" stroke="#211d1b" stroke-width="4" d="M235 232Q239 189 286 185L335 175L354 234H399Q435 218 408 162L430 157L452 219L425 255H323L311 234Z"/>
<path fill="url(#gold)" d="M422 239Q442 186 504 219L511 229Q470 219 422 239"/>
<path fill="#242120" d="M260 175Q260 168 269 168H361V191H277Q260 192 260 175"/>
<path stroke="#ffa831" stroke-width="8" d="M425 169L448 214"/>
<path fill="#ff5700" d="M400 152Q417 135 441 145V166H406Z"/><ellipse cx="441" cy="155" rx="6" ry="12" fill="#fffbc0"/>
<path fill="#ffefa4" opacity=".18" d="M444 146L630 109V209L444 164"/>
<rect x="222" y="101" width="86" height="69" rx="9" fill="#ff5200" stroke="#211b19" stroke-width="4"/>
<rect x="220" y="103" width="89" height="16" rx="4" fill="#ff884a"/>
<path fill="#fff" transform="translate(251 124) scale(0.28)" d="M50 4 C25 4 7 23 7 47 C7 56.5 9.5 64 13.5 72.5 C23 73.5 37 73.2 48.5 73.2 C52.2 73.2 54 75 54 78.8 L54 97 A3.3 3.3 0 0 1 47.4 97 L47.4 82.8 C47.4 81.2 46.2 80.5 44.5 80.5 C34 80.5 23.5 80.2 16.5 78.8 C25 97 38 113.5 50 126 C62 113.5 79.5 92 90 50.5 C80 51.8 68 51.5 56.5 51.5 C52.8 51.5 51 49.7 51 45.8 L51 27 A3.3 3.3 0 0 1 57.6 27 L57.6 42.2 C57.6 43.8 58.8 44.5 60.5 44.5 C71 44.5 82 44.8 92 46 C92.5 22.5 74.5 4 50 4 Z"/>
<path fill="#191919" d="M317 153L395 177Q406 181 399 198L379 230H358L366 200L325 190Q301 186 317 153"/>
<path fill="#fff5df" d="M358 223L380 225L397 231V237H352Z"/>
<path fill="url(#gold)" stroke="#211b19" stroke-width="4" d="M356 90Q326 91 315 122L302 166L363 171L369 145L402 158L412 143L377 122Z"/>
<path fill="#eb9364" d="M353 82L347 100L363 107L377 87Z"/>
<path fill="#141414" d="M345 89Q323 50 362 44Q396 44 386 91L367 101Z"/>
<path fill="url(#gold)" stroke="#241c1a" stroke-width="3" d="M336 81Q322 43 362 38Q385 38 391 63H369L358 85Z"/>
<path stroke="#fff5ab" stroke-width="3" fill="none" d="M339 63Q341 46 360 44"/>
<path fill="#141414" d="M399 157Q397 135 417 143L424 155Z"/>
<path stroke="#ffda89" stroke-width="3" stroke-linecap="round" d="M154 126H202M181 146H210M122 167H193M154 220H212"/>
</g></svg>""")
