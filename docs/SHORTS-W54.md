# Week 54 Shorts: what week 53 taught us

Views on 31 Dec (public counters): SwapCountries 31.6k, NoOffside 11.1k, Anfield 2.2k, Fergie 2.0k, Maradona/Sheffield 1.3k, Truce 1.1k, Ronaldo Euro 2016 1.0k.

Retention (YouTube Analytics, 31 Dec): Truce 112 %, Anfield 103 %, NoOffside 101 %, Swap 98 %, Fergie 85 %, Maradona 68 %. The 40-45 s Shorts of week 52 sat at 51-78 %.
So 25-30 s holds people, and good retention alone does not bring views: Truce and Anfield kept viewers but fewer stopped to watch (engaged share 44-49 % against 52-55 % for the winners). The topic and the first picture decide.
Maradona fell from 118 % to 79 % between 15 % and 25 % of its length: a block of history told in stills.

Rules taken from it
- The premise must be readable in one second without knowing history: a superstar in the wrong place, or a rule that is gone. Stories about one old match, a coach or a rumour stop at 1-2k.
- The title is always "What if ...". Titles that state a fact ("Maradona nearly signed", "The injury that won ...") did worst.
- The ending is a punchline, not a summary. Fans must want to argue.
- Viewers wrote twice that Ronaldo has a double chin: the jaw was wider than the cheekbones. Fixed in `src/rig/head/geo.ts` for every face.
- The voice was slow (2 words/s). `tools/vo/tempo.py <Id> 1.14-1.17` speeds a finished take up.

New pieces: `src/scenes/v.tsx` (vertical stadium, camera, odometer, score plate, `Strike` = shot in two pictures with goal / save / catch), kits morocco, norway, spain2026, newells, characters brahim, mendy, regragui, odegaard, baggio@old, romario@old, messi@tall, messi@tall9.

Sources
- Goal 1,000: 992 goals on 28 Dec 2026, no match before 1 Jan (cr7counter.com, goal.com); Messi lay down behind the wall for PSG v Man City, 28 Sep 2021 (espn.com 37621076).
- No penalties: Ronaldo 186 penalties, 806 other goals; Messi 937 goals, 110-115 penalties depending on the source, so "820+" (messistat.com, messivsronaldo.info, ronaldostats.app). 2022 final without penalty goals = 2-1 (Messi 23p, Di Maria 36, Mbappe 80p, 81, Messi 108, Mbappe 118p). 1994 final 0-0; 17 Jul 1994 - 31 Dec 2026 = 17.07m minutes.
- Yamal: Regragui went to Barcelona, Yamal chose Spain in Aug 2023 (seneweb, moroccoworldnews); AFCON final 18 Jan 2026: Diaz's Panenka caught by Mendy in 90+24, Senegal won 1-0 aet, title confirmed by CAS on 24 Nov 2026; Morocco's only title 1976; World Cup final 2026 Spain 1-0 Argentina aet (fifa.com).
- Tall Messi: 1.70 v 1.87 m; Newell's did not keep paying for the treatment, Barcelona did, he moved at 13 (irishtimes.com, bleacherreport.com).
- Haaland: born in Leeds, 21 Jul 2000; semi-final Argentina 2-1 England (Gordon 55, Enzo 85, Lautaro 90+2).
- Keeper Ronaldo: 2.56 m header v Sampdoria, 18 Dec 2019 (juventus.com); crossbar 2.44 m.
