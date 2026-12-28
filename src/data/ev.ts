import { rows, type DrillStep, type Implant, type Part, type Source, type System, type Torque } from './types.ts'

// Źródła: „kat” = EV_Prosthetics_Catalog.pdf (32672075-USX-2109), „pod” = EV_Prosthetics_Manual.pdf (32671924-USX-2403),
// „chir” = PrimeTaper_Surgical_Manual_Catalog.pdf (32672215-USX-US-2109),
// „flo” = Atlantis_IO_FLO_instrukcja_PL.pdf (4219, 04.2024), „flos” = Atlantis_IO_FLO-S_instrukcja_PL.pdf (2663, 03.2020),
// „tab” = Atlantis_FLO-S_tabela_zgodnosci_2023.pdf (32670817-USX-2302).
// Numery stron to strony pliku PDF. Tabele i protokoły odczytane z obrazu stron, nie z samego tekstu.
const XS = 'XS'
const S = 'S'
const M = 'M'
const L = 'L'
const HEX = 'Hex Driver'
const MB = 'MultiBase Driver'
const pod = (page: number): Source => ['pod', page]
const t25 = (page: number, driver = HEX): Torque => ({ ncm: '25', driver, src: pod(page) })
const t15 = (page: number): Torque => ({ ncm: '15', driver: HEX, src: pod(page) })
const hand = (src: Source): Torque => ({ ncm: '5–10', hand: true, driver: HEX, src })

const IDX = 'indeksowany, 6 pozycji'
const NON = 'nieindeksowany'
const ROUND = 'okrągły'
const TRI = 'trójkątny'

