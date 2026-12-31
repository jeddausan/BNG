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
dra: NOMINADO AKO, YAH! Ang puso ko, nominado rin sa pagkabasag!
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

/** Street layer: more punchlines for each topic, plus Yah's comeback (`yah.<topic>`). Sad topics get a kind answer, not a roast. */
const STREET = parseBank(`
# open
any: Yah, pa-spill. Puno na ang tangke. | Okay, naka-upo na ako sa trono. Simulan na ang drama. | Yah, wala munang judge ha. Mamaya na.
mar: Yah, isara ang pinto. Hindi 'to chismis, public service 'to. | Mhie, este Yah, may tea ako. Mainit pa, bagong kulo.
kan: Yah, gulong ang upuan? Kaya pala umiikot ang buhay ko. | Monobloc na may korona. Ako 'to, mura pero may dating.
qui: Upo lang ako. Tapos alis.
dra: Yah, ihanda ang timba. Hindi 'to patak, baha 'to!
fli: Yah, bagay ba sa akin ang trono? Hanap ko na lang, ka-share.
com: Yah, bilisan natin. May mga tatalunin pa ako.
sof: Yah, puwede po bang humingi ng tissue? Dalawa po. Sige, isang rolyo.
clo: Yah, 'yung anggulong mukhang mayaman ha. | Mic check. Main character, reporting for duty.
str: Yah, off cam ba 'to? Hindi? Sige, babaguhin ko ang kuwento.
pea: Yah, dito muna ako. Sa labas, apat ang nag-aaway sa isang kutsara.

# like
any: Si {X}, solid. Pag may ulam 'yan, may ulam din ako. | Kay {X} lang ako kampante. Alam niya ang baho ko, tahimik pa rin siya.
mar: Si {X}, legit. Nagkuwento ako, hindi kumalat. Kinabahan nga ako, sira ba siya?
kan: Si {X}, pag bumagsak ako, tatawa muna bago tumulong. Ganoon ang tunay.
clo: Si {X}, taga-picture ko 'yan. Kita pati paa. 'Yan ang loyalty.

# dislike
any: Si {X}, Yah, parang group project. Ako ang gumagawa, siya ang nagre-report. | Dahil sa {M2}, naka-mute na sa puso ko si {X}. | Ayoko ng gulo, Yah. Pero si {X}, naka-subscribe yata sa gulo.
mar: Si {X}, plastic. Kung ibebenta sa junk shop, paldo tayo.
kan: Si {X}, parang signal sa probinsya. Nandiyan pag hindi mo kailangan. | Hindi ko sinasabing masama si {X}. Sinasabi ko lang na lumalayo pati lamok.
dra: Pinatawad ko na si {X}! ...Bukas. Ngayon, hindi pa!
com: Si {X}, ang ingay sa sala, ang tahimik sa challenge.
fli: Kahit si {X}, hindi ko mabola. Ganoon na kalala.

# crush
any: Yah, marupok ako. Ngumiti lang si {X}, may pangalan na ang magiging anak namin. | Si {X}... wala lang. Wala lang talaga. Yah, bakit ako pinagpapawisan?
mar: Yah, ako ang source, ako ang topic, ako ang biktima. Crush ko si {X}.
kan: Tinanong ako ni {X} kung kumain na ako. Yah, busog ako hanggang Huwebes.
fli: Ako ang bumabanat, pero kay {X}, ako ang tinatamaan. Mali ang direksyon!
sof: Tinirhan ko ng ulam si {X}. Sabi ko sobra. Yah, hindi 'yon sobra. Akin 'yon.
qui: Binati ako ni {X}. Sabi ko, 'Thursday.' Miyerkules pa noon.

# violator
any: Yah, sa {N}, guilty. Pero grabe ang CCTV ninyo, pati konsensya ko nahagip. | Akala ko lusot ang {N}. Nakalimutan kong walo ang camera dito.
kan: Yah, hindi ako pasaway. Advance lang ako mag-explore ng bawal.
clo: Yung {N}, aminado. Pero aminin din natin, ang ganda ng pasok ko sa frame.

# blamed
any: Isa ang nagkamali, lahat naghugas. Salamat, {X}. Ang kinis na ng kamay ko.
kan: Si {X} ang nag-order ng kasalanan, kami ang nagbayad. Wala man lang sukli.
dra: Inosente ako, Yah! Dinamay ako ni {X}! Kuko ko ang nagbayad!

# strategy
any: Kaibigan ko si {X}. Kaya nga alam ko kung saan siya matatalo. | Tahimik lang ako, Yah. Pero si {X}, may sariling pahina na sa notes ko.
mar: Hindi ako naninira, Yah. Naglalabas lang ako ng impormasyon kay {X} nang paunti-unti. Parang teleserye.
kan: Ang strategy ko kay {X}, patawanin siya hanggang makalimutan niyang kalaban ako.
com: Si {X}, warm-up. Finals ang totoong laban.
str: Tatlong hakbang na akong nauna kay {X}. Yung pang-apat, iniisip ko pa.

# nominated
any: Nominado ako, Yah. Kanina lang nakikikain sila sa ulam ko. | So nominado ako. Ang sarap pa naman ng yakap nila kanina. May resibo pala.
mar: Nominado ako at HULI kong nalaman? Ako?! Nakakahiya sa propesyon ko.
kan: Nominado ako. Sabi nila, walang personalan. Buong pangalan ko ang sinabi.
fli: Nominado ako. Ganito pala ma-reject nang by group.
pea: Ako na ang taga-ayos, ako pa ang nominado. Sige, peace pa rin. Masakit na peace.

# won
any: Paldo, Yah! Sana nakita ng nagsabing hanggang kain lang ako! | Panalo! Hindi ako mayabang. Pero pakiulit nga 'yung replay, mga anim.
clo: Panalo, naka-ayos pa ang buhok. Ganyan ang multitasking.
sof: Nanalo ako, Yah! Naiyak ako. Naiyak din ako kahapon, pero iba 'to.

# lost
any: Awit, Yah. Binigay ko ang best ko. Hindi pala kasya. | Talo. Pero sa pagod, ako ang champion.
dra: Natalo ako, Yah! Pakibaba ng bandila sa kalahati!
clo: Talo, pero ako ang may pinakamagandang slow-mo. Moral victory.

# secret
any: Yah, atin-atin lang, tapos ng walong camera: {secret}. | Okay, eto na ang sikretong malupit: {secret}. Pag kumalat, si Yah ang suspek.
mar: Lagi akong may chismis sa iba. Ngayon, sa sarili ko naman: {secret}. Ang sakit pala sa ganitong side.

# lonely
any: Ang ingay ng bahay, Yah. Pero 'yung boses na hinahanap ko, nasa labas.
kan: Ako ang nagpapatawa rito, Yah. Minsan gusto ko ring may magtanong kung okay ako.
mar: Alam ko ang kuwento ng lahat. Wala pang nagtatanong ng sa akin.

# irritated
any: Yah, isang 'relax ka lang' na lang, hindi na ako magre-relax. | May umubos ng ulam at nag-iwan ng isang butil. Isang butil, Yah. Para hindi siya ang maghuhugas.
kan: Yah, 'yung pasensya ko, parang load. Expired na, wala pang promo.
sof: Mabait ako, Yah. Pero nag-uumpisa nang mag-resign ang pagiging mabait ko.

# happy
any: Good vibes, Yah. Walang nag-away, may kanin pa. Ano pa ba ang hahanapin ko? | Ang saya ko, Yah. Kinakabahan tuloy ako, baka may bayad.
kan: Masaya ako, Yah. Paki-screenshot, bihira 'to.

# evictedfriend
any: Wala na si {X}. Pati 'yung hilik niya, miss ko. Hindi ko akalaing masasabi ko 'yon.
kan: Umalis si {X}, naiwan ang tsinelas. Isa lang. Pati tsinelas, naghihintay.

# goal
any: Bakit ako nandito? {W}. Kaya kahit pikon na ako, laban lang. | Biro-biro lang ako rito, Yah, pero seryoso 'to: {W}.

# alliance
any: Kami ni {X}, solid. Walang iwanan. Maliban kung may immunity, usapan natin 'yan.
mar: Alyansa kami ni {X}. Sikreto 'yon. Siguro mga anim lang ang nakakaalam.
kan: May alyansa kami ni {X}. Ang plano, hindi pa alam. Pero may handshake na.

# jealous
any: Selos? Ako? Kay {X}? Yah, ang init lang dito. | Hindi ako nagseselos. Napansin ko lang na labing-apat na beses silang tumawa ni {X}.
kan: Hindi ako selos kay {X}. Nagbibilang lang ako ng tawa, hobby ko 'yon.
fli: Akin ang mga banat na 'yon, Yah! Ni-recycle ni {X}!

# end
any: Ayan, na-spill na. Pakipunasan na lang, Yah. | Sige na, baka maubusan ako ng ulam.
mar: Kung may magtanong, umihi lang ako. | To be continued, Yah. May source pa akong hinihintay.
kan: Resibo ko, Yah? May discount ba ang suki? | Bukas ulit, Yah. Same time, bagong trauma.
qui: Alis na.
dra: Yah, pakilabas na ng timba. Puno na.
clo: Yah, pakilagyan ng sad music. Yung bagay sa ilong ko.

# yah.like
any: Sana all may ganyang tropa. Ako, camera lang ang kausap. | Ingatan mo 'yan. Mahirap humanap ng taong marunong maghugas at makinig.
# yah.dislike
any: Naitala na. May folder ka na rito, at makapal. | Noted, beh. Pareho kayo ng sinabi, magkaiba lang ng pangalan. | Uminom ka muna ng tubig. Malamig.
# yah.crush
any: Alam na ni Yah. Alam na ng camera. Siya na lang ang hindi. | Marupok ka, pero magaling umamin. Sa akin nga lang. | Huminga ka, beh. Hello pa lang 'yon.
# yah.violator
any: Tanggap ang sorry. Tuloy ang parusa. | Magaling umamin. Mas magaling sana kung hindi inulit.
# yah.blamed
any: Ganyan talaga pag tropa. Damay ang isa, basa ang lahat. | Salamat sa paghuhugas. Ngayon lang kuminang ang mga plato.
# yah.strategy
any: Magaling. Yung kausap ko kanina, ganyan din ang plano sa'yo. | Utak wais. Sana wais din sa pagtitiklop ng kumot.
# yah.nominated
any: Laban lang. Hindi pa tapos ang boto, at hindi ka pa tapos. | Masakit 'yan, beh. Pero nandito ka pa. Gamitin mo.
# yah.won
any: Paldo! Ngayon, sino ang maghuhugas ng plato? Ikaw pa rin. | Ang galing mo. Huwag lang lumaki ang ulo, isa lang ang korona rito.
# yah.lost
any: Talo ngayon, bawi bukas. Kumain ka muna. | Awit. Pero nakita ni Yah na hindi ka sumuko.
# yah.secret
any: Ligtas ang sikreto mo sa akin. Sa editor, hindi ako sigurado. | Hala. Sige, wala akong narinig. Pero naka-record.
# yah.lonely
any: Naririnig kita. Hindi ka mag-isa rito, kahit minsan ganoon ang pakiramdam. | Balik ka rito kahit anong oras. Bukas lagi ang pinto ni Yah.
# yah.irritated
any: Kalma, beh. Hinga. Huwag munang humawak ng kawali. | Naiintindihan ni Yah. Doon ka muna sa pool, malamig ang ulo ng tubig.
# yah.happy
any: Ayan ang gusto ni Yah. Huwag mong hanapan ng problema. | Namnamin mo 'yan. Bihira ang araw na may kanin at kapayapaan.
# yah.evictedfriend
any: Nami-miss mo siya dahil totoo ang samahan ninyo. Baunin mo 'yon. | Ipagpatuloy mo ang laban, para sa inyong dalawa.
# yah.goal
any: Malinaw ang dahilan mo. Huwag mong bibitawan. | 'Yan ang laban na totoo. Naniniwala si Yah sa'yo.
# yah.alliance
any: Solid daw. Tingnan natin pag nominasyon na. | May handshake ba? Pag may handshake, seryoso.
# yah.jealous
any: Hindi raw. Sige, hindi raw. | Beh, halata ka hanggang Camera 8.
`);
for (const [beat, voices] of Object.entries(STREET)) for (const v in voices) ((CONFESS[beat] ??= {})[v] ??= []).push(...voices[v]);

/** Sticker on each confession card. */
export const TOPIC_TAG: Record<string, string> = { like: 'Solid tropa', dislike: 'Init ulo', crush: 'Marupok alert', violator: 'Huli ka, beh', blamed: 'Damay-damay', strategy: 'Utak wais', nominated: 'Nominado', won: 'Paldo', lost: 'Awit', secret: 'Sikretong malupit', lonely: 'Miss ang bahay', irritated: 'Konti na lang', happy: 'Good vibes', evictedfriend: 'Miss ang tropa', goal: 'Para sa pangarap', alliance: 'Kampihan', jealous: 'Di raw selos' };
