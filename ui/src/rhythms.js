/* ciperki: rhythms from around the world.
   [name, place, tag, how it is counted, step length, strokes, story, where the strokes come from]
   Steps: s sixteenths, t eighth triplets, e eighths, q quarters.
   Strokes in one line are one drum with several sounds: D low, T high, k soft high, X low and high together, Y the same but softer, G a softer low,
   i a high stroke without the low, c muted, r a quick roll of four, . rest. "~" in front: the high sound is a tuned one, as on tabla.
   Several lines are an ensemble: L M H are the low, middle and high drum, O and S the open tone and the slap of a hand drum, B a bell, W wood or claves,
   C claps, N a snare. There O is open, o soft, c muted, x struck.
   Strokes after MaqamWorld (maqamworld.com), Jas's Middle Eastern Rhythms FAQ, Raymond's Transcriptions of the djembe-l list, G. Toussaint,
   M. Frishkopf and Wikipedia; the stories are written for ciperki. */
'use strict';
const TAGS=['Yours','ciperki','Arab world','North Africa','Turkey and Persia','Balkans','West Africa','Central and South Africa','Americas','Asia','Europe','Odd beats'];
const WORLD=[
['Maqsum','Egypt and the Arab world','Arab world','4/4','e','DT.TD.T.','The most used rhythm in Arabic music. The name means “divided”. Change a stroke or two and you get Baladi or Sa‘idi.','m'],
['Baladi','Egypt','Arab world','4/4','e','DD.TD.T.','“Of the country”. A homely, heavier Maqsum that opens with two low strokes. Also called the small Masmudi.','m'],
['Sa‘idi','Upper Egypt','Arab world','4/4','e','DT.DD.T.','From the south of Egypt. The two low strokes in the middle carry the tahtib, a dance with sticks.','m'],
['Wahda','Egypt','Arab world','4/4','e','D..T..T.','“One”, for its single low stroke. It leaves a lot of room, so it suits long songs.','m'],
['Wahda w-nuss','Egypt','Arab world','4/4','s','D..T..T.D...T...','“One and a half”. Slow and winding, used under solos and for dance.','m'],
['Wahda saghira','Arab world','Arab world','2/4','e','D.TT','The “small one”: a quick half of the Wahda family.','m'],
['Malfuf','Egypt and Lebanon','Arab world','2/4 as 3+3+2','s','D..T..T.','“Wrapped”. A fast three-three-two for line dances and popular songs.','m'],
['Ayyub','Egypt to Turkey','Arab world','2/4','s','D..kD.T.','Slow, it drives the zar, an Egyptian trance ritual. Fast, it belongs to Sufi and folk music. Some people hear a camel walking.','m'],
['Fallahi','Egypt','Arab world','2/4','s','DkTkD.T.','Named after the fallahin, Egypt’s farmers. A country rhythm, about twice as fast as Maqsum.','m'],
['Karachi','Egypt and North Africa','Arab world','2/4','e','T.TD','It starts high and ends low, which is rare in this music.','m'],
['Khaliji','Arabian Gulf','Arab world','2/4 as 3+3+2','s','D..D..T.','“Of the Gulf”. The same three-three-two as Malfuf, but with a second low stroke that makes it heavier.','j'],
['Zaffa','Egypt','Arab world','4/4','s','D.TkT.T.D.T.T...','The wedding procession: a march that brings in the couple.','m'],
['Nawari','The Levant','Arab world','4/4','e','TD.TD.T.','It opens with the high stroke and lands low right after it. A folk rhythm for line dances.','m'],
['Hacha‘','Syria','Arab world','4/4','e','D.TTT.TT','Popular in Sufi music, above all in pieces for drums alone. It grew out of a folk rhythm in 2/4.','m'],
['Fox','Egypt','Arab world','2/4','e','DTDT','The foxtrot, borrowed. The composer Mohamed Abdel Wahab used it.','m'],
['Arabic rumba','Arab world','Arab world','4/4 as 3+3+2','e','D..T..D.','Cuba by way of the ballroom, taken up by Arab orchestras in the 20th century.','m'],
['Katakufti','Turkey and the Arab world','Arab world','8/8 as 3+2+3','e','DTTD.T.T','Eight beats walked as three, two, three. Turkey also knows it as Müsemmen.','m'],
['Masmudi kabir','Egypt and Morocco','Arab world','8/4','e','D.D...T.D...T.T.','Named after the Masmuda, a Berber people of Morocco. Eight slow beats for sung poetry.','m'],
['Sudasi','Arab world','Arab world','6/4','s','D.tkT.D.D.tkT.D.D...T...','“Sixfold”. Two busy bars and a quiet answer.','m'],
['Sama‘i darij','Arab world','Arab world','3/4','q','DTT','An easy Arabic waltz. Sama‘i comes from the word for listening.','m'],
['Dawr hindi','Arab world and Turkey','Arab world','7/8 as 3+4','e','DTTD.T.','“The Indian cycle”. Seven for the muwashah, sung poetry with roots in Muslim Spain.','m'],
['Nawakht','Arab world','Arab world','7/4 as 3+4','q','D.TD.TT','Seven slow beats, also from the muwashah.','m'],
['Aqsaq','Arab world','Arab world','9/8 as 2+2+2+3','e','D.T.D.T.T','Turkish for “limping”. One beat short of Sama‘i thaqil, so players slip from one into the other without stopping.','m'],
['Aqsaq, second form','Arab world','Arab world','9/8 as 2+2+3+2','e','D.T.DDT.T','The rest on the sixth beat becomes a second low stroke, which brings it even closer to Sama‘i thaqil.','m'],
['Jurjina','Iraq, Armenia and Turkey','Arab world','10/8 as 3+2+2+3','e','D.TT.D.T..','Shared by Iraqis, Kurds, Armenians and Turks. In Turkey it is called curcuna.','m'],
['Sama‘i thaqil','Arab world and Turkey','Arab world','10/8 as 3+2+2+3','e','D..T.DDT..','The “heavy” sama‘i: ten beats for a whole form of classical instrumental pieces.','m'],
['Mudawwar shami','Syria','Arab world','10/4','q','T.D.T.DDD.','“Round”, the Syrian way. It starts on the high stroke.','m'],
['‘Awis','Arab world','Arab world','11/8 as 3+4+4','e','D.TD.TTDD.T','Eleven beats from the classical song repertoire.','m'],
['Das‘a kabir','Yemen','Arab world','11/8 as 2+3+3+3','e','D.T..T..T..','From Yemen, where music still follows old poetic meters.','j'],
['Mudawwar masri','Egypt','Arab world','12/4','q','T.D.T.DDD.T.','“Round”, the Egyptian way: two beats longer than the Syrian one.','m'],
['Dharafat','Arab world','Arab world','13/8 as 3+3+4+3','e','D..T..D.DDT..','Mostly for the muwashah. In a pop song it sounds classical at once.','m'],
['Murabba‘','Arab world','Arab world','13/4 as 3+4+4+2','q','DTTD.T.T.TTD.','“Fourfold”: thirteen beats in four groups.','m'],
['Muhajjar','Arab world','Arab world','14/4','q','DDD.T.D.T.T.TT','Fourteen slow beats. Three low strokes open it, two high ones close it.','m'],
['Mukhammas','Arab world','Arab world','16/4','q','D.D.D.T.T.TTD.TT','“Fivefold”. Sixteen slow beats for classical songs.','m'],
['Nawakht hindi','Arab world','Arab world','16/4 as 2+3+4+3+4','q','DDD.TD.TTD.TD.TT','Two extra low strokes, then Nawakht twice.','m'],
['Khosh rang','Arab world','Arab world','17/8 as 3+4+3+4+3','e','D.TD.DDT.TT.DDT.T','The name is Persian for “fine colour”. Threes and fours take turns.','m'],
['Fakhit','Arab world and Turkey','Arab world','20/4','e','D.T.D.DDT...T...T.T.D...T.T.D...T...T.T.','Twenty beats before it comes round again. In Turkey it is called fahte.','m'],
['Moroccan sha‘bi','Morocco','North Africa','12/8','t','TkTkDkTkTkDk','Popular party music. You can feel the same strokes in twos or in threes.','j'],
['Btayhi','Tunisia','North Africa','8/4','e','D..T..T...D.T...','From the nuba, the long suites that came to North Africa from Muslim Spain.','j'],
['Insiraf','Algeria','North Africa','6/8','e','DTDTTT','The fourth movement of the Algiers nuba, where things begin to move.','f'],
['Khlas','Algeria','North Africa','6/8','e','D.D.TT','The Insiraf with two strokes left out. It closes the nuba.','f'],
['Çiftetelli','Turkey and Greece','Turkey and Persia','8/4','e','D.TT.TT.D.D.T...','A slow dance. The name means a pair of strings, tuned an octave apart.','m'],
['Türk aksağı','Turkey','Turkey and Persia','5/8 as 2+3','e','D.T.T','“The Turkish limp”. Arab musicians call it Thurayya.','m'],
['Yürük semai','Turkey','Turkey and Persia','6/8','e','DTTDT.','A light, quick six from Ottoman court music.','m'],
['Laz','Black Sea coast','Turkey and Persia','7/16 as 2+2+3','s','D.T.T..','For the line dances of the Laz people. Usually very fast.','j'],
['Aksak','Turkey','Turkey and Persia','9/8 as 2+2+2+3','e','D.T.D.T..','“Limping”: three even steps and a long one. It gave its name to all rhythms of this kind.','f'],
['Karşılama','Turkey and Greece','Turkey and Persia','9/8 as 2+2+2+3','e','D.T.D.TTk','“Face to face”: couples dance it opposite each other.','j'],
['Zeybek','Aegean Turkey','Turkey and Persia','9/4 as 2+2+2+3','e','D.tkD.tkD.tkD.t.t.','The slow, proud dance of the Zeybeks, irregular fighters of the Aegean mountains.','f'],
['Persian six','Iran','Turkey and Persia','6/8','s','D.ktk.D.T...','The dance pulse of Iran. Played straight there, more syncopated further west.','j'],
['Khafif-e ramal','Persia','Turkey and Persia','5/8 as 2+1+2','e','D.TT.','A five from Persian music theory of the 13th century.','t'],
['Paidushko','Bulgaria','Balkans','5/16 as 2+3','s','D.T..','A limping dance: a hop and a step.','f'],
['Rachenitsa','Bulgaria','Balkans','7/16 as 2+2+3','s','D.T.T.k','The best-known Bulgarian couple dance, often with a handkerchief in the hand.','f'],
['Kalamatianos','Greece','Balkans','7/8 as 3+2+2','e','D..T.T.','Greece’s best-known circle dance, named after the town of Kalamata.','f'],
['Čoček','Southern Balkans','Balkans','4/4 as 3+3+2','s','D...t.T...t.T.k.','Music of Roma brass bands, at weddings and festivals.','j'],
['Kopanitsa','Bulgaria','Balkans','11/16 as 2+2+3+2+2','s','D.T.T..T.T.','Eleven with the long step in the middle.','f'],
['Krivo horo','Bulgaria','Balkans','13/16 as 2+2+2+3+2+2','s','D.T.T.T..T.T.','“Crooked dance”. Kopanitsa with one more step at the front.','f'],
['Buchimish','Bulgaria','Balkans','15/16 as 2+2+2+2+3+2+2','s','D.T.T.T.T..T.T.','Fifteen fast steps, with the long one late.','f'],
['Kassa','Guinea, Malinke','West Africa','4/4','s',{L:'O.OO......OO.OO.',M:'c..O..c.c..O..c.',H:'OO.c..c.OO.c..c.',O:'OO......OO......',S:'..OO..OO..OO..O.',B:'x.xx.xx.x.xx.xx.'},'A harvest rhythm. The drummers follow the workers from field to field.','r'],
['Kuku','Guinea, around Beyla','West Africa','4/4','s',{L:'...O..c....O..c.',M:'c.......c.......',H:'..O...O...O...O.',O:'..OO......OO....',S:'O.....O.O.....O.',B:'x.xx.xx.x.xx.xx.'},'From the forest region. Women danced it when they came home from fishing.','r'],
['Lamba','Mali and Guinea, Mande','West Africa','4/4','s',{L:'O..c..O.....c...',M:'O..OO.O.O..OO.O.',H:'OO..OO..OO..OO..',O:'......OO......OO',S:'O..OO...O..OO...'},'The rhythm of the jeli, families of singers and storytellers. Played for processions and to praise people.','r'],
['Sofa','Guinea, Malinke','West Africa','4/4','s',{L:'......O.O.O.O...',M:'OO..c...O.O.c...',H:'O...O...O.......',O:'......Oo......Oo',S:'O..oO...O..oO...',B:'x.x.x.x.x.x.x.x.'},'Once a call for warriors on horseback, later for parades and for the funerals of important men.','r'],
['Sinte','Guinea, Nalu','West Africa','4/4','s',{L:'OO.O.......O...O',M:'c...O.O.c...O.O.',H:'O...c...OO..c...',B:'xx.x.xx.x.xx.xx.'},'From the coast around Boké. The original was played on a big slit drum.','r'],
['Sunu','Mali, Kayes','West Africa','4/4','s',{L:'...OO.O.O.O.O..O',M:'O..c..O.O..c..O.',O:'O......oO......o',S:'..Oo..O...Oo..O.'},'For harvests, weddings and the welcome feasts around Ramadan.','r'],
['Makru','Guinea, Susu','West Africa','4/4','s',{L:'O..OO...O.O.O...',M:'O.....O.O.....O.',H:'..OO..OO..OO..OO',O:'.....Oo......Oo.',S:'...O......O.....',B:'x..xx.x.x.x.x.x.'},'A courting dance from the coast. It takes over when the slow Yankadi has warmed everyone up.','r'],
['Djole','Sierra Leone, Temne','West Africa','4/4','s',{L:'O.......O.O.....',M:'......O.........',H:'..OOO.....OOO...',O:'..Oo......Oo....',S:'......Oo......Oo'},'A mask dance, first played on square frame drums.','r'],
['Dununba','Guinea, Hamanah','West Africa','4/4','s',{L:'O.......O.O.....',B:'x.x.x.x.x.x.x.x.'},'“The dance of the strong men”, held around a tree in the middle of the village.','r'],
['Soli','Guinea, Malinke','West Africa','12/8','t',{L:'O.O.....OO.O',M:'O...c.c..O..',H:'....OO....OO',O:'..O.....O...',S:'O..o..O..o..',B:'x.xx.xx.xx.x'},'Played when boys are initiated into manhood.','r'],
['Tiriba','Guinea, Landuma and Baga','West Africa','12/8','t',{L:'O...O.O.....',M:'c..O..c..O..',H:'OO.c..OO.c..',O:'..O.........',S:'.o..o..o..o.',B:'xx.xx.xx.xx.'},'Girls danced it with their mothers after their initiation. Today it is played at weddings too.','r'],
['Kakilambe','Guinea, Baga','West Africa','24 in 12/8','t',{L:'O.O.O......OO..........O',M:'c..OO.c..OO.c..OO.c..OO.',H:'OO.c..OO.c..OO.c..OO.c..',O:'...O.....O.....O.....O..',S:'....O.....O.....O.....O.',B:'x.x.x.xx.x.xx.x.x.xx.x.x'},'Once a year a tall masked oracle appears, and a priest translates what it says about the year to come.','r'],
['Gahu','Ghana, Ewe','West Africa','4/4','s',{B:'x..x..x...x...x.'},'The gankogui bell that leads the gahu, a dance for celebrations.','t'],
['Shiko','West Africa','West Africa','4/4','s',{B:'x...x.x...x.x...'},'A calm bell pattern, heard far beyond Africa.','t'],
['Standard bell','West Africa','West Africa','12/8','t',{B:'x.x.xx.x.x.x'},'Seven strokes in twelve. The timeline of countless pieces in Africa, Cuba and Brazil, where it is called bembé.','t'],
['Mpre','Ghana, Ashanti','West Africa','12/8','t',{B:'x.xx.x.xx.x.'},'Seven strokes again, but in another order.','t'],
['Soukous','Congo','Central and South Africa','4/4','s',{W:'x..x..x...xx....'},'The timeline of Congolese dance bands. It rushes its last two strokes together.','t'],
['Nine-stroke bell','Central African Republic','Central and South Africa','4/4','s',{B:'x.xx.x.x.xx.x.x.'},'Nine strokes spread over sixteen steps.','t'],
['Venda clapping','South Africa','Central and South Africa','12/8','t',{C:'x..x.x..x.x.'},'Clapping from a Venda children’s song.','t'],
['Aka necklace','Central Africa, Aka','Central and South Africa','24 as 13+11','s',{W:'x.x.x.x.x.x..x.x.x.x.x..'},'From the Aka of the rainforest, known for singing in many voices. Two uneven halves, thirteen and eleven.','t'],
['Tresillo','Cuba','Americas','2/4 as 3+3+2','s',{W:'x..x..x.'},'Three strokes in eight. It came to Cuba from Africa and lives on in half of today’s pop.','t'],
['Cinquillo','Cuba','Americas','2/4','s',{W:'x.xx.xx.'},'Tresillo with two strokes filled in.','t'],
['Habanera','Cuba','Americas','2/4','s',{L:'x...x...',W:'x..xx.x.'},'“From Havana”. In the 19th century it travelled the world and helped to make the tango.','t'],
['Son clave 3-2','Cuba','Americas','4/4','s',{W:'x..x..x...x.x...'},'The key to son and salsa. Every other part is played around these five strokes.','t'],
['Son clave 2-3','Cuba','Americas','4/4','s',{W:'..x.x...x..x..x.'},'The same clave, started on its other half.','t'],
['Rumba clave','Cuba','Americas','4/4','s',{W:'x..x...x..x.x...'},'Son clave with its third stroke pushed late. It belongs to the street rumba.','t'],
['Tumbao','Cuba','Americas','4/4','e',{O:'......OO',S:'ccOccc..'},'The basic conga part of salsa: a slap, then two open tones that lead into the next bar.','w'],
['Cumbia','Colombia','Americas','2/4','s',{K:'x.xxx.xx',L:'x...x...'},'From the Caribbean coast. The scraper keeps this going without a stop.','t'],
['Bossa nova','Brazil','Americas','4/4 over two bars','e',{L:'x..xx..xx..xx..x',W:'x..x..x...x..x..'},'Rio in the late 1950s: samba played quietly, with a clave of its own.','t'],
['Samba','Brazil','Americas','4/4','s',{B:'x.x..x.x.x..x.x.'},'Seven strokes in sixteen, on a bell or a small drum.','t'],
['Batucada','Brazil, Rio','Americas','4/4','s',{L:'....O.......O...',M:'O.......O.......',N:'O..oO.o.O.o.O.o.',B:'x.x..x.x.x..x.x.'},'The drum section of a samba school. The lowest drum answers on the second beat, and that is what makes it samba.','w'],
['Candombe','Uruguay','Americas','4/4','s',{H:'.Ooo.Ooo.Ooo.Ooo',W:'x..x..x...x.x...'},'Montevideo’s carnival drums. The clave is played on the wood of the drum. The small drum leaves the beat empty.','w'],
['Tintal','North India','Asia','16 as 4+4+4+4','e','~XYYXXYYXXiiTTYYX','The most common cycle of Hindustani music. In the third group the low drum falls silent, so you know where you are.','i'],
['Keherwa','North India','Asia','8 as 4+4','e','~XGTiTcYT','Light and danceable: folk songs, films, devotional music.','i'],
['Dadra','North India','Asia','6 as 3+3','e','~XYTXiT','A six for love songs. It gave its name to a whole style of singing.','i'],
['Rupak','North India','Asia','7 as 3+2+2','e','~iiTYTYT','The only common cycle that starts on its empty beat.','i'],
['Jhaptal','North India','Asia','10 as 2+3+2+3','e','~YTYYTiTYYT','Ten beats, medium fast, for songs and solos.','i'],
['Dipchandi','North India','Asia','14 as 3+4+3+4','e','~XY.XXi.Ti.XXY.','Fourteen beats with a sway, for songs of the Holi season.','i'],
['Ektal','North India','Asia','12 as 2+2+2+2+2+2','s','~Y...Y...X.G.kkkki...T...c...T...X.G.kkkkY...T...','Loved by singers in slow pieces, where one round can last a minute.','i'],
['Adi tala','South India','Asia','8 as 4+2+2','q',{C:'xoooxoxo'},'“The first tala”. The audience claps and counts along on its fingers.','w'],
['Semachi','Korea','Asia','9/8 as 3+3+3','t','X..X.TDT.','A quick three for folk songs, among them the Arirang of Jindo island.','w'],
['Gutgeori','Korea','Asia','12/8','t','X.TD.rD.TD.r','A swaying twelve from shaman rites, now in folk songs and dances.','w'],
['Jajinmori','Korea','Asia','12/8','t','X..D..D.TD..','“Driving fast”. Pansori singers use it when the story speeds up.','w'],
['Eotmori','Korea','Asia','10/8 as 3+2+3+2','t','X.DT.D.DT.','A lopsided ten. In pansori it announces someone strange or marvellous.','w'],
['Bulería','Spain, Andalusia','Europe','12 as 3+3+2+2+2','e',{C:'x..x..x.x.x.'},'The fastest and wildest flamenco form. Players count it from twelve: 12, 3, 6, 8, 10.','w'],
['Soleá','Spain, Andalusia','Europe','12, accents on 3, 6, 8, 10 and 12','e',{C:'..x..x.x.x.x'},'The mother of flamenco. The same accents as bulería, slow, and counted from one.','w'],
['Siguiriya','Spain, Andalusia','Europe','12 as 2+2+3+3+2','e',{C:'x.x.x..x..x.'},'The darkest flamenco form. The long steps come in the middle.','w'],
['Krakowiak','Poland, Kraków','Europe','2/4','s',{L:'x...x...x...x...',N:'x.x...x.x...x...'},'A fast dance with a stamp off the beat. The steps imitate horses.','g'],
['Mazurka','Poland, Mazovia','Europe','3/4','s',{L:'x...........',N:'o.o.x...o...'},'Chopin took it to the piano. The weight falls on the second or third beat, almost never on the first.','g']];
/* how fast each one is usually played, as the tempo of your song when the pattern runs at normal speed: [from, to, where that comes from].
   Without a source it is an estimate, and the window says so. A Khafif-e ramal survives only on paper, and nobody wrote down how fast it went */