const parts: Part[] = [
  // ---------- skan ----------
  {
    id: 'ev-ioflo', role: 'skan', for: ['przykrecana', 'cementowana', 'tymczasowa'],
    name: 'Scanbody na implant', orig: 'Atlantis IO FLO', photo: 'ev-ioflo', torque: { hand: true, driver: `${HEX}, lekka siła palców`, src: ['flo', 1] }, src: ['kat', 22],
    notes: ['Skan w ustach. Do łączników Atlantis i do TitaniumBase.', 'Producent nie podaje liczby Ncm. Gdy nie masz pewności, że dobrze siedzi, zrób zdjęcie RTG.', 'TitaniumBase projektuje się z biblioteki 3Shape lub exocad ze strony producenta.'],
    variants: [{ code: '35243', p: XS, kind: 'IO P-01' }, { code: '35244', p: S, kind: 'IO P-02' }, { code: '35245', p: M, kind: 'IO P-03' }, { code: '35246', p: L, kind: 'IO P-04' }],
  },
  {
    id: 'ev-ioflos', role: 'skan', for: ['most'],
    name: 'Scanbody do konstrukcji Atlantis', orig: 'Atlantis IO FLO-S', photo: 'ev-ioflos', torque: { hand: true, driver: 'lekka siła palców', src: ['flos', 1] }, src: ['kat', 22],
    warn: 'Tylko na implant. Na łącznik MultiBase jest osobny scanbody, A04S.',
    notes: ['W ustach tylko wersja z napisem IO. Bez napisu wyłącznie do skanu modelu.', 'Producent nie podaje liczby Ncm. Między scanbody a implantem nie może być szczeliny.', 'Na zdjęciu rozmiar S (A04L).'],
    variants: [{ code: '68020018', p: XS, kind: 'A04K' }, { code: '68020019', p: S, kind: 'A04L' }, { code: '68020020', p: M, kind: 'A04M' }, { code: '68020021', p: L, kind: 'A04N' }],
  },
  {
    id: 'ev-ioflos-mb', role: 'skan', for: ['most'],
    name: 'Scanbody Atlantis na MultiBase', orig: 'Atlantis IO FLO-S', photo: 'ev-ioflos-mb', torque: { hand: true, driver: 'lekka siła palców', src: ['flos', 1] }, src: ['tab', 2],
    warn: 'Tylko na łącznik MultiBase, nie na implant.',
    notes: ['Jeden dla wszystkich rozmiarów. Do skanu w ustach.', 'Producent nie podaje liczby Ncm. Między scanbody a łącznikiem nie może być szczeliny.', 'Kod oznacza zestaw. Dostępność zależy od kraju, zapytaj przedstawiciela.'],
    variants: [{ code: '68020034', kind: 'A04S' }],
  },

  // ---------- korona przykręcana i cementowana ----------
  {
    id: 'ev-tibase', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Baza tytanowa', orig: 'TitaniumBase EV', photo: 'ev-tibase', torque: t25(39), src: ['kat', 27],
    warn: 'Przykręcana tylko przy pojedynczym zębie.',
    notes: ['Antyrotacyjna, 6 pozycji. Zawiera śrubę łącznika.', 'Część nad dziąsłem ma zawsze 4 mm.', 'Praca tymczasowa na tej bazie: 15 Ncm (podręcznik, s. 6).', 'Nie piaskować i nie dotykać części stożkowej.'],
    variants: [
      ...rows(XS, ['d', 'gh'], [['68012081', 4, 1], ['68012082', 4, 2]]),
      ...rows(S, ['d', 'gh'], [['68012083', 4.1, 1], ['68012084', 4.1, 2]]),
      ...rows(M, ['d', 'gh'], [['68012088', 4.7, 1], ['68012089', 4.7, 2]]),
      ...rows(L, ['d', 'gh'], [['68012090', 5, 1], ['68012091', 5, 2]]),
    ],
  },
  {
    id: 'ev-tidesign', role: 'lacznik', for: ['cementowana'],
    name: 'Łącznik anatomiczny', orig: 'TiDesign EV', photo: 'ev-tidesign', torque: t25(21), src: ['kat', 24],
    notes: ['Zawiera śrubę łącznika. 6 pozycji.', 'Trójkątny głównie do siekaczy i kłów.', 'Wysokość dziąsłowa to wymiar A z katalogu, czyli najniższy punkt brzegu. Najwyższy jest o 1 mm wyżej.', 'Kody M i L: s. 25.'],
    variants: [
      ...rows(XS, ['angle', 'gh', 'd', 'kind'], [
        ['68012001', 0, 1.5, 4, ROUND], ['68012002', 0, 2.5, 4, ROUND], ['68012003', 0, 3.5, 4, ROUND], ['68012004', 0, 4.5, 4, ROUND],
        ['68012005', 15, 1.5, 4, ROUND], ['68012006', 15, 2.5, 4, ROUND], ['68012007', 15, 3.5, 4, ROUND], ['68012008', 15, 4.5, 4, ROUND],
      ]),
      ...rows(S, ['angle', 'gh', 'd', 'kind'], [
        ['68012009', 0, 1.5, 4.5, ROUND], ['68012010', 0, 2.5, 4.5, ROUND], ['68012011', 0, 3.5, 4.5, ROUND], ['68012012', 0, 4.5, 4.5, ROUND],
        ['68012017', 15, 1.5, 4.5, ROUND], ['68012018', 15, 2.5, 4.5, ROUND], ['68012019', 15, 3.5, 4.5, ROUND], ['68012020', 15, 4.5, 4.5, ROUND],
        ['68012025', 0, 1.5, 5.5, TRI],
      ]),
      ...rows(M, ['angle', 'gh', 'd', 'kind'], [
        ['68012042', 0, 1.5, 5.5, ROUND], ['68012043', 0, 2.5, 5.5, ROUND], ['68012044', 0, 3.5, 5.5, ROUND], ['68012045', 0, 4.5, 5.5, ROUND],
        ['68012046', 15, 1.5, 5.5, ROUND], ['68012047', 15, 2.5, 5.5, ROUND], ['68012048', 15, 3.5, 5.5, ROUND], ['68012049', 15, 4.5, 5.5, ROUND],
        ['68012050', 0, 1.5, 5.5, TRI], ['68012051', 0, 1.5, 7, TRI],
      ]),
      ...rows(L, ['angle', 'gh', 'd', 'kind'], [
        ['68012052', 0, 1.5, 7, ROUND], ['68012053', 0, 2.5, 7, ROUND], ['68012054', 0, 3.5, 7, ROUND], ['68012055', 0, 4.5, 7, ROUND],
        ['68012056', 15, 1.5, 5.5, ROUND], ['68012057', 15, 2.5, 5.5, ROUND], ['68012058', 15, 3.5, 5.5, ROUND], ['68012059', 15, 4.5, 5.5, ROUND],
        ['68012060', 0, 1.5, 5.5, TRI], ['68012061', 0, 1.5, 7, TRI],
      ]),
    ],
  },
  {
    id: 'ev-cast', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Łącznik do odlewu', orig: 'CastDesign EV', photo: 'ev-cast', torque: t25(24), src: ['kat', 26],
    warn: 'Przykręcany tylko przy pojedynczym zębie.',
    notes: ['Baza złoto-platynowa z plastikowym cylindrem. Zawiera śrubę łącznika.', 'Przy dużych siłach zgryzu producent zaleca łącznik tytanowy.'],
    variants: [...rows(S, ['d', 'gh'], [['68012077', 4.1, 1]]), ...rows(M, ['d', 'gh'], [['68012078', 4.1, 1]]), ...rows(L, ['d', 'gh'], [['68012079', 5.1, 1]])],
  },
  {
    id: 'ev-screw', role: 'sruba', for: ['przykrecana', 'cementowana'],
    name: 'Śruba łącznika', orig: 'Abutment Screw EV', photo: 'ev-screw', torque: t25(6), src: ['kat', 19],
    notes: ['W zestawie z każdym łącznikiem dwuczęściowym. Tu kody śruby zapasowej.', 'Z łącznikiem tymczasowym 15 Ncm.'],
    variants: [{ code: '68012166', p: XS, kind: 'M1.4, zielona' }, { code: '68012167', p: S, kind: 'M1.6, fioletowa' }, { code: '68012168', p: M, kind: 'M1.8, żółta' }, { code: '68012169', p: L, kind: 'M2.0, niebieska' }],
  },

  // ---------- most / All-on-X ----------
  {
    id: 'ev-mb-straight', role: 'lacznik', for: ['most'],
    name: 'MultiBase prosty', orig: 'MultiBase Abutment EV', photo: 'ev-mb-straight', torque: t25(28, MB), src: ['kat', 28],
    notes: ['Jednoczęściowy, z plastikowym uchwytem (8 rowków). Tylko prace wielopunktowe.', 'Stożek 21° pozwala na rozbieżność do 42° między łącznikami.', 'Kody M: s. 29, L: s. 30.'],
    variants: [
      ...rows(XS, ['angle', 'gh'], [['68012171', 0, 1.5], ['68012172', 0, 2.5], ['68012173', 0, 3.5]]),
      ...rows(S, ['angle', 'gh'], [['68012174', 0, 1.5], ['68012175', 0, 2.5], ['68012176', 0, 3.5], ['68012177', 0, 4.5]]),
      ...rows(M, ['angle', 'gh'], [['68012194', 0, 1.5], ['68012195', 0, 2.5], ['68012196', 0, 3.5], ['68012197', 0, 4.5]]),
      ...rows(L, ['angle', 'gh'], [['68012210', 0, 1.5], ['68012211', 0, 2.5], ['68012212', 0, 3.5], ['68012213', 0, 4.5]]),
    ],
  },
  {
    id: 'ev-mb-angled', role: 'lacznik', for: ['most'],
    name: 'MultiBase kątowy 17° i 30°', orig: 'MultiBase Abutment EV 17° / 30°', photo: 'ev-mb-angled',
    torque: t25(29, 'śruba: Hex Driver, głowa: MultiBase Driver'), src: ['kat', 28],
    warn: 'Dwa dokręcenia po 25 Ncm: najpierw śruba łącznika, potem głowa.',
    notes: ['Wysokość dziąsłowa to wymiar A z katalogu, czyli niższa strona.', 'Uchwyt: 4 rowki to 17°, 6 rowków to 30°.', 'Kody M: s. 29, L: s. 30.'],
    variants: [
      ...rows(S, ['angle', 'gh', 'kind'], [
        ['68012178', 17, 1.5, IDX], ['68012179', 17, 2.5, IDX], ['68012180', 17, 3.5, IDX], ['68012181', 17, 4.5, IDX],
        ['68012182', 17, 1.5, NON], ['68012183', 17, 2.5, NON], ['68012184', 17, 3.5, NON], ['68012185', 17, 4.5, NON],
        ['68012186', 30, 1.5, IDX], ['68012187', 30, 2.5, IDX], ['68012190', 30, 1.5, NON], ['68012191', 30, 2.5, NON],
      ]),
      ...rows(M, ['angle', 'gh', 'kind'], [
        ['68012198', 17, 1.5, IDX], ['68012199', 17, 2.5, IDX], ['68012200', 17, 3.5, IDX], ['68012201', 17, 4.5, IDX],
        ['68012202', 17, 1.5, NON], ['68012203', 17, 2.5, NON], ['68012204', 17, 3.5, NON], ['68012205', 17, 4.5, NON],
        ['68012206', 30, 1.5, IDX], ['68012207', 30, 2.5, IDX], ['68012208', 30, 1.5, NON], ['68012209', 30, 2.5, NON],
      ]),
      ...rows(L, ['angle', 'gh', 'kind'], [
        ['68012214', 17, 1.5, IDX], ['68012215', 17, 2.5, IDX], ['68012216', 17, 3.5, IDX], ['68012217', 17, 4.5, IDX],
        ['68012218', 17, 1.5, NON], ['68012219', 17, 2.5, NON], ['68012220', 17, 3.5, NON], ['68012352', 17, 4.5, NON],
        ['68012221', 30, 1.5, IDX], ['68012222', 30, 2.5, IDX], ['68012223', 30, 1.5, NON], ['68012224', 30, 2.5, NON],
      ]),
    ],
  },
  {
    id: 'ev-mb-heal', role: 'gojenie', for: ['most'],
    name: 'Czapeczka gojąca na MultiBase', orig: 'MultiBase Heal Cap', photo: 'ev-mb-heal', torque: hand(pod(28)), src: ['kat', 31],
    notes: ['Ø5,4 mm, wysokość 4 mm. Jednorazowa.'],
    variants: [{ code: '68012230' }],
  },
  {
    id: 'ev-mb-screw', role: 'sruba', for: ['most'],
    name: 'Śruba mostu', orig: 'MultiBase Bridge Screw', photo: 'ev-mb-screw', torque: t15(36), src: ['kat', 33],
    notes: ['Jasnoniebieska, M1.4. Jednorazowa.', 'Zamawiana osobno, w zestawie z cylindrem jej nie ma.'],
    variants: [{ code: '68012233' }],
  },
  {
    id: 'ev-mb-temp', role: 'cylinder', for: ['most'],
    name: 'Cylinder tymczasowy', orig: 'MultiBase Temporary Cylinder', photo: 'ev-mb-temp', torque: t15(34), src: ['kat', 32],
    notes: ['Tytanowy, Ø5, wysokość 12 mm. Prace tymczasowe, także długoczasowe.', 'Śrubę mostu zamów osobno.'],
    variants: [{ code: '68012239' }],
  },
  {
    id: 'ev-mb-burnout', role: 'cylinder', for: ['most'],
    name: 'Cylindry do odlewu', orig: 'MultiBase Burnout / Semi-Burnout Cylinder', photo: 'ev-mb-burnout', torque: t15(36), src: ['kat', 32],
    notes: ['Śrubę mostu zamów osobno.'],
    variants: [{ code: '68012240', kind: 'cały wypalany, 10 mm' }, { code: '68012243', kind: 'baza złoto-platynowa, 14 mm' }],
  },
  {
    id: 'ev-mb-head', role: 'lacznik', for: ['most'],
    name: 'Głowa MultiBase, zapasowa', orig: 'MultiBase Abutment Head with holder', photo: 'ev-mb-head', torque: t25(29, MB), src: ['kat', 31],
    notes: ['Część zamienna do wersji prostej, 17° i 30°. Jednorazowa.'],
    variants: [{ code: '68012229' }],
  },
  {
    id: 'ev-mb-analog', role: 'lab', for: ['most'],
    name: 'Analog MultiBase', orig: 'MultiBase Analog', photo: 'ev-mb-analog', src: ['kat', 33],
    notes: ['Według podręcznika (s. 32) tylko do modeli tradycyjnych, nie drukowanych.'],
    variants: [{ code: '68012238' }],
  },
  {
    id: 'ev-mb-lab', role: 'lab', for: ['most'],
    name: 'Śruba i piny laboratoryjne', orig: 'MultiBase Lab Bridge Screw / Lab Abutment Pin', photo: 'ev-mb-lab', src: ['kat', 33],
    notes: ['Tylko do pracy na modelu. W ustach zawsze nowa śruba mostu.'],
    variants: [{ code: '68012237', kind: 'śruba laboratoryjna, 4 szt.' }, { code: '68012234', kind: 'pin 14 mm' }, { code: '68012235', kind: 'pin 18 mm' }, { code: '68012236', kind: 'pin 22 mm' }],
  },
  {
    id: 'ev-mb-sleeve', role: 'narzedzie', for: ['most'],
    name: 'Osłona silikonowa', orig: 'Protection sleeve', photo: 'ev-mb-sleeve', src: ['kat', 32],
    notes: ['Chroni dziąsło przed akrylem. Jednorazowa.'],
    variants: [{ code: '68012241' }],
  },
  {
    id: 'ev-mb-driver', role: 'narzedzie', for: ['most'],
    name: 'Śrubokręt MultiBase', orig: 'MultiBase Driver', photo: 'ev-mb-driver', src: ['kat', 38],
    notes: ['Do MultiBase prostego i do głowy kątowego.'],
    variants: [{ code: '68012244', kind: '19 mm' }],
  },

  // ---------- proteza na zaczepach ----------
  {
    id: 'ev-rtx', role: 'lacznik', for: ['proteza'],
    name: 'LOCATOR R-Tx', orig: 'LOCATOR R-Tx® Abutment EV', photo: 'ev-rtx', torque: t25(6), src: ['kat', 34],
    warn: '25 Ncm wynika z ogólnej zasady dla łączników ostatecznych. Osobnego momentu dla LOCATOR R-Tx materiały Dentsply nie podają i odsyłają do instrukcji Zest.',
    notes: ['Rozbieżność implantów do 60°.', 'W zestawie: obudowa, krążek i po jednej wkładce szarej, niebieskiej, różowej i przezroczystej.', 'Hex 1,25 mm (podręcznik, s. 47).'],
    variants: [
      ...rows(S, ['gh'], [['68012414', 1], ['68012415', 2], ['68012416', 3], ['68012417', 4], ['68012418', 5], ['68012419', 6]]),
      ...rows(M, ['gh'], [['68012420', 1], ['68012421', 2], ['68012422', 3], ['68012423', 4], ['68012424', 5], ['68012425', 6]]),
      ...rows(L, ['gh'], [['68012426', 1], ['68012427', 2], ['68012428', 3], ['68012429', 4], ['68012430', 5], ['68012431', 6]]),
    ],
  },
  {
    id: 'ev-rtx-inserts', role: 'retencja', for: ['proteza'],
    name: 'Wkładki retencyjne', orig: 'LOCATOR R-Tx® Retention Insert', photo: 'ev-rtx-inserts', src: ['kat', 35],
    notes: ['Pakowane po 4.', 'Zakres standardowy: rozbieżność łącznie do 60°. Ograniczony: do 10°, ciaśniejsze osadzenie.'],
    variants: [
      { code: '68012432', kind: 'szara, bez retencji, standard' }, { code: '68012433', kind: 'niebieska, słaba, standard' }, { code: '68012434', kind: 'różowa, średnia, standard' }, { code: '68012435', kind: 'przezroczysta, mocna, standard' },
      { code: '68012436', kind: 'turkusowa, słaba, do 10°' }, { code: '68012437', kind: 'magenta, średnia, do 10°' }, { code: '68012438', kind: 'złota, mocna, do 10°' },
    ],
  },
  {
    id: 'ev-rtx-housing', role: 'retencja', for: ['proteza'],
    name: 'Obudowy', orig: 'LOCATOR R-Tx® Denture Attachment Processing Assembly', photo: 'ev-rtx-housing', src: ['kat', 35],
    variants: [{ code: '68012442', kind: 'obudowa z wkładką roboczą, 4 szt.' }, { code: '68012439', kind: 'zestaw z wkładkami do 10°, po 2 szt.' }],
  },
  {
    id: 'ev-rtx-lab', role: 'lab', for: ['proteza'],
    name: 'Analog i akcesoria do osadzania', orig: 'LOCATOR R-Tx® Abutment Analog, Spacers, Processing Insert', photo: 'ev-rtx-lab', src: ['kat', 36],
    variants: [{ code: '68012443', kind: 'analog Ø4, 4 szt.' }, { code: '68012441', kind: 'krążek ochronny, 20 szt.' }, { code: '68012440', kind: 'wkładka robocza, 4 szt.' }, { code: '68012445', kind: 'dystans do pracy pośredniej, 4 szt.' }],
  },
  {
    id: 'ev-rtx-tool', role: 'narzedzie', for: ['proteza'],
    name: 'Narzędzie do wkładek', orig: 'LOCATOR R-Tx® Retention Insert Tool', photo: 'ev-rtx-tool', src: ['kat', 37],
    variants: [{ code: '68012446' }],
  },

  // ---------- gojenie ----------
  {
    id: 'ev-cover', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba zamykająca', orig: 'Cover Screw EV', photo: 'ev-cover', torque: hand(['chir', 21]), src: ['kat', 16],
    notes: ['Protokół dwuetapowy.'],
    variants: [{ code: '68010001', p: XS }, { code: '68010002', p: S }, { code: '68010005', p: M }, { code: '68010006', p: L }],
  },
  {
    id: 'ev-healdesign', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca anatomiczna', orig: 'HealDesign EV', photo: 'ev-healdesign', torque: hand(['chir', 20]), src: ['kat', 16],
    notes: ['Okrągła do każdej pozycji, trójkątna do siekaczy i kłów.', 'Trójkątna jest dwuczęściowa i indeksowana.', 'Kody M i L: s. 17.'],
    variants: [
      ...rows(XS, ['d', 'gh', 'kind'], [['68013001', 3.5, 2.5, ROUND], ['68013002', 3.5, 3.5, ROUND], ['68013003', 3.5, 4.5, ROUND], ['68013004', 3.5, 6.5, ROUND]]),
      ...rows(S, ['d', 'gh', 'kind'], [
        ['68013005', 4, 2.5, ROUND], ['68013006', 4, 3.5, ROUND], ['68013007', 4, 4.5, ROUND], ['68013008', 4, 6.5, ROUND],
        ['68013009', 5, 2.5, ROUND], ['68013010', 5, 3.5, ROUND], ['68013011', 5, 4.5, ROUND], ['68013012', 5, 6.5, ROUND],
        ['68013013', 6, 3.5, ROUND], ['68013014', 6, 4.5, ROUND], ['68013039', 5, 3.5, TRI],
      ]),
      ...rows(M, ['d', 'gh', 'kind'], [
        ['68013015', 5, 2.5, ROUND], ['68013016', 5, 3.5, ROUND], ['68013017', 5, 4.5, ROUND], ['68013018', 5, 6.5, ROUND],
        ['68013019', 6.5, 2.5, ROUND], ['68013020', 6.5, 3.5, ROUND], ['68013021', 6.5, 4.5, ROUND], ['68013022', 6.5, 6.5, ROUND],
        ['68013040', 5, 3.5, TRI], ['68013041', 6.5, 3.5, TRI],
      ]),
      ...rows(L, ['d', 'gh', 'kind'], [
        ['68013023', 5, 2.5, ROUND], ['68013024', 5, 3.5, ROUND], ['68013025', 5, 4.5, ROUND], ['68013026', 5, 6.5, ROUND],
        ['68013027', 6.5, 2.5, ROUND], ['68013028', 6.5, 3.5, ROUND], ['68013029', 6.5, 4.5, ROUND], ['68013030', 6.5, 6.5, ROUND],
        ['68013031', 7.5, 3.5, ROUND], ['68013032', 7.5, 4.5, ROUND], ['68013042', 5, 3.5, TRI], ['68013043', 6.5, 3.5, TRI],
      ]),
    ],
  },
  {
    id: 'ev-healing', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca prosta', orig: 'Healing Abutment EV', photo: 'ev-healing', torque: hand(['chir', 20]), src: ['kat', 18],
    notes: ['Czarne paski pokazują wysokość.'],
    variants: [
      ...rows(XS, ['d', 'gh'], [['68013044', 4, 2], ['68013045', 4, 3], ['68013046', 4, 4], ['68013047', 4, 6]]),
      ...rows(S, ['d', 'gh'], [['68013048', 4, 2], ['68013049', 4, 3], ['68013050', 4, 4], ['68013051', 4, 6]]),
      ...rows(M, ['d', 'gh'], [['68013052', 4, 2], ['68013053', 4, 3], ['68013054', 4, 4], ['68013055', 4, 6]]),
      ...rows(L, ['d', 'gh'], [['68013056', 4.3, 2], ['68013057', 4.3, 3], ['68013058', 4.3, 4], ['68013059', 4.3, 6]]),
    ],
  },

  // ---------- tymczasowe ----------
  {
    id: 'ev-temp', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy tytanowy', orig: 'TempAbutment EV', photo: 'ev-temp', torque: t15(26), src: ['kat', 19],
    warn: 'Przykręcany tylko przy pojedynczym zębie.',
    notes: ['Technika dobudowy, także prace długoczasowe.', 'Zawiera śrubę łącznika.'],
    variants: [...rows(XS, ['d', 'gh'], [['68013064', 3.3, 1]]), ...rows(S, ['d', 'gh'], [['68013066', 4, 1]]), ...rows(M, ['d', 'gh'], [['68013070', 4.5, 1]]), ...rows(L, ['d', 'gh'], [['68013072', 5, 1]])],
  },
  {
    id: 'ev-tempdesign', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy PEEK', orig: 'TempDesign™ EV', photo: 'ev-tempdesign', torque: t15(27), src: ['chir', 26],
    warn: 'Do 180 dni. Przykręcany tylko przy pojedynczym zębie.',
    notes: ['Technika redukcji: szlifowanie przy fotelu lub w laboratorium.', 'Zawiera śrubę łącznika.'],
    variants: [...rows(S, ['d', 'gh'], [['25504', 7, 5]]), ...rows(M, ['d', 'gh'], [['25505', 9, 5]]), ...rows(L, ['d', 'gh'], [['25506', 10, 5]])],
  },

  // ---------- laboratorium i narzędzia wspólne ----------
  {
    id: 'ev-analog', role: 'lab', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Analog implantu', orig: 'Implant Analog EV', photo: 'ev-analog', src: ['kat', 23],
    notes: ['Jednorazowy.'],
    variants: [{ code: '68014034', p: XS }, { code: '68014035', p: S }, { code: '68014036', p: M }, { code: '68014037', p: L }],
  },
  {
    id: 'ev-labscrew', role: 'lab', for: ['przykrecana', 'cementowana', 'tymczasowa'],
    name: 'Śruba laboratoryjna', orig: 'Lab Abutment Screw EV', photo: 'ev-labscrew', src: ['kat', 23],
    notes: ['Tylko do pracy na analogu. Pakowana po 4.'],
    variants: [{ code: '68014029', p: XS }, { code: '68014030', p: S }, { code: '68014031', p: M }, { code: '68014032', p: L }],
  },
  {
    id: 'ev-hex', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa', 'gojenie'],
    name: 'Śrubokręt Hex', orig: 'Hex Driver Manual / Hex Driver', photo: 'ev-hex', src: ['kat', 38],
    variants: [
      { code: '25771', kind: 'ręczny 20 mm' }, { code: '25772', kind: 'ręczny 31 mm' },
      { code: '68015207', kind: 'maszynowy 20 mm' }, { code: '68015205', kind: 'maszynowy 24 mm' }, { code: '68015206', kind: 'maszynowy 35 mm' },
    ],
  },
  {
    id: 'ev-angled-driver', role: 'narzedzie', for: ['przykrecana', 'most'],
    name: 'Śrubokręt do kątowego kanału śruby', orig: 'Atlantis Angulated Screw Access Screwdriver', photo: 'ev-angled-driver', src: ['kat', 38],
    notes: ['Tylko do prac Atlantis z kątowym kanałem śruby, do 30°.'],
    variants: [{ code: '36030', kind: '18 mm' }, { code: '36031', kind: '24 mm' }, { code: '36032', kind: '32 mm' }],
  },
  {
    id: 'ev-wrench', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa'],
    name: 'Klucz dynamometryczny', orig: 'Torque Wrench EV', photo: 'ev-wrench', src: ['kat', 39],
    notes: ['Do łączników i śrub: klucz, uchwyt protetyczny i maszynowy Hex Driver albo MultiBase Driver.'],
    variants: [{ code: '25774', kind: 'klucz' }, { code: '25776', kind: 'uchwyt protetyczny' }, { code: '25777', kind: 'uchwyt protetyczny niski' }, { code: '25775', kind: 'uchwyt chirurgiczny' }],
  },
]

