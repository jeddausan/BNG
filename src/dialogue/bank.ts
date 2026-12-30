import { GENGGENG } from './genggeng';
import type { VoiceId } from '../sim/types';

/**
 * Line bank. Each `# beat` holds lines per voice (3-letter key) separated by " | ".
 * Slots: {L} listener, {A} address term, {X} subject person, {Y} second person in a rumor,
 * {M} shared-memory phrase, {G} gossip text, {F} ulam of the day, {N} task or event name, {W} speaker's goal.
 */
const RAW = `
# greet
any: Uy, {L}. | {L}, busy ka? | {A}, may minuto ka? | Oy, nandito ka pala. | Kumusta ka na, {L}?
mar: {A}, upo ka dito, may tanong ako. | {L}! Saan ka galing? Bakit ganyan mukha mo? | Psst. {L}. Lapit. | Kanina pa kita hinahanap, {A}. May updates ka ba?
kan: {L}! Akala ko display ka lang dito. | Uy, gising pala ang pag-asa ng bayan. | {A}, para kang resibo, bigla ka na lang sumusulpot. | Oh, sino nagpalabas sa'yo?
qui: Uy. | {L}. | Nandito ka rin pala. | Hm. Upo ka.
dra: {L}! Salamat at dumating ka, muntik na akong mawalan ng pag-asa. | Naku, {L}, kung alam mo lang ang araw ko! | {A}, hawakan mo kamay ko. May nangyari.
fli: Uy, {L}. Lalo yatang lumiwanag dito. | Kaya pala gumanda araw ko, padating ka. | {L}, saan ka ba nagtatago? Sayang ang view.
com: {L}. Ready ka na ba sa susunod na challenge? | Uy, {L}. Nag-warm up ka na? | {L}, tingin nga. Mukhang kulang ka sa tulog ah.
sof: Hi, {L}. Kumain ka na ba? | {L}, okay ka lang? Napansin ko lang. | Uy, {A}. Tabi tayo? | Nandito lang ako ha, kung gusto mo ng kausap.
clo: {L}! Sakto, maganda ang ilaw dito. | Hi {L}! Sa kaliwa ka, better angle ko 'to. | Okay, {L}, natural lang tayo ha. May camera sa taas.
str: {L}. Sandali lang 'to. | May napapansin ka ba nitong mga araw, {L}? | {L}, sakto. Gusto ko marinig ang opinyon mo.
pea: Kumusta, {L}? Yung totoo ha. | {L}, pahinga ka muna dito. | Uy, {L}. Tahimik ngayon, sarap.

# agree
any: Totoo 'yan. | Oo nga, 'no. | Sang-ayon ako diyan. | Ikaw na nagsabi niyan, ha. | Ay, same.
mar: Omsim! Sabi ko na nga ba, hindi lang ako ang nakapansin. | Diba? Diba! Sinabi ko na 'yan kay unan ko kagabi. | Correct ka diyan, {A}. I-screenshot sa isip.
kan: Tumpak. Bigyan ng jacket! | Tama ka diyan, minsan lang 'to kaya i-record natin. | Oo nga. Nakakainis pag may sense ka.
qui: Oo. | Tama. | Napansin ko rin. | Mm. May punto ka.
dra: Ramdam na ramdam ko 'yan sa buto ko! | EXACTLY! Bakit parang tayo lang ang nakakaintindi? | Diyos ko, {A}, isinulat mo ba ang talambuhay ko?
fli: Ang galing mo talaga magbasa ng tao. Basahin mo nga ako. | Sige, panalo ka na. Kanina pa naman. | Agree ako. Kahit hindi ko narinig lahat, ang ganda mo kasing magsalita.
com: Tama. Ganyan dapat mag-isip. | Yan ang mindset. | Agree. Walang excuses.
sof: Oo, {L}. Naiintindihan kita. | Hindi ka nag-iisa diyan, promise. | Salamat at sinabi mo. Ganyan din ako minsan.
clo: Ay, quotable! Ulitin mo nga, mas mabagal. | True! Pang-caption 'yan. | Slay ka diyan, {A}.
str: May basis ka. Isasama ko 'yan sa iniisip ko. | Pareho tayo ng basa. Good. | Logical. Bihira 'yan dito.
pea: Maganda pagkakasabi mo. | Oo, at sana marinig din 'yan ng iba. | Tama ka, {L}. Dahan-dahan lang tayo.

# dismiss
any: Hindi ko alam diyan, ha. | Ewan ko sa'yo. | Next topic, please. | Parang hindi naman.
mar: Luh, saan mo nakuha 'yan? Walang ganyan sa sources ko. | Ay, hindi 'yan ang narinig ko. | Sure ka? Kasi iba ang version ni nobody.
kan: Teka, tinawagan ng utak ko, busy daw. | Ang lalim. Muntik na akong malunod sa kawalan. | {A}, pahiram ng logic mo, isosoli ko agad.
qui: Hindi. | ...Sige. | Hindi ako kumbinsido. | Ikaw bahala.
dra: Wow. Wow! Sa'yo ko pa talaga maririnig 'yan? | Hindi ko kaya ang ganitong energy ngayon. | Pakiulit? Kasi nasaktan yata ako.
fli: Hmm, cute ka, pero mali. | Hindi kita gets, pero sige, titigan na lang kita. | Naku, {L}, pinapahirapan mo naman akong sumang-ayon.
com: Excuse lang 'yan. | Hindi 'yan mananalo dito. | Sa resulta tayo mag-usap.
sof: Iba yata tingin ko diyan, pero okay lang ha. | Hmm, baka may hindi lang tayo alam. | Sorry, {L}, hindi ko kayang umoo diyan.
clo: Ay, hindi 'yan magte-trend. | Hmm, off-brand sa akin 'yan. | Cut. Ulitin natin 'yung topic.
str: Interesting. Sino pa ang sinabihan mo niyan? | Kulang ka sa data. | Tatandaan ko na sinabi mo 'yan.
pea: Naiintindihan ko, pero baka may ibang paraan. | Hinay-hinay lang, {L}. | Pag-isipan muna natin bago tayo maniwala.

# close
any: Sige, mamaya ulit. | O siya, may gagawin pa ako. | Usap tayo ulit ha. | Sige na, {L}.
mar: Basta, balitaan mo 'ko. Ako muna bago sila. | Tuloy natin mamaya, may paparating. | O siya, iikot muna ako. Baka may bago.
kan: Sige, mag-ingat ka sa mga kasama natin. Lalo na sa'yo. | O siya, tapos na ang libreng show. | Sige, balik na ako sa pagiging pogi sa paningin ko.
qui: Sige. | Okay na 'yon. | Balik na ako.
dra: Tatandaan ko ang sandaling 'to habambuhay. O hanggang mamaya. | Sige, aalis na ako. Huwag mo akong pigilan. ...Hindi mo talaga ako pipigilan? | To be continued, {A}!
fli: Sige, miss mo na agad ako niyan. | Huwag kang masyadong malayo, ha. | Mamaya ulit. Dalhin mo 'yang ngiti mo.
com: Sige, balik ensayo na ako. | Kita tayo sa finals. Kung aabot ka. | Okay. Trabaho muna.
sof: Ingat ka, {L}. Uminom ka ng tubig. | Salamat sa kuwento ha. | Hug muna bago ka umalis. Charot, pero pwede.
clo: And that's a wrap! | Okay, na-content na tayo diyan. | Bye, {L}! Smile ka sa kaliwa.
str: Sa atin lang 'to. | Salamat. Malaking tulong 'yan. | Pag may nagbago, sabihan mo ako.
pea: Salamat sa oras mo, {L}. | Basta usap lang tayo lagi. | Sige, magpahinga ka rin.

# food.open
any: Ano kayang ulam mamaya? | Naamoy mo ba 'yon? Parang {F}. | Nagugutom ako kahit kakakain ko lang. | Miss ko na 'yung totoong {F}.
mar: May nakakita raw sa kumuha ng huling {F}. Hindi ko sasabihin kung sino. Unless itanong mo. | Napansin mo ba kung sino ang laging unang kumukuha ng ulam?
kan: Yung kanin natin kagabi, puwede nang ipang-hollow blocks. | Gutom na gutom na ako, 'yung kaldero nagmumukha nang personality. | {F} daw mamaya. Sana may {F} at hindi puro daw.
qui: May nagtago ng {F} sa likod ng ref. Nakita ko. | Kape muna.
dra: Kapag {F} na naman, magwo-walk out ako. Babalik din ako kasi gutom. | Hindi ako nagda-drama, pero nawala ang {F} ko at gumuho ang mundo ko.
fli: Ipagluluto sana kita ng {F}, kaso baka ma-in love ka. | Ikaw na lang ulam ko. Charot. {F} pa rin.
com: Kulang tayo sa protein. Puro {F} na lang. | Kumain ka nang maayos. Hindi puwedeng gutom sa challenge.
sof: Nagtira ako ng {F} para sa'yo, nasa ref. | Sinigurado kong may kanin pa para sa late kumain.
clo: 'Yung {F} kanina, ang pangit ng plating. Hindi ko naipakita sa camera. | Mukbang tayo mamaya, {A}. Ako magho-host.
str: Bilang ko ang groceries. Kung ganito tayo kumain, kapos tayo bago matapos ang linggo. | Kung sino ang may hawak ng kusina, siya ang may hawak ng bahay.
pea: Sabay-sabay sana tayo kumain mamaya. Masarap pag kumpleto. | Magluto tayo ng {F} para lumamig ang mga ulo.

# food.reply
any: Basta may kanin, G ako. | Ako rin, gutom na. | Sana may matira. | Kahit itlog lang, okay na.
mar: Kanin pa lang 'yan, may storya na. | Ay, alam ko 'yan! May nag-second round, hindi ko na lang papangalanan.
kan: Basta hindi niluto ni kapalaran. | Kakain ako kahit ano, huwag lang salita ko.
qui: Kanin. Marami. | Ako na magsasaing.
dra: Huwag mong babanggitin ang pagkain, {A}, nanghihina ako! | Ang {F} ang tanging pag-ibig na hindi nanakit sa akin.
fli: Sabay tayo kumain, para may date na tayo. | Share tayo ng plato? Tipid sa hugas.
com: Dalawang kanin, tatlong ulam. Bulking. | Kung sino huling pumunta, siya maghuhugas.
sof: Tulungan kita magluto, gusto mo? | Kukuhanan kita, {L}, upo ka lang.
clo: Wait, picture muna bago kain. | Diet ako. Joke, tabi nga.
str: Dapat may toka. Kung walang sistema, may magrereklamo. | Hatiin natin nang pantay bago pa may magbilang.
pea: Kahit simple, basta sama-sama. | Unahin natin 'yung hindi pa kumakain.

# chores.open
any: Ang daming hugasin. Sino toka? | Nakita mo ba 'yung lababo? Nakakatakot. | Parang may ecosystem na sa sala.
mar: Alam mo ba kung sino ang hindi pa naghuhugas kahit isang beses? May listahan ako. | May nag-iwan ng medyas sa sofa. Kilala ko 'yung medyas.
kan: Yung lababo natin, konti na lang may sarili nang barangay captain. | Kinausap ako ng plato kanina. Pagod na raw siya.
qui: Tatlong araw na 'yung baso sa hagdan. Binibilang ko. | Ako na naman naghugas.
dra: Naghugas ako ng plato habang umiiyak. Para akong nasa indie film. | Alipin ba ako rito? Sagutin mo ako, {A}!
fli: Tulungan mo ako maghugas mamaya? Para may excuse akong tumabi. | Ang ganda mo sana kahit may hawak kang walis.
com: May mga pabigat dito, ayaw kumilos. | Kung may ranking sa linis, ako ang una.
sof: Naglinis na ako kanina, pero parang kailangan ulit. Okay lang naman. | Sana magtulungan tayo, para walang napapagod mag-isa.
clo: Naglinis ako kanina, nakunan kaya? | Aesthetic sana 'tong bahay kung walang labahan sa frame.
str: Kung sino ang hindi tumutulong sa bahay, madaling i-nominate. Sinasabi ko lang. | Gumawa ako ng schedule sa utak ko. Hindi sila papasa.
pea: Gawa kaya tayo ng toka? Para walang sumasama ang loob. | Ako na sa pinggan, ikaw sa sahig, kaya natin 'to.

# chores.reply
any: Tapos na ako kahapon, ha. | Mamaya ko na lilinisin. Promise. | Sige, tulong na ako.
mar: Hindi ako magsasabi ng pangalan pero nagsisimula sa... charot. | May CCTV naman. I-review!
kan: Allergic ako sa sabon. Emotionally. | Maglilinis ako pag nanalo ako. Sa ibang bahay.
qui: Nagawa ko na. | Alam ko kung kanino 'yon.
dra: Ang kamay na 'to ay para sa entablado, hindi sa sponge! | Kung kailangan kong magsakripisyo, sige. Tandaan ninyo 'to.
fli: Kung kasama kita, kahit buong bahay lilinisin ko. | Sige, ikaw sabon, ako banlaw.
com: Pabilisan tayo. Matalo, siya sa CR. | Sampung minuto lang 'yan kung seryoso ka.
sof: Ako na, {L}. Pahinga ka. | Sabay na lang tayo para mabilis.
clo: Sige, pero i-vlog natin in our minds. | Wait, palit muna ako ng outfit pang-linis.
str: Tutulong ako. Magandang tingnan. | Ipaalam mo sa kanila na tayo ang gumawa.
pea: Salamat sa pagpansin. Tara, sabay na tayo. | Kakausapin ko sila nang maayos mamaya.

# caught.open
any: Nahuli ako sa {N}. Ang bilis ni Yah. | Naku, nasa Book of Violations na ako. | Isang {N} lang, may parusa na agad.
mar: {A}, sino kaya ang nagsumbong sa {N} ko? May hinala na ako.
kan: Pangalan ko, nasa libro na. Sa wakas, published author na ako. | Na-{N} ako. Next time susubukan ko namang sumunod.
qui: Nahuli ako. Tama naman sila.
dra: Hinatulan ako, {A}! Sa harap ng lahat!
fli: Pasaway daw ako. Attractive ba 'yon o hindi?
com: Isang strike lang 'yan. Hindi ako matitinag.
sof: Nahihiya ako sa {N} ko. Galit ka ba?
clo: Trending siguro ako ngayon dahil sa {N}. Sayang, hindi ako naka-ayos.
str: May butas ang plano ko. Hindi ko inisip ang camera sa kanto.
pea: Nagkamali ako. Gagawin ko na lang nang maayos ang parusa.

# caught.reply
any: Ingat na lang sa susunod, {L}. | Magbasa ka kasi ng rulebook. | Ayos lang 'yan, lilipas din.
mar: Hindi ako ang nagsumbong ha. Pero alam ko kung sino ang nandoon.
kan: Pa-autograph naman, repeat offender. | Ang tapang mo. Sana sa challenge din.
qui: Kita kasi sa camera.
dra: Kasama mo ako sa laban na 'to! Pero ikaw lang ang maghuhugas.
com: Ayusin mo 'yan. Baka buong bahay na ang madamay.
sof: Tutulungan kita sa toka mo, okay?
clo: At least may storyline ka ngayong linggo.
str: Mag-ingat ka. May bilang 'yan, at umaabot sa nominasyon.
pea: Lahat nagkakamali. Bukas, malinis na ulit.

# blame.open
any: Narinig mo 'yung kay {X}? {N} raw. | Si {X}, nasa libro na naman.
mar: Hoy, si {X}, huli sa {N}! At hindi pa 'yan ang buong kuwento.
kan: Si {X}, ginawang checklist ang rulebook. Isa-isang nilabag.
qui: Napansin ko na kay {X} bago pa inanunsyo.
dra: Dahil kay {X}, nabahiran ang pangalan ng bahay na ito!
fli: Si {X} pala ang certified pasaway. Akala ko ako.
com: Disiplina ang kulang kay {X}.
sof: Naaawa ako kay {X}. Ang daming nakatingin kanina.
clo: Si {X} ang laman ng recap mamaya, sigurado.
str: Tumataas ang strike ni {X}. Bantayan natin 'yan.
pea: Huwag na nating pagpiyestahan si {X}.

# blame.reply
any: Sana huwag na tayong madamay. | Oo nga, strict si Yah ngayon. | Kaya magsuot ka lagi ng lapel.
mar: Ay, alam ko na 'yan bago pa nabasa ni Yah.
kan: Bigyan ng loyalty card, malapit na sa free nomination.
qui: Kasalanan niya. Pero hindi lang siya.
dra: Hindi ko kakayanin kung ako 'yon!
com: Kung madamay ako diyan, mag-uusap kami.
sof: Kamustahin natin siya mamaya.
clo: Ako rin kaya, isang maliit na violation? Joke.
str: Puwede nating gamitin 'yan. Legal na paraan.
pea: Tama na 'yan. May parusa na siya.

# sleep.open
any: Hindi ako nakatulog nang maayos. May humihilik. | Ang aga pa pero antok na ako. | Napanaginipan ko, nasa labas na raw ako.
mar: May nagsasalita habang tulog sa kuwarto. Sinulat ko 'yung mga sinabi niya. | Alas-dos na, may naglalakad pa. Hindi ako lumingon pero alam ko kung sino.
kan: Yung hilik kagabi, akala ko may nagko-construction. | Natulog ako nang pogi, nagising nang ako pa rin.
qui: May gising pa kagabi nang alas-tres. Hindi ako nagsalita. | Kulang ako sa tulog.
dra: Hindi ako natulog, {A}. Nakatingin lang ako sa kisame at nagtanong ng bakit. | Binangungot ako, may nag-nominate raw sa akin. Mga pangalan, malinaw!
fli: Hindi ako makatulog, may iniisip kasi ako. Hulaan mo kung sino. | Napanaginipan kita. Hindi ko sasabihin kung ano.
com: Alas-singko ako gumising. Ikaw? | Tulog ang sikreto. Tulog at galit.
sof: Kinumutan ko 'yung mga nakatulog sa sala kagabi. | Nakatulog ka ba nang maayos? Mukhang pagod ka.
clo: Skincare ko nauwi sa overthinking kagabi. | Naka-eight hours ako! Halata ba sa glow?
str: Doon sa gabi lumalabas ang totoong usapan. Gising ka dapat. | Napansin mo bang may nag-uusap pag akala nila tulog na tayo?
pea: Ang sarap ng hangin kaninang madaling-araw. | Sana makabawi tayo ng tulog mamaya, lahat tayo iritable.

# sleep.reply
any: Kaya pala ang laki ng eyebags mo. | Matulog ka mamaya, ako bahala. | Ako rin, bitin.
mar: Teka, anong oras 'to? Para matugma ko sa isang kuwento. | Sinong hindi natutulog? Interesting.
kan: Eyebags mo may sarili nang luggage. | Kaya pala mukha kang nag-graveyard shift sa buhay.
qui: Umidlip ka. | Narinig ko rin.
dra: Tayong dalawa, mga biktima ng gabi. | Diyos ko, ang tulog ay para sa mga walang problema!
fli: Sabihan mo ako pag hindi ka makatulog, kukuwentuhan kita. | Kahit puyat, ang unfair ng mukha mo.
com: Disiplina lang 'yan. | Bawal ang puyat pag may laban.
sof: Gusto mo ng gatas mamaya? Ipagtitimpla kita. | Halika, idlip ka muna sa sofa, gigisingin kita.
clo: Concealer lang 'yan, {A}. | Filter ang kailangan natin, hindi tulog.
str: Pagod na tao, mali ang desisyon. Mag-ingat ka. | Magpahinga ka bago ang nominasyon.
pea: Hinga nang malalim bago matulog. Gumagana sa mga estudyante, gagana sa'yo. | Usap tayo sa kanila tungkol sa ingay, nang mahinahon.

# home.open
any: Miss ko na sa amin. | Ano kayang ginagawa nila sa bahay ngayon? | Pag nanalo ako, {W}. 'Yan ang plano.
mar: Sigurado ako, 'yung nanay ko may group chat na tungkol sa show. | Yung kapitbahay namin, sure ako nanonood 'yon para may mapuna.
kan: Miss ko na nanay ko. Kahit 'yung lumilipad niyang tsinelas. | Pag nanalo ako, {W}. Pag talo, tricycle na lang pauwi.
qui: Miss ko 'yung aso namin. Siya lang ang hindi maingay. | {W}. Kaya ako nandito.
dra: Pag naiisip ko ang pamilya ko, parang may violin sa paligid. | Ginagawa ko 'to para sa pangarap ko: {W}!
fli: Sana ipakilala kita sa amin. Charot. Unless. | Sabi ni Mama, huwag daw basta mahuhulog dito. Hirap, Ma.
com: Hindi ako uuwi nang talo. {W}, 'yan ang laban ko. | Pinapanood ako ng pamilya ko. Bawal pumalpak.
sof: Nagsulat ako ng sulat kay Mama kahit hindi ko maipapadala. | Naiisip ko, {W}. Minsan 'yun lang ang nagpapatibay sa akin.
clo: Sana tumataas na followers ko sa labas. | Ang tunay kong pangarap? {W}. Pero slow-mo dapat.
str: Malinaw ang target ko: {W}. Lahat ng galaw ko, papunta doon. | Ang premyo, may paglalaanan na. Ikaw ba, may plano?
pea: Naaalala ko 'yung hapunan sa amin, maingay pero masaya. Parang dito. | Simple lang ang gusto ko, {W}.

# home.reply
any: Malapit na 'yan. Tiis lang. | Proud sila sa'yo, sigurado 'yan. | Ako rin, araw-araw kong naiisip.
mar: Ikuwento mo pa, {A}. Lahat. Pati 'yung kapitbahay. | Aww. Teka, may kapatid ka ba? Single?
kan: Huwag kang iiyak, mauubusan tayo ng tissue, wala nang budget. | Sigurado ako miss ka na nila. 'Yung utang mo, lalo na.
qui: Makakauwi ka rin. | Mahalaga 'yan. Ituloy mo.
dra: Tama na! Mauuna pa akong umiyak sa'yo! | Halika rito, sabay tayong humagulgol nang maganda.
fli: Pag kasama kita, parang bahay na rin. Ang corny, sorry. | Ang swerte ng uuwian mo.
com: Gamitin mo 'yan. Gawing gasolina. | Maganda ang dahilan mo. Pero hindi kita pagbibigyan.
sof: Halika, yakap. Okay lang ma-miss sila. | Kung gusto mong ikuwento, makikinig ako kahit matagal.
clo: Ang ganda ng backstory mo, {A}, inggit ako. | Teka, naiyak ako. Kita ba sa camera?
str: Huwag mo masyadong ikuwento sa iba. Ginagamit 'yan. | Naiintindihan ko. Tayo pala, pareho ng dahilan.
pea: Salamat sa pagbabahagi, {L}. Hindi madali 'yan. | Tama na malungkot minsan. Ibig sabihin, may minamahal ka.

# nomination.open
any: Kinakabahan ako sa nominasyon. | Sino kaya ang nasa listahan? | Ang bigat ng hangin pag malapit na ang nominasyon.
mar: {A}, may naririnig akong mga pangalan. Hindi ko sinasabing kasama ka. Hindi ko rin sinasabing hindi. | Bakit biglang mabait ang lahat? Ah, nominasyon na pala.
kan: Kuya, puwede bang mag-nominate ng sarili? Pagod na ako sa mga tao dito. | Lahat biglang nagwawalis. Amoy nominasyon.
qui: Tahimik lang ako. Pero alam ko kung sino ang boboto kanino. | Mas maingay ang tao pag guilty.
dra: Kung ako ang ma-nominate, gusto ko may ulan at slow motion. | Ramdam ko ang mga patalim sa likod ko, {L}!
fli: Huwag mo akong i-nominate ha, masasaktan ang puso kong marupok. | Kung ako aalis, ikaw ang una kong mami-miss.
com: I-nominate nila ako kung gusto nila. Babalik ako sa boto ng tao. | Yung mahina ang loob, sila ang dapat kabahan.
sof: Ayoko talagang pumili. Parang lahat kayo mahalaga na sa akin. | Sana walang magalit pagkatapos nito.
clo: Pag na-nominate ako, trending agad 'yon. Win pa rin. | Practice ko na 'yung shocked face ko. Ganito ba?
str: Bilangin natin ang boto. Hindi emosyon, bilang. | Ang tanong, hindi sino ang ayaw mo. Sino ang delikado sa dulo.
pea: Kahit sino ang lumabas, sana maayos pa rin tayo. | Mahirap 'to para sa lahat. Huwag nating personalin.

# nomination.reply
any: Bahala na ang taumbayan. | Huwag mo muna isipin. | Good luck sa atin.
mar: Kanino mo narinig 'yan? Full name. | Ay, ako rin may narinig. Palit tayo ng info.
kan: Kung ako matanggal, sa akin 'yung natitirang noodles. | Relax, {A}. Pag umalis ka, may space na sa ref.
qui: Makikita natin. | Alam mo na 'yung sagot.
dra: Huwag mong banggitin ang salitang 'yan! | Kung aalis ka, sasama ako! Hanggang gate lang.
fli: Hindi kita ibibigay sa listahan. Puso ang boto ko sa'yo. | Kung ililigtas kita, anong kapalit?
com: Galingan mo sa challenge para hindi ka umasa sa awa. | Kaba is for the unprepared.
sof: Kahit anong mangyari, kaibigan mo ako. | Huwag kang matakot, {L}. Mabuti kang tao.
clo: Sana may dramatic music pag tinawag tayo. | Kung magkasama tayong ma-nominate, ang laki ng ratings.
str: Sabihin mo sa akin kung may lumapit sa'yo. | Mas safe ka kung tahimik ka ngayon.
pea: Tanggapin natin kung ano'ng lumabas. | Magpakatotoo ka lang, sapat na 'yon.

# challenge.open
any: Ready ka na ba sa {N}? | Sana hindi ako mapahiya sa {N}. | Sakit pa ng katawan ko sa huling challenge.
mar: May nakapagsabi, may nagpa-practice nang palihim para sa {N}. | Sino sa tingin mo ang kabado sa {N}? Ako, may tatlo na akong pangalan.
kan: Sa {N}, dalawa lang 'yan. Manalo o maging meme. | Ang plano ko sa {N}: magdasal nang mabilis.
qui: {N}. Pinag-aralan ko na. | Kaya 'yan. Huwag lang maingay.
dra: Ang {N} ang magiging sandigan ng aking pagbabalik! | Kung matalo ako sa {N}, huwag ninyo akong hanapin sa CR.
fli: Galingan mo sa {N}. Sa'yo ako manonood. | Kung team tayo sa {N}, panalo na ako kahit matalo.
com: Akin ang {N}. Walang personalan. | Nag-ensayo ka na ba para sa {N}? Kasi ako, kagabi pa.
sof: Basta walang masaktan sa {N}, masaya na ako. | Kaya mo 'yan sa {N}, {L}. Naniniwala ako.
clo: Ano kayang outfit para sa {N}? Priorities. | Dapat may iconic moment ako sa {N}.
str: Hindi kailangang manalo lagi sa {N}. Minsan, mas magandang hindi ka pansinin. | Panalo sa {N}, ligtas sa listahan. Simple math.
pea: I-enjoy na lang natin ang {N}. | Kung magka-team tayo, mag-usap lang tayo nang maayos.

# challenge.reply
any: Laban lang! | Tingnan natin. | Bahala na si Batman, este, bahala na.
mar: Balitaan mo ako sa strategy mo. Hindi ko ipagkakalat. Masyado. | Uy, confident ka ha. Tandaan ko 'yan.
kan: Kung matalo tayo, sabihin natin rehearsal lang 'yon. | Goal ko lang, huwag madulas on national TV.
qui: Sige. Laban. | Kaya.
dra: Sasabak tayo na parang huling eksena! | Ang puso ko, handa. Ang tuhod ko, hindi.
fli: Pag nanalo ka, may premyo ka sa akin. Kindat lang. | Ikaw ang inspirasyon ko. At 'yung premyo.
com: Good. Ayoko ng madaling kalaban. | Sabihin mo 'yan pag tapos na.
sof: Kahit anong resulta, proud ako sa'yo. | Mag-stretching ka muna ha.
clo: Pakiharap sa camera pag sinabi mo 'yan. | Winner or loser, basta may moment.
str: Usap tayo bago magsimula. | Alamin mo kung sino ang pagod.
pea: Tulungan lang tayo. | Good luck sa atin, walang iwanan.

# budget.open
any: Paubos na 'yung groceries. | Awit ang budget natin. | Tatlong itlog na lang para sa buong bahay.
mar: May kumakain ng noodles sa gabi. May ebidensya akong supot. | Naubos ang groceries, at alam ko kung kaninong tiyan pumunta.
kan: Ang ref natin, ilaw na lang ang laman. | Budget natin parang ex ko. Wala na, umaasa pa rin tayo.
qui: Dalawang araw na lang ang bigas. | Binilang ko. Kulang.
dra: Ito na ba ang katapusan? Walang tinapay?! | Hindi ako ipinanganak para makipag-agawan sa sardinas!
fli: Kahit asin at kanin, basta katabi kita. Pero sana may ulam. | Gutom na nga ang puso ko, pati ba naman tiyan.
com: Kailangan nating manalo sa task. Gutom ang talo. | May sobra kung kumain. Kakausapin ko.
sof: Hindi na muna ako kakain ng merienda, para may matira sa iba. | Hati-hati muna tayo ha, para walang magutom.
clo: Hindi ito 'yung brand deal na inaasahan ko. | Poverty era namin 'to, guys. Relatable content.
str: Rasyon na dapat simula ngayon. | Kung sino ang mag-aksaya, dapat managot.
pea: Magplano tayo ng menu, kakasya pa 'to. | Huwag tayong mag-away dahil sa pagkain, please.

# budget.reply
any: Tipid mode muna tayo. | Sana may delivery na. | Pancit canton na naman.
mar: Teka, sino ang huling nakita sa ref? Mag-imbestiga tayo. | Alam ko 'yan. Nakita ko ang ebidensya sa basurahan.
kan: Kaya pala nangangarap na ako ng tosino. | Mag-diet tayo. Hindi by choice.
qui: Magtipid na lang. | May tinago akong biskwit. Hati tayo.
dra: Magpapaalam na ako sa bewang ko. Goodbye, almusal! | Hindi ko matatanggap ang mundong walang merienda.
fli: Hati tayo sa huling tinapay, parang sa pelikula. | Busog na ako makita ka lang. Joke, gutom ako.
com: Bilisan natin ang task para may budget. | Walang mag-aaksaya. Tapos.
sof: Sa'yo na 'yung share ko mamaya kung gusto mo. | Kakayanin natin, sanay naman ang Pinoy magpasobra ng kanin.
clo: Challenge accepted: isang itlog, limang recipe. | Aesthetic pa rin ang kahirapan, ganun.
str: Ilista natin kung sino ang kumukuha. | Gamitin natin 'to para magkaisa ang bahay.
pea: Usapan muna natin kung sino ang mas kailangan. | Sama-sama tayong magtipid.

# missing.open
any: Ang tahimik nang wala si {X}. | Miss ko na si {X}. | Nakatingin ako sa kama ni {X} kanina. Ang lungkot.
mar: Wala na si {X}. Wala na rin akong 40 percent ng updates. | Alam mo, si {X} may sinabi sa akin bago umalis. Mabigat.
kan: Umalis si {X}, pero 'yung utang niyang toyo, naiwan. | Kung nandito si {X}, tatawa 'yon sa akin. Kahit isa man lang.
qui: Tahimik na lalo. Si {X} ang dahilan kaya hindi noon. | Naiwan ni {X} 'yung tsinelas niya.
dra: Naririnig ko pa ang boses ni {X} sa hallway! | Hindi pa ako handang magpaalam kay {X}, {A}. Hindi pa!
fli: Nabawasan ng maganda ang bahay nang umalis si {X}. | Si {X}, may naiwang espasyo eh.
com: Umalis si {X}. Ibig sabihin, puwedeng ako na ang sunod kung magpapabaya ako. | Magaling si {X}. Sayang. Pero laro 'to.
sof: Naiyak ulit ako kay {X} kanina. | Sana okay si {X} sa labas.
clo: Ang ganda ng exit ni {X}, inggit ako nang konti. | Tribute post sana para kay {X}, kaso walang phone.
str: Nag-iba ang numero nang mawala si {X}. | Sino ang pinakanakinabang sa pagkawala ni {X}? Isipin mo.
pea: Para kay {X}, ayusin natin ang samahan dito. | Magpadala tayo ng magandang dasal kay {X}.

# missing.reply
any: Oo nga. Iba pag kumpleto. | Magkikita rin tayo sa labas. | Ganun talaga ang laro.
mar: Oo, tapos may isa rito na parang ang bilis naka-move on. | Hay, si {X}. Ang dami ko pang hindi natanong.
kan: Miss ko rin. Huwag mo ipagsabi, may image ako. | Si {X}, mas masaya na 'yon. May sariling ref.
qui: Miss ko rin. | Oo.
dra: Magsindi tayo ng kandila! Teka, buhay pa pala siya. | Umiyak tayo, {A}. Ngayon na.
fli: Halika, tabi tayo. Mabigat nga. | Kaya huwag ka munang aalis ha.
com: Ituloy natin ang laban para sa kanya. | Focus. 'Yan din ang gusto niya.
sof: Okay lang malungkot, {L}. | Nagdasal ako para sa kanya kagabi.
clo: Guest natin siya sa reunion vlog. | Icon si {X}, periodt.
str: May mga bagay na nagbago. Pag-usapan natin mamaya. | Bakante ang puwesto niya sa grupo.
pea: Dala natin 'yung mabubuting naiwan niya. | Kumustahin natin lahat, lalo 'yung malapit sa kanya.

# mood.open
any: {L}, parang may mabigat kang dala. | Uy, okay ka lang ba talaga? | Napansin ko, tahimik ka ngayon.
mar: {A}, bakit parang galit ka sa mundo? Hindi ka ba pinili sa group activity? | 'Yang mukha mo, may storya. Umpisahan mo sa simula.
kan: {L}, mukha kang load na expired. Anyare? | Ngumiti ka naman, akala ng production, may patay.
qui: Hindi ka okay. Halata. | Iba ang lakad mo ngayon.
dra: {L}! Sino ang nagpaluha sa mga matang 'yan?! | Kinukutuban ako. May dinadala ka.
fli: Hindi bagay sa'yo ang malungkot. Sino'ng aawayin ko? | Pahiram ng problema mo, para makita kitang ngumiti.
com: Oy. Ayusin mo sarili mo, may laban pa. | Ano'ng problema? Sabihin mo na para matapos.
sof: {L}, pwede kang magkuwento. O pwede ring tahimik lang tayo. | Hindi mo kailangang magpanggap na okay sa akin.
clo: {A}, ang lungkot ng aura mo, pati ring light umiiyak. | Real talk muna, off-cam. Okay ka lang?
str: May nangyari. Sino? | Pag malungkot ka, madali kang basahin ng iba. Sabihin mo sa akin.
pea: {L}, gusto mong lumabas muna sa garden? Huminga lang. | Nandito ako, walang husga.

# mood.reply
any: Pagod lang siguro. | Okay lang ako. Yata. | Ang dami lang iniisip. | Salamat sa pagtatanong, ha.
mar: Hay naku, uupo ka ba? Kasi mahaba 'to. | Ako dapat ang nagtatanong niyan eh. Pero... oo, medyo.
kan: Okay lang ako. Sanay na akong maging comic relief ng sarili kong buhay. | Umiiyak ako sa loob. Libre ang entrance.
qui: Pagod. 'Yun lang. | ...Salamat. | Hindi ako sanay magkuwento.
dra: Sa wakas, may nagtanong! Ang sakit-sakit na, {L}! | Paano ko sisimulan? Sa pagkabata ko?
fli: Ngayon, medyo okay na. Tinanong mo eh. | Tinatago ko sa ngiti, ikaw lang nakahalata.
com: Wala 'to. ...Sige, meron. Konti. | Ayoko lang mapahiya.
sof: Ang hirap pala pag ikaw naman 'yung tinatanong. | Medyo mabigat lang, pero gumaan na.
clo: Minsan nakakapagod maging masaya sa camera. | Totoo? Hindi ko na alam kung kailan ako umaarte.
str: Kinakalkula ko lang. ...Hindi, malungkot talaga ako. | Hindi ko sinasabi 'to sa iba.
pea: Lagi akong nakikinig, minsan nakakapagod din pala. | Salamat, {L}. Kailangan ko 'yan.

# hobby.open
any: Pag wala akong ginagawa, naiisip ko 'yung {N}. | Mahilig ka ba sa {N}? | Sana may {N} dito araw-araw.
mar: Alam mo bang sa {N} ko nakilala ang tatlong magkaaway? Mahabang kuwento. | Sa {N} ako natutong makinig sa dalawang usapan nang sabay.
kan: Magaling ako sa {N}. Sabi ng nanay ko, at ng wala nang iba. | {N} ang talent ko. 'Yung isa pa, umutang.
qui: {N}. Doon ako tahimik. | Mas madali ang {N} kaysa tao.
dra: Ang {N} ang nagligtas sa buhay ko, {A}! Halos. | Pag {N} na ang usapan, nakakalimutan ko ang sakit ng kahapon.
fli: Turuan kita ng {N} minsan. Malapitan. | Magaling ako sa {N}. At sa pag-alala ng ngiti mo.
com: Sa {N} pa lang, ayoko nang magpatalo. | Araw-araw ang {N} dapat. Walang day off ang pangarap.
sof: Pag stressed ako, {N} lang ang sagot. | Gusto mong subukan ang {N} kasama ko?
clo: 'Yung {N} content ko dati, muntik nang mag-viral. | {N} pero gawing challenge. Trending 'yan.
str: Marami kang matututunan sa {N}. Lalo na sa tao. | Ang {N}, parang larong 'to. Tiyaga at timing.
pea: Nakakakalma ang {N}. Subukan mo minsan. | Turo ko 'yan sa iba, 'yung {N}. Nakakabuo ng samahan.

# hobby.reply
any: Uy, interesting. | Turuan mo naman ako. | Hindi halata sa'yo, ha.
mar: Marami ka palang tinatago. Ano pa? | Isusulat ko 'yan sa profile mo sa utak ko.
kan: Ako, hobby ko ang huminga. Consistent. | Wow, may talent. Kala ko pang-dagdag ka lang sa bilang.
qui: Maganda 'yan. | Ako rin, minsan.
dra: Ang lalim mo pala! Bakit ngayon ko lang nalaman?! | Ako man, may sining na umaapaw sa dibdib.
fli: Mas lalo kang naging interesting. Delikado. | Turuan mo ako. Slow learner ako pag maganda ang teacher.
com: Magaling ka? Patunayan mo. | Magpustahan tayo diyan minsan.
sof: Ang saya mo pag kinukuwento mo 'yan. | Gusto kong makita minsan.
clo: Collab tayo diyan! | May content potential ka, {A}.
str: Useful 'yan. Tatandaan ko. | Hindi alam ng iba 'yan? Huwag mo munang sabihin.
pea: Magandang gawin nating lahat 'yan minsan. | Salamat sa pagbahagi. Ngayon mas kilala na kita.

# place.open
any: Ang sarap tumambay dito. | Mas okay dito kaysa sa kuwarto. | Dito lang ako nakakahinga.
mar: Dito ang best spot. Rinig mo lahat, kita mo lahat. | Umupo ka rito, may view tayo ng ganap.
kan: Ang ganda ng bahay. Bagay sa akin, hindi sa inyo. | Kung ganito kaganda ang bahay ko, ako mismo ang maniningil ng entrance.
qui: Tahimik dito. Gusto ko. | Maganda ang ilaw sa hapon.
dra: Dito sa lugar na ito ako unang umiyak. Day one. | May alaala ang bawat sulok, {L}.
fli: Mas maganda rito pag may kasama. Lalo na ikaw. | Perfect spot. Kulang na lang kandila.
com: Sampung ikot dito, warm-up na. | Mag-push up tayo, sayang ang oras.
sof: Ang presko. Sana lahat tayo nakakapagpahinga dito. | Dinala ko rito 'yung juice, hati tayo.
clo: Golden hour 'to, {A}, huwag kang gagalaw. | Ito ang signature corner ko. Naka-tag na.
str: Dito, konti ang nakakarinig. | Pansinin mo kung sino ang laging magkasama rito.
pea: Pag mainit ang ulo, dito ako pumupunta. | Umupo muna tayo. Walang nagmamadali.

# place.reply
any: Sang-ayon. Dito muna tayo. | Sana ganito lagi. | Relax lang muna.
mar: Shhh, may dumadaan. ...Okay, tuloy. | Oo, at mula rito kita ko kung sino ang magkatabi.
kan: Sarap ng buhay. Huwag nating sirain, magsalita ka nang mahina. | Relax. Ang trabaho, hindi 'yan tatakbo. Tayo ang tatakbo.
qui: Oo. Huwag muna magsalita. | Mm.
dra: Kung may musika lang, eksena na 'to. | Damhin mo ang hangin, {A}!
fli: Kahit saan, basta ganito ang katabi. | Lapit ka konti, mahangin.
com: Limang minuto lang ako. | Pahinga is part of training.
sof: Salamat sa pagsama, {L}. | Ang gaan pag ganito.
clo: Pang-thumbnail 'tong moment na 'to. | Act natural. Mas natural pa.
str: Sulitin natin habang walang tao. | Magandang lugar para mag-isip.
pea: Ganito sana araw-araw. | Salamat sa tahimik na oras.

# recallgood.open
any: Natatawa pa rin ako sa {M}. | Naaalala mo ba {M}? Ang saya no'n. | Salamat nga pala sa {M}.
mar: Uy, {M}, naikuwento ko na 'yan sa tatlo. Good news naman! | Hindi ko makalimutan {M}. Naka-archive 'yan.
kan: {M}? Pang-best comedy award 'yon. | Kung may replay lang {M}, bibili ako ng ticket.
qui: Okay 'yung {M2}. | Naaalala ko pa {M}.
dra: {M} ang isa sa pinakamagandang eksena ng buhay ko! | Naiiyak ako pag naaalala ko {M}, sa tuwa!
fli: Iniisip ko pa rin {M}. Ikaw din ba? | {M}. Ulitin natin 'yon, ha.
com: Solid {M}. Ganyan dapat. | Isa sa mga dahilan kaya may tiwala ako sa'yo, {M}.
sof: Ang laking bagay sa akin ng {M2}. | Hindi ko nakakalimutan {M}. Salamat, {L}.
clo: {M}? Highlight reel 'yon. | Sana nakunan nang maayos {M}.
str: {M}, tanda ko 'yon. Marunong akong tumanaw. | Dahil sa {M2}, kasama ka sa listahan ng mapagkakatiwalaan ko.
pea: Magandang simula {M}. | Gusto ko ng mas maraming ganoon, tulad ng {M2}.

# recallgood.reply
any: Oo nga, 'no! Ang saya. | Ulitin natin 'yon. | Naalala mo pa pala.
mar: Oo! Tapos may mga nakatingin sa atin no'n, napansin mo? | Ako rin! Kinuwento ko pa nga sa sarili ko.
kan: Ako naman ang bida ro'n, supporting ka lang. | Peak performance ko 'yon. Pababa na mula noon.
qui: Oo. Okay 'yon. | Tanda ko rin.
dra: Itatago ko 'yon sa puso ko hanggang finale! | Huwag mo akong paiyakin, bagong ligo ako!
fli: Hindi ko 'yon makakalimutan. Lalo na 'yung kasama ko. | May part two ba?
com: Mas gagalingan pa natin sa susunod. | Good times. Balik sa trabaho.
sof: Ako ang dapat magpasalamat. | Masaya ako na naging parte ako no'n.
clo: Iconic tayo doon, aminin. | Fans natin, buhay na buhay siguro.
str: Mutual 'yan. | Tatandaan ko rin 'yang sinabi mo.
pea: Sana hindi 'yon ang huli. | Kaya natin panatilihin 'yung ganoong samahan.

# recallbad.open
any: Hindi ko pa nakakalimutan {M}, ha. | Pag-usapan nga natin {M}. | Medyo masakit pa rin sa akin {M}.
mar: Akala mo ba nalimutan ko na {M}? May folder ako niyan. | Ay, speaking of, {M}. Hindi pa tayo tapos doon.
kan: Uy, {M}, tinawanan ko lang 'yon. Pero naka-save. | {M}? Hindi ako galit. 'Yung kaluluwa ko lang.
qui: {M}. Tanda ko. | Hindi ko binanggit, pero naaalala ko {M}.
dra: Paano ko malilimutan {M}?! May peklat ako rito! Sa loob! | {M}! Paulit-ulit sa utak ko, parang teleserye!
fli: Nasaktan mo ako sa {M2}. Cute ka pa rin, pero nasaktan ako. | Tuwing ngingiti ako sa'yo, naaalala ko {M}.
com: Hindi pa ako tapos sa'yo dahil sa {M2}. | {M}. Personal na sa akin 'yon.
sof: Ayokong magtanim ng loob, pero iniiyakan ko pa rin {M}. | Gusto ko sanang maayos na natin {M}.
clo: Alam ng buong Pilipinas {M}. Buong Pilipinas, {A}. | Naka-clip na siguro {M} sa internet.
str: Hindi ako sumagot noon, pero tandang-tanda ko {M}. | {M}. Ganyan ko nalaman kung sino ka.
pea: Gusto kong linawin natin {M}, para magaan na. | Hindi ako galit, pero mahalaga na mapag-usapan {M}.

# recallbad.reply
any: Tapos na 'yon, 'di ba? | Hindi ko naman sinasadya 'yon. | Alam ko. May mali rin ako.
mar: Ay, ako pa? Iba yata ang version mo. | Teka, kanino mo nakuha 'yang version na 'yan?
kan: Luh, naka-installment pala ang sama ng loob mo. | Pwede bang i-expire na 'yan? Parang load.
qui: Alam ko. | ...May dahilan ako.
dra: Ako ba ang kontrabida ngayon? Ganun ba?! | Akala ko friendship, insurance pala. May claim!
fli: Uy, bawi ako. Sabihin mo kung paano. | Ayokong ganyan ang naaalala mo sa akin.
com: Hindi ako aatras diyan. Pero naririnig kita. | Laro lang 'yon. Huwag mong dibdibin.
sof: Sorry talaga, {L}. Iniisip ko rin 'yon. | Hindi ko gustong masaktan ka.
clo: Edited 'yon! Out of context! | Grabe, pati ikaw naniwala sa edit.
str: Naiintindihan ko ang galit mo. Pero isipin mo kung sino ang nakinabang. | Ginawa ko ang kailangan noon.
pea: Tama kang buksan ulit 'yan. Makikinig ako. | Pasensya na. Ano ang puwede kong gawin?

# joke.tell
any: Alam mo ba kung bakit laging pagod ang kalendaryo? Bilang na kasi ang araw niya. | Anong isda ang mahilig magpatawa? E 'di bang-ngus! Sorry. | Bakit hindi nagugutom ang multo? Kasi may kaluluwa, walang tiyan.
mar: Ang chismis dito parang wifi. Malakas sa sala, mahina sa kusina, pero abot lahat. | Hindi ako chismosa, documentary filmmaker ako na walang camera.
kan: Nag-diet ako kahapon. Pinakamahabang tatlong minuto ng buhay ko. | Sabi ng doktor, umiwas daw ako sa stress. Kaya eto, iniiwasan ko kayong lahat. | Mayaman kami dati. Tapos nagising ako. | Ang love life ko parang ulan sa Baguio. Hinihintay ng iba, ako giniginaw lang. | Sabi nila follow your dreams. Kaya bumalik ako sa kama.
qui: Nagsalita ako kahapon. Pahinga muna ako hanggang Biyernes. | Tatlong tao ang nagsabing "last na 'to." Pang-siyam na 'yon. | Introvert ako. Pati anino ko, hiwalay kung maglakad.
dra: Nadapa ako kanina, at sa bagal ng bagsak ko, nakapag-thank you speech pa ako. | Umiyak ako sa sibuyas. Tapos sumagot 'yung sibuyas, "Same."
fli: Sabi ng app, five minutes away raw ang true love ko. Kaya pala, traffic. | Marupok ako. Pati jowa ng ibang bansa, nami-miss ko.
com: Nag-push up ako, 'yung mundo ang bumaba. | Natalo ako sa salamin kanina. Rematch bukas.
sof: Kinausap ko 'yung halaman sa garden. Nag-agree naman siya, kaya bestie na kami. | Nagpasalamat ako sa ATM dati. Hindi siya sumagot pero ramdam ko.
clo: Nag-"What's up, guys!" ako sa salamin. Walang nag-subscribe. | May ring light ako dati na mas matagal pa sa relasyon ko.
str: May Plan A ako. Ang Plan B, sisihin ang Plan A. | Naglaro ako ng chess mag-isa. May nandaya.
pea: Sabi ko sa estudyante ko, "Quiet please." Sabi niya, "You're welcome." | Dalawang langgam nag-away sa kusina. Pinag-usap ko. Magkapitbahay na sila ngayon.

# payag.ask
any: Payag ka, pogi ka nga pero mukha kang hinahanap ng barangay? | Payag ka, libre lahat ng pagkain mo pero ikaw ang taga-hugas ng plato buong season? | Payag ka, may jowa ka pero lahat ng housemates mo crush niya? | Payag ka, mayaman ka pero ang mukha mo pang-₱20 na load? | Payag ka, laging panalo ka sa challenge pero lagi kang nominated? | Payag ka, may sariling kwarto ka pero multo ang roommate mo? | Payag ka, artista ka pero ikaw ang official taga-tapon ng basura? | Payag ka, maganda boses mo pero puro maling lyrics kinakanta mo? | Payag ka, may 1 million pesos ka pero bawal kang gumamit ng cellphone habang buhay? | Payag ka, crush ka ng lahat pero ikaw mismo hindi mo crush sarili mo?

# payagfriend.ask
any: Payag ka, best friend mo ang mag-nominate sa'yo every week? | Payag ka, lahat ng secrets mo ipapalabas sa big screen? | Payag ka, ikaw ang leader pero walang nakikinig sa'yo? | Payag ka, may alliance ka pero lahat sila may secret alliance din? | Payag ka, ikaw ang pinaka-popular pero walang totoong kaibigan?

# payaglove.ask
any: Payag ka, mahal ka niya pero mahal din niya ang best friend mo? | Payag ka, crush mo siya pero ikaw ang pinagtatanungan niya kung paano ligawan ang iba? | Payag ka, may forever ka pero 3 days lang ang expiration? | Payag ka, pogi ang jowa mo pero lahat ng housemates mo may access sa love letters niya? | Payag ka, may love team ka pero ikaw lang ang kinikilig?

# payag.yes
any: HAHAHA payag! Wala nang bawian. | Payag, basta may merienda. | Gagi, pinag-isipan ko talaga 'yon ah. | Payag! Pero huwag mo akong i-quote.
mar: Payag, pero ikukuwento ko muna sa lahat bago ako pumirma.
kan: Payag? Matagal ko na 'yang buhay, walang nagtanong. | Payag. May installment ba?
qui: ...Payag. | Mas malala na ang napagdaanan ko. Payag.
dra: Payag ako! Para sa sining! Para sa bayan!
fli: Payag, kung ikaw ang kasama ko.
com: Payag. At mananalo pa rin ako.
sof: Hala, ang hirap! Sige na nga, payag.
clo: Payag, basta may camera at magandang ilaw.
str: Teka, ilang taon ang kontrata? Sige, payag.
pea: Payag, basta walang mag-aaway pagkatapos.

# payag.no
any: Luh, hindi. Kahit bayaran mo pa ako. | Ayoko. May dignidad pa ako, konti. | Bakit parang tungkol sa akin 'yan?
mar: Hindi ako payag, pero may kilala akong ganyan. Dito sa bahay.
kan: Hindi. May hangganan din ang kababuyan ko.
qui: Pass.
dra: Paano mo nagawang itanong sa akin 'yan? Sa akin?
fli: Hindi payag. Masyado akong maganda para diyan.
com: Hindi. Walang panalo sa ganyang usapan.
sof: Ay, ang lungkot naman niyan. Hindi po.
clo: Hindi bagay sa branding ko.
str: Lugi. Hindi ako papayag diyan.
pea: Puwede bang ibang tanong na lang?

# joke.win
any: HAHAHA gagi! | Ano ba 'yan! Pero natawa ako. | Ang sakit ng tiyan ko, tama na! | Pucha, benta!
mar: HAHAHA teka, ikukuwento ko 'yan sa iba! | Kaloka ka, {A}! Isa pa!
kan: Okay, okay, may laban ka na. Konti. | HAHA nanakawin ko 'yan, sa akin na 'yan simula ngayon.
qui: ...Pfft. | Okay, nakakatawa 'yon. | Hah. Isa.
dra: HAHAHA mamamatay na ako! Ilibing ninyo akong tumatawa! | Luha ko 'to, luha ng tuwa! For once!
fli: Nakakatawa ka na nga, cute ka pa. Tama na. | HAHA delikado, weakness ko 'yung nagpapatawa.
com: Haha! Sige, panalo ka diyan. Diyan lang. | Okay, 1-0. Babawi ako.
sof: Hahaha, salamat, kailangan ko 'yan ngayon. | Ang saya mo kausap, {L}!
clo: HAHAHA clip that! Somebody clip that! | {A}, ang funny mo, collab na tayo!
str: Hindi ko inaasahang matatawa ako. | Haha. Magaling. Nakakagaan ng bahay 'yan.
pea: Hahaha! 'Yan ang kailangan ng bahay na 'to. | Ay naku, natawa ako doon ah.

# joke.flop
any: ...Ha? | Hindi ko gets. | Luh. | Tatawa na ba ako? Sabihan mo ako.
mar: Ay. Hindi ko 'yan ipagkakalat, para sa'yo na rin. | {A}, okay ka lang ba sa bahay ninyo?
kan: Bilang propesyonal, nasaktan ako. | Ang joke mo, kailangan ng CPR.
qui: ... | Mas maganda 'yung katahimikan kanina.
dra: May namatay. 'Yung mood. | Hindi ako tatawa. Prinsipyo na 'to.
fli: Cute ka na lang, {A}. Huwag na mag-joke. | Tinry mo naman. Ang tapang.
com: Practice pa. | Talo ka sa round na 'yan.
sof: Hehe. ...Ang ganda ng effort mo, {L}. | Baka sa susunod, benta na.
clo: Cut natin 'yan sa final edit. | {A}, engagement mo bumababa.
str: Hindi ko alam ang ROI ng joke na 'yon. | Sige. Salamat sa... kung ano man 'yon.
pea: Okay lang 'yan, hindi lahat tumatama. | Naramdaman ko ang intensyon.

# roast.tell
any: {L}, 'yung buhok mo, may sariling desisyon ngayon ah. | Ang confident mo, {L}. Saan nabibili 'yan at bakit sobra binili mo? | {L}, 'yung effort mo parang signal, nawawala.
mar: {L}, ang dami mong sikreto pero 'yung mukha mo, press release. | Kung chismis ka, {L}, hindi ka lalagpas ng isang kanto.
kan: {L}, simula paggising mo, mukha ka nang may utang. | {L}, para kang group project. Isa lang ang kumikilos, at hindi ikaw. | Ang bagal mo kumilos, {L}. Pati loading screen, naiinip. | {L}, kung katamaran ang challenge, hall of famer ka na.
qui: {L}, tatlong oras ka na nagsasalita. Wala pa akong natutunan. | Suot mo ba 'yan nang kusa?
dra: {L}, 'yang arte mo, kahit high school play hindi ka kukunin! At mahal ko ang high school plays! | {L}, 'yang aura mo, pang-understudy!
fli: Ang pogi ng personality mo, {L}. Sana ma-meet ko minsan. | {L}, kung ganda ang labanan, sportsmanship award ka na.
com: {L}, warm-up ko pa lang 'yung personal best mo. | Kung may medal sa muntik, {L}, ang yaman mo na.
sof: {L}, mahal kita pero 'yung sinaing mo, evidence na. | {L}, ang bait mo, kaya walang nagsasabing sintunado ka.
clo: {L}, 'yang outfit mo, "before" picture. | {L}, kung content ka, naka-skip ads agad ako.
str: {L}, ang plano mo ay parang diet mo. Bukas palagi. | Predictable ka, {L}. Alam ko na susunod mong sasabihin. "Ha?"
pea: {L}, kung estudyante kita, naka-first name basis na kami ng nanay mo. | {L}, ang pasensya ko mahaba, pero pinapa-extend mo.

# roast.win
any: HAHA gago, sige, sa'yo na 'yan. | Aray! Pero ang ganda no'n. | Tawang-tawa ako, bwisit ka.
mar: HOY! Sinong nagsabi sa'yo niyan? HAHA! | Kaloka, tinamaan ako do'n!
kan: Uy, puwede! Pero ikaw, mukha kang resibo na nabasa. | HAHA respeto. Mula sa isang basura papunta sa isa pa.
qui: ...Fair. | Okay. Magaling.
dra: HAHAHA! Ang sakit! Isa pa! | Paano mo nagawa sa akin 'to nang ganyan kaganda?!
fli: Aba, napapansin mo pala ako. | Roast pa lang 'yan, kinikilig na ako.
com: Okay, sa'yo ang round na 'to. | Haha. Ihanda mo sarili mo mamaya.
sof: Hahaha grabe ka! Totoo naman eh. | Aray ko naman, {L}! Hahaha!
clo: OUCH! Pero viral 'yan, salamat. | HAHA okay slay, sinunog mo ako.
str: Haha. Accurate. Nakakainis. | Noted. Gagamitin ko rin 'yan sa'yo.
pea: Hahaha, oo na, oo na! | Bully! Isusumbong kita sa guidance.

# roast.hurt
any: Hindi nakakatawa 'yon. | Wow. Okay. | Foul 'yon, {L}. | Sana inisip mo muna bago mo sinabi.
mar: Ah, ganun? Sige. Tandaan mo ha, marami akong alam. | Excuse me? Ulitin mo nga, para malinaw sa kuwento ko mamaya.
kan: ...Ako na nga 'tong nagpapatawa dito, ganyan ka pa. | Ha. Ha. Sige.
qui: Tapos ka na? | ...
dra: Grabe ka! Tao rin ako, {L}! | Hindi ko 'to makakalimutan. Itaga mo sa bato!
fli: Aray. 'Yung totoo na, aray. | Akala ko friends tayo.
com: Sabihin mo 'yan ulit. | May problema ba tayo?
sof: Ah... okay. | Medyo masakit 'yon, {L}.
clo: Wow, hindi 'to magandang look for you. | Bully era mo? Okay.
str: Mali ang taong binangga mo. | Ilista natin 'yan.
pea: Hindi na biro 'yan, {L}. | May hangganan din ako.

# compliment.tell
any: Ang galing mo kanina, {L}. | Bagay sa'yo 'yan, {L}. | Alam mo, bilib ako sa'yo. | Ang sarap mo kasama, sa totoo lang.
mar: {L}, tinanong ko ang buong bahay, ikaw raw ang pinaka-blooming. | Magaganda lang ang naririnig ko tungkol sa'yo, {A}. At marami akong naririnig.
kan: {L}, kung lahat ng tao kagaya mo, wala na akong ma-roast. | Seryoso, minsan lang 'to: ang galing mo. O, tapos na.
qui: Magaling ka. | Napansin ko 'yung ginawa mo. Maganda.
dra: {L}, isa kang obra! Isang himala! | Pag may award ang pagiging mabuting tao, {L}, ako ang magpe-present!
fli: May nagsabi na ba sa'yong nakakaadik 'yung tawa mo? | Ang ganda ng mata mo pag nagkukuwento ka, {L}.
com: Malakas ka, {L}. Hindi ko sinasabi 'yan sa lahat. | Respect. Hindi ka sumuko.
sof: Ang buti ng puso mo, {L}. Sana alam mo 'yan. | Gumagaan ang bahay pag nandiyan ka.
clo: {L}, star quality ka. Sinasabi ko 'to bilang star. | Ang fresh mo! Anong skincare 'yan?
str: Matalino ang galaw mo, {L}. Bihira ang ganyan. | Isa ka sa iilang nirerespeto ko rito.
pea: Salamat sa pagiging mahinahon mo, {L}. | Ang laki ng tulong mo sa bahay. Hindi lang nasasabi.

# compliment.ok
any: Hala, salamat! | Uy, nakakahiya naman. | Talaga? Salamat, {L}. | Dasurv ko 'yan. Charot. Salamat.
mar: Ay, sino pa nagsabi? Joke. Salamat, {A}! | Naku, ikaw talaga. Tuloy mo lang.
kan: Sandali, sinong nangangailangan ng pera? | Wow. Hindi ako handa. Wala akong joke dito.
qui: ...Salamat. | Ah. Okay. Salamat.
dra: Hindi ko alam ang sasabihin ko! ...Pero may speech ako. | Naiiyak ako, {L}! Itigil mo! Huwag, tuloy mo!
fli: Sinusubukan mo ba akong ligawan? Kasi gumagana. | Mana sa nagsasabi.
com: Salamat. Alam ko. | Appreciate it. Kaya mo rin.
sof: Ang bait mo naman. Kailangan ko pala marinig 'yan. | Salamat, {L}. Ikaw rin naman.
clo: I know, right? Joke, salamat! | Pakiulit po, medyo malakas.
str: Salamat. Ano ang kailangan mo? | Tinatanggap ko 'yan.
pea: Salamat, {L}. Malaking bagay 'yan. | Tayong lahat naman 'yan.

# deep.tell
any: Minsan, natatakot ako na {fear}. | Hindi ko 'to sinasabi basta-basta, pero {W} talaga ang dahilan ko. | Pagod na akong magpanggap na okay lagi.
mar: Alam mo, kaya ako tanong nang tanong, kasi takot akong {fear}. | Kahit ang dami kong kuwento sa iba, wala akong mapagkuwentuhan ng sarili ko.
kan: Pag tahimik ang kuwarto, kinakabahan ako. Kaya ako joke nang joke. | Walang punchline 'to ha. Natatakot ako na {fear}.
qui: Hindi ako suplado. Hindi ko lang alam paano magsimula. | Ang kinatatakutan ko, {fear}.
dra: Tinatawag nila akong madrama, pero minsan totoo na, walang naniniwala. | Walang arte 'to, {L}. Takot akong {fear}.
fli: Lahat ng banat ko, taguan ko lang. Takot akong {fear}. | Madali magpakilig. Mahirap magpakilala.
com: Hindi puwedeng matalo, kasi 'yun lang ang alam kong halaga ko. | Takot akong {fear}. Huwag mong ipagsabi.
sof: Lagi akong nag-aalaga, tapos nakakalimutan kong pagod na rin ako. | Takot akong {fear}, kaya siguro ako ganito.
clo: Minsan hindi ko alam kung gusto nila ako o 'yung nasa camera. | Pag patay na ang ilaw, natatakot akong {fear}.
str: Pinaplano ko lahat kasi minsan na akong naisahan. | Alam mo ang totoo? Natatakot akong {fear}.
pea: Lahat kinakausap ako pag may problema. Minsan gusto ko ring may magtanong. | Takot akong {fear}. Hindi ko lang pinapakita.

# deep.reply
any: Salamat sa tiwala, {L}. | Hindi ko alam na ganyan pala. | Nandito lang ako.
mar: Hindi ko 'to ipagsasabi, {L}. Kahit ako. Lalo na ako. | Aww, {A}. Halika nga rito.
kan: Walang joke ngayon. Naririnig kita. | Pag kailangan mo ng tahimik na kasama, kaya ko rin 'yon. Subukan natin.
qui: Naiintindihan ko. Totoo. | Hindi mo kailangang magpaliwanag.
dra: {L}, ngayon ko lang nakita ang totoong ikaw. Ang ganda. | Hawak lang tayo ng kamay. Hindi ako magsasalita. Himala.
fli: Mas gusto ko 'tong ikaw. 'Yung totoo. | Salamat at sa akin mo sinabi.
com: Matapang ang nagsasabi ng ganyan. Respeto. | Hindi kahinaan 'yan, {L}.
sof: Iiyak mo lang, {L}. Hindi ako aalis. | Ang bigat pala ng dala mo. Hati tayo.
clo: Walang camera sa sulok na 'to. Okay lang. | Totoo ka, {L}. Mas maganda 'yan sa kahit anong content.
str: Hindi ko 'to gagamitin laban sa'yo. May prinsipyo ako. | Salamat. Alam ko kung gaano kahirap 'yan.
pea: Ang tapang mo, {L}. | Dahan-dahan lang. Mahaba pa ang gabi.

# gossip.open
any: May sasabihin ako, pero sa atin lang. | Narinig mo na ba 'yung kay {X}? | Huwag mong sasabihing ako ang nagsabi ha.
mar: {A}, may sasabihin ako. Pero lowkey lang ha. | Upo ka. Hawak sa upuan. Tungkol kay {X}. | Hindi ako chismosa, pero kung kay {X} ang usapan, may update.
kan: Breaking news, walang fact-checker. Si {X}. | {A}, may balita akong mainit pa sa sinaing.
qui: May nakita ako. Kay {X}. | Hindi ko dapat sabihin 'to. Pero.
dra: {A}, nanginginig ako. Si {X}! Si {X}!! | Kumapit ka, {L}. Magbabago ang tingin mo kay {X}.
fli: Lapit ka, bubulong ako. Tungkol kay {X}, pero lapit ka pa rin. | Gusto mo ng sikreto? Tungkol kay {X}.
com: May kailangan kang malaman kay {X}. | Huwag mo akong tingnan nang ganyan, facts lang 'to. Si {X}.
sof: Hindi ko alam kung dapat kong sabihin... pero nag-aalala ako kay {X}. | Sa atin lang ha? Ayokong masaktan si {X}.
clo: Exclusive 'to, {A}. Si {X}. Walang ibang nakakaalam. | Storytime! Tungkol kay {X}.
str: May impormasyon akong magagamit mo. Tungkol kay {X}. | Tingin ko dapat alam mo 'to bago ang nominasyon. Si {X}.
pea: Ayoko sanang makisali, pero baka makatulong na alam mo. Si {X}. | Sasabihin ko lang para walang magulat. Tungkol kay {X}.

# gossip.hook
any: Ano 'yon? Sabihin mo na! | Sige, makikinig ako. | Teka, isara mo 'yung pinto. | Go. Spill.
mar: Sige, spill. Naka-airplane mode ang bibig ko. | Bakit ngayon mo lang sinasabi?! Dali!
kan: Teka, kukuha ako ng popcorn. ...Wala tayong popcorn. Tuloy. | Ang bibig ko, parang bangko. Sarado pag weekend.
qui: Hm? | Sige.
dra: Huwag mo akong bitinin! Mahina ang puso ko! | Diyos ko, sinasabi ko na nga ba!
fli: Lumalapit na ako. Sige, bulong. | Sikreto? Paborito ko 'yan.
com: Diretsuhin mo na. | Importante ba 'yan sa laro?
sof: Okay lang ba siya? Ano'ng nangyari? | Sana hindi masama...
clo: Wait, ayusin ko muna reaction face ko. Okay, go. | Tea? TEA!
str: Sino ang source mo? | Tuloy. Kumpletuhin mo.
pea: Sigurado ka bang dapat nating pag-usapan 'to? ...Sige, makikinig ako. | Hinay-hinay, baka mali ang dinig mo.

# gossip.react
any: Weh?! | Hala, totoo ba 'yan? | Hindi nga! | Luh. Sabi ko na nga ba.
mar: SABI KO NA! May nararamdaman talaga ako! | Tugma! Tugma sa nakita ko noong isang araw!
kan: Side quest ba 'to? Charot. Pero ha?! | Mas magulo pa pala sa buhok ko ang bahay na 'to.
qui: Alam ko na 'yan. | Halata naman.
dra: HINDI! Ayoko! Hindi ko matanggap! ...Tapos ano pa? | Nabasag ang mundo ko, {L}. Ituloy mo.
fli: Ay, kilig ba 'to o gulo? Pareho? | Interesting. May love story pala tayong hindi napapansin.
com: Kaya pala ganyan ang laro niya. | Good to know. Babantayan ko 'yan.
sof: Kawawa naman. Sana kausapin natin siya nang maayos. | Hala, baka may dahilan siya.
clo: THE PLOT THICKENS! | Season's best episode na 'to.
str: Nagbabago ang bilang niyan. | Interesting. Sino pa ang may alam?
pea: Huwag muna tayong humusga, ha. | Mas mabuti siguro kung sa kanya natin itanong.

# gossip.self
any: Sandali. Ako 'yan ah. Sino'ng nagsabi niyan?! | Ha? Tungkol sa akin 'yan! Kanino galing?
mar: EXCUSE ME? Ako ang nagkakalat dito, hindi ako ang ikinakalat! | Teka. AKO 'yan. Sinong source mo? Ngayon na!
kan: Uy, ako 'yan. Hindi man lang ako binayaran. Sino nagsimula? | Ang galing, headline ako. Sino'ng reporter?
qui: Sino. | Ako 'yan. Kanino mo narinig?
dra: AKO?! Ako ang pinag-uusapan ninyo?! Sino ang may gawa nito?! | Tinraydor ako! Pangalan, {L}! Pangalan!
com: Sino? Kakausapin ko ngayon din. | Matapang sila pag nakatalikod. Sino?

# flirt.tell
any: Ang ganda ng ngiti mo ngayon, {L}. | Hindi ko alam kung mainit lang o ikaw 'yan. | Tabi tayo mamaya sa bonfire?
mar: {L}, may bali-balitang cute ka. Vini-verify ko pa. ...Confirmed. | Alam ko lahat dito, {L}. Pero 'yung type mo, hindi ko pa alam. Ano nga ba?
kan: {L}, para kang utang. Hindi kita makalimutan. | Kung sakit ka, {L}, ayoko gumaling. Teka, ang pangit pakinggan. | Hindi ako marunong lumangoy, pero nalulunod na ako sa'yo. Charot. Unless.
qui: Dinrowing kita. ...Wala. Kalimutan mo. | Gusto ko pag nandito ka.
dra: {L}, kung mawawala ka, ibibigay ko ang huling luha ko! Seryoso ako! | Isinulat yata ng tadhana na magtabi tayo ngayon.
fli: {L}, kape ka ba? Kasi hindi ako mapakali pag wala ka. | Pwede bang tumigil ka sa pagiging ganyan? Nahihirapan akong mag-focus. | May kanta akong ginagawa. Wala pang title, pero kamukha mo.
com: {L}, sanay akong manalo, pero sa'yo, kinakabahan ako. | Kung premyo ka, matagal na akong nag-ensayo.
sof: Pag kasama kita, {L}, parang ang gaan ng lahat. | Ginawan kita ng tsaa. Naaalala ko kasi 'yung gusto mo.
clo: {L}, ship tayo ng mga tao. Hindi ko naman tinatanggi. | Ang ganda natin sa frame, {L}. Sinasabi ko lang.
str: Lahat may dahilan sa akin, {L}. Pero ikaw, wala akong maisip. Gusto lang kita kausap. | Hindi ka kasama sa plano ko. Doon ako kinakabahan.
pea: Ang tahimik ng isip ko pag kausap ka, {L}. | Ang ganda ng gabi. Mas maganda pag may kakuwentuhan tulad mo.

# flirt.ok
any: Luh, kinikilig ako, bwisit. | Ikaw talaga! | Tigilan mo 'yan. ...Huwag pala. | Hala, namumula ba ako?
mar: Uy! Ako ang magiging chismis nito ah! ...Okay lang. | {L}, dahan-dahan, mahina ang wifi ng puso ko.
kan: Teka, nauutal ako. Ako! Ako 'yung madaldal dito! | Side quest ba 'to? Kasi tatanggapin ko.
qui: ...Ah. | Ikaw rin. | Hindi ako sanay. Pero okay.
dra: Ang puso ko! Tumawag ng medic! | {L}, huwag mo akong paasahin, marupok ako sa ganyang linya!
fli: Oh? Laban ba 'to? Kasi hindi ako umuurong. | Ingat, baka totohanin ko.
com: Magaling. Puntos ka doon. | Ha. Sige. Sa'yo ang round na 'to.
sof: Ang init ng mukha ko, {L}. | Salamat... ang saya ko ngayon.
clo: Okay, ulitin natin pero may eye contact. Kinikilig ako! | AYIEEE, tayo na mismo ang fandom!
str: Hindi ko 'to na-foresee. Nakakainis. Nakakatuwa. | Tuloy mo. For research.
pea: Naku, {L}. Ang tagal na mula noong may nagsabi niyan. | Ngumingiti ako, 'no? Kasalanan mo.

# flirt.no
any: Haha, friends lang tayo ha. | Ay, sorry, {L}, hindi ako diyan. | Bolahan. Next! | Appreciate ko, pero hindi talaga.
mar: Naku, {A}, ikakalat ko na lang na sinubukan mo. | Ay, hindi. Pero bibigyan kita ng leads.
kan: {L}, kaibigan kita. Huwag mo akong pahirapan, wala akong joke para dito. | Error 404: kilig not found.
qui: Hindi. Salamat. | ...Magkaibigan tayo.
dra: Hindi ko kayang saktan ka, pero kailangan! Hindi puwede, {L}! | Sa ibang teleserye, siguro. Dito, hindi.
fli: Cute, pero marunong ako kumilala ng banat. | Hala, na-friendzone kita. Sorry, first time ko sa side na 'to.
com: Focus ako sa laro. | Hindi. Walang personalan.
sof: Sorry, {L}. Ayokong umasa ka. Pero mahalaga ka sa akin bilang kaibigan. | Ang bait mo, pero hindi ganoon ang nararamdaman ko.
clo: Good for ratings, pero no. | Love team lang for the cam, okay?
str: Hindi 'yan matalinong galaw ngayon. Para sa ating dalawa. | Salamat, pero malinaw ako: hindi.
pea: Salamat sa katapatan, {L}. Kaibigan ang maibibigay ko. | Igagalang ko 'yan, sana igalang mo rin ang sagot ko.

# love.tell
any: {L}, hindi ko na kayang itago. Gusto kita. | Seryoso ako ngayon, {L}. Gusto kita, hindi bilang tropa lang.
mar: Lahat ng chismis sa bahay, sinabi ko na. Isa na lang ang hindi: gusto kita, {L}.
kan: {L}, walang punchline 'to. Gusto kita. ...Tumawa ka na lang kung ayaw mo.
qui: Gusto kita. 'Yun lang. Matagal na.
dra: {L}! Sa harap ng buong bahay at ng mga halaman, mahal yata kita!
fli: Lahat ng banat ko dati, biro. Ito, hindi. Gusto kita, {L}. Totoo.
com: Hindi ako umuurong sa laban, kaya sasabihin ko na. Gusto kita, {L}.
sof: Kinakabahan ako, pero... gusto kita, {L}. Kahit anong sagot mo, okay lang.
clo: Kahit walang camera, sasabihin ko 'to. Gusto kita, {L}. Totoong gusto.
str: Inisip ko lahat ng dahilan para hindi. Natalo lahat. Gusto kita, {L}.
pea: Matagal ko nang gustong sabihin nang maayos, {L}. Espesyal ka sa akin.

# love.yes
any: ...Ako rin. Matagal na. | Akala ko hindi mo na sasabihin. Oo, ako rin. | Gusto rin kita, {L}. Hala, nasabi ko.
kan: Sa wakas! Akala ko ako pa ang magbabayad ng announcement. Oo. Ako rin.
qui: Ako rin. ...Hawak-kamay?
dra: OO! Isang milyong OO! May fireworks ba? Bakit walang fireworks?!
fli: Naunahan mo ako. Gusto rin kita. At first time kong kinabahan nang ganito.
com: Sa'yo lang ako papayag matalo. Oo, {L}.
str: Tama pala ang kutob ko. Oo. Delikado, pero oo.

# love.no
any: {L}... ang hirap nito. Kaibigan lang talaga ang kaya ko. | Salamat sa tapang mo. Pero hindi ako handa. Sorry.
kan: Gusto kong mag-joke pero hindi mo deserve 'yon. Sorry, {L}. Hindi ko kaya.
qui: Sorry. Hindi ko maibibigay 'yan.
dra: Patawarin mo ako, {L}. Hindi ko kayang sagutin 'yan ng oo.
com: Rerespetuhin kita ng diretso: hindi, {L}. Sorry.
sof: Ayokong saktan ka, kaya magiging tapat ako. Hindi ganoon, {L}. Sorry talaga.

# argue.open
any: {L}, ano bang problema mo sa akin? | Napupuno na ako sa'yo, {L}. | Pwede ba, {L}, tumulong ka naman minsan. | Bakit ba lagi na lang ikaw?
mar: Huwag ka nang magmaang-maangan, {L}. Alam ko lahat. LAHAT. | Ang galing mo umarte sa harap ko, {L}. Sa likod, iba.
kan: {L}, tapos na ang patawa. Napipikon na ako. | Nagbibiro lang ako lagi, pero ikaw, hindi na biro.
qui: Tumigil ka na, {L}. | Isang beses ko lang sasabihin 'to. Sobra ka na.
dra: SOBRA KA NA, {L}! Hindi na ako mananahimik! | Harapin mo ako, {L}! Dito! Ngayon! Sa ilaw na 'to!
fli: Wala nang ngiti ngayon, {L}. Naiinis ako sa'yo. | Mabait ako, {L}, hindi tanga.
com: {L}, pabigat ka. Kailangan may magsabi. | Kung may angas ka, {L}, sa harap ko.
sof: {L}, matagal ko nang kinikimkim 'to. Hindi na tama. | Ayokong makipag-away, pero nasasaktan na ako, {L}.
clo: {L}, huwag mo akong agawan ng moment. | Buong bansa nakakakita ng ugali mo, {L}.
str: {L}, alam ko ang ginagawa mo. Hindi ako bulag. | Tinitingnan ko lang kung hanggang saan ka, {L}. Sagad ka na.
pea: {L}, sinubukan kong intindihin. Pero mali na 'to. | Hindi ako sumisigaw, {L}. Pero makinig ka.

# argue.back
any: Ako pa talaga?! | Ikaw nga 'tong may problema! | Wow, coming from you? | Huwag mo akong sigawan.
mar: Gusto mong ilabas ko lahat ng alam ko? Gusto mo?! | Ay, ako pa? Tanungin natin ang buong bahay, ano?
kan: Tumingin ka muna sa salamin, {L}, pero dahan-dahan, baka magreklamo. | Ang lakas ng loob mo, ang hina ng ambag.
qui: Tapos ka na? Ako naman. | Alam nating dalawa kung sino ang mali.
dra: AKO?! Ako na nagluto, nagmahal, at umiyak para sa bahay na 'to?! | Huwag mo akong hamunin, {L}! May training ako!
fli: Ganyan ka pala talaga. Sayang. | Hindi mo ako madadala sa sigaw, {L}.
com: Sige, {L}. Dagdagan mo pa. | Kung kaya mong sabihin, kaya mong panindigan.
sof: Hindi mo alam kung ilang beses kitang pinagtanggol, {L}. | Bakit ganyan ka magsalita sa akin?
clo: Sige, sigaw pa, naka-focus sa'yo ang camera three. | Villain arc mo na 'to, {L}, congrats.
str: Mag-ingat ka sa susunod mong sasabihin. | Emosyon lang ang meron ka. Ako, may resibo.
pea: Hindi tayo matatapos kung sigawan. Pero hindi rin ako papayag diyan. | Pakinggan mo muna ako, {L}. Isang beses lang.

# argue.peak
any: Hindi ako insecure, observant lang ako. | Magsama kayo ng yabang mo! | Tapos na ako rito. | Huwag mo na akong kausapin ngayon.
mar: Abangan mo ang nominasyon, {L}. Abangan mo! | Hindi pa ito tapos. May Part 2, 3, at reunion!
kan: Ang babaw mo, {L}, pati langgam nakakatawid sa'yo. | Sige na, manalo ka na. Bigyan ka ng trophy na gawa sa sama ng loob.
qui: Wala na akong sasabihin. | Tandaan mo 'to.
dra: Mula ngayon, patay ka na sa eksena ko! | *nagwo-walkout* Huwag ninyo akong susundan! ...Sundan ninyo ako nang konti!
fli: Sayang, {L}. Gusto pa naman kita noon. | Tapos na ang pagiging mabait.
com: Magkita tayo sa challenge. | Isa sa atin ang uuwi, at hindi ako 'yon.
sof: ...Aalis muna ako. Baka may masabi akong hindi ko mabawi. | Umiiyak ako sa inis, hindi sa lungkot!
clo: Unfollow. In real life. | At 'yan, ladies and gentlemen, ang totoong {L}.
str: Salamat. Mas madali na ang desisyon ko. | Kakailanganin mo ako, {L}. Tandaan mo 'yan.
pea: Tigil muna tayo. Bago tayo may masirang hindi na maaayos. | Nalulungkot ako na umabot tayo rito.

# argue.cool
any: ...Sige. Baka pareho tayong mali. | Pagod lang siguro tayong dalawa. | Okay, okay. Huminga muna tayo.
mar: ...Fine. Pero naka-note 'to. | Sige na nga. Mamaya na natin 'to tapusin nang maayos.
kan: Teka, bakit nga ba tayo nag-aaway? Dahil sa tabo? | Tama na. Ang pangit natin magalit.
qui: ...Okay. Tama ka sa isang bagay. | Sige. Ayusin natin.
dra: ...Hindi ko alam kung iiyak ako o yayakap. | Sige! Pero umiiyak pa rin ako!
com: Sige. May punto ka. Isa. | Tapos na. Ayoko rin ng ganito.
sof: Sorry kung tumaas ang boses ko. | Ayokong matulog tayong magkagalit.
pea: Salamat at nakinig ka. | Ganyan. Usap, hindi sigaw.

# confront.open
any: {L}, ikaw ba ang nagkalat ng tungkol sa akin? | Narinig ko ang sinabi mo tungkol sa akin, {L}. Totoo ba? | Diretsuhin mo ako, {L}. Ikaw ba 'yon?
mar: {L}, sa akin ka pa talaga nagtago ng chismis tungkol sa akin? | May nakarating sa akin, {L}. Alam mo namang lahat, nakakarating sa akin.
kan: {L}, ang galing mong storyteller. Lalo pag ako ang bida at wala ako. | Uy, {L}, balita ko headline ako sa programa mo.
qui: Ikaw ang nagsabi. Bakit? | Alam ko, {L}.
dra: ET TU, {L}?! Ikaw na itinuring kong kapatid! | Tumingin ka sa mata ko, {L}, at sabihin mong hindi ikaw!
com: {L}. Harap-harapan tayo. Ikaw ba? | Sa likod ko matapang ka. Ngayon, sabihin mo.
sof: {L}, nasaktan ako sa narinig ko. Gusto ko lang malaman kung totoo. | Sana sinabi mo na lang sa akin nang diretso.
str: May tatlong nagsabi sa akin, {L}. Pareho ang pangalan: ikaw. | Bibigyan kita ng pagkakataong aminin.
pea: {L}, gusto ko lang marinig sa'yo mismo. | Hindi ako galit pa, {L}. Pero kailangan ko ng totoo.

# confront.admit
any: ...Oo, ako 'yon. Sorry. | Hindi ko sinasadyang kumalat. | Nadulas ako. Mali ako doon.
mar: Okay, oo, pero dalawang tao lang ang sinabihan ko! ...Lima. | Dila ko lang 'yon, {L}, hindi puso ko.
kan: Oo. Walang palusot. Kahit joke, wala. | Guilty, your honor. Mali ako.
qui: Oo. Mali 'yon.
dra: Oo! Ako! Parusahan mo ako, {L}!
str: Oo. Mali ang kalkula ko. | Hindi ko itatanggi. Sorry.

# confront.deny
any: Ha? Hindi ako 'yan! | Bakit ako agad? | Kung sino man nagsabi niyan, siya ang tanungin mo.
mar: Ay, ako? Wala akong alam diyan! ...First time! | Grabe, porke't madaldal ako, ako na agad?
kan: Hindi ako 'yon. Pag ako, may punchline. | Luh, suspek agad? Wala man lang trial?
qui: Hindi.
dra: Ako ang inaakusahan mo?! AKO?! | Ipinapanata ko sa lahat ng rebulto, hindi ako!
clo: Fake news 'yan, {A}! | Hindi ako, may brand akong inaalagaan.
str: Isipin mo kung sino ang makikinabang pag nag-away tayo. | Wala kang patunay.

# apologize.tell
any: {L}, sorry talaga sa {M2}. | Mali ako, {L}. Sorry. | Gusto kong bumawi, {L}. Sorry sa mga nasabi ko.
mar: {L}, sorry. Mas mabilis ang bibig ko kaysa utak ko. | Bilang tao na maraming alam, dapat alam ko ring mali ako. Sorry, {L}.
kan: {L}, seryoso muna. Sorry. Sumobra ako. | May baon akong sampung joke pero sorry muna ang uunahin ko.
qui: Sorry, {L}. Totoo. | Mali ako. Hindi ko dapat ginawa 'yon.
dra: {L}, nakaluhod na ang puso ko! Patawad! | Hindi ako makatulog, {L}. Patawarin mo ako.
fli: {L}, walang banat 'to. Sorry. | Hindi ako sanay humingi ng tawad, pero sa'yo, oo.
com: Hindi ko 'to madalas sabihin. Sorry, {L}. | Talo ako rito. Mali ako, {L}.
sof: {L}, iniisip ko 'to buong araw. Sorry kung nasaktan kita. | Sorry, {L}. Sana maayos natin.
clo: {L}, walang ukulele, walang script. Sorry. | Totoong sorry 'to, {L}. Hindi pang-content.
str: Inaamin ko, {L}. Mali ang ginawa ko. | Mas mahalaga ka kaysa sa puntos ko. Sorry.
pea: {L}, ako dapat ang mas nakakaintindi. Pasensya na. | Sorry, {L}. Gusto kong ayusin nang maayos.

# apologize.ok
any: Okay na 'yon. Sorry din. | Sige na, tapos na. Bati na tayo? | Salamat, {L}. Kailangan ko marinig 'yan.
mar: Hay, sige na nga. Na-miss ko na ring makipag-chismisan sa'yo. | Forgiven. Not forgotten, pero forgiven.
kan: Sige, pero ikaw maghuhugas ng isang linggo. Charot. Isang araw. | Okay na. Ang boring mo kasing kaaway.
qui: Okay na tayo. | Salamat. Sorry din.
dra: *umiiyak* Halika nga rito! Bati na tayo! | Pinapatawad kita sa harap ng lahat ng saksi!
fli: Paano ba ako magtatampo sa mukhang 'yan? Sige na. | Bati na. Pero may utang kang kape.
com: Respect. Hindi madali 'yan. Bati na. | Okay. Balik tayo sa laban, magkakampi.
sof: Matagal na kitang pinatawad, {L}. | Salamat. Pwede bang yakapin kita?
clo: Aww, reconciliation arc! Oo na, bati na! | Bati na tayo, tapos sayaw, tapos end credits.
str: Tinatanggap ko. Huwag nang maulit. | Matalinong desisyon. Bati na.
pea: Salamat, {L}. Ganyan ang tunay na matapang. | Simula ulit tayo.

# apologize.no
any: Hindi pa ako handa, {L}. | Sorry mo, araw-araw may bago. | Salamat, pero hindi pa okay.
mar: Hmm. Sincere ba 'yan o malapit na ang nominasyon? | Pakinggan ko 'yan ulit pag may gawa na.
kan: Benta sana, kaso hindi ako natawa. | Bigyan mo muna ako ng oras.
qui: Hindi pa. | ...Narinig kita.
dra: Hindi ganoon kadali tahiin ang basag na puso! | Lumayo ka muna, {L}. Masakit pa.
com: Patunayan mo. Hindi sapat ang salita. | Hindi pa.
sof: Gusto ko sana, {L}, pero masakit pa talaga. | Bigyan mo lang ako ng konting panahon ha.
str: Timing mo, masyadong perpekto. | Tingnan muna natin sa kilos.
pea: Naririnig kita. Kailangan ko lang ng oras. | Hindi pa ngayon, pero hindi rin hindi.

# comfort.tell
any: Uy, nandito lang ako. | Lilipas din 'yan, {L}. | Halika, upo muna tayo. Huminga ka.
mar: {A}, sino ang umaway sa'yo? Joke, mamaya na. Okay ka lang ba? | Walang chismis ngayon, {L}. Ikaw lang ang mahalaga.
kan: Gusto mo ng joke o ng tahimik na kasama? Libre pareho. | {L}, pag umiyak ka, iiyak din ako, tapos ang pangit nating dalawa. Kaya kalma tayo.
qui: Dito lang ako. Hindi mo kailangang magsalita. | *umupo sa tabi niya* ...
dra: Ibigay mo sa akin ang sakit mo, {L}! Kaya ko, trained ako! | Iiyak natin 'to nang sabay, {A}. Ako sa kaliwa.
fli: Hindi kita bibiruin ngayon. Sandal ka lang. | Mas maganda ka pag masaya, pero okay ka rin pag malungkot.
com: Bumangon ka, {L}. Alam kong kaya mo. | Kahit malakas, napapagod. Normal 'yan.
sof: Iiyak mo lang, {L}. Hindi ako aalis. | Ang bigat ng araw mo, 'no? Kukuhanan kita ng tubig.
clo: Tara sa sulok na walang camera. Totoo lang tayo. | {L}, hindi mo kailangang maging okay para sa kanila.
str: Isa-isahin natin ang problema. Kaya 'yan. | Huwag mong ipakita sa lahat. Dito ka muna sa akin.
pea: Dahan-dahan, {L}. Hinga. Isa, dalawa. | Lahat ng nararamdaman mo, may lugar dito.

# comfort.ok
any: Salamat, {L}. Gumaan nang konti. | Buti na lang nandito ka. | Kailangan ko lang pala ng kausap.
mar: Hay, salamat, {A}. Ikaw lang ang hindi nagtanong ng detalye. | Okay na ako. Ikukuwento ko sa'yo lahat bukas, may chapters.
kan: Salamat. Huwag mong ipagkalat na may puso ako. | Okay na. Balik na ako sa pagiging nakakatawa at medyo broken.
qui: Salamat. | ...Buti andito ka.
dra: Isa kang anghel, {L}! Isang anghel na walang TF! | Nabuhayan ako ng loob. Handa na ulit ako umeksena.
fli: Pag ganyan ka kabait, mahirap hindi mahulog. | Salamat. Totoo.
com: Salamat. Huwag mong sasabihin sa iba. | Okay na. Balik sa laban.
sof: Salamat, {L}. Ako naman ang bahala sa'yo sa susunod. | Ang sarap pala ng inaalagaan din.
clo: Salamat. Walang nakakita niyan, ha. Ikaw lang. | Real friend ka, {L}. Hindi 'yung pang-post.
str: Tatanawin ko 'to, {L}. Malaki. | Hindi ako madalas magpasalamat. Salamat.
pea: Salamat, {L}. Bihira akong tanungin. | Nakatulong ka. Totoo.

# ally.pitch
any: {L}, tulungan tayo hanggang dulo. Ano, game? | Kung tayo ang magkakampi, mas ligtas tayo. | May tiwala ako sa'yo. Alyansa tayo?
mar: {A}, ako ang mata at tenga, ikaw ang utak. Ano, partner? | Marami akong alam, {L}. Kailangan ko lang ng kakampi.
kan: {L}, alyansa tayo. Ako sa patawa, ikaw sa lahat ng iba pa. | Team Walang Matino. Ikaw at ako. Game?
qui: Tayo na lang. Tahimik lang. | Hindi kita ino-nominate. Ganun ka rin sana.
dra: {L}, manumpa tayo! Magkasama hanggang finale! | Sa bahay ng mga taksil, ikaw ang pinili ko!
fli: Magandang tandem tayo, {L}. Sa laro, at kung saan pa. | Bantayan mo ako, babantayan kita. Deal?
com: Malakas tayo pareho. Magsama tayo bago nila tayo pag-initan. | Tayo ang dapat nasa finals, {L}.
sof: Alagaan natin ang isa't isa dito, {L}. Walang iwanan. | Hindi ko 'to gustong gawing laro, pero gusto kong ligtas ka.
clo: Power duo tayo, {L}. Isipin mo ang fandom name! | Alyansa tayo. Magte-trend tayo, promise.
str: Dalawang boto natin, sapat para lumiko ang resulta. Pag-isipan mo. | May numero ako, {L}. Kulang na lang ikaw.
pea: Kung magkakampi tayo, mas mapapanatag ang bahay. | Tulungan lang, {L}. Walang sirain.

# ally.yes
any: Game. Walang laglagan. | Sige, deal. | Kampi na tayo.
mar: Deal! Unang agenda: chismis. | Omsim, partner!
kan: Sige, lubog kung lubog. | Game. Saan pipirma? May libreng tubig ba?
qui: Sige. | Okay. Tahimik lang.
dra: Hanggang sa huling hininga ng season na 'to! | Sinusumpa ko sa aking korona!
fli: Paano ako hihindi sa'yo? | Deal. Kamayan? Matagal na kamayan.
com: Good. Ensayo tayo bukas nang alas-singko. | Deal. Walang mahina.
sof: Oo, {L}. Aalagaan natin ang isa't isa. | Salamat sa tiwala.
clo: YES! May intro music na ako sa isip! | Deal! Handshake, tapos tingin sa camera.
str: Tinatanggap ko. Walang makakaalam. | Good. Magsisimula tayo ngayon.
pea: Sige, basta tapat tayo sa isa't isa. | Oo, {L}. Para sa maayos na bahay.

# ally.no
any: Ayoko muna pumili ng kampihan. | Pag-iisipan ko muna, {L}. | Solo ako dito, sorry.
mar: Hmm, dami mong kinausap ngayon ah. Pang-ilan ako? | Hindi muna, {A}. May naririnig ako.
kan: Alyansa? Hindi ko nga kaya sumama sa group study. | Pass muna. Madali akong mabili, pero hindi ganito kamura.
qui: Hindi muna. | Mas okay ako mag-isa.
com: Hindi ko kailangan ng kakampi para manalo. | Solo ako.
sof: Ayokong may maiwan na iba, {L}. Sorry. | Kaibigan kita, pero ayoko ng kampihan.
str: Magandang alok. Pero may hinihintay pa ako. | Hindi ko pa nakikita ang pakinabang.
pea: Mas gusto kong walang kampihan, {L}. | Kaibigan ko lahat, sana maintindihan mo.

# hug.tell
any: Halika nga, yakap. | Group hug! Kahit dalawa lang tayo. | Uy, {L}, hug mo nga ako.
kan: Yakap, dali. Bago pa ako mahiya. | Free hug, limited slots.
qui: ...Yakap?
dra: Yakapin mo ako, {L}, na parang huling gabi na natin!
fli: Yakap muna. Limang segundo. Sige, sampu.
com: Bro hug. Mabilis lang. | Halika, {L}. Good job.
sof: Pwede ba kitang yakapin, {L}? | Mukhang kailangan mo ng yakap.
clo: Hug tayo, ang ganda ng lighting!
pea: Yakap, {L}. Walang dahilan, gusto ko lang.

# hug.ok
any: Aww. Halika. | Ang init mo. In a good way. | Salamat, kailangan ko 'yan.
kan: Sige, pero huwag mo akong singhutin. | Ang higpit! Gusto mo ba akong ma-evict nang patay?
qui: ...Okay. | *niyakap pabalik*
dra: *humagulgol* Ang higpit! Huwag kang bibitaw!
fli: Pwede bang i-extend 'to?
com: Okay, okay. Tama na. ...Isa pa.
sof: Ang gaan sa dibdib. Salamat, {L}.
`;