const TEMPO={Maqsum:[95,130],Baladi:[90,120],'Sa‘idi':[95,125],Wahda:[70,100],'Wahda w-nuss':[55,75],'Wahda saghira':[90,120],Malfuf:[110,145],Ayyub:[70,150],Fallahi:[100,130],Karachi:[110,150],Khaliji:[90,120],Zaffa:[80,105],Nawari:[100,130],'Hacha‘':[90,120],Fox:[112,136,'a'],'Arabic rumba':[100,128,'a'],Katakufti:[90,130],'Masmudi kabir':[75,105],Sudasi:[70,110],'Sama‘i darij':[110,160],'Dawr hindi':[80,120],Nawakht:[70,110],Aqsaq:[90,130],'Aqsaq, second form':[90,130],Jurjina:[110,150],'Sama‘i thaqil':[50,70],'Mudawwar shami':[70,110],'‘Awis':[80,120],'Das‘a kabir':[90,120],'Mudawwar masri':[70,110],Dharafat:[80,120],'Murabba‘':[70,110],Muhajjar:[70,110],Mukhammas:[70,110],'Nawakht hindi':[70,110],'Khosh rang':[80,120],Fakhit:[70,110],
 'Moroccan sha‘bi':[110,150],Btayhi:[60,90],Insiraf:[90,125],Khlas:[165,210],'Çiftetelli':[60,100],'Türk aksağı':[90,130],'Yürük semai':[57,74,'y'],Laz:[115,145],Aksak:[90,130],'Karşılama':[110,150],Zeybek:[45,75],'Persian six':[150,200],
 Paidushko:[100,125],Rachenitsa:[105,130],Kalamatianos:[115,145],'Čoček':[95,130],Kopanitsa:[105,130],'Krivo horo':[105,130],Buchimish:[105,130],
 Kassa:[105,145],Kuku:[120,150],Lamba:[80,120],Sofa:[110,140],Sinte:[90,125],Sunu:[110,145],Makru:[100,130],Djole:[100,130],Dununba:[100,140],Soli:[120,170],Tiriba:[110,150],Kakilambe:[90,130],Gahu:[110,130],Shiko:[95,125],'Standard bell':[76,132,'a'],Mpre:[90,130],Soukous:[115,140],'Nine-stroke bell':[100,130],'Venda clapping':[100,130],'Aka necklace':[100,130],
 Tresillo:[90,120],Cinquillo:[90,120],Habanera:[55,75],'Son clave 3-2':[86,102,'a'],'Son clave 2-3':[86,102,'a'],'Rumba clave':[94,122,'a'],Tumbao:[88,132,'a'],Cumbia:[82,96,'a'],'Bossa nova':[96,138,'a'],Samba:[88,104,'a'],Batucada:[108,126,'a'],Candombe:[110,140],
 Tintal:[67,143,'d'],Keherwa:[80,130],Dadra:[80,130],Rupak:[34,55,'d'],Jhaptal:[35,59,'d'],Dipchandi:[40,70],Ektal:[40,110],'Adi tala':[60,100],Semachi:[90,110,'k'],Gutgeori:[60,90,'k'],Jajinmori:[90,144,'k'],Eotmori:[60,70,'k'],
 'Bulería':[98,120,'w'],'Soleá':[35,60],Siguiriya:[55,80],Krakowiak:[100,130],Mazurka:[120,180]};
