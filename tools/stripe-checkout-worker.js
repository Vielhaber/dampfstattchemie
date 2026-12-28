/**
 * mikrodampf.at – Stripe-Kasse als Cloudflare Worker
 * ---------------------------------------------------------------
 * Diese Datei wird von tools/build_worker.py erzeugt (Preisliste unten).
 *
 * Einrichtung (einmalig, ca. 15 Minuten):
 *  1. Stripe-Konto anlegen und verifizieren (stripe.com), Zahlungsarten aktivieren.
 *  2. Cloudflare-Konto anlegen → Workers & Pages → „Worker erstellen“ → diesen Code einfügen.
 *  3. Unter Einstellungen → Variablen als *Secret* hinterlegen:
 *       STRIPE_SECRET_KEY   = sk_live_… (zum Testen sk_test_…)
 *     und als normale Variablen:
 *       SITE_URL            = https://mikrodampf.at
 *       SHIPPING_CENTS      = 690        (Versandkosten in Cent)
 *       FREE_SHIPPING_CENTS = 15000      (versandkostenfrei ab, in Cent; 0 = nie)
 *       COUNTRIES           = AT         (Lieferländer, z. B. AT,DE)
 *  4. Die Worker-Adresse (…workers.dev/checkout oder eigene Subdomain) in shop/shop.js
 *     bei SHOP.checkoutEndpoint eintragen.
 */

