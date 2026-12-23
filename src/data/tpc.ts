import { rows, type DrillStep, type Implant, type Part, type System, type Torque } from './types.ts'

// Źródła: „prot” = BioHorizons_TPC_Prosthetic_Catalog.pdf (L02092 REV I), „chir” = BioHorizons_TPC_Surgical_Manual_Catalog.pdf,
// „pro” = BioHorizons_Prosthetic_Solutions_2026.pdf (L02008 REV O, 08.2026), „loc” = LOCATOR_scanbody_instrukcja.pdf (Zest L9802-ZD Rev. C).
// Numery stron to strony pliku PDF. Tabele odczytane z obrazu stron, nie z samego tekstu.
const N = 'Narrow'
const R = 'Regular'
const HEX = 'Hex 1,25 mm (.050")'
const HAND: Torque = { ncm: '10–15', hand: true, driver: HEX }
const T20: Torque = { ncm: '20', driver: HEX }
const T15: Torque = { ncm: '15', driver: HEX }

const parts: Part[] = [
  // ---------- skan ----------
  {
    id: 'tpc-scanbody', role: 'skan', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Scanbody na implant', orig: 'Scanbody', photo: 'tpc-scanbody', torque: HAND, src: ['prot', 12],
    notes: ['W ustach albo na analogu w modelu.', 'Zawiera śrubę.'],
    variants: [{ code: 'CNTSB', p: N }, { code: 'CRTSB', p: R }],
  },
  {
    id: 'tpc-scanpost', role: 'skan', for: ['przykrecana', 'cementowana'],
    name: 'Scan Post do CEREC', orig: 'Scan Post for CEREC® Scanbody', photo: 'tpc-scanpost', torque: HAND, src: ['prot', 12],
    notes: ['Tylko do CEREC i inLab, z bazą Ti zgodną z CEREC.', 'Scanbody i bloczki CEREC w rozmiarze S.', 'Zawiera śrubę.'],
    variants: [{ code: 'CNCSP', p: N }, { code: 'CRCSP', p: R }],
  },
  {
    id: 'tpc-mu-scanbody', role: 'skan', for: ['most'],
    name: 'Scanbody na multi-unit', orig: 'Multi-unit Titanium scan body', photo: 'tpc-mu-scanbody', torque: { ...T15, src: ['pro', 24] }, src: ['prot', 20],
    notes: ['Skan na poziomie łącznika.', 'Katalog TPC nie podaje momentu, podaje go ogólny katalog protetyczny BioHorizons z 2026 r.'],
    variants: [{ code: 'PXMUTSB' }],
  },
  {
    id: 'tpc-loc-scanbody', role: 'skan', for: ['proteza'],
    name: 'Scanbody na LOCATOR', orig: 'LOCATOR Scan Body', photo: 'tpc-loc-scanbody', torque: { driver: 'nakładany na zaczep', src: ['loc', 1] }, src: ['prot', 16],
    notes: ['Przed skanem sprawdź, czy mocno trzyma się zaczepu.'],
    variants: [{ code: 'LSB-2', kind: '2 szt.' }, { code: 'LSB-4', kind: '4 szt.' }, { code: 'LSB-10', kind: '10 szt.' }],
  },

  // ---------- korona przykręcana ----------
  {
    id: 'tpc-tibase', role: 'lacznik', for: ['przykrecana'],
    name: 'Baza tytanowa antyrotacyjna', orig: 'Conical Ti Base, Engaging, Short / Tall Post', photo: 'tpc-tibase', torque: T20, src: ['prot', 11],
    notes: ['Proste i kątowe kanały śruby. Do kanału kątowego śrubokręt Conical Ballpoint.', 'W zestawie ciemnofioletowa śruba (CTAS).'],
    variants: [
      ...rows(N, ['gh', 'post'], [['CNTE0S', 0.8, 4.7], ['CNTE2S', 2, 4.7], ['CNTE3S', 3, 4.7], ['CNTE4S', 4, 4.7], ['CNTE0T', 0.8, 6.5], ['CNTE2T', 2, 6.5], ['CNTE3T', 3, 6.5], ['CNTE4T', 4, 6.5]]),
      ...rows(R, ['gh', 'post'], [['CRTE0S', 0.8, 4.7], ['CRTE2S', 2, 4.7], ['CRTE3S', 3, 4.7], ['CRTE4S', 4, 4.7], ['CRTE0T', 0.8, 6.5], ['CRTE2T', 2, 6.5], ['CRTE3T', 3, 6.5], ['CRTE4T', 4, 6.5]]),
    ],
  },
  {
    id: 'tpc-ctas', role: 'sruba', for: ['przykrecana', 'cementowana', 'most'],
    name: 'Śruba do bazy tytanowej', orig: 'Conical Ti Base Abutment Screw for CAD/CAM', photo: 'tpc-ctas', torque: T20, src: ['prot', 12],
    notes: ['Ciemnofioletowa, M 1.6. Tylko do baz Ti.'],
    variants: [{ code: 'CTAS', kind: '1 szt.' }, { code: 'CTAS25', kind: '25 szt.' }],
  },

  // ---------- korona / most cementowany ----------
  {
    id: 'tpc-esthetic', role: 'lacznik', for: ['cementowana'],
    name: 'Łącznik estetyczny', orig: 'Conical Straight / 15° / 20° Esthetic Abutment', photo: 'tpc-esthetic', torque: T20, src: ['prot', 10],
    notes: ['Można szlifować.', 'Zawiera śrubę (CAS).'],
    variants: [
      ...rows(N, ['angle', 'gh', 'd', 'kind'], [['CNSA2', 0, 2, 3.3, 'cylindryczny']]),
      ...rows(R, ['angle', 'gh', 'd', 'kind'], [
        ['CRSA1', 0, 1.5, 5.4, 'cylindryczny'], ['CRSA3', 0, 3, 5.4, 'cylindryczny'], ['CRSA1W', 0, 1.5, 5.9, 'szeroki'], ['CRSA3W', 0, 3, 5.9, 'szeroki'],
        ['CR15A1', 15, 1.5, 5.4, 'cylindryczny'], ['CR15A3', 15, 3, 5.4, 'cylindryczny'], ['CR15A1W', 15, 1.5, 5.9, 'szeroki'], ['CR15A3W', 15, 3, 5.9, 'szeroki'],
        ['CR20A1', 20, 1.5, 5.4, 'cylindryczny'], ['CR20A3', 20, 3, 5.4, 'cylindryczny'], ['CR20A1W', 20, 1.5, 5.9, 'szeroki'], ['CR20A3W', 20, 3, 5.9, 'szeroki'],
      ]),
    ],
  },
  {
    id: 'tpc-tiblank', role: 'lacznik', for: ['cementowana'],
    name: 'Blok tytanowy na łącznik indywidualny', orig: 'Conical CAD/CAM Ti Blank, Type IAC', photo: 'tpc-tiblank', torque: T20, src: ['prot', 12],
    notes: ['Projekt w 3Shape lub exocad, frezowanie w centrum zatwierdzonym przez BioHorizons.', 'Zawiera śrubę (CAS).'],
    variants: [{ code: 'CNTBI', p: N }, { code: 'CRTBI', p: R }],
  },
  {
    id: 'tpc-tibase-cerec', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Baza tytanowa do CEREC', orig: 'Conical Ti Base, Engaging, CEREC Compatible', photo: 'tpc-tibase-cerec', torque: T20, src: ['prot', 11],
    notes: ['W programie CEREC wybierz: Camlog – CONELOG 3.3 (Narrow) albo 3.8 (Regular), z tą samą wysokością 0.8 lub 2.0.', 'Łącznik do 20° nachylenia.', 'W zestawie ciemnofioletowa śruba (CTAS).'],
    variants: [
      ...rows(N, ['gh', 'kind'], [['CNTE0', 0.8, 'CONELOG 3.3/0.8'], ['CNTE2', 2, 'CONELOG 3.3/2.0']]),
      ...rows(R, ['gh', 'kind'], [['CRTE0', 0.8, 'CONELOG 3.8/0.8'], ['CRTE2', 2, 'CONELOG 3.8/2.0']]),
    ],
  },
  {
    id: 'tpc-cas', role: 'sruba', for: ['cementowana', 'przykrecana', 'most', 'tymczasowa'],
    name: 'Śruba łącznika', orig: 'Abutment Screw', photo: 'tpc-cas', torque: T20, src: ['prot', 8],
    notes: ['M 1.6. W zestawie z łącznikami tymczasowymi, złotymi, estetycznymi i Ti Blank.'],
    variants: [{ code: 'CAS', kind: '1 szt.' }, { code: 'CAS25', kind: '25 szt.' }],
  },

  // ---------- most / All-on-X ----------
  {
    id: 'tpc-mu-tryin', role: 'narzedzie', for: ['most'],
    name: 'Przymiarki multi-unit', orig: 'Conical Multi-unit Try-in Abutment', photo: 'tpc-mu-tryin', src: ['prot', 18],
    notes: ['Mierzą grubość tkanki (2, 3, 4 mm) i pokazują kąt przed założeniem łącznika.'],
    variants: [
      ...rows(N, ['angle'], [['CNTRYS', 0], ['CNTRY17', 17], ['CNTRY30', 30]]),
      ...rows(R, ['angle'], [['CRTRYS', 0], ['CRTRY17', 17], ['CRTRY30', 30]]),
    ],
  },
  {
    id: 'tpc-mu-straight', role: 'lacznik', for: ['most'],
    name: 'Multi-unit prosty', orig: 'Conical Multi-unit Straight Abutment', photo: 'tpc-mu-straight',
    torque: { ncm: '20', driver: 'Adapter Multi-unit Hex' }, src: ['prot', 17],
    notes: ['Prace wielopunktowe przykręcane, belki, protezy hybrydowe.', 'Adapter: PXMUHAH (kątnica) lub PXMUHAR (klucz). Nie przekraczać 20 Ncm.'],
    variants: [
      ...rows(N, ['angle', 'gh'], [['CNMUS2N', 0, 2], ['CNMUS3N', 0, 3], ['CNMUS4N', 0, 4]]),
      ...rows(R, ['angle', 'gh'], [['CRMUS2N', 0, 2], ['CRMUS3N', 0, 3], ['CRMUS4N', 0, 4]]),
    ],
  },
  {
    id: 'tpc-mu-angled', role: 'lacznik', for: ['most'],
    name: 'Multi-unit kątowy', orig: 'Conical Multi-unit 17° / 30° Angled Abutment', photo: 'tpc-mu-angled',
    torque: { ncm: '20', driver: `${HEX} lub adapter Multi-unit Hex` }, src: ['prot', 17],
    notes: ['6 pozycji co 60°.', 'W zestawie uchwyt i śruba CMUAS.', 'Katalog podaje oba narzędzia: adapter na s. 17, hex 1,25 mm dla śruby CMUAS na s. 18.'],
    variants: [
      ...rows(N, ['angle', 'gh'], [['CN17MU2', 17, 2], ['CN17MU3', 17, 3], ['CN17MU4', 17, 4], ['CN30MU2', 30, 2], ['CN30MU3', 30, 3], ['CN30MU4', 30, 4]]),
      ...rows(R, ['angle', 'gh'], [['CR17MU2', 17, 2], ['CR17MU3', 17, 3], ['CR17MU4', 17, 4], ['CR30MU2', 30, 2], ['CR30MU3', 30, 3], ['CR30MU4', 30, 4]]),
    ],
  },
  {
    id: 'tpc-tibase-ne', role: 'lacznik', for: ['most'],
    name: 'Baza tytanowa rotacyjna (do mostu)', orig: 'Conical Ti Base, Non-Engaging', photo: 'tpc-tibase-ne', torque: T20, src: ['prot', 11],
    notes: ['Most bezpośrednio na implantach, bez multi-unitów.', 'W zestawie ciemnofioletowa śruba (CTAS).'],
    variants: [
      ...rows(N, ['gh', 'post'], [['CNTN0', 0.8, 4.6], ['CNTN2', 2, 4.6]]),
      ...rows(R, ['gh', 'post'], [['CRTN0', 0.8, 4.6], ['CRTN2', 2, 4.6]]),
    ],
  },
  {
    id: 'tpc-gold', role: 'lacznik', for: ['przykrecana', 'cementowana', 'most'],
    name: 'Łącznik złoto-plastikowy do odlewu', orig: 'Conical Gold-plastic Abutment', photo: 'tpc-gold', torque: T20, src: ['prot', 9],
    notes: ['Do nadlewania, prace pojedyncze i wielopunktowe.', 'Zawiera śrubę.'],
    variants: [{ code: 'CNGA', p: N }, { code: 'CRGA', p: R }],
  },
  {
    id: 'tpc-cmuas', role: 'sruba', for: ['most'],
    name: 'Śruba multi-unitu kątowego', orig: 'Conical Angled Multi-unit Abutment Screw', photo: 'tpc-cmuas', torque: T20, src: ['prot', 18],
    notes: ['Tylko do multi-unitów kątowych.'],
    variants: [{ code: 'CMUAS', kind: '1 szt.' }, { code: 'CMUAS25', kind: '25 szt.' }],
  },
  {
    id: 'tpc-mu-screw', role: 'sruba', for: ['most'],
    name: 'Śruba protetyczna na multi-unit', orig: 'Multi-unit Prosthetic Screw', photo: 'tpc-mu-screw', torque: T15, src: ['prot', 18],
    notes: ['Mocuje cylindry. Ręcznie albo 15 Ncm.', 'Pasuje też śrubokręt Unigrip.'],
    variants: [{ code: 'PXMUPSR', kind: 'zwykła, 5 szt.' }, { code: 'PXMUPSR25', kind: 'zwykła, 25 szt.' }, { code: 'PXMUPSL', kind: 'długa 15 mm, 5 szt.' }, { code: 'PXMUPSS', kind: 'krótka, 5 szt.' }],
  },
  {
    id: 'tpc-mu-barscrew', role: 'sruba', for: ['most'],
    name: 'Śruba belki CAD/CAM', orig: 'Multi-unit CAD/CAM Bar Prosthetic Screw', photo: 'tpc-mu-barscrew', torque: T15, src: ['prot', 18],
    notes: ['Belka frezowana na multi-unitach. Ręcznie albo 15 Ncm.', 'Do kanału kątowego śrubokręt Conical Ballpoint.'],
    variants: [{ code: 'PXMUPSA', kind: '1 szt.' }, { code: 'PXMUPSA25', kind: '25 szt.' }],
  },
  {
    id: 'tpc-mu-direct', role: 'sruba', for: ['most'],
    name: 'Śruba do mostu bez cylindrów', orig: 'Direct to Multi-unit Screw', photo: 'tpc-mu-direct', torque: T15, src: ['prot', 18],
    notes: ['Cyrkon, PMMA i druk 3D bezpośrednio na multi-unit.', 'Do kanału kątowego śrubokręt Conical Ballpoint.'],
    variants: [{ code: 'PXMUPSD', kind: '1 szt.' }, { code: 'PXMUPSD5', kind: '5 szt.' }, { code: 'PXMUPSD25', kind: '25 szt.' }],
  },
  {
    id: 'tpc-mu-ticoping', role: 'cylinder', for: ['most'],
    name: 'Cylinder tytanowy', orig: 'Titanium Coping', photo: 'tpc-mu-ticoping', torque: T15, src: ['prot', 19],
    notes: ['Prace akrylowe tymczasowe i ostateczne. Można skracać.', 'W zestawie śruba: PXMUPSR, do krótkiego PXMUPSS.'],
    variants: [{ code: 'PXMUTC', kind: 'standard 12 mm' }, { code: 'PXMUTCS', kind: 'krótki 4,6 mm' }],
  },
  {
    id: 'tpc-mu-castable', role: 'cylinder', for: ['most'],
    name: 'Cylindry do odlewu', orig: 'Gold Custom Castable / Plastic Custom Castable / Passive Fit', photo: 'tpc-mu-castable', torque: T15, src: ['prot', 19],
    notes: ['Szkielety metalowe i belki. Można skracać. Śruba w zestawie.'],
    variants: [{ code: 'PXMUGC', kind: 'baza złota' }, { code: 'PXMUPC', kind: 'plastikowy' }, { code: 'PXMUPFC', kind: 'Passive Fit, baza tytanowa' }],
  },
  {
    id: 'tpc-mu-cover', role: 'gojenie', for: ['most'],
    name: 'Czapeczka ochronna na multi-unit', orig: 'Cover Cap / Contoured Cover Cap, Multi-unit', photo: 'tpc-mu-cover', torque: HAND, src: ['prot', 20],
    notes: ['Wersja rozszerzona (PEEK) odsuwa tkankę przy szyciu.'],
    variants: [{ code: 'PXMUCC', kind: 'tytanowa' }, { code: 'PXMUCCC', kind: 'rozszerzona PEEK, 2 szt.' }],
  },
  {
    id: 'tpc-mu-analog', role: 'lab', for: ['most'],
    name: 'Analog multi-unitu', orig: 'Abutment Replica, Multi-unit', photo: 'tpc-mu-analog', src: ['prot', 20],
    notes: ['Tylko do skanu na poziomie łącznika.'],
    variants: [{ code: 'PXMUAR' }],
  },
  {
    id: 'tpc-mu-protect', role: 'lab', for: ['most'],
    name: 'Osłona do polerowania szkieletu', orig: 'Protection Analog, Multi-unit', photo: 'tpc-mu-protect', src: ['prot', 20],
    variants: [{ code: 'PXMUPA', kind: '5 szt.' }],
  },
  {
    id: 'tpc-mu-adapter', role: 'narzedzie', for: ['most'],
    name: 'Adapter Multi-unit Hex', orig: 'Multi-unit Hex Adapter', photo: 'tpc-mu-adapter', src: ['prot', 19],
    notes: ['Do multi-unitów prostych i kątowych. Nie przekraczać 20 Ncm.'],
    variants: [{ code: 'PXMUHAH', kind: 'na kątnicę' }, { code: 'PXMUHAR', kind: 'na klucz, kwadrat 4 mm' }, { code: 'PXMUHAM', kind: 'ręczny' }],
  },

  // ---------- proteza na zaczepach ----------
  {
    id: 'tpc-ods', role: 'lacznik', for: ['proteza'],
    name: 'Zaczep OD Secure', orig: 'Conical OD Secure Abutment', photo: 'tpc-ods', torque: T20, src: ['prot', 13],
    notes: ['W zestawie: obudowa metalowa, 4 wkładki retencyjne, wkładka robocza i krążek ochronny.'],
    variants: [
      ...rows(N, ['gh'], [['CNODS1', 1], ['CNODS2', 2], ['CNODS3', 3], ['CNODS4', 4]]),
      ...rows(R, ['gh'], [['CRODS1', 1], ['CRODS2', 2], ['CRODS3', 3], ['CRODS4', 4]]),
    ],
  },
  {
    id: 'tpc-locator', role: 'lacznik', for: ['proteza'],
    name: 'LOCATOR prosty', orig: 'LOCATOR Abutment', photo: 'tpc-locator',
    torque: { ncm: '20', driver: 'Square Drive LSDT + klucz dynamometryczny' }, src: ['prot', 14],
    notes: ['Najpierw osadź ręcznie narzędziem Core Tool (LCT).', 'Średnica zaczepu 3,9 mm.'],
    variants: [
      ...rows(N, ['gh'], [['02748-CB', 1], ['02749-CB', 2], ['02750-CB', 3], ['02751-CB', 4], ['02752-CB', 5], ['02753-CB', 6]]),
      ...rows(R, ['gh'], [['02754-CB', 1], ['02755-CB', 2], ['02756-CB', 3], ['02757-CB', 4], ['02758-CB', 5], ['02759-CB', 6]]),
    ],
  },
  {
    id: 'tpc-locator-angled', role: 'lacznik', for: ['proteza'],
    name: 'LOCATOR kątowy 15°', orig: 'Angled LOCATOR Abutment', photo: 'tpc-locator-angled',
    torque: { ncm: '20', driver: 'LAADS lub LARTXD (.050")' }, src: ['prot', 14],
    variants: [
      ...rows(N, ['gh'], [['02470-CB', 2.5], ['02471-CB', 3.5], ['02472-CB', 4.5], ['02480-1-CB', 5.5], ['02481-1-CB', 6.5], ['02482-1-CB', 7.5]]),
      ...rows(R, ['gh'], [['02473-CB', 2.5], ['02474-CB', 3.5], ['02475-CB', 4.5], ['02483-1-CB', 5.5], ['02484-1-CB', 6.5], ['02485-1-CB', 7.5]]),
    ],
  },
  {
    id: 'tpc-locator-screw', role: 'sruba', for: ['proteza'],
    name: 'Śruba LOCATORA kątowego', orig: 'LOCATOR Angled Abutment Screw, BioHorizons Conical', photo: 'tpc-locator-screw',
    torque: { ncm: '20', driver: 'LAADS lub LARTXD (.050")' }, src: ['prot', 14],
    notes: ['Śruba zamienna, tylko do wersji kątowej.'],
    variants: [{ code: '02469-CB' }],
  },
  {
    id: 'tpc-ods-inserts', role: 'retencja', for: ['proteza'],
    name: 'Wkładki retencyjne OD Secure', orig: 'OD Secure Retention Insert', photo: 'tpc-ods-inserts', src: ['prot', 13],
    notes: ['Pakowane po 4. Siła według producenta w funtach (lbs).'],
    variants: [{ code: 'ODSRC-V', kind: 'fioletowa, mocna, 6 lbs' }, { code: 'ODSRC-C', kind: 'przezroczysta, średnia, 4 lbs' }, { code: 'ODSRC-P', kind: 'różowa, słaba, 2,5 lbs' }, { code: 'ODSRC-Y', kind: 'żółta, bardzo słaba, 1,5 lbs' }],
  },
  {
    id: 'tpc-ods-housing', role: 'retencja', for: ['proteza'],
    name: 'Obudowy i akcesoria OD Secure', orig: 'OD Secure Abutment Components', photo: 'tpc-ods-housing', src: ['prot', 13],
    notes: ['Xtend koryguje rozbieżność do 50°.'],
    variants: [
      { code: 'ODS-HCPM', kind: 'obudowa z wkładką roboczą, 2 szt.' }, { code: 'ODS-XH', kind: 'obudowa Xtend, 2 szt.' }, { code: 'ODS-CAK', kind: 'zestaw mieszany, 2 szt.' },
      { code: 'ODS-PM', kind: 'wkładka robocza, 4 szt.' }, { code: 'ODS-XPM', kind: 'wkładka robocza Xtend, 4 szt.' }, { code: 'ODS-BS', kind: 'krążek ochronny, 4 szt.' }, { code: 'ODSCM', kind: 'patryca do odlewu, 2 szt.' },
    ],
  },
  {
    id: 'tpc-loc-males', role: 'retencja', for: ['proteza'],
    name: 'Wkładki retencyjne LOCATOR', orig: 'LOCATOR Replacement Male', photo: 'tpc-loc-males', src: ['prot', 15],
    notes: ['Pakowane po 4. Siła według producenta w funtach (lbs).'],
    variants: [
      { code: 'LRM-C', kind: 'przezroczysta, 5 lbs' }, { code: 'LRM-P', kind: 'różowa, 3 lbs' }, { code: 'LRM-B', kind: 'niebieska, 1,5 lb' },
      { code: 'LRM-G', kind: 'zielona Extended Range, 4 lbs' }, { code: 'LRM-O', kind: 'pomarańczowa Extended Range, 2 lbs' }, { code: 'LRM-R', kind: 'czerwona Extended Range, 1 lb' }, { code: 'LRM-Z', kind: 'szara Extended Range, 0 lb' },
      { code: 'LBPRM', kind: 'czarna robocza' },
    ],
  },
  {
    id: 'tpc-loc-pack', role: 'retencja', for: ['proteza'],
    name: 'Zestaw do osadzania LOCATOR', orig: 'LOCATOR Male Processing Package', photo: 'tpc-loc-pack', src: ['prot', 15],
    notes: ['Matryce z czarną wkładką, krążki ochronne i trzy kolory wkładek.'],
    variants: [
      { code: 'LMPP-2', kind: 'standard, 2 szt.' }, { code: 'LMPP-10', kind: 'standard, 10 szt.' }, { code: 'LMPPER-2', kind: 'Extended Range, 2 szt.' }, { code: 'LMPPER-10', kind: 'Extended Range, 10 szt.' },
    ],
  },
  {
    id: 'tpc-loc-fixed', role: 'retencja', for: ['proteza'],
    name: 'LOCATOR FIXED (proteza stała na zaczepach)', orig: 'LOCATOR FIXED components', photo: 'tpc-loc-fixed', src: ['prot', 16],
    notes: ['Pełny łuk na zaczepach LOCATOR: zielone przy 4 implantach; beżowe (odcinek przedni i tylny) i niebieskie (środek łuku) przy 5 lub więcej.', 'Zdejmowanie: narzędzie LFSRT.'],
    variants: [
      { code: 'LFPP4U', kind: 'zestaw zielony, 4 implanty' }, { code: 'LFPPAP', kind: 'zestaw beżowy, przód i tył' }, { code: 'LFPPMA', kind: 'zestaw niebieski, środek łuku' },
      { code: 'LFI4U-2', kind: 'wkładka zielona, 2 szt.' }, { code: 'LFI4U-10', kind: 'wkładka zielona, 10 szt.' }, { code: 'LFIAP-2', kind: 'wkładka beżowa, 2 szt.' }, { code: 'LFIAP-10', kind: 'wkładka beżowa, 10 szt.' },
      { code: 'LFIMA-2', kind: 'wkładka niebieska, 2 szt.' }, { code: 'LFIMA-10', kind: 'wkładka niebieska, 10 szt.' }, { code: 'LFHA-4', kind: 'obudowa, 4 szt.' }, { code: 'LFHA-10', kind: 'obudowa, 10 szt.' }, { code: 'LFSRT', kind: 'narzędzie do zakładania i zdejmowania' },
    ],
  },
  {
    id: 'tpc-loc-analog', role: 'lab', for: ['proteza'],
    name: 'Analog zaczepu', orig: 'LOCATOR Female Analog / OD Secure Analog', photo: 'tpc-loc-analog', src: ['prot', 15],
    notes: ['Katalog nie mówi, kiedy wybrać analog 4 mm, a kiedy 5 mm.', 'Analog OD Secure: s. 13.'],
    variants: [{ code: 'LFA-4MM', kind: 'LOCATOR 4 mm, 4 szt.' }, { code: 'LFA-5MM', kind: 'LOCATOR 5 mm, 4 szt.' }, { code: 'ODSA', kind: 'OD Secure, 2 szt.' }],
  },
  {
    id: 'tpc-loc-tools', role: 'narzedzie', for: ['proteza'],
    name: 'Narzędzia LOCATOR', orig: 'LOCATOR tools', photo: 'tpc-loc-tools', src: ['prot', 14],
    notes: ['LSDT i LAMG: s. 15.'],
    variants: [
      { code: 'LCT', kind: 'Core Tool: osadzanie ręczne i wymiana wkładek' }, { code: 'LSDT-15MM', kind: 'na klucz, 15 mm' }, { code: 'LSDT-21MM', kind: 'na klucz, 21 mm' },
      { code: 'LAADS', kind: 'zestaw do wersji kątowej' }, { code: 'LARTXD', kind: 'na kątnicę, do wersji kątowej' }, { code: 'LAMG', kind: 'miarka kąta' },
    ],
  },
  {
    id: 'tpc-ods-tool', role: 'narzedzie', for: ['proteza'],
    name: 'Narzędzie do wkładek OD Secure', orig: 'Cap Insert/Extractor Tool', photo: 'tpc-ods-tool', src: ['prot', 13],
    variants: [{ code: 'ODSCT' }],
  },

  // ---------- gojenie ----------
  {
    id: 'tpc-cover', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba zamykająca', orig: 'Conical Cover Screw', photo: 'tpc-cover', torque: HAND, src: ['prot', 6],
    notes: ['Protokół dwuetapowy.'],
    variants: [{ code: 'CNCC', p: N }, { code: 'CRCC', p: R }],
  },
  {
    id: 'tpc-healing', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca', orig: 'Regular / Wide / Extra Wide Healing Caps', photo: 'tpc-healing', torque: HAND, src: ['prot', 6],
    variants: [
      ...rows(N, ['d', 'gh', 'kind'], [['CNHA2', 3, 2, 'zwykła'], ['CNHA4', 3, 4, 'zwykła'], ['CNHA6', 3, 6, 'zwykła'], ['CNHA4W', 4.8, 4, 'szeroka']]),
      ...rows(R, ['d', 'gh', 'kind'], [['CRHA2', 3.8, 2, 'zwykła'], ['CRHA4', 3.8, 4, 'zwykła'], ['CRHA6', 3.8, 6, 'zwykła'], ['CRHA4W', 5.3, 4, 'szeroka'], ['CRHA6W', 5.3, 6, 'szeroka'], ['CRHA4EW', 5.8, 4, 'bardzo szeroka'], ['CRHA6EW', 5.8, 6, 'bardzo szeroka']]),
    ],
  },
  {
    id: 'tpc-smartshape', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca anatomiczna SmartShape', orig: 'SmartShape® Healer', photo: 'tpc-smartshape', torque: HAND, src: ['prot', 4],
    notes: ['Wysokość dziąsłowa podana dla strony policzkowo-językowej (B-L).', 'Na powierzchni: I = standard, T = wysoka; 1 kropka = Narrow, 2 kropki = Regular.', 'W zestawie niebieska śruba. M2, P1 i P2: s. 5.'],
    variants: [
      ...rows(N, ['kind', 'gh'], [
        ['CNSSHA1', 'A1: siekacz przyśrodkowy szczęki', 3.25], ['CNSSHA1T', 'A1: siekacz przyśrodkowy szczęki', 5.25],
        ['CNSSHA2', 'A2: siekacz boczny szczęki, siekacze żuchwy', 3.25], ['CNSSHA2T', 'A2: siekacz boczny szczęki, siekacze żuchwy', 5.25],
        ['CNSSHM1', 'M1: kieł szczęki', 3.5], ['CNSSHM1T', 'M1: kieł szczęki', 5.5],
        ['CNSSHM2', 'M2: przedtrzonowce, kieł żuchwy', 3.5], ['CNSSHM2T', 'M2: przedtrzonowce, kieł żuchwy', 5.5],
      ]),
      ...rows(R, ['kind', 'gh'], [
        ['CRSSHA1', 'A1: siekacz przyśrodkowy szczęki', 3.25], ['CRSSHA1T', 'A1: siekacz przyśrodkowy szczęki', 5.25],
        ['CRSSHA2', 'A2: siekacz boczny szczęki, siekacze żuchwy', 3.25], ['CRSSHA2T', 'A2: siekacz boczny szczęki, siekacze żuchwy', 5.25],
        ['CRSSHM1', 'M1: kieł szczęki', 3.5], ['CRSSHM1T', 'M1: kieł szczęki', 5.5],
        ['CRSSHM2', 'M2: przedtrzonowce, kieł żuchwy', 3.5], ['CRSSHM2T', 'M2: przedtrzonowce, kieł żuchwy', 5.5],
        ['CRSSHP1', 'P1: trzonowce szczęki', 3.5], ['CRSSHP1T', 'P1: trzonowce szczęki', 5],
        ['CRSSHP2', 'P2: trzonowce żuchwy', 3.5], ['CRSSHP2T', 'P2: trzonowce żuchwy', 5],
      ]),
    ],
  },
  {
    id: 'tpc-smartpeg', role: 'narzedzie', for: ['gojenie'],
    name: 'SmartPeg do pomiaru ISQ', orig: 'Osstell ISQ SmartPeg', photo: 'tpc-smartpeg', src: ['prot', 22],
    variants: [{ code: 'OSS-100557', p: N, kind: 'Type 65' }, { code: 'OSS-100541', p: R, kind: 'Type 58' }],
  },

  // ---------- tymczasowe ----------
  {
    id: 'tpc-peek', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy PEEK', orig: 'Conical PEEK Temporary Abutment', photo: 'tpc-peek', torque: T20, src: ['prot', 8],
    warn: 'Do 30 dni i bez obciążenia (poza zwarciem).',
    notes: ['Wersja antyrotacyjna może służyć jako scanbody, wtedy dokręcana ręcznie 10–15 Ncm.', 'Zawiera śrubę (CAS).'],
    variants: [
      ...rows(N, ['kind', 'gh'], [['CNPTA2', 'antyrotacyjny', 2], ['CNPTA3', 'antyrotacyjny', 3], ['CNPTA4', 'antyrotacyjny', 4], ['CNPTNA2', 'rotacyjny', 2], ['CNPTNA3', 'rotacyjny', 3], ['CNPTNA4', 'rotacyjny', 4]]),
      ...rows(R, ['kind', 'gh'], [['CRPTA2', 'antyrotacyjny', 2], ['CRPTA3', 'antyrotacyjny', 3], ['CRPTA4', 'antyrotacyjny', 4], ['CRPTNA2', 'rotacyjny', 2], ['CRPTNA3', 'rotacyjny', 3], ['CRPTNA4', 'rotacyjny', 4]]),
    ],
  },
  {
    id: 'tpc-titemp', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy tytanowy', orig: 'Conical Temporary Abutment', photo: 'tpc-titemp', torque: T20, src: ['prot', 9],
    notes: ['Można szlifować. Antyrotacyjny do korony, rotacyjny do mostu.', 'Zawiera śrubę (CAS).'],
    warn: 'Nie do implantów krótkich 7,5 mm (instrukcja chirurgiczna, s. 30).',
    variants: [
      ...rows(N, ['kind', 'gh'], [['CNTEA', 'antyrotacyjny', 1.5], ['CNTEA3', 'antyrotacyjny', 3], ['CNTEA4', 'antyrotacyjny', 4], ['CNTNA', 'rotacyjny', 1.5], ['CNTNA3', 'rotacyjny', 3], ['CNTNA4', 'rotacyjny', 4]]),
      ...rows(R, ['kind', 'gh'], [['CRTEA', 'antyrotacyjny', 1.5], ['CRTEA3', 'antyrotacyjny', 3], ['CRTEA4', 'antyrotacyjny', 4], ['CRTNA', 'rotacyjny', 1.5], ['CRTNA3', 'rotacyjny', 3], ['CRTNA4', 'rotacyjny', 4]]),
    ],
  },

  // ---------- laboratorium i narzędzia wspólne ----------
  {
    id: 'tpc-analog', role: 'lab', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Analog implantu', orig: 'Conical Implant Lab Analog', photo: 'tpc-analog', src: ['prot', 7],
    notes: ['Do modeli drukowanych i gipsowych.', 'Wkładanie do modelu: narzędzie CAIT (s. 24).'],
    variants: [
      ...rows(N, ['kind'], [['CNILA', '1 szt.'], ['CNILA25', '25 szt.']]),
      ...rows(R, ['kind'], [['CRILA', '1 szt.'], ['CRILA25', '25 szt.']]),
    ],
  },
  {
    id: 'tpc-cls', role: 'lab', for: ['przykrecana', 'cementowana', 'most'],
    name: 'Śruba laboratoryjna', orig: 'Conical Lab Screw for CAD/CAM', photo: 'tpc-cls', torque: HAND, src: ['prot', 12],
    notes: ['Częściowo brązowa. Do pracy na modelu.'],
    variants: [{ code: 'CLS', kind: '1 szt.' }, { code: 'CLS25', kind: '25 szt.' }],
  },
  {
    id: 'tpc-cba', role: 'lab', for: ['przykrecana', 'most'],
    name: 'Osłona kanału śruby przy klejeniu', orig: 'Conical Block-out Screw', photo: 'tpc-cba', src: ['prot', 24],
    notes: ['Chroni kanał przed cementem przy klejeniu korony do bazy Ti.'],
    variants: [{ code: 'CBA' }],
  },
  {
    id: 'tpc-hex', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa', 'gojenie'],
    name: 'Śrubokręt hex 1,25 mm', orig: '.050" (1.25mm) Hex Driver', photo: 'tpc-hex', src: ['prot', 23],
    variants: [
      { code: '135-251', kind: 'ręczny, krótki' }, { code: '135-351', kind: 'ręczny' }, { code: '135-451', kind: 'ręczny, długi' },
      { code: '134-350', kind: 'na kątnicę' }, { code: '134-450', kind: 'na kątnicę, długi' },
      { code: '300-350', kind: 'na klucz' }, { code: '300-351', kind: 'na klucz, długi' }, { code: '300-354', kind: 'na klucz, bardzo długi' },
    ],
  },
  {
    id: 'tpc-ballpoint', role: 'narzedzie', for: ['przykrecana', 'most'],
    name: 'Śrubokręt do kątowego kanału śruby', orig: 'Conical Ballpoint Driver', photo: 'tpc-ballpoint', src: ['prot', 24],
    notes: ['Tylko gdy kanał śruby jest kątowy.'],
    variants: [{ code: 'CBDHS', kind: 'na kątnicę, krótki' }, { code: 'CBDHL', kind: 'na kątnicę, długi' }, { code: 'CBDRS', kind: 'na klucz, krótki' }, { code: 'CBDRL', kind: 'na klucz, długi' }],
  },
  {
    id: 'tpc-disconnect', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Ściągacz łączników', orig: 'Disconnector for Abutments', photo: 'tpc-disconnect', src: ['prot', 24],
    notes: ['Do wyjęcia zaklinowanego łącznika stożkowego.'],
    variants: [{ code: 'CDTS', kind: 'krótki' }, { code: 'CDTL', kind: 'długi' }],
  },
]

