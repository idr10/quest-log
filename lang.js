/* Darija (latin letters) translation. The app is written in English; when the language is
   Darija, every text that appears on screen is swapped through this dictionary. */
(() => {
"use strict";
const D = {
  // navigation & common
  "HOME": "Dar", "NOTES": "Notat", "NOTE": "Nota", "OWED": "Kridi", "SALARY": "Salaire", "TRIPS": "Safrat", "TRIP": "Safra",
  "CALENDAR": "Ajanda", "GAMES": "L3ab", "SETTINGS": "I3dadat", "PLAYER": "La3ib", "QUESTS": "Mohimmat", "LISTS": "Listat", "LIST": "Lista",
  "GOALS": "Ahdaf", "GOAL": "Hadaf", "BUDGET": "Mizaniya", "MENU": "Menu", "ACCOUNT MENU": "Menu dyal compte", "ESC": "Sdd",
  "PRESS START": "Wrrk start", "BACK": "Rj3", "CANCEL": "La", "CLOSE": "Sdd", "SAVE": "Sjjl", "SAVED": "Tsjjl", "CREATE": "Sawb",
  "DELETE": "Mss7", "DEL": "Mss7", "DELETED": "Tmss7", "EDIT": "Bddl", "DONE": "Sala", "ADD": "Zid", "ADDED": "Tzad", "REMOVE": "7yyd",
  "REMOVED": "T7yyd", "RENAME": "Bddl smiya", "YES": "Iyh", "NO": "La", "ON": "Ch3l", "OFF": "Tfi", "ARE YOU SURE?": "Mt2kkd?",
  "TOTAL": "Majmou3", "DATE": "Tarikh", "TITLE": "3onwan", "NAME": "Smiya", "PERSON": "Wa7d", "WHAT": "Chno", "HISTORY": "Sjil",
  "DAY": "Nhar", "WEEK": "Simana", "MONTH": "Chher", "TAP": "Wrrk", "UNDO": "Rj3", "COMPLETE": "Kmml", "TICK": "Sh9", "UNTICK": "7yyd",
  "SHARE": "Partagi", "COPIED": "Tcopia", "CAN'T SHARE": "Ma khdmch share", "LEFT": "B9a", "SPENT": "Tsrref", "IN": "Dkhl",
  "NAME + AMOUNT": "Smiya + mablagh", "ENTER AMOUNT": "Ktb l mablagh", "ENTER AN AMOUNT": "Ktb l mablagh", "ENTER A NAME": "Ktb smiya",
  "ENTER TITLE": "Ktb l 3onwan", "UPDATING…": "Kaytjdd…", "BAD FILE": "Fichier ghalat",
  // home tiles
  "ALL CLEAR": "Kolchi mkhlls", "SET UP": "3mmr", "SPLIT COSTS": "9ssm l masarif", "NO EVENTS": "Walo mawa3id", "SAVE UP": "Jm3 flous",
  "TO-DO · SHOP": "Mham · 9adya", "START HERE": "Bda hna",
  // notes
  "+ NEW NOTE": "+ Nota jdida", "NEW NOTE": "Nota jdida", "EDIT NOTE": "Bddl nota", "NO NOTES YET": "Mazal ma kayna 7ta nota",
  "WRITE DOWN IDEAS, TO-DOS, ANYTHING.": "Ktb afkar, chghal, ay 7aja.", "UNTITLED": "Bla 3onwan", "NOTE DELETED": "Nota tmss7at",
  "DELETE THIS NOTE?": "Nmss7 had nota?", "NOTE (OPTIONAL)": "Nota (ikhtiyari)",
  // lists
  "+ NEW LIST": "+ Lista jdida", "NEW LIST": "Lista jdida", "RENAME LIST": "Bddl smiya", "LIST NAME": "Smiya dyal lista",
  "TO-DO": "Mham", "SHOPPING": "9adya", "NO LISTS YET": "Mazal ma kayna 7ta lista",
  "MAKE A TO-DO LIST OR A SHOPPING LIST.": "Dir lista dyal chghal wla lista dyal 9adya.", "EVERY ITEM YOU TICK GIVES YOU XP.": "Kol 7aja katsh9ha kat3tik XP.",
  "ADD A TASK": "Zid chi 7aja tdirha", "ADD AN ITEM": "Zid chi 7aja", "EMPTY. ADD SOMETHING ABOVE.": "Khawya. Zid chi 7aja lfo9.",
  "CLEAR TICKED": "Mss7 li tsh9o", "UNTICK ALL": "Rj3 kolchi", "CLEARED": "Tmss7", "DELETE LIST": "Mss7 lista", "LIST DELETED": "Lista tmss7at",
  "THIS LIST WAS DELETED.": "Had lista tmss7at.",
  "BREAD": "Khobz", "MILK": "7lib", "EGGS": "Bid", "WATER": "Ma", "TEA": "Atay", "SUGAR": "Skkar", "OIL": "Zit", "FRUIT": "Fakiha",
  "VEGGIES": "Khodra", "CHICKEN": "Djaj", "RICE": "Rroz", "CHEESE": "Fromaj",
  // owed
  "THEY OWE ME": "Mdyounin liya", "I OWE": "Ana mdyoun", "+ ADD": "+ Zid", "OWES YOU": "Mdyoun lik", "YOU OWE": "Nta mdyoun",
  "PAID BACK": "Rdd flous", "THEY PAID ME": "Khllsouni", "I PAID THEM": "Khllsthom", "ADD MONEY": "Zid flous", "LENT": "Sllft",
  "BORROWED": "Tsllft", "REPAID": "Trddat", "NOBODY OWES YOU": "7ta wa7d ma mdyoun lik", "YOU OWE NOTHING": "Ma mdyoun b walo",
  "TAP + ADD TO LOG MONEY LENT OR BORROWED.": "Wrrk + Zid bach tsjjl flous li sllfti wla tsllfti.", "PERSON OWES YOU": "wa7d mdyoun lik",
  "PEOPLE OWE YOU": "nas mdyounin lik", "PERSON TO PAY": "wa7d khassk tkhllso", "PEOPLE TO PAY": "nas khassk tkhllshom",
  "NO HISTORY.": "Walo.", "DELETE THIS ENTRY?": "Nmss7 hadi?", "THEY OWE ME · LENT": "Mdyounin liya", "THEY OWE ME": "Mdyounin liya",
  // salary & goals
  "NO SALARY SET": "Mazal ma dkhlti salaire", "SET YOUR MONTHLY SALARY AND PAYDAY TO TRACK WHAT'S LEFT.": "Dkhl salaire o nhar l khlass bach tchof ch7al b9a.",
  "LEFT UNTIL PAYDAY": "B9a 7ta l khlass", "PAYDAY (DAY OF MONTH, 1–28)": "Nhar l khlass (1–28)", "+ EXPENSE": "+ Masrof", "- EXPENSE": "- Masrof",
  "NEW EXPENSE": "Masrof jdid", "EXPENSE": "Masrof", "DELETE THIS EXPENSE?": "Nmss7 had l masrof?", "NO EXPENSES THIS CYCLE. NICE!": "Ma srrfti walo had chher. Zwin!",
  "+ NEW GOAL": "+ Hadaf jdid", "NEW GOAL": "Hadaf jdid", "EDIT GOAL": "Bddl hadaf", "GOAL NAME": "Smiya dyal hadaf",
  "WHAT ARE YOU SAVING FOR?": "3la ach katjm3?", "ALREADY SAVED (OPTIONAL)": "Ch7al 3ndek deja (ikhtiyari)", "DEADLINE (OPTIONAL)": "Akhir ajal (ikhtiyari)",
  "NO GOALS YET": "Mazal ma kayn 7ta hadaf", "SAVING FOR A PHONE, A CAR, A TRIP?": "Katjm3 l telephone, tomobil, safra?",
  "SET A TARGET AND FILL THE BAR.": "7dd l hadaf o 3mmr l bar.", "+ ADD MONEY": "+ Zid flous", "- TAKE OUT": "- Khrrej", "TAKE OUT": "Khrrej",
  "TAKEN OUT": "Tkhrjat", "TOOK OUT": "Khrrjt", "DAYS LEFT": "Nharat b9aw", "PER MONTH": "F chher", "PER WEEK": "F simana",
  "GOAL REACHED!": "Wslti l hadaf!", "GOAL REACHED! +100 XP": "Wslti l hadaf! +100 XP", "DELETE GOAL": "Mss7 hadaf", "GOAL DELETED": "Hadaf tmss7",
  "THIS GOAL WAS DELETED.": "Had hadaf tmss7.", "NOTHING SAVED YET.": "Mazal ma jm3ti walo.",
  "THE DEADLINE HAS PASSED. PICK A NEW DATE IN EDIT.": "Fat l ajal. Khtar tarikh jdid f Bddl.",
  // trips
  "+ NEW TRIP": "+ Safra jdida", "NEW TRIP": "Safra jdida", "RENAME TRIP": "Bddl smiya", "TRIP NAME": "Smiya dyal safra", "NO TRIPS YET": "Mazal ma kayna 7ta safra",
  "ADD THE PEOPLE, THE MONEY EACH ONE PUT IN AND WHAT YOU SPENT. DAILY.EXE TELLS EVERYONE WHO PAYS WHOM.": "Zid nas, ch7al 3ta kol wa7d o chno srrftou. DAILY.exe kaygol l kolchi chkoun ykhlless chkoun.",
  "1 · ADD PEOPLE": "1 · Zid nas", "2 · MONEY EACH ONE GAVE": "2 · Ch7al 3ta kol wa7d", "3 · WHAT YOU SPENT": "3 · Chno srrftou",
  "+ MONEY IN": "+ Flous", "+ PERSON": "+ Wa7d", "ADD PERSON": "Zid wa7d", "EDIT PERSON": "Bddl wa7d", "ADD PEOPLE FIRST": "Zid nas lwl",
  "PEOPLE (ONE NAME PER LINE)": "Nas (smiya f kol star)", "MONEY GIVEN": "Flous li 3ta", "WHO GAVE IT": "Chkoun 3tah", "PAID BY": "Khllsou",
  "FOR WHO": "3la chkoun", "FOR WHAT": "3la ach", "PICK WHO IT IS FOR": "Khtar 3la chkoun", "WHO PAYS WHOM": "Chkoun ykhlless chkoun",
  "WHO HOLDS THE POT?": "Chkoun 3ndo sndo9?", "POT": "Sndo9", "POT HOLDER": "Mol sndo9", "NOBODY": "7ta wa7d", "ALL SQUARE": "Kolchi mkhlls",
  "SQUARE": "Mkhlls", "PAYMENT": "Khlass", "NOTHING GIVEN YET.": "Mazal 7ta wa7d ma 3ta.", "NOBODY OWES ANYTHING.": "7ta wa7d ma mdyoun b chi 7aja.",
  "IF ONE PERSON KEEPS THE SHARED CASH, PICK THEM. TRANSFERS THEN GO BETWEEN PEOPLE ONLY.": "Ila kan wa7d 3ndo flous jma3a, khtaro. Ttransferat ghaykounou bin nas ghir.",
  "PAID AN EXPENSE: DELETE IT FIRST": "Khlls masrof: mss7o lwl", "TRIP NOT FOUND.": "Ma l9inach had safra.", "GROCERIES, FUEL…": "9adya, lisans…",
  "HOTEL": "Otel", "FOOD": "Makla", "FUEL": "Lisans", "TRANSPORT": "Transport", "ACTIVITY": "Nachat", "OTHER": "Akhor",
  "OR TYPE IT": "wla ktbha", "TAP TO REMOVE SOMEONE": "wrrk bach t7yyd chi wa7d", "TO ADD WHO IS ON THE TRIP.": "bach tzid li m3ak f safra.",
  "PERSON 1\nPERSON 2\nPERSON 3": "Wa7d 1\nWa7d 2\nWa7d 3",
  // calendar
  "+ EVENT": "+ Maw3id", "NOTHING PLANNED.": "Walo mbrmj.", "DELETE THIS EVENT?": "Nmss7 had l maw3id?", "TIME (OPTIONAL)": "Sa3a (ikhtiyari)",
  // games
  "QUICK GAMES FOR THE ROAD. PASS THE PHONE AROUND.": "L3ab sghar l tri9. Dwwzo telephone binatkom.",
  "SNAKE": "L7nech", "XO": "XO", "CHOOSER": "9or3a", "MEMORY": "Dakira", "REFLEX DUEL": "Sor3a 1 vs 1", "REFLEX": "Sor3a", "HOT POTATO": "Btata skhna",
  "EAT, GROW, DON'T CRASH": "Kol, kbr, ma tdrbch", "2 PLAYERS OR VS CPU": "2 la3iba wla ded CPU", "LET LUCK DECIDE": "Khlli zhar ykhtar",
  "FIND THE PAIRS": "L9a l jouj", "FASTEST FINGER WINS": "Sb3 li asra3 kayrb7", "PASS IT BEFORE BOOM": "Dwwzha 9bl BOOM",
  "SCORE": "Score", "BEST": "A7san", "LAST": "Lakher", "SWIPE OR USE THE ARROWS": "Ss7b b sb3ek wla wrrk 3la l flèches", "GAME OVER": "Khssrti!",
  "PLAY AGAIN": "3awd l3b", "VS CPU": "Ded CPU", "2 PLAYERS": "2 la3iba", "EASY": "Sahl", "IMPOSSIBLE": "Mosta7il", "DRAW": "T3adl", "DRAW!": "T3adl!",
  "YOU WIN!": "Rb7ti!", "CPU WINS!": "CPU rb7!", "YOUR TURN (X)": "Dork (X)", "CPU IS THINKING…": "CPU kayfkkr…", "RESET SCORE": "Sfr score",
  "NEW ROUND": "Jwla jdida", "ADD A NAME OR IDEA": "Zid smiya wla fikra", "ADD AT LEAST 2 THINGS: PEOPLE, PLACES, ACTIVITIES, FOOD…": "Zid 3la l a9al 2: nas, blayss, nachat, makla…",
  "CLEAR ALL": "Mss7 kolchi", "CLEAR THE LIST?": "Nmss7 lista?", "PICK ONE": "Khtar wa7d", "ORDER": "Trtib", "TEAMS": "Fra9", "SPIN!": "Dour!",
  "SHUFFLE!": "Khllt!", "MAKE TEAMS!": "9ssm l fra9!", "ADD 2 OR MORE": "Zid 2 wla ktr", "SOLO": "Bo7di", "MOVES": "7arakat", "NEW GAME": "L3ba jdida",
  "DUEL": "1 vs 1", "PLAYER 1": "La3ib 1", "PLAYER 2": "La3ib 2", "TAP START": "Wrrk start", "START": "Bda", "START ▶": "Bda ▶", "WAIT…": "Tsnna…", "TAP!": "Wrrk!",
  "PUT THE PHONE BETWEEN YOU. TAP YOUR SIDE WHEN IT TURNS GREEN. TOO EARLY = YOU LOSE.": "7tt telephone binatkom. Wrrk f jihtek mni ykhdar. Ila wrrkti 9bl, khssrti.",
  "TAP THE BOX AS SOON AS IT TURNS GREEN.": "Wrrk 3la l mor3a ghir tkhdar.", "TAP TO START": "Wrrk bach tbda", "TOO EARLY! TAP TO RETRY": "Bkri bzzaf! Wrrk 3awd",
  "READY?": "Wajd?", "NEW CARD": "Karta jdida", "BOOM!": "BOOM!",
  "SAY A WORD THAT FITS, THEN PASS THE PHONE. WHOEVER HOLDS IT AT BOOM LOSES!": "Gol kelma mnasba, o dwwz telephone. Li kan f yddo f BOOM khssr!",
  "SAY A WORD, THEN PASS!": "Gol kelma, o dwwz!", "WHOEVER IS HOLDING THE PHONE LOSES THIS ROUND.": "Li f yddo telephone khssr had jwla.",
  "A CITY IN MOROCCO": "Mdina f lmaghrib", "A FOOTBALL PLAYER": "La3ib koura", "A COUNTRY": "Dawla", "A FOOD OR DISH": "Makla wla tbsil", "A CAR BRAND": "Marka dyal tomobil",
  "AN ANIMAL": "7ayawan", "A SINGER": "Mghanni", "A MOVIE OR SERIES": "Film wla mosalsal", "SOMETHING IN A KITCHEN": "Chi 7aja f lkouzina",
  "A FRUIT OR VEGETABLE": "Fakiha wla khodra", "A JOB": "Khdma", "A SPORT": "Riyada", "A BRAND": "Marka", "SOMETHING YOU TAKE ON A TRIP": "Chi 7aja katddiha f safra",
  "A WORD IN FRENCH": "Kelma b lfransawiya", "A COLOR": "Lon", "A BODY PART": "Jz2 mn ljism", "SOMETHING AT THE BEACH": "Chi 7aja f l b7er",
  "A FAMOUS PERSON": "Chi wa7d machhour", "SOMETHING IN A CAR": "Chi 7aja f tomobil",
  // quests, player, achievements
  "+ QUEST": "+ Mohimma", "NEW QUEST": "Mohimma jdida", "ADD QUEST": "Zid mohimma", "QUEST ADDED": "Mohimma tzadt", "QUEST NAME": "Smiya dyal mohimma",
  "NAME YOUR QUEST": "Smmi l mohimma", "EVERY DAY I WANT TO...": "Kol nhar bghit...", "DIFFICULTY": "So3ouba", "EASY +10": "Sahl +10",
  "MEDIUM +20": "Mtwsst +20", "HARD +30": "S3ib +30", "NO QUESTS YET": "Mazal ma kayna 7ta mohimma",
  "QUESTS ARE SMALL THINGS YOU WANT TO DO EVERY DAY. TICK THEM TO EARN XP AND LEVEL UP.": "Mohimmat homa 7wayj sghar bghiti tdirhom kol nhar. Sh9hom bach trb7 XP o tla3 level.",
  "QUICK START": "Bda dghya", "MORE IDEAS": "Afkar khrin", "FINISH ALL OF THEM FOR A +25 XP BONUS.": "Kmmlhom kamlin o khod +25 XP bonus.",
  "PERFECT DAY! COME BACK TOMORROW.": "Nhar kamel! Rja3 ghdda.", "PERFECT DAY! +25 XP": "Nhar kamel! +25 XP", "PERFECT DAYS": "Nharat kamlin",
  "PLAYER ›": "La3ib ›", "DAILY QUESTS ›": "Mohimmat dyal nhar ›", "STREAK": "Silsila", "BEST STREAK": "A7san silsila", "QUESTS DONE": "Mohimmat salaw",
  "ACHIEVEMENTS": "Injazat", "HOW TO EARN XP": "Kifach trb7 XP",
  "QUESTS: +10 / +20 / +30": "Mohimmat: +10 / +20 / +30", "ALL QUESTS IN A DAY: +25": "Kolchi f nhar: +25", "TICK A LIST ITEM: +2": "Sh9 chi 7aja f lista: +2",
  "ADD MONEY TO A GOAL: +5": "Zid flous l hadaf: +5", "REACH A GOAL: +100": "Wsl l hadaf: +100", "UNLOCK AN ACHIEVEMENT: +50": "7ll injaz: +50",
  "DRINK 2L WATER": "Chrb 2L dyal lma", "WALK 30 MIN": "Tmcha 30 d9i9a", "READ 10 PAGES": "9ra 10 sf7at", "WORKOUT": "Sport", "NO SUGAR": "Bla skkar",
  "SLEEP BEFORE 00:00": "N3s 9bl 00:00", "LEARN SOMETHING": "T3llm chi 7aja", "NO PHONE 1 HOUR": "Bla telephone sa3a", "CALL FAMILY": "3yyt l l3ayla",
  "TIDY UP 10 MIN": "Rttb 10 d9ay9",
  "NOOB": "Mbtadi", "ROOKIE": "Jdid", "SCOUT": "Kachaf", "EXPLORER": "Mostakchif", "ADVENTURER": "Moghamir", "KNIGHT": "Fariss", "HERO": "Batal",
  "CHAMPION": "Mol lkas", "MASTER": "M3allem", "LEGEND": "Ostora", "MYTHIC": "Khrafi",
  "FIRST QUEST": "Awl mohimma", "COMPLETE A QUEST": "Kmml mohimma", "PERFECT DAY": "Nhar kamel", "FINISH ALL QUESTS IN A DAY": "Kmml kolchi f nhar",
  "ON FIRE": "Ch3lti", "3-DAY STREAK": "3 nharat mtab3in", "UNSTOPPABLE": "Ma kayw9fch", "7-DAY STREAK": "7 nharat mtab3in", "MACHINE": "Machina",
  "30-DAY STREAK": "30 nhar mtab3in", "GRINDER": "Khddam", "COMPLETE 100 QUESTS": "Kmml 100 mohimma", "LEVEL 5": "Level 5", "REACH LEVEL 5": "Wsl level 5",
  "LEVEL 10": "Level 10", "REACH LEVEL 10": "Wsl level 10", "LIST MAKER": "Mol listat", "MAKE YOUR FIRST LIST": "Dir awl lista", "GET IT DONE": "Kmmlha",
  "TICK OFF 50 LIST ITEMS": "Sh9 50 7aja", "PIGGY BANK": "7asala", "PUT MONEY IN A GOAL": "7tt flous f hadaf", "GOAL!": "Hadaf!",
  "REACH A SAVINGS GOAL": "Wsl l hadaf", "TRAVELER": "Msafer", "PLAN A TRIP": "Wjjd safra", "WRITER": "Kateb", "WRITE 10 NOTES": "Ktb 10 notat",
  "SNAKE CHARMER": "3issawi", "SCORE 20 IN SNAKE": "Dir 20 f l7nech", "LIGHTNING": "Br9", "REFLEX UNDER 250 MS": "Sor3a t7t 250 MS",
  // settings
  "THEME": "Lwan", "BACKGROUND": "Khalfiya", "SOUND": "Sot", "USERNAME": "Smiya", "PIN LOCK": "9fl b PIN", "CURRENCY": "L3omla", "BACKUP": "Backup",
  "PASSWORD": "Mot de passe", "UNLOCK": "7ll", "WRONG PASSWORD": "Mot de passe ghalat",
  "SWEET WORDS": "Klmat zwinin", "PRINCESS": "Princess", "SWEETIE": "Sweetie", "CUTE MESSAGES WHEN YOU OPEN THE APP AND WHEN YOU DO SOMETHING GREAT.": "Klmat zwinin mli kat7ll l app o mli katdir chi 7aja mzyana.",
  "APP ICON": "Icon dyal l app", "GOLD, HOT PINK OR SOFT PINK": "Dhabi, wardi wla wardi fate7", "CHOOSE YOUR ICON": "Khtar l icon dyalk",
  "GOLD": "Dhabi", "HOT PINK": "Wardi", "SOFT PINK": "Wardi fate7", "INSTALL APP": "Installer l app", "CONTINUE IN BROWSER": "Kmml f navigateur",
  "TAP THE ICON YOU LIKE": "Wrrk 3la l icon li 3jbatk", "TAP SHARE IN SAFARI": "Wrrk 3la Share f Safari", "TAP ADD TO HOME SCREEN": "Wrrk 3la Add to Home Screen",
  "ALREADY HAVE THE APP? MAKE A BACKUP IN SETTINGS FIRST, AND KEEP THE OLD ONE UNTIL YOUR DATA IS BACK.": "3ndk l app deja? Dir backup f Settings 9bel, o khlli l 9dima 7ta trj3 data dyalk.",
  "MAKE A BACKUP IN SETTINGS": "Dir backup f Settings", "OPEN THE LINK IN SAFARI OR CHROME": "7ll l lien f Safari wla Chrome", "CHOOSE AN ICON AND ADD IT TO YOUR HOME SCREEN": "Khtar icon o zidha l home screen",
  "OPEN THE NEW APP AND RESTORE YOUR BACKUP": "7ll l app jdida o rjj3 l backup", "DELETE THE OLD APP LAST": "Mss7 l 9dima hiya lkhra", "COPY LINK": "Copier l lien", "LINK COPIED": "Lien tcopia",
  "ERASE EVERYTHING": "Mss7 kolchi", "ERASED": "Tmss7 kolchi", "LANGUAGE": "Lugha", "RELOAD APP": "3awd 7ll l app", "LOCK": "Sdd b PIN",
  "OFF · HIDE THE APP BEHIND A PIN": "Tfi · khbbi l app b PIN", "ON · ASKS FOR YOUR PIN": "Ch3l · kaytlb PIN",
  "ONLY CHANGES THE LABEL SHOWN NEXT TO AMOUNTS.": "Kaybddl ghir smiya li kadhar 7da l flous.", "TURN OFF THE PIN LOCK?": "Ntfi PIN?",
  "PIN ON": "PIN ch3l", "PIN OFF": "PIN tfa", "NEW PIN": "PIN jdid", "CONFIRM PIN": "3awd PIN", "ENTER PIN": "Dkhl PIN", "FORGOT PIN?": "Nsiti PIN?",
  "SAVE FILE": "Sjjl fichier", "RESTORE": "Rjj3 backup", "RESTORED": "Rj3at", "EXPORTED": "Tsauvegarda", "IMPORTED": "Tdkhlat",
  "EVERYTHING LIVES ONLY ON THIS PHONE. SAVE A BACKUP FILE NOW AND THEN (IN FILES OR ICLOUD DRIVE). TO MOVE TO A NEW PHONE, RESTORE IT THERE.": "Kolchi mkhzoun ghir f had telephone. Dir backup mn wa9t l wa9t (f Files wla iCloud Drive). Bach tn9l l telephone jdid, dir restore temma.",
  "THIS ERASES ALL NOTES, MONEY, TRIPS, SALARY AND EVENTS ON THIS DEVICE. IT CAN'T BE UNDONE.": "Hadchi kaymss7 ga3 notat, flous, safrat, salaire o mawa3id f had telephone. Ma ymknch trj3o.",
  "THIS ERASES ALL NOTES, MONEY, SALARY AND EVENTS ON THIS DEVICE.": "Hadchi kaymss7 ga3 notat, flous, salaire o mawa3id f had telephone.",
  "DAILY.EXE V2 · YOUR DATA STAYS ON THIS PHONE": "DAILY.exe v2 · data dyalk katb9a f had telephone",
  "WHAT SHOULD WE CALL YOU, PLAYER?": "Ach nsmmiwk, a la3ib?", "YOUR NAME": "Smiytk", "NEW GAME ": "L3ba jdida",
  "START A NEW GAME": "Bda mn jdid", "DONE!": "Sala!", "PEOPLE": "Nas", "EXPENSES": "Masarif", "FOR EVERYONE": "l kolchi", "FROM POT": "mn sndo9",
  "MONTHLY SALARY": "Salaire dyal chher", "AMOUNT": "Mablagh", "TARGET": "Hadaf",
  "+ BILLS & COINS": "+ Lwra9 o ssarf", "NEW NAME OR PICK BELOW": "Smiya jdida wla khtar lta7t", "UNDO": "Rj3",
  "NEW EVENT": "Maw3id jdid", "PICK 4 NUMBERS": "Khtar 4 ar9am", "EDIT EVENT": "Bddl maw3id", "SALARY SETUP": "Salaire",
  "8-BIT BEEPS ON THIS DEVICE": "Bip 8-bit f had telephone", "SILENT": "Bla sot", "SAVE OR RESTORE YOUR DATA": "Sjjl wla rjj3 data dyalk",
};
const plur = (n, one, many) => `${n} ${+n === 1 ? one : many}`;
const P = [
  [/^(\d+) NOTES?$/, (n) => plur(n, "nota", "notat")],
  [/^(\d+) TRIPS?$/, (n) => plur(n, "safra", "safrat")],
  [/^(\d+) LISTS?$/, (n) => plur(n, "lista", "listat")],
  [/^(\d+) DAYS?$/, (n) => plur(n, "nhar", "nharat")],
  [/^(\d+) DAYS? STREAK$/, (n) => `${n} nhar mtab3`],
  [/^(\d+) TO DO$/, (n) => `${n} b9aw`],
  [/^(\d+) GAMES$/, (n) => `${n} l3ab`],
  [/^(\d+) ITEMS$/, (n) => `${n} 7aja`],
  [/^SAVED IN (\d+) GOALS?$/, (n) => `Mjmou3in f ${plur(n, "hadaf", "ahdaf")}`],
  [/^(\d+)\/(\d+) DONE$/, (a, b) => `${a}/${b} salaw`],
  [/^TODAY (\d+)\/(\d+)$/, (a, b) => `Lyoum ${a}/${b}`],
  [/^LV (\d+) · (.+)$/, (n, t) => `LV ${n} · ${tr(t)}`],
  [/^LEVEL UP! LV (\d+) · (.+)$/, (n, t) => `Tl3ti! LV ${n} · ${tr(t)}`],
  [/^UNLOCKED: (.+) · \+50 XP$/, (t) => `T7ll: ${tr(t)} · +50 XP`],
  [/^UNLOCKED (\d+) ACHIEVEMENTS!$/, (n) => `T7llo ${n} injazat!`],
  [/^(.+) LEFT$/, (a) => `B9a ${a}`],
  [/^(.+) SAVED$/, (a) => `${a} mjmou3in`],
  [/^(.+) TO GO$/, (a) => `B9a ${a}`],
  [/^OF (.+)$/, (a) => `Mn ${a}`],
  [/^BY (.+)$/, (a) => `9bl ${a}`],
  [/^SCORE (\d+)$/, (n) => `Score ${n}`],
  [/^(\d+) MOVES$/, (n) => `${n} 7arakat`],
  [/^(\d+) MS$/, (n) => `${n} MS`],
  [/^NEW BEST!$/, () => "A7san score!"],
  [/^TAP AGAIN$/, () => "Wrrk 3awd"],
  [/^([XO]) WINS!$/, (p) => `${p} rb7!`],
  [/^([XO]) TO PLAY$/, (p) => `Dor ${p}`],
  [/^PLAYER (\d) WINS!$/, (n) => `La3ib ${n} rb7!`],
  [/^P(\d) TOO EARLY$/, (n) => `P${n} bkri`],
  [/^P(\d) SCORES$/, (n) => `P${n} yakhod no9ta`],
  [/^P(\d) WINS$/, (n) => `P${n} rb7`],
  [/^(\d) TEAMS$/, (n) => `${n} fra9`],
  [/^TEAM (\d+)$/, (n) => `Fri9 ${n}`],
  [/^STARTS WITH (.)$/, (l) => `Katbda b ${l}`],
  [/^CURRENCY (.+)$/, (c) => `L3omla ${c}`],
  [/^(NOTES|LISTS|GOALS) \((\d+)\)$/, (w, n) => `${tr(w)} (${n})`],
  [/^\+(.+) SAVED$/, (a) => `+${a} tjm3o`],
  [/^DELETE THE TRIP "(.+)" AND ALL ITS MONEY\?$/, (n) => `Nmss7 safra "${n}" o ga3 flousha?`],
  [/^DELETE QUEST "(.+)"\? XP YOU ALREADY EARNED STAYS\.$/, (n) => `Nmss7 l mohimma "${n}"? XP li rb7ti katb9a.`],
  [/^DELETE "(.+)"\?$/, (n) => `Nmss7 "${n}"?`],
  [/^SPENT (.+)$/, (a) => `Tsrref ${a}`],
  [/^(.+) PER PERSON$/, (a) => `${a} l kol wa7d`],
  [/^GAVE (.+)$/, (a) => `3ta ${a}`],
  [/^SHARE (\d.*)$/, (a) => `Nasibo ${a}`],
  [/^PAID BY (.+)$/, (a) => `khllsou ${a}`],
  [/^PAYDAY IN (\d+)D$/, (n) => `Lkhlsa mn hna ${n} yom`],
  [/^THIS CYCLE · SINCE (.+)$/, (d) => `Had chhar · mn ${d}`],
  [/^PAID (\d.*)$/, (a) => `Khlls ${a}`],
  [/^GETS BACK (.+)$/, (a) => `Ytrjj3 lih ${a}`],
  [/^MUST ADD (.+)$/, (a) => `Khasso yzid ${a}`],
  [/^(.+) KEEPS THE POT CASH\.$/, (a) => `${a} 3ndo flous sndo9.`],
  [/^FOR (.+)$/, (a) => `l ${a}`],
  [/^(.+) \(([A-Z]{2,3})\)$/, (w, c) => { const v = tr(w); return v === w ? null : `${v} (${c})`; }],
  [/^(.+) \((\d+)\)$/, (w, n) => { const v = tr(w); return v === w ? null : `${v} (${n})`; }],
  [/^\+ (.+)$/, (t) => { const v = tr(t); return v === t ? null : `+ ${v}`; }],
  [/^(\d+) (.+)$/, (n, t) => { const v = tr(t); return v === t ? null : `${n} ${v}`; }],
];
function look(k, orig) {
  if (Object.prototype.hasOwnProperty.call(D, k)) return D[k];
  for (const [re, f] of P) { const m = orig.match(new RegExp(re.source, "i")); if (m) { const v = f(...m.slice(1)); if (v != null) return v; } }
  if (k.includes(" · ")) { const parts = k.split(" · "), out = parts.map(tr); if (out.some((p, i) => p !== parts[i])) return out.join(" · "); }
  return null;
}
function tr(text) {
  const s = text.trim(); if (!s || !/[A-Za-z]/.test(s)) return text;
  const v = look(s.toUpperCase(), s); if (v == null) return text;
  const out = s === s.toUpperCase() ? v.toUpperCase() : v;
  return text.replace(s, () => out);
}
function walk(root) {
  if (root.nodeType === 3) { const p = root.parentElement; if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return; const v = tr(root.data); if (v !== root.data) root.data = v; return; }
  if (root.nodeType !== 1) return;
  for (const a of ["placeholder", "aria-label"]) { const o = root.getAttribute(a); if (o) { const v = tr(o); if (v !== o) root.setAttribute(a, v); } }
  for (const c of root.childNodes) walk(c);
}
let obs = null;
function start() {
  if (obs) return;
  walk(document.body);
  obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "characterData") walk(m.target);
      else if (m.type === "attributes") walk(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "aria-label"] });
  document.documentElement.lang = "ar-Latn-MA";
}
window.QL_LANG = { tr, start, dict: D };
if ((window.QL && window.QL.prefs.lang) === "darija") start();
})();