const implants: Implant[] = [
  {
    key: '30', d: 3, platform: XS, lengths: [],
    warn: 'Wskazanie według FDA (K220841): tylko siekacze boczne szczęki i siekacze żuchwy. Sprawdź też dostępność: katalog z 2021 r. oznacza części XS jako jeszcze niedostępne dla PrimeTaper EV, a podręcznik z 2024 r. już podaje ten rozmiar.',
  },
  { key: '36', d: 3.6, platform: S, photo: 'ev-i36', lengths: [[8, '68011090'], [9, '68011091'], [11, '68011092'], [13, '68011093'], [15, '68011094'], [17, '68011095']] },
  { key: '42', d: 4.2, platform: M, photo: 'ev-i42', lengths: [[6.5, '68011096'], [8, '68011097'], [9, '68011098'], [11, '68011099'], [13, '68011100'], [15, '68011101'], [17, '68011102']] },
  { key: '48', d: 4.8, platform: L, photo: 'ev-i48', lengths: [[6.5, '68011103'], [8, '68011104'], [9, '68011105'], [11, '68011106'], [13, '68011107'], [15, '68011108'], [17, '68011109']] },
  {
    key: '54', d: 5.4, platform: L, photo: 'ev-i54', lengths: [[6.5, '68011110'], [8, '68011111'], [9, '68011112'], [11, '68011113'], [13, '68011114'], [15, '68011115']],
    warn: 'PrimeTaper EV Ø5,4 ma platformę L (niebieską). Astra Tech EV Ø5,4 ma XL (brązową) i te części do niego nie pasują.',
  },
]