const lens = (d: string, suffix = '', max = 18): Implant['lengths'] =>
  ([[9, '09'], [10.5, '10'], [12, '12'], [15, '15'], [18, '18']] as const).filter(([mm]) => mm <= max).map(([mm, c]) => [mm, `CTA${d}${c}${suffix}`])

const ANTERIOR = 'Producent: implanty o małej średnicy tylko do odcinka przedniego. Nie podaje, od jakiej średnicy to liczy (instrukcja chirurgiczna, s. 18).'
const SHORT: Pick<Implant, 'line' | 'notes' | 'drills'> = {
  line: 'Short',
  notes: ['Tylko gdy nie ma miejsca na dłuższy implant.', 'Wyłącznie obciążenie odroczone (instrukcja chirurgiczna, s. 26).'],
  drills: { note: 'Producent rysuje sekwencję dla Ø5,2. Pozostałe średnice wynikają z kolorów w zestawie. Pilot TDS32PD ma na s. 10 opis 2,2/3,2 mm, a na rysunku ze s. 26 podpis 2.0.', src: ['chir', 26] },
}

const implants: Implant[] = [
  { key: '33', d: 3.3, platform: N, photo: 'tpc-i33', lengths: lens('33'), warn: ANTERIOR },
  { key: '38n', d: 3.8, platform: N, photo: 'tpc-i38n', lengths: lens('38'), warn: ANTERIOR },
  { key: '38r', d: 3.8, platform: R, photo: 'tpc-i38r', lengths: lens('38', 'R') },
  { key: '42', d: 4.2, platform: R, photo: 'tpc-i42', lengths: lens('42') },
  { key: '46', d: 4.6, platform: R, photo: 'tpc-i46', lengths: lens('46') },
  { key: '52', d: 5.2, platform: R, photo: 'tpc-i52', lengths: lens('52', '', 15) },
  { key: '42s', d: 4.2, platform: R, photo: 'tpc-i42s', lengths: [[7.5, 'CTA4207']], ...SHORT },
  { key: '46s', d: 4.6, platform: R, photo: 'tpc-i46s', lengths: [[7.5, 'CTA4607']], ...SHORT },
  { key: '52s', d: 5.2, platform: R, photo: 'tpc-i52s', lengths: [[7.5, 'CTA5207']], ...SHORT },
]

