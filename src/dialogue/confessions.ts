import { parseBank } from './bank';

/** Confession-room monologues. Same format as the line bank. Openers are voice-specific, bodies carry the facts. */
export const CONFESS = parseBank(`
# open
any: Okay, nakaupo na ako. | Hello po. Ako ulit. | So, eto na nga.
mar: Okay, upo muna. Marami 'to. | Yah, may oras ka ba? Kasi may listahan ako.
kan: Uy, ang lambot ng upuan. Dito na lang ako matutulog. | Yah, magkano ang isang oras dito?
qui: ...Hi. | Maikli lang 'to.
dra: *huminga nang malalim* Handa na ba ang camera? Kasi ako, hindi. | Yah. Sinubukan kong maging matatag.
fli: Hi, Yah. Miss mo 'ko? | Okay ba 'yung ilaw? Okay ba ako?
com: Diretso na tayo, Yah. | Okay. Strategy report.
sof: Hi, Yah. Okay lang po ba kayo diyan? | Pasensya na kung maiiyak ako.
clo: What's up, Philippines! Your favorite housemate is back. | Teka, saan ang camera? Ah, ayan. Hi!
str: Tatlong punto lang, Yah. | Isara natin nang mabuti ang pinto.
pea: Magandang araw, Yah. Salamat sa tahimik na kuwarto. | Kailangan ko lang ng limang minutong tahimik.

# like
any: Si {X}, masaya akong nandito siya. Dahil sa {M2}, mas naging malapit kami. | Kung may isang taong pinagkakatiwalaan ko rito, si {X} 'yon.
mar: Si {X}? Pasok sa inner circle ko. Alam niya ang alam ko, at 'yan ang pinakamataas na karangalan.
kan: Si {X}, tumatawa sa jokes ko. Pamilya ko na 'yon.
qui: Komportable ako kay {X}. Bihira 'yon.
dra: Si {X} ang sandalan ko sa teleseryeng 'to!
com: Si {X}, malakas. Gusto ko siyang kasama. Hanggang finals.
str: Si {X}, maaasahan. At may boto. Pareho mahalaga.

# dislike
any: Si {X}... ang hirap niyang pakisamahan. Lalo na pagkatapos ng {M2}. | Hindi ko alam kung bakit ganoon si {X} sa akin. Napupuno na ako.
mar: Si {X}? Marami akong puwedeng sabihin. Marami rin akong nasabi na.
kan: Si {X}, kung pagkain siya, 'yung kanin na nakalimutang takpan.
qui: Umiiwas ako kay {X}. Mas tahimik ang buhay.
dra: Si {X} ang kontrabida ng season ko, Yah! Itala ninyo!
com: Si {X}, pabigat o banta. Depende sa araw.
sof: Sinusubukan kong intindihin si {X}. Pero nasasaktan na rin ako.
clo: Si {X}, inaagawan ako ng screen time. Bilang ko.
str: Si {X}, unpredictable. Ayoko ng ganyan sa bilang ko.
pea: Gusto kong maayos kami ni {X}. Pero dalawa dapat ang gusto.

# crush
any: Sige na nga, aaminin ko. May gusto ako kay {X}. | Pag dumadaan si {X}, nakakalimutan ko ang sinasabi ko.
mar: Ang dami kong alam na sikreto, pero ito ang sa akin: si {X}. Huwag ninyong ilabas. ...Ilalabas ninyo, 'no?
kan: Si {X}. Nauubusan ako ng joke pag nandiyan siya. Delikado 'yon sa career ko.
qui: Puno na ng mukha ni {X} ang sketchbook ko. 'Yun na 'yon.
dra: Si {X}! Bakit mo 'to ginagawa sa puso ko?!
fli: Akala ko laro lang kami ni {X}. Ngayon hindi ko na alam kung sino ang nahuhulog.
com: Distraction si {X}. Magandang distraction.
str: Hindi kasama sa plano si {X}. 'Yun ang problema.

# violator
any: Yah, tungkol sa violation ko. Kasalanan ko 'yon, hindi ko na uulitin. | Opo, nahuli ako sa {N}. Wala akong palusot.
mar: Yah, 'yung {N} ko, may paliwanag ako. Mahaba. May mga pangalan.
kan: Yah, pasensya na sa {N}. Puwede bang installment ang parusa?
qui: Mali ako. 'Yon lang.
dra: Isang {N} lang, Yah, pero parang gumuho ang pangalan ng pamilya namin!
fli: Yah, 'wag ka nang magalit. Bagay ba sa akin ang pasaway?
com: Tinanggap ko ang parusa. Babawi ako sa challenge.
sof: Nahihiya po ako. Ayokong may madamay dahil sa akin.
clo: Okay, aminado ako sa {N}. Pero sana naka-HD 'yung footage.
str: Kinuwenta ko ang risk ng {N}. Mali ang kuwenta ko.
pea: Ako pa naman ang laging nagpapaalala ng rules. Sorry, Yah.

# blamed
any: Naparusahan kaming lahat dahil kay {X}. Unfair, Yah. | Galit ako kay {X}, pero lilipas din siguro.
mar: Si {X} ang may sala, buong barangay ang nagbayad.
kan: Salamat kay {X}, diet kami lahat. Libre pa.
dra: Dahil kay {X}, nagdurusa ang mga inosente!
com: Kung hindi kaya ni {X} ang rules, huwag niya kaming idamay.
sof: Nainis ako kay {X}, pero mukhang mas nahihirapan siya.
str: Isang pagkakamali ni {X}, maraming boto ang nagalaw.
pea: Kinausap ko sila na huwag pagtulungan si {X}.

# strategy
any: Kailangan kong mag-isip. Ang daming malakas dito. Si {X}, binabantayan ko. | Laro 'to, Yah. Kaibigan ko sila, pero laro 'to.
mar: Impormasyon ang sandata ko. Si {X}, hindi niya alam na alam ko.
com: Si {X} ang kailangan kong talunin. Pag wala siya, akin na 'to.
str: Kung kukuwentahin ko ang boto, si {X} ang susi. Kakampi o kalaban, siya ang susi.
clo: Ang plano ko, maging iconic. Pangalawa lang si {X} diyan.

# nominated
any: Nominado ako. Masakit, hindi ko itatanggi. Gusto ko pang manatili. | Tinatanong ko kung ano ang mali ko. Pero lalaban ako.
kan: Nominado ako. First time kong ma-nominate na walang award.
qui: Nominado. Okay. ...Hindi okay.
dra: NOMINADO AKO, DIREK! Ang puso ko, nominado rin sa pagkabasag!
com: Sige, i-nominate nila ako. Babalik ako na mas malakas.
sof: Nominado ako. Sana hindi sila nahirapan sa desisyon nila. ...Ang sakit pala.
clo: Nominado ako, so... trending na ba? #Save{S}?
str: Mali ang basa ko sa bilang. Hindi na mauulit.

# won
any: Nanalo ako! Hindi pa rin ako makapaniwala. | Kailangan ko 'yung panalong 'yon.
kan: Nanalo ako! Pakisabi sa mga teacher ko, buhay pa ako at may silbi.
qui: Panalo. ...Masaya ako.
com: Panalo. Tulad ng plano. Next.
dra: NANALO AKO! Para 'to sa lahat ng hindi naniwala! At sa naniwala, konti lang kayo pero salamat!

# lost
any: Natalo ako. Ang bigat pa rin sa dibdib. | Babawi ako sa susunod. Kailangan.
kan: Natalo ako, pero may dignidad. Joke, wala rin.
com: Ayoko pag-usapan ang talo. ...Paulit-ulit sa utak ko.
sof: Okay lang matalo. Mas inaalala ko 'yung team ko.

# secret
any: May hindi pa ako sinasabi sa kanila. {secret}. Huwag muna sana. | Yah, sikreto muna natin 'to: {secret}.
kan: May confession ako. Literal. {secret}. Bawal tumawa.
dra: Dala-dala ko 'to mula nang pumasok ako: {secret}! Ang bigat!

# lonely
any: Ang daming tao rito, pero minsan pakiramdam ko mag-isa ako. | Miss ko na ang bahay. Kahit 'yung ingay ng kapitbahay.
kan: Alam ninyo, tahimik pala pag walang tumatawa.
qui: Sanay ako mag-isa. Pero iba dito.

# irritated
any: Napipikon na ako rito, Yah. Konting-konti na lang. | Kung may magtanong pa kung okay ako, sasagot na ako ng totoo.
pea: Kahit ako, may hangganan. Malapit na.

# happy
any: Masaya ako ngayon. 'Yun lang. Gusto ko lang sabihin. | Hindi ko inakalang mag-e-enjoy ako nang ganito.
mar: Ang saya ngayon! Ang daming ganap, ang daming laman ng puso ko. At ng notes ko.
dra: Yah, masaya ako. Nakakatakot. Baka may plot twist.

# evictedfriend
any: Umalis na si {X}. Hindi pa rin ako sanay. | Tuwing kakain, naghahanap ako ng isang plato para kay {X}.
dra: Kinuha ninyo sa akin si {X}! ...Hindi ko kayo sinisisi. Konti lang.

# goal
any: Pag gusto ko nang sumuko, naaalala ko: {W}. | {W}. 'Yan ang dahilan. Kahit nakakapagod.

# alliance
any: Kami ni {X}, may usapan. Hanggang dulo sana. | Sa laro na 'to, si {X} ang kakampi ko. Sana ako rin sa kanya.
str: May kasunduan kami ni {X}. Gumagana habang pareho kaming may pakinabang.

# jealous
any: Hindi ako nagseselos kay {X}. ...Oo na, nagseselos ako. | Nakita ko sila ni {X}. Okay lang naman. Hindi.
dra: Si {X}! Nasa gitna ng kuwento KO!

# end
any: 'Yun lang po. | Sige, balik na ako sa kanila. | Salamat sa pakikinig.
mar: 'Yan muna. May paparating pang updates. | Sa atin lang 'to ha. Sa inyo, at sa buong Pilipinas.
kan: Tapos na. Saan ang exit fee? | O siya, may lulutuin pa akong punchline.
qui: Okay na. | 'Yun lang.
dra: Cut! ...Wala bang magsasabi ng cut? | Salamat, Yah. Punas luha muna ako.
fli: Miss ninyo na ako niyan. | Kindat muna bago umalis.
com: Laban. | Balik ensayo.
sof: Salamat po. Ingat kayo diyan. | Kumain na po ba kayo, Yah?
clo: Don't forget to vote! Love you, bye! | And cut. Ang ganda no'n.
str: Off the record 'yan, kung may ganoon. | 'Yan ang bilang ko ngayon.
pea: Salamat. Gumaan ako. | Balik na ako, baka may nag-aaway na.
`);