const TSRC={a:'François Absil’s table of dance tempos',w:'Wikipedia',k:'P. Park’s study of Korean drumming',d:'A. Srinivasamurthy and others, who measured Hindustani recordings',y:'a 2025 study of Turkish folk music'};
const tempoText=n=>{const t=TEMPO[n];return t?`Usually around ${t[0]} to ${t[1]} BPM${t[2]?'':', our estimate'}.`:'Nobody wrote down how fast it was played.'};
/* half, normal or double speed: whichever brings a rhythm closest to how fast it is usually played */
const offBy=(t,bpm)=>bpm<t[0]?Math.log2(t[0]/bpm):bpm>t[1]?Math.log2(bpm/t[1]):0,fitTo=(t,bpm)=>t&&bpm>0?[1,.5,2].reduce((b,m)=>offBy(t,bpm*m)<offBy(t,bpm*b)-1e-6?m:b):1;
const SRC={m:'MaqamWorld',j:'Jas’s Middle Eastern Rhythms FAQ',f:'M. Frishkopf and others, through świeżo',t:'G. Toussaint, through świeżo',r:'Raymond’s Transcriptions',w:'Wikipedia',i:'the standard tabla pattern',g:'a simple version'};
/* which drum plays which stroke. Each family runs from low to high, and stays in that order whatever the kit */
const ROLE={D:['Low',8],T:['High',7],Y:['High',10],L:['Low drum',0],M:['Middle drum',8],H:['High drum',9],O:['Hand drum',10],S:['Slap',7],B:['Bell',12],W:['Wood',11],C:['Claps',3],N:['Snare',2],K:['Shaker',6]};
const STROKE={D:[['D',.9]],T:[['T',.75]],k:[['T',.4]],t:[['T',.45]],X:[['D',.9],['T',.75]],Y:[['D',.75],['T',.45]],G:[['D',.6]],i:[['T',.55]],c:[['T',.28]],r:[['T',[.3,.36,.42,.5]]]},HARD={O:.9,o:.5,c:.3,x:.8};
const RATE={s:2,t:3,e:4,q:5};
/* a rhythm as parts: {role: [strength or 0, ...]} */
function partsOfW(w){const o={},q=w[5];if(typeof q==='string'){const tuned=q[0]==='~',s=tuned?q.slice(1):q;[...s].forEach((c,i)=>{for(const[r,v]of STROKE[c]||[]){const k=r==='T'&&tuned?'Y':r;(o[k]??=Array(s.length).fill(0))[i]=v}})}else for(const r in q)o[r]=[...q[r]].map(c=>HARD[c]||0);return o}
const pitchOf=p=>{const c=p.c;return c.boom*1.1>=c.body?FB(c.bp):F0(c.p)};
/* the drums for a rhythm: the usual ones, unless you chose others. If a kit turned their pitches around, they swap so that low stays low */
function castOf(w,pads,own={}){const r=Object.keys(partsOfW(w)),o={};r.forEach(k=>o[k]=own[k]??ROLE[k][1]);for(const fam of[['D','T'],['D','Y'],['L','M','H','O','S']]){const f=fam.filter(k=>k in o&&own[k]===undefined);if(f.length<2)continue;const q=f.map(k=>o[k]).sort((a,b)=>pitchOf(pads[a])-pitchOf(pads[b]));f.forEach((k,i)=>o[k]=q[i])}return o}
/* Lilt: how long each step really lasts where a rhythm comes from. per: after how many beats it comes round again. d: how the steps share that time.
   at: what the same steps are on paper, if they are not all equal. of: the rhythms it belongs to; the rest can only be borrowed.
   Only what somebody measured is here. A rhythm without a measurement gets no lilt of its own */