// Kolor pierścienia wiertła = średnica implantu (s. 9–10 PDF): fioletowy 3,3; żółty 3,8; pomarańczowy 4,2; zielony 4,6; biały 5,2.
const PILOT: DrillStep = { name: 'Pilot 2,0', code: 'TSD2020PD', rpm: '1500–2000', note: 'Ustala głębokość i kierunek; potem pin równoległości.', photo: 'tpc-d-pilot' }
const soft = (mm: string, code: string): DrillStep => ({ name: `Kość miękka ${mm}`, code, rpm: '1000', photo: `tpc-d-${code}` })
const dense = (mm: string, code: string, rpm = '1000'): DrillStep => ({ name: `Kość gęsta ${mm}`, code, rpm, photo: `tpc-d-${code}` })
const DB: [string, string, string?][] = [['2,5', 'TSD2025DB', '1500–2000'], ['2,8', 'TSD2028DB'], ['3,2', 'TSD2032DB'], ['3,7', 'TSD2037DB'], ['4,1', 'TSD2041DB'], ['4,7', 'TSD2047DB']]
const conventional = (last: number): DrillStep[] => [PILOT, ...DB.slice(0, last + 1).map((a) => dense(...a))]
const reduced = (sb: DrillStep, i: number) => ({ miekka: [PILOT, sb], gesta: [PILOT, sb, dense(...DB[i])], pelny: conventional(i) })

