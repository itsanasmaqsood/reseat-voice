/**
 * Hindi for the whole product.
 *
 * Register is railway Hindi, not literary Hindi — the vocabulary a passenger
 * has already met on a reservation slip and a PRS counter board. Where the
 * printed ticket itself uses an English term (PNR, IRCTC, Tatkal, RAC, coach
 * codes, class codes like 3A) it stays English, because the screen has to be
 * matchable against the ticket in the reader's hand. Station and train names
 * are in Devanagari, which is how Railways itself renders them.
 *
 * Keys are the English source strings. A missing key falls back to English
 * rather than to a blank, so a string added tomorrow degrades to something
 * readable instead of disappearing.
 */
export const HI: Record<string, string> = {
  'Home': 'होम',
  'Watch a demo call, no mic needed': 'बिना माइक, एक डेमो कॉल देखें',
  'Give back by voice': 'बोलकर लौटाइए',
  'Give back a train berth you can’t use, just by speaking.': 'जिस ट्रेन बर्थ का इस्तेमाल नहीं होगा, उसे बस बोलकर लौटाइए।',

  /* ---------- chrome, navigation, errors ---------- */
  'How it works': 'यह कैसे काम करता है',
  Speak: 'बोलिए',
  'Just name your trip · Hindi or English': 'बस यात्रा का नाम बोलिए · हिंदी या अंग्रेज़ी',
  'Give back my berth by voice': 'बोलकर बर्थ लौटाइए',
  About: 'परिचय',
  'Find a seat': 'सीट खोजें',
  'Hand back a seat': 'सीट वापस करें',
  'My trips': 'मेरी यात्राएँ',
  'ReSeat home': 'ReSeat होम',
  'Demo user': 'डेमो उपयोगकर्ता',
  'Open menu': 'मेन्यू खोलें',
  'Close menu': 'मेन्यू बंद करें',
  'Skip to content': 'सीधे सामग्री पर जाएँ',
  'Go home': 'होम पर जाएँ',
  'That page doesn’t exist': 'यह पृष्ठ मौजूद नहीं है',
  'Nothing is served at': 'यहाँ कुछ नहीं है:',
  '. It may have been a link from an older version of this prototype.':
    '। यह लिंक इस प्रारूप के किसी पुराने संस्करण का हो सकता है।',
  'Reset demo data': 'डेमो डेटा रीसेट करें',
  Help: 'सहायता',

  /* ---------- stations ---------- */
  'New Delhi': 'नई दिल्ली',
  'Mumbai Central': 'मुंबई सेंट्रल',
  'Howrah Junction': 'हावड़ा जंक्शन',
  'KSR Bengaluru': 'KSR बेंगलुरु',
  'Chennai Central': 'चेन्नई सेंट्रल',
  'Pune Junction': 'पुणे जंक्शन',
  'Ahmedabad Junction': 'अहमदाबाद जंक्शन',
  'Jaipur Junction': 'जयपुर जंक्शन',

  /* ---------- trains ---------- */
  'Mumbai Central Rajdhani': 'मुंबई सेंट्रल राजधानी',
  'August Kranti Rajdhani': 'अगस्त क्रांति राजधानी',
  'Paschim Express': 'पश्चिम एक्सप्रेस',
  'Howrah Rajdhani': 'हावड़ा राजधानी',
  'Howrah Duronto': 'हावड़ा दुरंतो',
  'Bengaluru Mail': 'बेंगलुरु मेल',
  'Lalbagh Express': 'लालबाग एक्सप्रेस',
  'Swarna Jayanti Rajdhani': 'स्वर्ण जयंती राजधानी',
  'Jaipur Double Decker': 'जयपुर डबल डेकर',
  'Darshan Express': 'दर्शन एक्सप्रेस',

  /* ---------- classes and berths ---------- */
  'AC First Class': 'वातानुकूलित प्रथम श्रेणी',
  'AC 2 Tier': 'वातानुकूलित 2 टियर',
  'AC 3 Tier': 'वातानुकूलित 3 टियर',
  'AC Chair Car': 'वातानुकूलित चेयर कार',
  'Second Sitting': 'द्वितीय बैठक',
  Sleeper: 'शयनयान',
  'Side lower': 'साइड लोअर',
  'Side upper': 'साइड अपर',
  'U/M/L upper, middle, lower · S side': 'U/M/L ऊपरी, मध्य, निचली · S साइड',
  Seat: 'सीट',
  Berth: 'बर्थ',
  Available: 'उपलब्ध',
  Fare: 'किराया',
  'Sold out': 'सीटें समाप्त',
  'Freed seat': 'खाली हुई सीट',
  'Seat handed back': 'वापस की गई सीट',
  'Age / Gender': 'आयु / लिंग',
  'Coach / Seat': 'कोच / सीट',
  Passenger: 'यात्री',
  Confirmed: 'पुष्ट',
  Departs: 'प्रस्थान',
  Price: 'कीमत',
  'per passenger': 'प्रति यात्री',
  'Example fares': 'उदाहरण किराए',
  'Example values — prototype': 'उदाहरण मान — प्रारूप',

  /* ---------- refund rules ---------- */
  'Confirmed Tatkal tickets are not refunded when you cancel, however early you do it.':
    'पुष्ट Tatkal टिकट रद्द करने पर कोई धनवापसी नहीं होती, चाहे आप कितनी भी जल्दी रद्द करें।',
  'IRCTC Tatkal rules — no refund on a confirmed Tatkal ticket':
    'IRCTC Tatkal नियम — पुष्ट Tatkal टिकट पर कोई धनवापसी नहीं',
  'The train has already departed. Confirmed tickets are not refunded after departure.':
    'ट्रेन प्रस्थान कर चुकी है। प्रस्थान के बाद पुष्ट टिकट पर धनवापसी नहीं होती।',
  'Refund Rules 2015 — no refund after scheduled departure':
    'धनवापसी नियम 2015 — निर्धारित प्रस्थान के बाद कोई धनवापसी नहीं',
  'Cancelling less than 4 hours before departure returns nothing on a confirmed ticket.':
    'प्रस्थान से 4 घंटे के भीतर रद्द करने पर पुष्ट टिकट का कुछ भी वापस नहीं मिलता।',
  'Refund Rules 2015 — nil refund inside 4 hours':
    'धनवापसी नियम 2015 — 4 घंटे के भीतर शून्य धनवापसी',
  'Between 12 and 4 hours before departure, half the fare is deducted.':
    'प्रस्थान से 12 से 4 घंटे पहले, आधा किराया काट लिया जाता है।',
  'Refund Rules 2015 — 50% deduction, 12h to 4h':
    'धनवापसी नियम 2015 — 50% कटौती, 12 घंटे से 4 घंटे',
  'Between 48 and 12 hours before departure, a quarter of the fare is deducted.':
    'प्रस्थान से 48 से 12 घंटे पहले, किराए का एक चौथाई काट लिया जाता है।',
  'Refund Rules 2015 — 25% deduction, 48h to 12h':
    'धनवापसी नियम 2015 — 25% कटौती, 48 घंटे से 12 घंटे',
  'Refund Rules 2015 — flat cancellation charge beyond 48h':
    'धनवापसी नियम 2015 — 48 घंटे से पहले एकमुश्त रद्दीकरण शुल्क',

  /* ---------- pricing bands ---------- */
  'Handed back close to departure, when seats are hardest to find.':
    'प्रस्थान के करीब वापस की गई, जब सीट मिलना सबसे कठिन होता है।',
  'Handed back within a day of departure.': 'प्रस्थान से एक दिन के भीतर वापस की गई।',
  'Handed back within three days of departure.': 'प्रस्थान से तीन दिन के भीतर वापस की गई।',
  'Handed back well ahead of departure.': 'प्रस्थान से काफ़ी पहले वापस की गई।',

  /* ---------- PNR lookup outcomes ---------- */
  'That does not look like a PNR': 'यह PNR जैसा नहीं लगता',
  'A PNR is exactly 10 digits, with no letters or spaces. Check the number and try again.':
    'PNR ठीक 10 अंकों का होता है, उसमें अक्षर या रिक्त स्थान नहीं होते। संख्या जाँचकर फिर प्रयास करें।',
  'No booking found for this PNR': 'इस PNR पर कोई बुकिंग नहीं मिली',
  'This prototype only recognises its four demo bookings. Pick one from the list below to continue.':
    'यह प्रारूप केवल अपनी चार डेमो बुकिंग पहचानता है। आगे बढ़ने के लिए नीचे दी सूची में से एक चुनें।',
  'This booking has no seat to hand back': 'इस बुकिंग में वापस करने के लिए कोई सीट नहीं है',
  'Only a confirmed booking holds a seat. A waitlisted or RAC booking has nothing to hand back, so releasing does not apply.':
    'सीट केवल पुष्ट बुकिंग के पास होती है। प्रतीक्षा सूची या RAC बुकिंग में वापस करने को कुछ नहीं होता, इसलिए यह लागू नहीं होता।',
  'This train has already left': 'यह ट्रेन जा चुकी है',
  'A seat can only be released while the train is still to depart.':
    'सीट केवल तभी वापस की जा सकती है जब ट्रेन का प्रस्थान बाकी हो।',
  'The chart for this train is already prepared': 'इस ट्रेन का चार्ट बन चुका है',
  'Railways draws up the passenger list about four hours before departure, and after that the list is fixed. A seat can only be handed over while the chart can still be changed.':
    'रेलवे प्रस्थान से लगभग चार घंटे पहले यात्री सूची बना देता है, और उसके बाद सूची तय हो जाती है। सीट केवल तभी सौंपी जा सकती है जब चार्ट में बदलाव संभव हो।',
  'This ticket is already listed': 'यह टिकट पहले से सूची में है',
  'Use a different PNR': 'कोई दूसरा PNR इस्तेमाल करें',

  /* ---------- demo bookings ---------- */
  'Priya Nair': 'प्रिया नायर',
  'Rahul Iyer': 'राहुल अय्यर',
  'Meera Joshi': 'मीरा जोशी',
  'Arun Kulkarni': 'अरुण कुलकर्णी',
  'Waitlisted — cannot be handed back': 'प्रतीक्षा सूची — वापस नहीं की जा सकती',
  'Confirmed Tatkal — refunds nothing today': 'पुष्ट Tatkal — आज कुछ भी वापस नहीं',
  'Departs soon — refunds nothing today': 'जल्द प्रस्थान — आज कुछ भी वापस नहीं',
  'Demo bookings you can use': 'डेमो बुकिंग जिन्हें आप इस्तेमाल कर सकते हैं',
  'Try a demo booking': 'कोई डेमो बुकिंग आज़माएँ',
  'Synthetic data': 'कृत्रिम डेटा',

  /* ---------- landing ---------- */
  Prototype: 'प्रारूप',
  'Can’t travel?': 'यात्रा नहीं कर पा रहे?',
  'Get your full fare back.': 'अपना पूरा किराया वापस पाएँ।',
  'Hand it back instead of cancelling. Someone who needs that train gets it, and your full fare comes back.':
    'रद्द करने के बजाय सीट वापस कर दें। जिसे वह ट्रेन चाहिए उसे सीट मिल जाती है, और आपका पूरा किराया लौट आता है।',
  'My plans changed': 'मेरी योजना बदल गई',
  'Hand over my ticket': 'अपना टिकट सौंपें',
  'I need this train': 'मुझे यही ट्रेन चाहिए',
  'Take someone’s seat': 'किसी की सीट लें',
  'Three steps.': 'तीन चरण।',
  'Hand it back': 'सीट वापस करें',
  'Your PNR, then a code to prove it’s yours.':
    'अपना PNR डालें, फिर एक कोड से पुष्टि करें कि टिकट आपका है।',
  'It stays yours': 'टिकट आपका ही रहता है',
  'Listed, but valid, until someone takes it.':
    'सूची में रहते हुए भी टिकट वैध रहता है, जब तक कोई उसे नहीं लेता।',
  'The name changes': 'नाम बदल जाता है',
  'The railway updates it. You get your fare.':
    'रेलवे नाम बदल देता है। आपको आपका किराया मिल जाता है।',
  'If you can’t travel': 'अगर आप यात्रा नहीं कर सकते',
  'Your full fare comes back, instead of nothing.':
    'शून्य के बजाय आपका पूरा किराया वापस आता है।',
  'If you need a seat': 'अगर आपको सीट चाहिए',
  'A real seat on a train that looked full.': 'उस ट्रेन में असली सीट, जो भरी हुई दिख रही थी।',
  'For the railway': 'रेलवे के लिए',
  'A seat that would have travelled empty, filled.': 'जो सीट खाली जाती, वह भर जाती है।',
  'Why it works': 'यह क्यों काम करता है',
  'Nobody loses.': 'किसी का नुकसान नहीं।',
  'One seat, three people, and today all three of them lose. This changes that.':
    'एक सीट, तीन लोग, और आज तीनों का नुकसान होता है। यह उसे बदल देता है।',
  'The railway makes the change': 'बदलाव रेलवे करता है',
  'You hand nothing to anyone. IRCTC updates the name.':
    'आप किसी को कुछ नहीं देते। नाम IRCTC बदलता है।',
  'Nobody sets their own price': 'कोई अपनी मनमानी कीमत नहीं लगाता',
  'IRCTC sets the fee, and caps it. No bidding.':
    'शुल्क IRCTC तय करता है और उसकी सीमा भी। कोई बोली नहीं लगती।',
  'Both sides are verified': 'दोनों पक्षों की पुष्टि होती है',
  'A code proves it is yours. ID before any change.':
    'कोड से पुष्टि होती है कि टिकट आपका है। नाम बदलने से पहले पहचान जाँची जाती है।',
  'One seat, one ticket': 'एक सीट, एक टिकट',
  'It leaves the list the moment it is taken.': 'लिए जाते ही वह सूची से हट जाती है।',
  'Not a ticket black market.': 'यह टिकट की कालाबाज़ारी नहीं है।',
  'No seat should travel empty.': 'कोई सीट खाली नहीं जानी चाहिए।',
  'Five things people ask.': 'लोग जो पाँच बातें पूछते हैं।',
  'Am I selling my ticket?': 'क्या मैं अपना टिकट बेच रहा हूँ?',
  'No. You never take money from anyone. The passenger who needs the seat pays IRCTC, IRCTC updates the name on the ticket, and IRCTC refunds your fare. No money and no ticket passes between the two of you.':
    'नहीं। आप किसी से पैसा नहीं लेते। जिस यात्री को सीट चाहिए वह IRCTC को भुगतान करता है, IRCTC टिकट पर नाम बदल देता है, और IRCTC आपका किराया लौटा देता है। आप दोनों के बीच न पैसा जाता है, न टिकट।',
  'Can I choose the price?': 'क्या मैं कीमत तय कर सकता हूँ?',
  'No. The platform sets it and caps it above the standard fare. Nobody can bid or haggle.':
    'नहीं। कीमत मंच तय करता है और सामान्य किराए से ऊपर उसकी सीमा भी बाँधता है। कोई बोली या मोलभाव नहीं कर सकता।',
  'What if nobody takes my seat?': 'अगर कोई मेरी सीट नहीं लेता तो?',
  'You get exactly what cancelling would have paid you. Handing it back can never leave you worse off.':
    'आपको ठीक उतना मिलता है जितना रद्द करने पर मिलता। सीट वापस करने से आपको कभी नुकसान नहीं हो सकता।',
  'When do I get my money?': 'मुझे पैसा कब मिलेगा?',
  'The moment someone takes the seat. Until then you can watch the status live.':
    'जिस क्षण कोई सीट लेता है। तब तक आप स्थिति सीधे देख सकते हैं।',
  'Is this a real service?': 'क्या यह असली सेवा है?',
  'Not yet. This is a working prototype, not affiliated with any railway or booking service. Nothing here touches a real ticket.':
    'अभी नहीं। यह एक चालू प्रारूप है, किसी रेलवे या बुकिंग सेवा से इसका संबंध नहीं है। यहाँ कुछ भी किसी असली टिकट को नहीं छूता।',

  /* ---------- how it works ---------- */
  'What actually happens to your seat': 'आपकी सीट के साथ असल में क्या होता है',
  'ReSeat is not a marketplace. It is one extra option next to Cancel, and a rule about when you get paid.':
    'ReSeat कोई बाज़ार नहीं है। यह “रद्द करें” के बगल में एक अतिरिक्त विकल्प है, और इस बात का नियम है कि आपको भुगतान कब मिलेगा।',
  'The problem': 'समस्या',
  'Cancelling often returns nothing.': 'रद्द करने पर अक्सर कुछ भी वापस नहीं मिलता।',
  'More than 48 hours before departure': 'प्रस्थान से 48 घंटे से अधिक पहले',
  'Less than 4 hours before': 'प्रस्थान से 4 घंटे से कम पहले',
  'Nothing refunded': 'कुछ भी वापस नहीं',
  'Confirmed Tatkal, at any time': 'पुष्ट Tatkal, किसी भी समय',
  'The mechanism': 'तरीका',
  'A seat has four states. One of them is new.': 'सीट की चार अवस्थाएँ होती हैं। उनमें से एक नई है।',
  'Booked, journey still intended': 'बुक है, यात्रा का इरादा बरकरार',
  'Nothing has changed. This is every ticket today.':
    'कुछ नहीं बदला। आज हर टिकट यही है।',
  'Listed, and still yours': 'सूची में है, और अब भी आपका',
  'Nothing on your ticket has changed. It stays valid, and you can take it back off the list, right up until somebody takes it.':
    'आपके टिकट पर कुछ नहीं बदला। वह वैध रहता है, और जब तक कोई उसे नहीं लेता तब तक आप उसे सूची से हटा सकते हैं।',
  'Same ticket, new name': 'वही टिकट, नया नाम',
  'IRCTC changes the passenger details on the same PNR, against the new traveller’s ID. Your fare is refunded the moment it happens.':
    'IRCTC उसी PNR पर यात्री का विवरण बदल देता है, नए यात्री की पहचान के आधार पर। ऐसा होते ही आपका किराया लौटा दिया जाता है।',
  'Nobody needed it': 'किसी को उसकी ज़रूरत नहीं पड़ी',
  'Your ticket was never altered. Travel on it, or cancel under the normal rules — you are exactly where you would have been.':
    'आपका टिकट कभी बदला ही नहीं गया। उसी पर यात्रा करें, या सामान्य नियमों से रद्द करें — आप ठीक वहीं हैं जहाँ होते।',
  'The money': 'पैसा',
  'Where each rupee goes.': 'हर रुपया कहाँ जाता है।',
  'The boundary': 'सीमा',
  'What this is deliberately not.': 'यह जानबूझकर क्या नहीं है।',
  'These constraints are load-bearing. Remove any one of them and this becomes ticket resale, which is a different thing entirely.':
    'ये शर्तें ढाँचे को थामे हुए हैं। इनमें से कोई एक भी हटा दें तो यह टिकट की पुनर्बिक्री बन जाता है, जो बिलकुल अलग चीज़ है।',
  'Not a private handover': 'निजी हस्तांतरण नहीं',
  'The railway makes the change, against the new traveller’s ID, inside its own system. No PNR is messaged, forwarded or sold between two people.':
    'बदलाव रेलवे अपने ही तंत्र में करता है, नए यात्री की पहचान के आधार पर। कोई PNR दो लोगों के बीच भेजा, अग्रेषित या बेचा नहीं जाता।',
  'Not a resale business': 'पुनर्बिक्री का धंधा नहीं',
  'Passengers never sell to each other, never set a price, and never choose who receives the seat.':
    'यात्री न एक-दूसरे को बेचते हैं, न कीमत तय करते हैं, न यह चुनते हैं कि सीट किसे मिले।',
  'Not a price anyone can bid on': 'ऐसी कीमत नहीं जिस पर कोई बोली लगा सके',
  'The price is set by the platform and capped. Scarcity cannot be auctioned.':
    'कीमत मंच तय करता है और उसकी सीमा बाँधता है। कमी की नीलामी नहीं हो सकती।',
  'Not a way to choose who gets it': 'यह चुनने का तरीका नहीं कि सीट किसे मिले',
  'Existing rules allow a change to close family, once, in writing, well before departure — and let you name the person. This does not widen that. You never learn who takes the seat and you cannot pick them; the railway matches whoever asks for that train first.':
    'मौजूदा नियम निकट परिजन के नाम एक बार, लिखित में, प्रस्थान से काफ़ी पहले बदलाव की अनुमति देते हैं — और आपको व्यक्ति चुनने देते हैं। यह उसका विस्तार नहीं है। आपको कभी पता नहीं चलता कि सीट किसने ली और आप उसे चुन भी नहीं सकते; रेलवे उसे देता है जो उस ट्रेन के लिए पहले माँगता है।',

  /* ---------- help ---------- */
  'Questions and demo data': 'प्रश्न और डेमो डेटा',
  'Everything you need to get through both journeys, and honest answers to the things people ask first.':
    'दोनों यात्राएँ पूरी करने के लिए ज़रूरी सब कुछ, और जो बातें लोग सबसे पहले पूछते हैं उनके सीधे उत्तर।',
  'Getting started': 'शुरुआत',
  'Frequently asked': 'अक्सर पूछे जाने वाले',
  'What the rules currently say': 'नियम इस समय क्या कहते हैं',
  'Routes with demo trains': 'डेमो ट्रेनों वाले मार्ग',
  'Can I choose who gets my ticket?': 'क्या मैं चुन सकता हूँ कि मेरा टिकट किसे मिले?',
  'No, and that is the point. You never learn who takes it. IRCTC changes the passenger details on your ticket to whoever asks for that train first, against their own ID. Nothing passes from you to them, and you cannot hand it to a particular person.':
    'नहीं, और यही बात है। आपको कभी पता नहीं चलता कि उसे किसने लिया। IRCTC आपके टिकट पर यात्री का विवरण उस व्यक्ति के नाम कर देता है जो उस ट्रेन के लिए पहले माँगता है, उसकी अपनी पहचान के आधार पर। आपसे उसे कुछ नहीं जाता, और आप उसे किसी खास व्यक्ति को नहीं दे सकते।',
  'Does the other passenger get my PNR?': 'क्या दूसरे यात्री को मेरा PNR मिल जाता है?',
  'They travel on the same booking, but it is no longer yours: IRCTC replaces the passenger details with theirs, verified against their ID, and refunds your fare. From that moment the ticket is theirs and you have no claim on it.':
    'वे उसी बुकिंग पर यात्रा करते हैं, पर वह अब आपकी नहीं रहती: IRCTC यात्री का विवरण उनके विवरण से बदल देता है, उनकी पहचान से सत्यापित करके, और आपका किराया लौटा देता है। उस क्षण से टिकट उनका है और उस पर आपका कोई दावा नहीं।',
  'Can I set my own price?': 'क्या मैं अपनी कीमत तय कर सकता हूँ?',
  'No. IRCTC sets the transfer fee and caps it above the standard fare. Passengers cannot bid or negotiate, and none of that fee comes to you — you are refunded your fare, no more.':
    'नहीं। स्थानांतरण शुल्क IRCTC तय करता है और सामान्य किराए से ऊपर उसकी सीमा बाँधता है। यात्री न बोली लगा सकते हैं न मोलभाव, और उस शुल्क का कुछ भी आपको नहीं मिलता — आपको आपका किराया लौटाया जाता है, उससे अधिक नहीं।',
  'Nothing happens to your ticket. It was never altered, so you can still travel on it, or cancel it under the normal rules. Offering it costs you nothing and risks nothing.':
    'आपके टिकट के साथ कुछ नहीं होता। वह कभी बदला ही नहीं गया, इसलिए आप उसी पर यात्रा कर सकते हैं, या सामान्य नियमों से रद्द कर सकते हैं। सीट प्रस्तुत करने में न कोई लागत है न कोई जोखिम।',
  'When do I get paid?': 'मुझे भुगतान कब मिलता है?',
  'The moment IRCTC changes the name on the ticket. Until then nothing has moved — you still hold a valid ticket, and the status screen shows what you will be refunded when it goes.':
    'जिस क्षण IRCTC टिकट पर नाम बदलता है। तब तक कुछ नहीं हिला — आपके पास अब भी वैध टिकट है, और स्थिति स्क्रीन दिखाती है कि सीट जाने पर आपको कितना लौटेगा।',
  'Can I take my seat back off the list?': 'क्या मैं अपनी सीट सूची से वापस हटा सकता हूँ?',
  'Yes, until somebody takes it — your ticket is untouched while it is listed, so withdrawing it leaves you exactly where you started. Once the transfer goes through it is final.':
    'हाँ, जब तक कोई उसे नहीं लेता — सूची में रहते हुए आपका टिकट अछूता रहता है, इसलिए उसे हटाने पर आप ठीक वहीं होते हैं जहाँ से शुरू किया था। स्थानांतरण हो जाने के बाद वह अंतिम है।',
  'Why can’t I book an ordinary ticket here?': 'यहाँ मैं सामान्य टिकट क्यों नहीं बुक कर सकता?',
  'This product only handles seats being handed over. Regular availability is shown on the results screen for context, but booking it is the regular system’s job.':
    'यह उत्पाद केवल सौंपी जा रही सीटों को सँभालता है। सामान्य उपलब्धता परिणाम स्क्रीन पर संदर्भ के लिए दिखती है, पर उसे बुक करना सामान्य तंत्र का काम है।',
  'Is any of this real?': 'क्या इसमें से कुछ असली है?',
  'No. ReSeat is a product prototype. It is not affiliated with Indian Railways or IRCTC, holds no connection to any reservation system, and cannot affect a real booking.':
    'नहीं। ReSeat एक उत्पाद प्रारूप है। इसका भारतीय रेल या IRCTC से कोई संबंध नहीं, किसी आरक्षण तंत्र से कोई जुड़ाव नहीं, और यह किसी असली बुकिंग को प्रभावित नहीं कर सकता।',

  /* ---------- disclosure ---------- */
  'What is real, and what is faked': 'क्या असली है, और क्या बनावटी',
  'ReSeat shows people money. That obliges it to be exact about which numbers come from published policy and which it made up.':
    'ReSeat लोगों को पैसे के आँकड़े दिखाता है। इसलिए यह बताना उसका दायित्व है कि कौन से आँकड़े प्रकाशित नीति से आए हैं और कौन से उसने खुद गढ़े हैं।',
  'Taken from published sources': 'प्रकाशित स्रोतों से लिया गया',
  'Simulated for this prototype': 'इस प्रारूप के लिए बनाया गया',
  Sources: 'स्रोत',
  Verifiable: 'सत्यापन योग्य',
  Invented: 'गढ़ा हुआ',
  'Not an official service': 'यह आधिकारिक सेवा नहीं है',
  'Your data': 'आपका डेटा',
  'Nothing leaves this browser': 'कुछ भी इस ब्राउज़र से बाहर नहीं जाता',
  'The refund figures. Cancellation slabs and the Tatkal nil-refund rule are taken from the Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015 and IRCTC’s published rules, and are computed live against each ticket’s departure time.':
    'धनवापसी के आँकड़े। रद्दीकरण की श्रेणियाँ और Tatkal पर शून्य धनवापसी का नियम रेल यात्री (टिकट रद्दीकरण एवं किराया वापसी) नियम, 2015 तथा IRCTC के प्रकाशित नियमों से लिए गए हैं, और हर टिकट के प्रस्थान समय के अनुसार तत्काल गणना किए जाते हैं।',
  'Train numbers and names. Public timetable information.':
    'ट्रेन संख्याएँ और नाम। सार्वजनिक समय-सारणी की जानकारी।',
  'The constraint that a PNR is never handed between passengers, which is why the railway alters the booking rather than either passenger transferring anything.':
    'यह शर्त कि PNR कभी यात्रियों के बीच नहीं सौंपा जाता, इसीलिए बुकिंग रेलवे बदलता है, न कि कोई यात्री कुछ हस्तांतरित करता है।',
  'Every passenger, PNR, berth, identity document, contact number and payment. All invented.':
    'हर यात्री, PNR, बर्थ, पहचान दस्तावेज़, संपर्क नंबर और भुगतान। सब गढ़े हुए।',
  'All fares, including the standard fares shown in search results. Illustrative, not tariffs.':
    'सभी किराए, खोज परिणामों में दिखने वाले सामान्य किराए सहित। ये उदाहरण हैं, निर्धारित दरें नहीं।',
  'The reallocation pricing, the handling charge and the cap. Proposals from this prototype, not railway policy.':
    'पुनर्आवंटन की कीमत, प्रबंधन शुल्क और उसकी सीमा। ये इस प्रारूप के प्रस्ताव हैं, रेलवे की नीति नहीं।',
  'Performance-linked refunds. Not permitted under current rules; this is an argument for changing them.':
    'निष्पादन से जुड़ी धनवापसी। मौजूदा नियमों में इसकी अनुमति नहीं है; यह उन्हें बदलने का तर्क है।',
  'Seat availability, waitlist positions and released inventory.':
    'सीट उपलब्धता, प्रतीक्षा सूची की स्थिति और वापस की गई सीटों का भंडार।',
  'Identity verification and payment. Both are screens, not integrations.':
    'पहचान सत्यापन और भुगतान। दोनों केवल स्क्रीन हैं, वास्तविक जुड़ाव नहीं।',
  'The watcher queue. Ordering, notification, anti-bot measures and fraud controls are the hard part and are not built here.':
    'प्रतीक्षकों की कतार। क्रम, सूचना, बॉट-रोधी उपाय और धोखाधड़ी नियंत्रण — यही कठिन हिस्सा है और यहाँ बनाया नहीं गया है।',

  /* ---------- release flow ---------- */
  'Which ticket can’t you use?': 'कौन सा टिकट आप इस्तेमाल नहीं कर पा रहे?',
  'Enter the booking reference printed on it, or pick one of the demo bookings.':
    'उस पर छपा बुकिंग संदर्भ डालें, या किसी डेमो बुकिंग को चुनें।',
  'PNR number': 'PNR संख्या',
  'Ten digits, printed on your ticket.': 'दस अंक, आपके टिकट पर छपे हुए।',
  'Checking ticket…': 'टिकट जाँचा जा रहा है…',
  'Check ticket': 'टिकट जाँचें',
  'Is this the right ticket?': 'क्या यही सही टिकट है?',
  'Is this your booking?': 'क्या यह आपकी बुकिंग है?',
  'Your booking': 'आपकी बुकिंग',
  'Can be handed over': 'सौंपी जा सकती है',
  '— transfers close about four hours before, when the chart is prepared':
    '— स्थानांतरण लगभग चार घंटे पहले बंद हो जाता है, जब चार्ट बनता है',
  'It stays valid until somebody takes it.': 'जब तक कोई उसे नहीं लेता, वह वैध रहता है।',
  'Confirm it’s you': 'पुष्टि करें कि यह आप हैं',
  'Enter the code': 'कोड डालें',
  'Fill the code for me': 'कोड मेरे लिए भर दें',
  'Verify and continue': 'पुष्टि करके आगे बढ़ें',
  'Wrong code': 'गलत कोड',
  'This step is what stops anyone with a PNR number handing back someone else’s seat. Here it is simulated — no message is sent and no real number is used.':
    'यही चरण किसी को भी, जिसके पास बस PNR संख्या है, किसी और की सीट वापस करने से रोकता है। यहाँ यह केवल अनुकरण है — न कोई संदेश भेजा जाता है, न कोई असली नंबर इस्तेमाल होता है।',
  'What you get': 'आपको क्या मिलेगा',
  'Your full fare back if someone takes it. Nothing changes if nobody does.':
    'कोई ले ले तो पूरा किराया वापस। कोई न ले तो कुछ नहीं बदलता।',
  'Fare you paid': 'आपका चुकाया किराया',
  'If you cancel': 'अगर आप रद्द करते हैं',
  'If someone takes it': 'अगर कोई उसे लेता है',
  'Your full fare, nothing deducted': 'आपका पूरा किराया, कोई कटौती नहीं',
  'Refunded the moment the name is changed.': 'नाम बदलते ही धनवापसी।',
  'How that is worked out': 'यह कैसे निकाला जाता है',
  'Your ticket is never altered': 'आपका टिकट कभी बदला नहीं जाता',
  'Nothing changes': 'कुछ नहीं बदलता',
  'Before you do': 'उससे पहले',
  'Listing costs you nothing. Your ticket is not cancelled and not altered while it waits, and you can take it back off the list at any time.':
    'सूची में डालने की कोई लागत नहीं। प्रतीक्षा के दौरान आपका टिकट न रद्द होता है न बदला जाता है, और आप उसे कभी भी सूची से हटा सकते हैं।',
  'Once somebody takes it, the change is final.': 'एक बार कोई ले ले, तो बदलाव अंतिम है।',
  'Offer my seat': 'अपनी सीट प्रस्तुत करें',
  'Nothing is charged to you at any point': 'आपसे किसी भी समय कुछ नहीं लिया जाता',
  'Your seat is on the list.': 'आपकी सीट सूची में है।',
  'Your ticket stays valid until somebody takes it.':
    'जब तक कोई उसे नहीं लेता, आपका टिकट वैध रहता है।',
  Reference: 'संदर्भ',
  'Refunded if it is taken': 'लिए जाने पर धनवापसी',
  'If nobody takes it': 'अगर कोई नहीं लेता',
  'View status': 'स्थिति देखें',
  'See it from the other side': 'इसे दूसरी ओर से देखें',
  'Check details': 'विवरण जाँचें',
  'Your ticket': 'आपका टिकट',

  /* ---------- status ---------- */
  'Where your seat has got to': 'आपकी सीट कहाँ तक पहुँची',
  'Ticket submitted': 'टिकट प्रस्तुत',
  'Ticket verified': 'टिकट सत्यापित',
  'Confirmed booking, eligible for release': 'पुष्ट बुकिंग, वापस करने योग्य',
  'Seat released': 'सीट वापस की गई',
  'Nobody took your seat in time': 'समय रहते किसी ने आपकी सीट नहीं ली',
  'Taken off the list': 'सूची से हटा दी गई',
  'Your ticket was never altered. Travel on it, or cancel it under the normal rules.':
    'आपका टिकट कभी बदला ही नहीं गया। उसी पर यात्रा करें, या सामान्य नियमों से रद्द करें।',
  'Not reallocated': 'पुनर्आवंटित नहीं',
  'The name on the booking was changed': 'बुकिंग पर नाम बदल दिया गया',
  'You withdrew it before anyone took it': 'किसी के लेने से पहले आपने उसे हटा लिया',
  'The train departed with the seat unclaimed': 'सीट बिना लिए ही ट्रेन चली गई',
  'Departure has passed': 'प्रस्थान का समय बीत चुका',
  'Ticket still yours': 'टिकट अब भी आपका है',
  'Unaltered and still valid': 'अपरिवर्तित और अब भी वैध',
  'Your fare is refunded when the name is changed': 'नाम बदलने पर आपका किराया लौटा दिया जाता है',
  'Never altered while it was listed': 'सूची में रहते हुए कभी बदला नहीं गया',
  'Still valid': 'अब भी वैध',
  'Offered to passengers at': 'यात्रियों को इस दाम पर प्रस्तुत',
  'Standard fare plus a capped reallocation amount':
    'सामान्य किराया और उस पर सीमित पुनर्आवंटन राशि',
  'Paid by the new passenger': 'नए यात्री द्वारा भुगतान',
  'Paid to you': 'आपको भुगतान',
  'Payable to you if taken': 'सीट लिए जाने पर आपको देय',
  'Ticket unchanged': 'टिकट अपरिवर्तित',
  'Changed your mind?': 'मन बदल गया?',
  'Take my seat off the list': 'मेरी सीट सूची से हटाएँ',
  'Prototype only': 'केवल प्रारूप',
  'Demo controls': 'डेमो नियंत्रण',
  'Your ticket was never altered, so you simply keep it.':
    'आपका टिकट कभी बदला ही नहीं गया, इसलिए वह आपका ही रहता है।',
  'Someone takes the seat': 'कोई सीट ले लेता है',
  'Train departs unclaimed': 'सीट बिना लिए ट्रेन चली जाती है',

  /* ---------- find flow ---------- */
  'Where are you going?': 'आप कहाँ जा रहे हैं?',
  'We’ll show seats other passengers released, alongside what’s still on sale.':
    'हम दूसरे यात्रियों की वापस की गई सीटें दिखाएँगे, साथ में वह भी जो अब भी बिक्री पर है।',
  'Swap origin and destination': 'प्रस्थान और गंतव्य बदलें',
  'Choose two different stations': 'दो अलग स्टेशन चुनें',
  'Date of travel': 'यात्रा की तारीख',
  'Routes with trains': 'ट्रेनों वाले मार्ग',
  'Choose a seat': 'सीट चुनें',
  'Searching for trains': 'ट्रेनें खोजी जा रही हैं',
  'No demo trains on this route': 'इस मार्ग पर कोई डेमो ट्रेन नहीं',
  'No freed seats on this date yet': 'इस तारीख को अभी कोई खाली हुई सीट नहीं',
  'No released berths': 'कोई वापस की गई बर्थ नहीं',
  Select: 'चुनें',
  'Being booked': 'बुक हो रही है',
  'Free in': 'खाली होगी',
  'Somebody else is booking that berth': 'कोई और उस बर्थ को बुक कर रहा है',
  'Review this seat': 'इस सीट की समीक्षा करें',
  'Check the journey and the price. Nothing is charged until you confirm payment.':
    'यात्रा और कीमत जाँच लें। भुगतान की पुष्टि से पहले कुछ भी नहीं लिया जाता।',
  'Standard fare': 'सामान्य किराया',
  'Reallocation amount': 'पुनर्आवंटन राशि',
  'You pay': 'आप देंगे',
  'IRCTC puts this booking into your name, against the ID you enter next.':
    'IRCTC इस बुकिंग को आपके नाम कर देता है, उस पहचान के आधार पर जो आप आगे डालेंगे।',
  'Back to results': 'परिणामों पर वापस',
  'Who is travelling?': 'यात्रा कौन कर रहा है?',
  'Passenger details': 'यात्री का विवरण',
  'The ticket is issued in this name, so it should match the ID carried on the journey.':
    'टिकट इसी नाम से जारी होता है, इसलिए यह यात्रा में साथ ले जाई जाने वाली पहचान से मेल खाना चाहिए।',
  'Full name': 'पूरा नाम',
  'As printed on your ID': 'जैसा आपकी पहचान पर छपा है',
  'ID number — last 4 digits': 'पहचान संख्या — अंतिम 4 अंक',
  'Use any four digits. This prototype never asks for a real ID.':
    'कोई भी चार अंक डालें। यह प्रारूप कभी असली पहचान नहीं माँगता।',
  'Mobile number': 'मोबाइल नंबर',
  'Where the ticket would be sent. Nothing is sent by this prototype.':
    'टिकट यहाँ भेजा जाता। यह प्रारूप कुछ नहीं भेजता।',
  'Never enter real identity details here': 'यहाँ कभी असली पहचान विवरण न डालें',
  'Enter the passenger’s full name': 'यात्री का पूरा नाम डालें',
  'Enter an age': 'आयु डालें',
  'Age should be between 1 and 120': 'आयु 1 से 120 के बीच होनी चाहिए',
  'Enter the last 4 digits of the ID': 'पहचान के अंतिम 4 अंक डालें',
  'Enter a 10-digit mobile number': '10 अंकों का मोबाइल नंबर डालें',
  'Use demo profile': 'डेमो प्रोफ़ाइल भरें',
  'Payment method': 'भुगतान का तरीका',
  'Pay from any UPI app': 'किसी भी UPI ऐप से भुगतान करें',
  'Debit or credit card': 'डेबिट या क्रेडिट कार्ड',
  'Net banking': 'नेट बैंकिंग',
  'All major banks': 'सभी प्रमुख बैंक',
  'No money is taken': 'कोई पैसा नहीं लिया जाता',
  'Prototype — no payment is taken and no railway issues anything.':
    'प्रारूप — न कोई भुगतान लिया जाता है, न कोई रेलवे कुछ जारी करता है।',
  'You’re booked.': 'आपकी बुकिंग हो गई।',
  'IRCTC moved this booking into your name and refunded the passenger who could not travel.':
    'IRCTC ने यह बुकिंग आपके नाम कर दी और जो यात्री यात्रा नहीं कर सका उसे किराया लौटा दिया।',
  'View ticket in My trips': 'मेरी यात्राओं में टिकट देखें',
  'Back to home': 'होम पर वापस',

  /* ---------- trips ---------- */
  'Seats you released': 'आपकी वापस की गई सीटें',
  'Tickets you took': 'आपके लिए गए टिकट',
  'Seats you have released and tickets you have taken. Stored only in this browser.':
    'आपकी वापस की गई सीटें और आपके लिए गए टिकट। केवल इसी ब्राउज़र में संग्रहीत।',
  'Nothing here yet': 'यहाँ अभी कुछ नहीं',
  'Release a seat you can’t use, or take one that someone else released. Both will show up here.':
    'जो सीट आप इस्तेमाल नहीं कर सकते उसे वापस करें, या किसी और की वापस की गई सीट लें। दोनों यहाँ दिखेंगी।',
  'Not taken': 'नहीं ली गई',
  'Waiting for a taker': 'लेने वाले की प्रतीक्षा',
  'The same as cancelling would have paid': 'उतना ही, जितना रद्द करने पर मिलता',
  'Payable if taken': 'लिए जाने पर देय',
  'Guaranteed either way': 'दोनों ही हाल में निश्चित',

  /* ---------- shared UI ---------- */
  Continue: 'आगे बढ़ें',
  Back: 'पीछे',
  Total: 'कुल',
  'Transfer fee': 'स्थानांतरण शुल्क',

  /* ---------- footer ---------- */
  Product: 'उत्पाद',
  Safety: 'सुरक्षा',
  Questions: 'प्रश्न',
  'Help & FAQ': 'सहायता और सामान्य प्रश्न',
  'What is real': 'क्या असली है',
  Disclosure: 'प्रकटीकरण',
  'A seat someone can no longer use, found by someone who needs it.':
    'जो सीट कोई इस्तेमाल नहीं कर सकता, वह उसे मिल जाती है जिसे उसकी ज़रूरत है।',
  'ReSeat is an independent product prototype built for a design exercise. It is not affiliated with, endorsed by, or connected to Indian Railways, IRCTC, or any government body. Every passenger, PNR, berth, identity document, fare and payment shown is synthetic. Nothing here books, cancels, or alters a real ticket.':
    'ReSeat एक स्वतंत्र उत्पाद प्रारूप है, जो एक डिज़ाइन अभ्यास के लिए बनाया गया है। इसका भारतीय रेल, IRCTC या किसी सरकारी निकाय से न संबंध है, न अनुमोदन, न जुड़ाव। यहाँ दिखाया गया हर यात्री, PNR, बर्थ, पहचान दस्तावेज़, किराया और भुगतान कृत्रिम है। यहाँ कुछ भी किसी असली टिकट को न बुक करता है, न रद्द, न बदलता है।',
  'ReSeat is an independent product prototype built for a design exercise. It is not affiliated with, endorsed by, or connected to Indian Railways, IRCTC, or any government body. It holds no connection to any reservation system. Nothing on this site can book, cancel, or alter a real ticket, and no logo or branding here indicates any official association.':
    'ReSeat एक स्वतंत्र उत्पाद प्रारूप है, जो एक डिज़ाइन अभ्यास के लिए बनाया गया है। इसका भारतीय रेल, IRCTC या किसी सरकारी निकाय से न संबंध है, न अनुमोदन, न जुड़ाव। किसी आरक्षण तंत्र से इसका कोई जुड़ाव नहीं। इस साइट पर कुछ भी किसी असली टिकट को बुक, रद्द या परिवर्तित नहीं कर सकता, और यहाँ कोई लोगो या ब्रांडिंग किसी आधिकारिक संबंध का संकेत नहीं देती।',

  /* ---------- the cancellation table ---------- */
  'A confirmed Tatkal ticket is not refunded when you cancel it, however early you do that. Neither is any confirmed ticket cancelled within four hours of departure.':
    'पुष्ट Tatkal टिकट रद्द करने पर कोई धनवापसी नहीं होती, चाहे आप कितनी भी जल्दी रद्द करें। और न ही प्रस्थान से चार घंटे के भीतर रद्द किए गए किसी पुष्ट टिकट पर।',
  'Which means cancelling and simply not turning up pay a passenger exactly the same amount. So many people don’t bother telling anyone, and the seat travels empty — the one outcome that helps nobody.':
    'यानी रद्द करने और बस न पहुँचने, दोनों से यात्री को बिलकुल बराबर मिलता है। इसलिए बहुत से लोग किसी को बताने की ज़हमत नहीं उठाते, और सीट खाली चली जाती है — यही एक नतीजा है जिससे किसी का भला नहीं होता।',
  'Flat charge, ₹120–₹240 by class': 'एकमुश्त शुल्क, श्रेणी के अनुसार ₹120–₹240',
  '48 to 12 hours before': 'प्रस्थान से 48 से 12 घंटे पहले',
  '25% of the fare deducted': 'किराए का 25% काटा गया',
  '12 to 4 hours before': 'प्रस्थान से 12 से 4 घंटे पहले',
  '50% of the fare deducted': 'किराए का 50% काटा गया',
  'From the Railway Passengers (Cancellation of Ticket and Refund of Fare) Rules, 2015 and IRCTC’s published cancellation rules. This is the only part of the product taken from existing policy — everything below is a proposal.':
    'रेल यात्री (टिकट रद्दीकरण एवं किराया वापसी) नियम, 2015 तथा IRCTC के प्रकाशित रद्दीकरण नियमों से। उत्पाद का केवल यही हिस्सा मौजूदा नीति से लिया गया है — नीचे सब कुछ प्रस्ताव है।',

  /* ---------- the four states ---------- */
  Held: 'धारित',
  Offered: 'प्रस्तुत',
  Transferred: 'स्थानांतरित',
  Untaken: 'बिना लिए',

  /* ---------- the money section ---------- */
  'The passenger who hands a seat over is refunded their full fare — every rupee they originally paid. Never more than that, so nobody can profit from holding a booking they cannot use.':
    'जो यात्री सीट सौंपता है उसे उसका पूरा किराया लौटाया जाता है — हर वह रुपया जो उसने चुकाया था। इससे अधिक कभी नहीं, ताकि कोई ऐसी बुकिंग रखकर मुनाफ़ा न कमा सके जिसे वह इस्तेमाल नहीं कर सकता।',
  'The passenger who takes it pays the standard fare plus a transfer fee, capped at':
    'जो यात्री उसे लेता है वह सामान्य किराया और उस पर स्थानांतरण शुल्क देता है, जिसकी अधिकतम सीमा है',
  '% of the fare. The fee rises closer to departure and stops at the cap. IRCTC sets it; nobody bids and nobody negotiates.':
    '% किराए का। प्रस्थान नज़दीक आने पर शुल्क बढ़ता है और सीमा पर रुक जाता है। इसे IRCTC तय करता है; न कोई बोली लगाता है, न मोलभाव।',
  'That fee is IRCTC’s, in full, at the moment of transfer. Today a seat like this travels empty and earns nothing, so the fee is revenue that does not exist under the current rules — which is the reason the railway would run this at all.':
    'वह पूरा शुल्क स्थानांतरण के क्षण IRCTC का होता है। आज ऐसी सीट खाली जाती है और कुछ नहीं कमाती, इसलिए यह शुल्क ऐसी आय है जो मौजूदा नियमों में है ही नहीं — और यही कारण है कि रेलवे इसे चलाएगा।',
  'What would need to change for this to be real': 'इसे असली बनाने के लिए क्या बदलना होगा',
  'Paying a refund that depends on whether a seat is refilled is not permitted under the current refund rules. This is a proposal to amend them, and it is presented as one. Nothing in this prototype works around an existing rule.':
    'ऐसी धनवापसी, जो इस पर निर्भर हो कि सीट दोबारा भरी गई या नहीं, मौजूदा धनवापसी नियमों में अनुमत नहीं है। यह उन्हें संशोधित करने का प्रस्ताव है, और इसे प्रस्ताव के रूप में ही रखा गया है। इस प्रारूप में कुछ भी किसी मौजूदा नियम को चकमा नहीं देता।',
  'Try handing back a seat': 'सीट वापस करके देखें',
  'What is real, what is faked': 'क्या असली है, क्या बनावटी',

  /* ---------- help page detail ---------- */
  'The release flow asks for a PNR. These four are the only ones this prototype knows, and each behaves differently on purpose.':
    'वापसी प्रक्रिया PNR माँगती है। यह प्रारूप केवल इन्हीं चार को जानता है, और हर एक जानबूझकर अलग व्यवहार करता है।',
  'Any other 10-digit number returns a “not found” message, and anything shorter is rejected as malformed. Both are deliberate — the error states are part of what is being demonstrated.':
    'कोई भी दूसरी 10-अंकों की संख्या “नहीं मिला” संदेश देती है, और उससे छोटी कोई भी संख्या अमान्य मानकर अस्वीकार कर दी जाती है। दोनों जानबूझकर हैं — त्रुटि की अवस्थाएँ भी उसी का हिस्सा हैं जो दिखाया जा रहा है।',
  'Searching anything else returns an empty state, which is also intentional.':
    'और कुछ भी खोजने पर खाली परिणाम मिलता है, जो जानबूझकर है।',
  'IRCTC published cancellation and refund rules —':
    'IRCTC के प्रकाशित रद्दीकरण एवं धनवापसी नियम —',
  'There is no server and no account. Whatever you enter is held in this browser’s local storage so your trips survive a refresh, and it is cleared by the “Reset demo data” control in the menu. No analytics, no tracking, no third-party requests other than the web font.':
    'न कोई सर्वर है, न कोई खाता। आप जो भी डालते हैं वह इसी ब्राउज़र की स्थानीय संग्रहिका में रहता है ताकि पेज ताज़ा करने पर भी आपकी यात्राएँ बनी रहें, और मेन्यू में दिए “डेमो डेटा रीसेट करें” से वह मिट जाता है। न कोई विश्लेषण, न कोई ट्रैकिंग, और वेब फ़ॉन्ट के अलावा कोई बाहरी अनुरोध नहीं।',

  /* ---------- results and search ---------- */
  Kolkata: 'कोलकाता',
  Step: 'चरण',
  Today: 'आज',
  Tomorrow: 'कल',
  'Change search': 'खोज बदलें',
  across: 'में',
  'Departs in': 'प्रस्थान में',
  'Confirmed — cancelling returns': 'पुष्ट — रद्द करने पर वापस मिलेगा',
  'released berth': 'वापस की गई बर्थ',
  'released berths': 'वापस की गई बर्थें',

  /* ---------- cities ---------- */
  Delhi: 'दिल्ली',
  Mumbai: 'मुंबई',
  Bengaluru: 'बेंगलुरु',
  Chennai: 'चेन्नई',
  Jaipur: 'जयपुर',
  Pune: 'पुणे',
  Ahmedabad: 'अहमदाबाद',

  /* ---------- search and results ---------- */
  From: 'कहाँ से',
  To: 'कहाँ तक',
  Passengers: 'यात्री',
  passenger: 'यात्री',
  passengers: 'यात्री',
  trains: 'ट्रेनें',
  train: 'ट्रेन',
  released: 'वापस की गई',
  berth: 'बर्थ',
  berths: 'बर्थें',
  from: 'से',
  View: 'देखें',
  Hide: 'छिपाएँ',

  /* ---------- cities and search terms ---------- */
  of: 'में से',
  'Flat charge,': 'एकमुश्त शुल्क,',
  'by class': 'श्रेणी के अनुसार',

  /* ---------- surrender wording ---------- */
  'The request has been sent and the railway has not answered. Your ticket is still valid, and you can still pull the request.':
    'अनुरोध भेज दिया गया है और रेलवे ने उत्तर नहीं दिया है। आपका टिकट अब भी वैध है, और आप अनुरोध वापस ले सकते हैं।',
  'Your ticket stays valid until the railway acknowledges the request.':
    'जब तक रेलवे अनुरोध स्वीकार नहीं करता, आपका टिकट वैध रहता है।',
  'It stays valid until the railway acknowledges the request.':
    'जब तक रेलवे अनुरोध स्वीकार नहीं करता, यह वैध रहता है।',
  'Asking costs you nothing, and you can pull the request while the railway has not answered. Once it acknowledges, the berth has left you — even if nobody takes it.':
    'पूछने की कोई लागत नहीं, और जब तक रेलवे ने उत्तर नहीं दिया आप अनुरोध वापस ले सकते हैं। स्वीकृति मिलते ही बर्थ आपके पास नहीं रहती — भले ही उसे कोई न ले।',
  'Berth surrendered': 'बर्थ सौंप दी गई',
  'Request sent, not yet confirmed': 'अनुरोध भेजा गया, अभी पुष्ट नहीं',
  'Your ticket is unchanged': 'आपका टिकट अपरिवर्तित है',
  'We do not know yet': 'अभी हमें पता नहीं',
  'Ordinary refund': 'सामान्य धनवापसी',
  'Pilot benefit': 'पायलट लाभ',
  'Funded by a fictional pilot budget': 'एक काल्पनिक पायलट कोष से वित्तपोषित',
  'Not an existing entitlement': 'यह मौजूदा हक़ नहीं है',

  /* ---------- what the prototype cannot do ---------- */
  'It was opened moments before you tapped it, and one berth cannot go to two people. It comes back automatically if they do not finish.':
    'आपके छूने से कुछ ही क्षण पहले इसे खोला गया था, और एक बर्थ दो लोगों को नहीं मिल सकती। अगर वे पूरा नहीं करते तो यह अपने आप वापस आ जाती है।',
  'In this prototype that check runs across tabs in this browser only. A real deployment needs a shared server to make it hold across devices.':
    'इस प्रारूप में यह जाँच केवल इसी ब्राउज़र के टैब तक चलती है। अलग-अलग उपकरणों पर यह टिके, इसके लिए वास्तविक तैनाती में साझा सर्वर चाहिए।',
  'One berth going to one person. The check is real, but it runs in a single browser: state is held in local storage and shared between tabs by the storage event. It is not a shared database and has not been tested across devices.':
    'एक बर्थ एक ही व्यक्ति को। जाँच असली है, पर वह एक ही ब्राउज़र में चलती है: स्थिति स्थानीय संग्रहिका में रहती है और टैब के बीच storage घटना से साझा होती है। यह साझा डेटाबेस नहीं है और अलग-अलग उपकरणों पर इसका परीक्षण नहीं हुआ है।',

  /* ---------- the funding split ---------- */
  'What the published rules already owe you': 'प्रकाशित नियम पहले से आपको जितना देते हैं',
  'Reserved from a named, fictional pilot fund. Not an existing entitlement.':
    'एक नामित, काल्पनिक पायलट कोष से आरक्षित। यह मौजूदा हक़ नहीं है।',
  'The pilot fund cannot cover this right now, so it is not offered.':
    'पायलट कोष अभी इसे वहन नहीं कर सकता, इसलिए यह प्रस्तुत नहीं किया गया।',
  'The ordinary refund alone. No full-fare claim is made.':
    'केवल सामान्य धनवापसी। पूरे किराए का कोई दावा नहीं किया जाता।',
  'New fare collected': 'नया वसूला गया किराया',
  'The passenger taking this berth already holds a ticket, so nothing new is collected.':
    'इस बर्थ को लेने वाले यात्री के पास पहले से टिकट है, इसलिए कुछ नया वसूल नहीं किया जाता।',
  'From a named, fictional pilot fund — reserved before it is offered. The passenger taking this berth already holds a ticket, so no new fare is collected.':
    'एक नामित, काल्पनिक पायलट कोष से — प्रस्तुत करने से पहले आरक्षित। इस बर्थ को लेने वाले यात्री के पास पहले से टिकट है, इसलिए कोई नया किराया वसूल नहीं होता।',
  'Cancellation figure from published policy. The rest is a proposal from this prototype.':
    'रद्दीकरण का आँकड़ा प्रकाशित नीति से। बाकी सब इस प्रारूप का प्रस्ताव है।',
}