export const VOICE_KEY: Record<VoiceId, string> = {
  marites: 'mar', kanal_comedian: 'kan', quiet_observer: 'qui', drama_magnet: 'dra', flirt: 'fli', competitive: 'com', soft_hearted: 'sof', clout_chaser: 'clo', strategist: 'str', peacekeeper: 'pea',
};
export type Beat = Record<string, string[]>;
export function parseBank(raw: string): Record<string, Beat> {
  const out: Record<string, Beat> = {}; let cur: Beat = {};
  for (const line of raw.split('\n')) {
    const l = line.trim(); if (!l) continue;
    if (l.startsWith('# ')) { cur = out[l.slice(2)] = {}; continue; }
    cur[l.slice(0, 3)] = l.slice(4).split(' | ').map((x) => x.trim()).filter(Boolean);
  }
  return out;
}
export const BANK = parseBank(RAW);
for (const [beat, voices] of Object.entries(parseBank(GENGGENG))) for (const v in voices) { if (!BANK[beat]) throw new Error(`Unknown beat ${beat}`); (BANK[beat][v] ??= []).push(...voices[v]); }

/** Small flavour words each voice may add. Kept rare so slang never feels forced. */
export const PREFIX: Record<VoiceId, string[]> = {
  marites: ['Hala,', 'Uy,', 'Naku,', 'Beh,', 'Kaloka,'], kanal_comedian: ['Gagi,', 'Luh,', 'Awit,', 'Hoy,', 'Lods,', 'Par,'], quiet_observer: ['Hm.'],
  drama_magnet: ['Diyos ko,', 'Ay grabe,', 'Kaloka,'], flirt: ['Uy,', 'Alam mo,'], competitive: ['Seryoso,', 'Makinig ka,', 'Yow,'], soft_hearted: ['Alam mo,', 'Naku,'],
  clout_chaser: ['Guys,', 'Wait,', 'OMG,'], strategist: ['Sa totoo lang,', 'Isipin mo,'], peacekeeper: ['Alam mo,', 'Sa akin lang,'],
};
export const SUFFIX: Record<VoiceId, string[]> = {
  marites: ['Charot.', 'Eme lang.', 'Sa atin lang ha.'], kanal_comedian: ['Charot.', 'Eme.', 'Awit.', 'Forda ferson ako eh.', 'Geng geng.', 'Omsim.'], quiet_observer: [],
  drama_magnet: ['Kaloka.', 'Ganun ako kadrama, oo.'], flirt: ['Charot. Unless.', 'Hehe.'], competitive: ['Period.', 'Laban.', 'Matik.'], soft_hearted: ['Ha?', 'Ingat ka.'],
  clout_chaser: ['Periodt.', 'Hashtag real.', 'Sana all.', 'Geng geng!'], strategist: ['Sa atin lang.'], peacekeeper: ['Okay?'],
};
export const ADDRESS: Record<VoiceId, string[]> = {
  marites: ['beh', 'mhie', 'ante', 'teh'], kanal_comedian: ['lods', 'pre', 'boss', 'par', 'idol'], quiet_observer: [], drama_magnet: ['mhie', 'besh', 'beh'], flirt: ['beh', 'boss'], competitive: ['bro', 'lods', 'par'],
  soft_hearted: ['bes', 'beh'], clout_chaser: ['bestie', 'mhie', 'beh'], strategist: [], peacekeeper: [],
};
export const ULAM = ['adobo', 'sinigang', 'tinola', 'tortang talong', 'ginisang munggo', 'sisig', 'pancit', 'lumpia', 'chicken inasal', 'kare-kare', 'daing na bangus', 'pinakbet'];