const RPM = 'maks. 1500'
const START: DrillStep = { name: 'Punkt startowy: Guide Drill lub Precision Drill', code: '68015133', alt: '68015134', rpm: RPM, note: 'Precision Drill (drugi kod) jest jednorazowe i bardzo ostre: nie dotykaj go ręką.', photo: 'ev-d-start' }
// numer wiertła → średnica, kod krótkiego (6,5–13 mm), kod długiego (6,5–17 mm)
const DRILLS: Record<number, [mm: string, short: string, long?: string]> = {
  1: ['1,9', '68015324', '68015331'], 2: ['2,35', '68015325', '68015332'], 3: ['2,95', '68015326', '68015333'], 4: ['3,55', '68015327', '68015334'],
  5: ['4,15', '68015328', '68015335'], 6: ['4,75', '68015329', '68015336'], 7: ['5,35', '68015330'],
}
const drill = (n: number): DrillStep => {
  const [mm, code, alt] = DRILLS[n]
  return { name: `Wiertło ${n}, Ø${mm}`, code, alt, rpm: RPM, note: n === 1 || n === 3 ? 'Potem wskaźnik kierunku.' : undefined, photo: `ev-d-${n}` }
}
const cortical = (n: number): DrillStep => {
  const [mm, code, alt] = DRILLS[n]
  return { name: `Tylko kość korowa: wiertło ${n}, Ø${mm}`, code, alt, rpm: RPM, note: 'Obowiązkowo, ale nie na głębokość implantu: przez całą grubość blaszki korowej. Znacznik 2 mm daje miejsce na mikrogwint.', photo: `ev-d-${n}` }
}
const tap = (mm: string, code: string): DrillStep => ({ name: `Gwintownik Ø${mm}`, code, rpm: 'maks. 25', optional: true, note: 'Przez kość korową, znacznik 6,5 mm. Wykręcaj w lewo.', photo: `ev-d-tap${mm.replace(',', '')}` })
const site = (standard: number[], soft: number[], last: number, tapStep: DrillStep) => {
  const base = [START, ...standard.map(drill), cortical(last)]
  return { zalecany: base, 'bardzo-miekka': [START, ...soft.map(drill), cortical(last)], 'bardzo-gesta': [...base, tapStep] }
}