const POLAK='measured by R. Polak, Music Theory Online, 2010',CARAT='from the recording that comes with the carat toolbox by M. Rocamora, L. Jure and others';
const LILT=[
 {id:'samba',n:'Samba',per:1,d:[.262,.174,.232,.332],of:['Samba','Batucada'],i:'The third and fourth sixteenths come early, so the last one hangs.',s:'measured for ciperki on 212 strokes of a tamborim, '+CARAT},
 {id:'candombe',n:'Candombe',per:1,d:[.246,.234,.233,.287],of:['Candombe'],i:'The small drum leans forward, and the end of every beat stretches a little.',s:'measured for ciperki on 1,280 strokes of the small drum, '+CARAT},
 {id:'sunu',n:'Sunu',per:1,d:[.19,.25,.3,.26],of:['Sunu'],i:'The first sixteenth is short and the third is long, so the second and third strokes come early.',s:POLAK},
 {id:'kalamatianos',n:'Kalamatianos',per:3.5,at:[1.5,1,1],d:[3,2.01,2.19],of:['Kalamatianos'],i:'The last of its three steps is stretched a little.',s:'measured by D. Goldberg, 2015'},
 {id:'mazurka',n:'Mazurka and waltz',per:3,d:[.28,.4,.32],of:['Mazurka'],i:'The second beat comes early and lasts longest.',s:'measured by M. Ohriner in recordings of Chopin’s mazurkas, Music Theory Online, 2012'},
 {id:'telespringar',n:'Telespringar',per:3,d:[.38,.34,.28],i:'A dance from Telemark in Norway, in three: long, medium, short.',s:'measured by M. R. Haugen'},
 {id:'suku',n:'Suku',per:1,d:[.22,.34,.44],i:'From Mali, in threes: short, medium, long.',s:POLAK},{id:'manjanin',n:'Manjanin',per:1,d:[.27,.33,.4],i:'From Mali, in threes that grow.',s:POLAK},
 {id:'sumalen',n:'Sumalen',per:1,d:[.4,.3,.3],i:'From Mali, in threes with a long first one.',s:POLAK},{id:'woloso',n:'Woloso-dòn',per:1,d:[.54,.46],i:'From Mali, in twos: the first a touch longer.',s:POLAK}];
for(const L of LILT){const cum=a=>{const t=a.reduce((x,y)=>x+y);let c=0;return[0,...a.map(v=>+((c+=v)/t*L.per).toFixed(5))]};L.to=cum(L.d);L.from=cum(L.at||L.d.map(()=>1))}
const EVEN={Gahu:'Its timing was measured, and it really is even'};
/* the lilt a pattern plays with: its own, a borrowed one, or none */
const ownLilt=n=>LILT.find(L=>L.of?.includes(n))||null,liltOf=p=>p.lilt?p.lilt==='own'?ownLilt(p.wn||p.n):LILT.find(L=>L.id===p.lilt)||null:null;
if(typeof module!=='undefined')Object.assign(module.exports,{LILT,EVEN,ownLilt,liltOf,WORLD,TEMPO,TSRC,tempoText,fitTo,offBy,TAGS,SRC,ROLE,RATE,partsOfW,castOf,pitchOf});