const SPILOT: DrillStep = { name: 'Pilot krótki 2,2/3,2', code: 'TDS32PD', rpm: '1500–2000', note: 'Ustala głębokość i kierunek.', photo: 'tpc-d-TDS32PD' }
const short = (sb: string, sbCode: string, db: string, dbCode: string, cb: string, cbCode: string) => {
  const crest: DrillStep = { name: `Kość brzeżna ${cb}`, code: cbCode, rpm: '1000', optional: true, note: 'Gdy na szczycie wyrostka jest gęsta kość korowa. Zawsze po ostatnim wiertle.', photo: `tpc-d-${cbCode}` }
  const s: DrillStep = { name: `Krótkie, kość miękka ${sb}`, code: sbCode, rpm: '1000', photo: `tpc-d-${sbCode}` }
  const d: DrillStep = { name: `Krótkie, kość gęsta ${db}`, code: dbCode, rpm: '1000', photo: `tpc-d-${dbCode}` }
  return { miekka: [SPILOT, s, crest], gesta: [SPILOT, s, d, crest] }
}

export const tpc: System = {
  id: 'tpc',
  name: 'Tapered Pro Conical',
  maker: 'BioHorizons',
  photo: 'tpc-i42',
  docs: { prot: 'Katalog protetyczny TPC', chir: 'Instrukcja chirurgiczna TPC', pro: 'Katalog protetyczny BioHorizons 2026', loc: 'Instrukcja scanbody LOCATOR' },
  platforms: [
    { key: N, color: '#a7abb0', ink: '#14151a', hint: 'Szara śruba zamykająca, szare wnętrze' },
    { key: R, color: '#ffdf3d', ink: '#14151a', hint: 'Żółta śruba zamykająca, żółte wnętrze' },
  ],
  sizeNote: 'Ø3,8 jest w obu platformach. Kod na opakowaniu: CTA38xx to Narrow, CTA38xxR to Regular.',
  implants,
  parts,
  protocols: [
    { key: 'miekka', name: 'Kość miękka', hint: 'protokół skrócony' },
    { key: 'gesta', name: 'Kość gęsta', hint: 'protokół skrócony' },
    { key: 'pelny', name: 'Konwencjonalny', hint: 'stopniowo, wiertłami do kości gęstej' },
  ],
  drills: {
    33: { pelny: conventional(1) },
    '38n': reduced(soft('2,8', 'TSD2028SB'), 2),
    '38r': reduced(soft('2,8', 'TSD2028SB'), 2),
    42: reduced(soft('3,2', 'TSD2032SB'), 3),
    46: reduced(soft('3,7', 'TSD2037SB'), 4),
    52: reduced(soft('4,1', 'TSD2041SB'), 5),
    '42s': short('2,4/3,3', 'TDS33SB', '3,7', 'TDS37DB', '4,2', 'TDS42CB'),
    '46s': short('2,8/3,7', 'TDS37SB', '4,2', 'TDS42DB', '4,6', 'TDS46CB'),
    '52s': short('3,2/4,2', 'TDS42SB', '4,8', 'TDS48DB', '5,2', 'TDS52CB'),
  },
  drillNote: 'Producent rysuje sekwencję dla Ø4,2. Pozostałe średnice wynikają z jego reguły i kolorów wierteł. Dla Ø3,3 zestaw nie ma wiertła do kości miękkiej, więc jest tylko protokół konwencjonalny. Aby celowo zawęzić łoże w protokole konwencjonalnym, zatrzymaj się na wiertle o rozmiar mniejszym.',
  drillSrc: ['chir', 22],
  implantSrc: ['chir', 6],
  drillCodeSrc: ['chir', 9],
  insertion: [
    { label: 'Obroty wprowadzania', value: 'maks. 30 obr./min', note: 'albo ręcznie', src: ['chir', 24] },
    { label: 'Limit mechaniczny', value: '117 Ncm', note: 'Granica wytrzymałości połączenia, a nie zalecany moment kliniczny. Zalecanego momentu instrukcja nie podaje.', platform: N, src: ['chir', 24] },
    { label: 'Limit mechaniczny', value: '136 Ncm', note: 'Granica wytrzymałości połączenia, a nie zalecany moment kliniczny. Zalecanego momentu instrukcja nie podaje.', platform: R, src: ['chir', 24] },
    { label: 'Poziom osadzenia', value: 'granica kości w strefie Laser-Lok', note: 'Strefa ma 1,8 mm. Przy nierównym wyrostku granica kość–tkanka miękka ma wypaść w jej obrębie.', src: ['chir', 20] },
    { label: 'Klucz do implantu', value: 'oznaczony na czarno', note: 'CNIDH11 / CNIDH18 na kątnicę, CNIDR11 / CNIDR18 na klucz (kody: s. 12).', platform: N, src: ['chir', 24] },
    { label: 'Klucz do implantu', value: 'oznaczony na żółto', note: 'CRIDH11 / CRIDH18 na kątnicę, CRIDR11 / CRIDR18 na klucz (kody: s. 13).', platform: R, src: ['chir', 24] },
    { label: 'Ustawienie', value: 'rowek przedsionkowo', note: 'Kropka na kluczu pokazuje rowek; jeden z sześciu rowków ma patrzeć w stronę przedsionka.', src: ['chir', 25] },
  ],
  cautions: [
    { text: 'Duży opór przy wkręcaniu: cofnij implant i wprowadź ponownie. Jeśli nie użyto wiertła do kości gęstej, wykręć implant i popraw nim łoże.', src: ['chir', 25] },
    { text: 'Obciążenie natychmiastowe tylko bez kontaktu w zwarciu albo przy zblokowaniu kilku implantów. Implantów Short nie wolno obciążać natychmiast.', src: ['chir', 18] },
    { text: 'Stałe chłodzenie jałową solą. Wiertła wymieniaj po 12–20 łożach.', src: ['chir', 18] },
  ],
  verified: '2026-12-22',
}