export const ev: System = {
  id: 'ev',
  name: 'PrimeTaper EV',
  maker: 'Dentsply Sirona',
  photo: 'ev-i42',
  docs: { kat: 'Katalog protetyczny EV', pod: 'Podręcznik protetyczny EV', chir: 'Instrukcja chirurgiczna PrimeTaper', flo: 'Instrukcja Atlantis IO FLO', flos: 'Instrukcja Atlantis IO FLO-S', tab: 'Tabela zgodności Atlantis FLO-S' },
  platforms: [
    { key: XS, color: '#1fa58f', ink: '#14151a', hint: 'Kolor zielony' },
    { key: S, color: '#c77dbd', ink: '#14151a', hint: 'Kolor fioletowy' },
    { key: M, color: '#f0b310', ink: '#14151a', hint: 'Kolor żółty' },
    { key: L, color: '#5a9ad6', ink: '#14151a', hint: 'Kolor niebieski' },
  ],
  sizeNote: 'Ø5,4 to w PrimeTaper EV platforma L, a w Astra Tech EV XL. Ø3,0 jest tylko w protetyce, bo instrukcja chirurgiczna z 2021 r. go nie obejmuje.',
  implants,
  parts,
  gaps: [{ platform: XS, restoration: 'proteza', text: 'LOCATOR R-Tx nie ma wersji XS. Katalog podaje ten zaczep tylko dla platform S, M i L (s. 34).' }],
  protocols: [
    { key: 'zalecany', name: 'Miękka, średnia, gęsta', hint: 'protokół zalecany' },
    { key: 'bardzo-miekka', name: 'Bardzo miękka', hint: 'czasem też zębodół po ekstrakcji' },
    { key: 'bardzo-gesta', name: 'Bardzo gęsta', hint: 'jak zalecany, z gwintownikiem' },
  ],
  drills: {
    36: site([1, 3], [1, 2], 4, tap('3,6', '68015348')),
    42: site([1, 3, 4], [1, 3], 5, tap('4,2', '68015349')),
    48: site([1, 3, 5], [1, 3, 4], 6, tap('4,8', '68015350')),
    54: site([1, 3, 5, 6], [1, 3, 5], 7, tap('5,4', '68015351')),
  },
  drillNote: 'Pierwszy kod to wiertło krótkie (implanty do 13 mm), drugi to długie (do 17 mm). Protokoły dla kości bardzo miękkiej i bardzo gęstej: s. 15. Wiertła pośrednie 2½–6½ służą do lekkiego poszerzenia lub zwężenia łoża (s. 44), a na koniec i tak opracowuje się kość korową.',
  drillSrc: ['chir', 14],
  implantSrc: ['chir', 23],
  drillCodeSrc: ['chir', 43],
  insertion: [
    { label: 'Moment wprowadzania', value: 'maks. 45 Ncm', note: 'Jeśli implant nie jest osadzony przed 45 Ncm, wykręć go i poszerz łoże.', src: ['chir', 19] },
    { label: 'Obroty wprowadzania', value: '25 obr./min', note: 'z obfitym chłodzeniem, bez dociskania', src: ['chir', 19] },
    { label: 'Poziom osadzenia', value: 'na poziomie kości brzeżnej lub lekko poniżej', src: ['chir', 19] },
    { label: 'Klucz do implantu', value: 'S, fioletowy', note: 'Implant Driver EV: krótki 68015188, długi 68015189.', platform: S, src: ['chir', 45] },
    { label: 'Klucz do implantu', value: 'M, żółty', note: 'Implant Driver EV: krótki 68015190, długi 68015191.', platform: M, src: ['chir', 45] },
    { label: 'Klucz do implantu', value: 'L, niebieski', note: 'Implant Driver EV: krótki 68015192, długi 68015193.', platform: L, src: ['chir', 45] },
    { label: 'Ustawienie', value: 'kropka klucza w stronę policzka', note: 'Wtedy gotowe łączniki ustawiają się prawidłowo.', src: ['chir', 19] },
  ],
  cautions: [
    { text: 'Bez obciążenia natychmiastowego i wczesnego przy pojedynczym zębie na implancie krótszym niż 8 mm oraz w kości typu IV, gdy trudno o stabilność.', src: ['chir', 7] },
    { text: 'Wiertło sięga do 1 mm głębiej niż znacznik.', src: ['chir', 8] },
    { text: 'Wybieraj najszerszy implant, jaki się mieści, zwłaszcza w odcinku bocznym.', src: ['chir', 7] },
    { text: 'Wiertła wymieniaj po około 10 zabiegach, a tępe od razu.', src: ['chir', 9] },
  ],
  verified: '2026-12-22',
}