const PRODUCTS = {
"bajonett-lanze-45-grad-winkel-30cm": {
"n": "Bajonett Lanze 45 Grad Winkel, 30cm",
"c": 9220,
"i": "6ae2b0_b98ece49f8224c189cf62b29c38ebae8~mv2.png"
},
"bajonett-lanze-34-cm": {
"n": "Bajonett Lanze, 34 cm",
"c": 11400,
"i": "6ae2b0_f89d496d08a64cc9ad2561d1eb001acd~mv2.jpg"
},
"bajonett-lanze-45-cm": {
"n": "Bajonett Lanze, 45 cm",
"c": 16500,
"i": "6ae2b0_f89d496d08a64cc9ad2561d1eb001acd~mv2.jpg"
},
"dampflanze-rot-fuer-professional-professional-plus-und-medicleantec": {
"n": "Dampflanze rot für Professional, Professional Plus und Medicleantec",
"c": 2210,
"i": "6ae2b0_a333aca666bb457ba52bfc16b8cba4b8~mv2.jpg"
},
"dampflanze-schwarz-fuer-professional-professional-plus-und-medicleantec": {
"n": "Dampflanze schwarz für Professional, Professional Plus und Medicleantec",
"c": 2200,
"i": "6ae2b0_3b15029141c744f0938c231dc6e93dd9~mv2.png"
},
"memorylanze": {
"n": "Memorylanze",
"c": 15504,
"i": "6ae2b0_a1b1faf7a15b401c983399942641b4a7~mv2.jpg"
},
"dreiecksbuerste-gross": {
"n": "Dreiecksbürste groß",
"c": 8660,
"i": "6ae2b0_1c60b373cc95439a853298c790f38dbd~mv2.png"
},
"dreiecksbuerste-klein": {
"n": "Dreiecksbürste klein",
"c": 1100,
"i": "6ae2b0_d31b1ba83f554052a60662e9f520fc8d~mv2.png"
},
"edelstahlbuerste-gross-d60-mm": {
"n": "Edelstahlbürste groß (⌀60 mm)",
"c": 2130,
"i": "6ae2b0_14ce7de8525140a197967b0c7c438179~mv2.png"
},
"edelstahlbuerste-klein-d28-mm": {
"n": "Edelstahlbürste klein (⌀28 mm)",
"c": 832,
"i": "6ae2b0_53cdc9ef0f7e465aa1aaecfed3945167~mv2.png"
},
"fugenbuerste-edelstahl": {
"n": "Fugenbürste Edelstahl",
"c": 1450,
"i": "6ae2b0_6c4c74c43b56470abbe139fbbee7da1f~mv2.png"
},
"fugenbuerste-messing": {
"n": "Fugenbürste Messing",
"c": 1450,
"i": "6ae2b0_eb38530427b44da8a34f67fa86461f20~mv2.png"
},
"fugenbuerste-nylon": {
"n": "Fugenbürste Nylon",
"c": 874,
"i": "6ae2b0_2407a36d76154f718954ef8444b6ccdf~mv2.png"
},
"messingbuerste-gross-d60-mm": {
"n": "Messingbürste groß (⌀60 mm)",
"c": 1150,
"i": "6ae2b0_9f593e9f7c2442c0951c511196f98869~mv2.png"
},
"messingbuerste-klein-d28-mm": {
"n": "Messingbürste klein (⌀28 mm)",
"c": 713,
"i": "6ae2b0_21cc4a3b53044df8b9f3adfc11d10ac8~mv2.png"
},
"nylonbuerste-rot-d28mm": {
"n": "Nylonbürste rot (⌀28mm)",
"c": 682,
"i": "6ae2b0_01e84e252ac44a02bdee0ddcc347bdeb~mv2.png"
},
"nylonbuerste-rot-d60mm": {
"n": "Nylonbürste rot (⌀60mm)",
"c": 1240,
"i": "6ae2b0_97a243f565e54e3d99bc22a7765fc9af~mv2.png"
},
"nylonbuerste-schwarz-d28mm": {
"n": "Nylonbürste schwarz (⌀28mm)",
"c": 682,
"i": "6ae2b0_835956b31c164cfab10ed4d3124d5e02~mv2.png"
},
"nylonbuerste-schwarz-d60mm": {
"n": "Nylonbürste schwarz (⌀60mm)",
"c": 1240,
"i": "6ae2b0_de2b9443dc5b4d65a986c74186cbf9c9~mv2.png"
},
"rechteckige-buerste-schwarz": {
"n": "Rechteckige Bürste, schwarz",
"c": 10900,
"i": "6ae2b0_ad710db8575849708cfa8a9da93452bd~mv2.png"
},
"rosshaarbuerste-30mm-borstenlaenge-d28mm": {
"n": "Rosshaarbürste (30mm Borstenlänge/⌀28mm)",
"c": 3110,
"i": "6ae2b0_fba67ec450e347278d39475d4a070a6c~mv2.png"
},
"rosshaarbuerste-30mm-borstenlaenge-d60mm": {
"n": "Rosshaarbürste (30mm Borstenlänge/⌀60mm)",
"c": 4670,
"i": "6ae2b0_3a53c914ff9547a09ab22b4d141db185~mv2.png"
},
"rosshaarbuerste-d28mm": {
"n": "Rosshaarbürste (⌀28mm)",
"c": 1260,
"i": "6ae2b0_c2384eb3e418483d9eaaa96d718e1e72~mv2.png"
},
"rosshaarbuerste-d60mm": {
"n": "Rosshaarbürste (⌀60mm)",
"c": 2070,
"i": "6ae2b0_3bfac42a06a64dbca9c637a39c89e264~mv2.png"
},
"dampf-fensterreiniger": {
"n": "Dampf-Fensterreiniger",
"c": 3650,
"i": "6ae2b0_63540389100347ec84870ccea3852a34~mv2.png"
},
"dampfsaugglocke-gross": {
"n": "Dampfsaugglocke groß",
"c": 3600,
"i": "6ae2b0_4dc4d7b42fb6416e8b962d3323fa5e08~mv2.png"
},
"dampfspachtel-kunststoff": {
"n": "Dampfspachtel, Kunststoff",
"c": 510,
"i": "6ae2b0_fe158ef938c943e39c2cf07607d3ab24~mv2.png"
},
"edelstahldampfspachtel": {
"n": "Edelstahldampfspachtel",
"c": 2140,
"i": "6ae2b0_9b874bf90dbf4b44924404a820392050~mv2.png"
},
"geraeteaufsatz-dreieckig-cluster-fuer-dreieckige-buerste": {
"n": "Geräteaufsatz dreieckig cluster für dreieckige Bürste",
"c": 2100,
"i": "6ae2b0_3bb887e545654d8fb7be63c542b00836~mv2.png"
},
"geraeteaufsatz-dreieckig-fuer-dreieckige-buerste": {
"n": "Geräteaufsatz dreieckig für dreieckige Bürste",
"c": 2100,
"i": "6ae2b0_5a67aa36be2d409b806fee0dc6e29ddd~mv2.png"
},
"geraeteaufsatz-gross-cluster-fuer-rechteckige-buerste": {
"n": "Geräteaufsatz groß cluster für rechteckige Bürste",
"c": 2100,
"i": "6ae2b0_7d627389e5044532a8f983b07de4bbc1~mv2.png"
},
"geraeteaufsatz-gross-fuer-rechteckige-buerste": {
"n": "Geräteaufsatz groß für rechteckige Bürste",
"c": 2100,
"i": "6ae2b0_7c97b17ebf2a4b67bccec139480d4e9b~mv2.png"
},
"dampfpuffer-schwamm-dreieckig": {
"n": "Dampfpuffer Schwamm dreieckig",
"c": 1100,
"i": "6ae2b0_406802db85214925a0bdc6f3cd8d8381~mv2.png"
},
"dampfpuffer-schwamm-rechteckig": {
"n": "Dampfpuffer Schwamm rechteckig",
"c": 1330,
"i": "6ae2b0_f453f454a484454b91214d337d854299~mv2.png"
},
"dampfpuffer-genaeht-dreieckig": {
"n": "Dampfpuffer genäht dreieckig",
"c": 2350,
"i": "6ae2b0_212d93e74bb8436dab7c699363c6ca14~mv2.png"
},
"dampfpuffer-genaeht-rechteckig": {
"n": "Dampfpuffer genäht rechteckig",
"c": 2500,
"i": "6ae2b0_6a5256c8e3a34729a9e5bd210c0fccf6~mv2.png"
},
"fenstertuch-de-luxe": {
"n": "Fenstertuch de luxe",
"c": 1900,
"i": "6ae2b0_1841abf43f244d13941fce4476efb380~mv2.jpg"
},
"mikrofasertuch-blau": {
"n": "Mikrofasertuch blau",
"c": 1800,
"i": "6ae2b0_c401904f251348189fff3323827704ca~mv2.png"
},
"mikrofasertuch-de-luxe-blau": {
"n": "Mikrofasertuch de luxe blau",
"c": 1900,
"i": "6ae2b0_74ed883a93134dd98307af47ae63c664~mv2.png"
},
"mikrofasertuch-de-luxe-gruen": {
"n": "Mikrofasertuch de luxe grün",
"c": 1900,
"i": "6ae2b0_8f652176ee834e81ae0f39bc099cfccd~mv2.png"
},
"mikrofasertuch-de-luxe-rosa": {
"n": "Mikrofasertuch de luxe rosa",
"c": 13800,
"i": "6ae2b0_e7818300141b424ba339bdb1cd064f93~mv2.png"
},
"mikrofasertuch-de-luxe-weiss": {
"n": "Mikrofasertuch de luxe weiß",
"c": 1900,
"i": "6ae2b0_a3896077dab54395a9073d0502f09671~mv2.png"
},
"mikrofasertuch-gelb": {
"n": "Mikrofasertuch gelb",
"c": 1800,
"i": "6ae2b0_f07ab4b12d584c788a091f2556806c02~mv2.png"
},
"mikrofasertuch-gruen": {
"n": "Mikrofasertuch grün",
"c": 1800,
"i": "6ae2b0_8eaff188ca2c40f4805cfff990dc063e~mv2.png"
},
"mikrofasertuch-weiss": {
"n": "Mikrofasertuch weiß",
"c": 1800,
"i": "6ae2b0_7a3a13915a804f5d855e7a1cd784cb9f~mv2.png"
},
"wipe-clean-kupfertuch": {
"n": "Wipe&Clean Kupfertuch",
"c": 2300,
"i": "6ae2b0_2a5908e08dff40948a1e10b34796e61c~mv2.png"
},
"baumwolle-klettmop-gross-390-mm": {
"n": "Baumwolle Klettmop groß (390 mm)",
"c": 2300,
"i": "6ae2b0_3a1589687e15447cab608782ff94560b~mv2.png"
},
"baumwolle-klettmop-klein-220-mm": {
"n": "Baumwolle Klettmop klein (220 mm)",
"c": 2000,
"i": "6ae2b0_bf6b0ed064b3473cafeba6325858e963~mv2.png"
},
"microfaser-klettmop-deluxe-390-mm": {
"n": "Microfaser Klettmop Deluxe (390 mm)",
"c": 2700,
"i": "6ae2b0_d3b82cf13de4480b8ad9d470ebbbda06~mv2.jpg"
},
"microfaser-klettmop-gross-390-mm": {
"n": "Microfaser Klettmop groß (390 mm)",
"c": 2400,
"i": "6ae2b0_a90780b42f194be497b16f590910e254~mv2.jpg"
},
"microfaser-klettmop-klein-220-mm": {
"n": "Microfaser Klettmop klein (220 mm)",
"c": 2030,
"i": "6ae2b0_793fb686891c490583306d36de7f21c0~mv2.png"
},
"mop-july-220mm": {
"n": "Mop July (220mm)",
"c": 26600,
"i": "6ae2b0_b35dcc2389894eae90b5744a77c0d8bf~mv2.png"
},
"mop-july-390mm": {
"n": "Mop July (390mm)",
"c": 21300,
"i": "6ae2b0_33af78486eb14e7aa238dbe34743c2ca~mv2.jpg"
},
"mop-pad-microfibra-snow-july-220mm": {
"n": "Mop-Pad Microfibra snow July (220mm)",
"c": 1300,
"i": "6ae2b0_515489f975eb495194818c486b2e8c9f~mv2.png"
},
"thermostar-dampfmop-system": {
"n": "Thermostar Dampfmop System",
"c": 68600,
"i": "6ae2b0_38e227c0eb264a81a710459b8f09240f~mv2.png"
},
"b-vap": {
"n": "B-Vap",
"c": 155900,
"i": "6ae2b0_b8a79fb7da7e423697af90831ce83b17~mv2.png"
},
"dampfschlauch-3-meter-fuer-professional-und-professional-plus": {
"n": "Dampfschlauch 3 Meter für Professional und Professional Plus",
"c": 22200,
"i": "6ae2b0_d3a633b408a74413bc424c7052d02747~mv2.jpg"
},
"dampfschlauch-5-meter-fuer-professional-und-professional-plus": {
"n": "Dampfschlauch 5 Meter für Professional und Professional Plus",
"c": 37600,
"i": "6ae2b0_d3a633b408a74413bc424c7052d02747~mv2.jpg"
},
"dampfschlauch-fuer-medicleantec-ii-10-meter": {
"n": "Dampfschlauch für Medicleantec II 10 Meter",
"c": 69647,
"i": "6ae2b0_3374bc2900bf42a3b4e8be74c4525603~mv2.png"
},
"dampfschlauch-fuer-medicleantec-ii-5-meter": {
"n": "Dampfschlauch für Medicleantec II 5 Meter",
"c": 55200,
"i": "6ae2b0_3374bc2900bf42a3b4e8be74c4525603~mv2.png"
},
"verlaengerung-290mm-je-stueck": {
"n": "Verlängerung (290mm je Stück)",
"c": 4180,
"i": "6ae2b0_061708634d044754a83c953c7ab92da7~mv2.png"
},
"verlaengerung-500mm-je-stueck": {
"n": "Verlängerung (500mm je Stück)",
"c": 3640,
"i": "6ae2b0_061708634d044754a83c953c7ab92da7~mv2.png"
},
"airgo-wagen": {
"n": "AirGo Wagen",
"c": 195800,
"i": "6ae2b0_119c3b0124014c8db2c693b2a2b7d52c~mv2.jpg"
},
"reinigungswagen-antares-kunststoff": {
"n": "Reinigungswagen Antares Kunststoff",
"c": 63960,
"i": "6ae2b0_35a6d4a3e68b4ec79eb4a124e06045f4~mv2.jpg"
},
"reinigungswagen-arena-classic": {
"n": "Reinigungswagen Arena Classic",
"c": 52495,
"i": "6ae2b0_f107fbb3f60c4a2fa75638620dfc0997~mv2.png"
},
"reinigungswagen-arena-plus": {
"n": "Reinigungswagen Arena Plus",
"c": 84200,
"i": "6ae2b0_3f1558bea0b64bfd8389c72fd895b105~mv2.png"
},
"waeschenetz-40x60cm-gruen": {
"n": "Wäschenetz 40x60cm grün",
"c": 2170,
"i": "6ae2b0_b389ed8288784b239fe050001465784b~mv2.png"
},
"hb-solution-desinfektionsmittel-auf-natuerlicher-basis": {
"n": "HB Solution - Desinfektionsmittel auf natürlicher Basis",
"c": 4410,
"i": "6ae2b0_f20ada107d5d4711998d52dad2ec1bf8~mv2.png"
},
"hb-solution-in-spruehflasche-100ml": {
"n": "HB Solution in Sprühflasche (100ml)",
"c": 600,
"i": "6ae2b0_9a8f1e59c19f452394274a10e06f214b~mv2.png"
},
"hs-blaster": {
"n": "HS Blaster",
"c": 9940,
"i": "6ae2b0_326cc7e7a60f440b9fd723d44ba8aa08~mv2.png"
},
"proseal-alle-oberflaechen-rtu-spruehflasche": {
"n": "ProSeal - Alle Oberflächen - RTU, Sprühflasche",
"c": 5210,
"i": "6ae2b0_684c4e2429f94145a7192f5bfa00cb38~mv2.png"
},
"proseal-glas-rtu-spruehflasche": {
"n": "ProSeal - Glas - RTU, Sprühflasche",
"c": 4930,
"i": "6ae2b0_ece08923db29472383795223d583ae15~mv2.png"
},
"edelstahlwolle": {
"n": "Edelstahlwolle",
"c": 151,
"i": "6ae2b0_36b4b479279044bf9c022a1876f8863e~mv2.png"
},
"messingwolle-5er-pack": {
"n": "Messingwolle 5er Pack",
"c": 1140,
"i": "6ae2b0_1145874d950046ada4d9c0a888ff2563~mv2.jpg"
},
"nachfuellflasche": {
"n": "Nachfüllflasche",
"c": 1680,
"i": "6ae2b0_d4ad9da4cfe74417a409f20312e1c38a~mv2.jpg"
},
"dampfluft-verdampfer-s4": {
"n": "Dampfluft-Verdampfer S4",
"c": 12900,
"i": "6ae2b0_e060cfe8e8644b0e871104f9a1c33bf8~mv2.png"
},
"naturesse-oel-forest-2-x-20-ml": {
"n": "Naturesse Öl - Forest 2 x 20 ml",
"c": 7800,
"i": "6ae2b0_5c6ec9cbff6641dfb2119132fce4881b~mv2.jpg"
},
"naturesse-oel-incense-1-x-20-ml": {
"n": "Naturesse Öl - Incense 1 x 20 ml",
"c": 14760,
"i": "6ae2b0_8d59d4788725481fa0fdc707c81d2011~mv2.png"
},
"naturesse-oel-sun-2-x-20-ml": {
"n": "Naturesse Öl - SUN 2 x 20 ml",
"c": 6960,
"i": "6ae2b0_225f95ca670d44e4bea1065e038416a3~mv2.jpg"
},
"wattebaellchen-a-100-stk": {
"n": "Wattebällchen à 100 Stk",
"c": 588,
"i": "6ae2b0_f7c340b8e8df4c5b9a23f28a858c5806~mv2.png"
},
"ablagegitter-fuer-buegeltisch": {
"n": "Ablagegitter für Bügeltisch",
"c": 14297,
"i": "6ae2b0_20e6e81ab37a40eab41155f1b0501a23~mv2.jpg"
},
"dampfbuegeleisen": {
"n": "Dampfbügeleisen",
"c": 37600,
"i": "6ae2b0_21184384011a4863bdd37b373d70a784~mv2.png"
},
"dampfbuegeleisenstation": {
"n": "Dampfbügeleisenstation",
"c": 138300,
"i": "6ae2b0_17da4313374541aaa60d58879cbe1959~mv2.png"
},
"teflonsohle": {
"n": "Teflonsohle",
"c": 4000,
"i": "6ae2b0_e2ec352fce924fb29c6fffff4905df40~mv2.jpg"
},
"adapter-fuer-medicleantec": {
"n": "Adapter für Medicleantec",
"c": 48300,
"i": "6ae2b0_7751e42f720f49f89d6a12fe6b6471ab~mv2.png"
},
"ben-s-notizblock": {
"n": "Ben´s Notizblock",
"c": 2560,
"i": "6ae2b0_0f8fb6ef27f64d6793440c0f2a61d669~mv2.png"
},
"lime-cleaner": {
"n": "Lime Cleaner",
"c": 5230,
"i": "6ae2b0_68022108d48547e78c685fdc3781e6e3~mv2.png"
},
"molecular-cleaner": {
"n": "Molecular Cleaner",
"c": 7740,
"i": "6ae2b0_fa7ad423721747a5bd60261f19d89428~mv2.png"
},
"spruehflasche-1-liter": {
"n": "Sprühflasche 1 Liter",
"c": 1210,
"i": "6ae2b0_265f75aa481b420abd96e3d742f283a0~mv2.png"
},
"spuelmaschinenbeutel": {
"n": "Spülmaschinenbeutel",
"c": 1800,
"i": "6ae2b0_1febe07d54fe4ee1aee85249480b5996~mv2.jpg"
},
"thermostar-tasche": {
"n": "Thermostar Tasche",
"c": 6640,
"i": "6ae2b0_8a12dde8eed34846ad2be68a600bdd9c~mv2.png"
},
"waschball": {
"n": "Waschball",
"c": 3984,
"i": "6ae2b0_eaf10da23b0c41d58f07ea88019f5c3a~mv2.jpg"
}
};

const cors = (env, origin) => ({
  'Access-Control-Allow-Origin': origin && env.SITE_URL && origin.startsWith(env.SITE_URL) ? origin : (env.SITE_URL || '*'),
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin'
});
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
const imgUrl = (id) => id ? `https://static.wixstatic.com/media/${id}/v1/fit/w_600,h_600,q_85/produkt.${(id.match(/\.(png|jpe?g)$/i) || ['', 'jpg'])[1].replace('jpeg', 'jpg')}` : '';

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const h = cors(env, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (request.method !== 'POST') return json({ error: 'Nur POST' }, 405, h);

    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'Ungültige Anfrage' }, 400, h); }
    const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
    const form = new URLSearchParams();
    let sum = 0, n = 0;
    for (const it of items) {
      const p = PRODUCTS[it.id];
      const q = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 0));
      if (!p) continue;
      form.append(`line_items[${n}][quantity]`, String(q));
      form.append(`line_items[${n}][price_data][currency]`, 'eur');
      form.append(`line_items[${n}][price_data][unit_amount]`, String(p.c));
      form.append(`line_items[${n}][price_data][tax_behavior]`, 'inclusive');
      form.append(`line_items[${n}][price_data][product_data][name]`, p.n);
      if (p.i) form.append(`line_items[${n}][price_data][product_data][images][0]`, imgUrl(p.i));
      sum += p.c * q; n++;
    }
    if (!n) return json({ error: 'Warenkorb leer' }, 400, h);

    const site = env.SITE_URL || 'https://mikrodampf.at';
    const ship = parseInt(env.SHIPPING_CENTS || '0', 10);
    const free = parseInt(env.FREE_SHIPPING_CENTS || '0', 10);
    const shipAmount = free && sum >= free ? 0 : ship;
    form.append('mode', 'payment');
    form.append('locale', 'de');
    form.append('success_url', `${site}/shop/danke.html?session={CHECKOUT_SESSION_ID}`);
    form.append('cancel_url', `${site}/shop/#warenkorb`);
    form.append('billing_address_collection', 'required');
    form.append('phone_number_collection[enabled]', 'true');
    form.append('tax_id_collection[enabled]', 'true');
    (env.COUNTRIES || 'AT').split(',').map((c) => c.trim()).filter(Boolean)
      .forEach((c, i) => form.append(`shipping_address_collection[allowed_countries][${i}]`, c));
    form.append('shipping_options[0][shipping_rate_data][type]', 'fixed_amount');
    form.append('shipping_options[0][shipping_rate_data][fixed_amount][amount]', String(shipAmount));
    form.append('shipping_options[0][shipping_rate_data][fixed_amount][currency]', 'eur');
    form.append('shipping_options[0][shipping_rate_data][display_name]', shipAmount ? 'Versand' : 'Versandkostenfrei');
    form.append('shipping_options[0][shipping_rate_data][tax_behavior]', 'inclusive');
    form.append('invoice_creation[enabled]', 'true');

    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form
    });
    const data = await res.json();
    if (!res.ok) return json({ error: (data.error && data.error.message) || 'Stripe-Fehler' }, 502, h);
    return json({ url: data.url }, 200, h);
  }
};
