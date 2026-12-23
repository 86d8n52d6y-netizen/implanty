import { type DrillStep, type Implant, type Part, type Source, type System, type Torque, type Variant } from './types.ts'

// Źródła: „kat” = Neodent_katalog_UE_2022.pdf (Neodent Product Catalogue 2022, Issue 02, straumann.com),
// „pod” = Neodent_GM_Prosthetics_Manual.pdf (2024), „chir” = Neodent_GM_Surgical_Manual.pdf (2025),
// „tin” = Neodent_ulotka_TiN_2025.pdf (101944_en_B00, 30.06.2025, straumann.com),
// „usa” = Neodent_katalog_USA_2026.pdf (CALIT.2040, straumann.com); poza skanem zaczepów służył tylko do porównania kodów.
// Podręczniki z dysku nie mają kodów części, dlatego kody są z katalogu i ulotki, a momenty z podręczników.
const GM = 'GM'
const NEO = 'śrubokręt Neo'
const HEX = 'śrubokręt sześciokątny (Hexagonal)'
const AS = 'śrubokręt Angled Solution'
const kat = (page: number): Source => ['kat', page]
const pod = (page: number): Source => ['pod', page]
const t20 = (page: number, driver = NEO): Torque => ({ ncm: '20', driver, src: pod(page) })
const t10 = (src: Source): Torque => ({ ncm: '10', driver: NEO, src })
const hand10: Torque = { ncm: 'maks. 10', hand: true, driver: 'ręczny śrubokręt Neo' }
const byHand = (page: number): Torque => ({ hand: true, driver: 'śrubokręt Neo z uchwytem ręcznym', src: kat(page) })
const PUSH: Torque = { driver: 'nakładany na łącznik' }

const GH = [0.8, 1.5, 2.5, 3.5, 4.5, 5.5]
/** Wiersz tabeli z katalogu: kolejne wysokości dziąsłowe, kolejne kody. */
const row = (codes: string[], attrs: Omit<Variant, 'code' | 'gh'> = {}, gh = GH): Variant[] => codes.map((code, i) => ({ code, gh: gh[i], ...attrs }))
const FROM15 = GH.slice(1)

const NARROW_IMPLANT = 'do implantu Ø3,5 / 3,75'
const REGULAR_IMPLANT = 'do implantu Ø4,0 / 4,3'
const WIDE_IMPLANT = 'do implantu Ø5,0 / 6,0'

const parts: Part[] = [
  // ---------- skan ----------
  {
    id: 'neo-scan', role: 'skan', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Scanbody na implant', orig: 'GM Implant Intraoral Scanbody', photo: 'neo-scan', torque: byHand(48), src: kat(127),
    notes: ['Tytanowy, do skanu w ustach i na modelu.', 'Producent nie podaje liczby Ncm.', 'Płaska powierzchnia w stronę jamy ustnej (podręcznik, s. 15).', 'W sklepie producenta jest też 108.183, jałowy scanbody z PEEK. W programie wybierz bibliotekę tego scanbody, którego używasz.'],
    variants: [{ code: '108.207' }],
  },
  {
    id: 'neo-scan-mini', role: 'skan', for: ['most'],
    name: 'Scanbody na Mini Conical', orig: 'Mini Conical Abutment Scanbody', photo: 'neo-scan-mini', torque: byHand(39), src: kat(39),
    notes: ['Do skanu w ustach i na modelu. Producent nie podaje liczby Ncm.'],
    variants: [{ code: '108.218' }],
  },
  {
    id: 'neo-scan-micro', role: 'skan', for: ['przykrecana', 'most'],
    name: 'Scanbody na Micro', orig: 'Micro Abutment Scanbody', photo: 'neo-scan-micro', torque: byHand(40), src: kat(40),
    notes: ['Do skanu w ustach i na modelu. Producent nie podaje liczby Ncm.'],
    variants: [{ code: '108.219' }],
  },
  {
    id: 'neo-scan-abut', role: 'skan', for: ['przykrecana'],
    name: 'Scanbody na GM Abutment', orig: 'Abutment Scanbody', photo: 'neo-scan-abut', torque: byHand(38), src: kat(38),
    notes: ['Do skanu w ustach i na modelu. Producent nie podaje liczby Ncm.'],
    variants: [{ code: '108.220' }],
  },
  {
    id: 'neo-scan-uni', role: 'skan', for: ['cementowana'],
    name: 'Scanbody na łącznik uniwersalny', orig: 'Universal Abutment Intraoral Scanbody', photo: 'neo-scan-uni', torque: PUSH, src: kat(42),
    notes: ['Średnica i wysokość jak w łączniku.', 'Bez śruby: katalog nie przypisuje mu śrubokręta.'],
    variants: [{ code: '108.143', d: 3.3, post: 4 }, { code: '108.145', d: 4.5, post: 4 }, { code: '108.144', d: 3.3, post: 6 }, { code: '108.146', d: 4.5, post: 6 }],
  },

  {
    id: 'neo-scan-od', role: 'skan', for: ['proteza'],
    name: 'Scanbody na zaczep', orig: 'Novaloc Scanbody', photo: 'neo-scan-od', torque: { driver: 'nakładany na zaczep' }, src: ['usa', 17],
    warn: 'Sprawdź przed zamówieniem: kod jest tylko w katalogu USA 2026.',
    notes: ['Na zaczep Novaloc i na nakładkę Mini Conical.', 'Bez śruby: katalog nie przypisuje mu śrubokręta.'],
    variants: [{ code: '2010.726-NOV', kind: '4 szt.' }, { code: '2010.727-NOV', kind: '10 szt.' }],
  },

  // ---------- korona przykręcana i cementowana ----------
  {
    id: 'neo-tibase', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Baza tytanowa', orig: 'GM Exact Titanium Base', photo: 'neo-tibase', torque: t20(23), src: kat(43),
    notes: ['Tylko pojedyncza korona. Indeksowana (Exact), śruba w zestawie.', 'Trzon 6 mm można skrócić do 4 mm.', 'Koronę cementuje się na bazie w laboratorium.'],
    variants: [
      ...row(['135.355', '135.356', '135.357', '135.358', '135.359'], { d: 3.5, post: 4 }),
      ...row(['135.367', '135.368', '135.369', '135.370', '135.371'], { d: 4.5, post: 4 }),
      ...row(['135.379', '135.380', '135.381', '135.382', '135.383'], { d: 5.5, post: 4 }),
      ...row(['135.391', '135.392', '135.393', '135.394'], { d: 6.5, post: 4 }, FROM15),
      ...row(['135.361', '135.362', '135.363', '135.364', '135.365'], { d: 3.5, post: 6 }),
      ...row(['135.373', '135.374', '135.375', '135.376', '135.377'], { d: 4.5, post: 6 }),
      ...row(['135.385', '135.386', '135.387', '135.388', '135.389'], { d: 5.5, post: 6 }),
      ...row(['135.395', '135.396', '135.397', '135.398'], { d: 6.5, post: 6 }, FROM15),
    ],
  },
  {
    id: 'neo-tibase-as', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Baza tytanowa z kątowym kanałem śruby', orig: 'GM Titanium Base Angled Solution (AS)', photo: 'neo-tibase-as', torque: t20(27, AS), src: kat(45),
    warn: 'Własny śrubokręt i własna śruba. Śrubokrętem Neo jej nie dokręcisz.',
    notes: ['Tylko pojedyncza korona. Indeksowana (Exact).', 'Kanał śruby do 20°, zależnie od wysokości dziąsłowej i trzonu.'],
    variants: [
      ...row(['135.327', '135.328', '135.329'], { d: 4, post: 4 }), ...row(['135.333', '135.334', '135.335'], { d: 4.5, post: 4 }), ...row(['135.339', '135.340', '135.341'], { d: 5.5, post: 4 }),
      ...row(['135.330', '135.331', '135.332'], { d: 4, post: 6 }), ...row(['135.336', '135.337', '135.338'], { d: 4.5, post: 6 }), ...row(['135.342', '135.343', '135.344'], { d: 5.5, post: 6 }),
    ],
  },
  {
    id: 'neo-tibase-c', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Baza tytanowa do CEREC', orig: 'Titanium Base C for GM Exact', photo: 'neo-tibase-c', torque: t20(25), src: kat(46),
    notes: ['Tylko pojedyncza korona. Ø4,65 mm, trzon 4,7 mm.', 'Scanbody kupuje się od Dentsply Sirona, rozmiar L.', 'Biblioteki CEREC: NBB 3.4 L, NB A 4.5 L, SSO 3.5 L, S BL 3.3 L, S BL 4.1 L, BO 3.4 L.'],
    variants: row(['135.349', '135.350', '135.351', '135.352', '135.353', '135.354']),
  },
  {
    id: 'neo-abutment', role: 'lacznik', for: ['przykrecana'],
    name: 'Łącznik GM Abutment', orig: 'GM Exact Abutment', photo: 'neo-abutment', torque: t20(26), src: kat(38),
    notes: ['Pojedyncza korona, zalecany w odcinku bocznym. Ø4,8 mm.', 'Od brzegu dziąsła potrzeba co najmniej 4,9 mm miejsca plus 1,5–2 mm na materiał.', 'Koronę przykręca się osobno, 10 Ncm.', 'Sprawdź przed zamówieniem: wersji 5,5 mm (115.274) nie ma w nowszym katalogu USA 2026.'],
    variants: row(['115.269', '115.270', '115.271', '115.272', '115.273', '115.274']),
  },
  {
    id: 'neo-micro', role: 'lacznik', for: ['przykrecana', 'most'],
    name: 'Łącznik Micro', orig: 'GM Micro Abutment', photo: 'neo-micro', torque: { ncm: '32', driver: HEX, src: pod(17) }, src: kat(40),
    notes: ['Do wąskich przestrzeni. Ø3,5 mm, jednoczęściowy.', 'Od brzegu dziąsła potrzeba co najmniej 3,5 mm miejsca plus 1,5–2 mm na materiał.', 'Pracę przykręca się osobno, 10 Ncm.'],
    variants: row(['115.255', '115.256', '115.257', '115.258', '115.259', '115.260']),
  },
  {
    id: 'neo-uni', role: 'lacznik', for: ['cementowana'],
    name: 'Łącznik uniwersalny', orig: 'GM Exact Click Universal Abutment', photo: 'neo-uni', torque: t20(35), src: kat(42),
    notes: ['Tylko pojedyncza korona. Śruba w zestawie, 17° i 30° indeksowane.', 'Trzon to wysokość powierzchni do cementowania.'],
    variants: [
      ...row(['114.826', '114.827', '114.828', '114.829', '114.830', '114.831'], { angle: 0, d: 3.3, post: 4 }),
      ...row(['114.838', '114.839', '114.840', '114.841', '114.842', '114.843'], { angle: 0, d: 4.5, post: 4 }),
      ...row(['114.832', '114.833', '114.834', '114.835', '114.836', '114.837'], { angle: 0, d: 3.3, post: 6 }),
      ...row(['114.844', '114.845', '114.846', '114.847', '114.848', '114.849'], { angle: 0, d: 4.5, post: 6 }),
      ...row(['114.802', '114.803', '114.804'], { angle: 17, d: 3.3, post: 4 }, FROM15), ...row(['114.808', '114.809', '114.810'], { angle: 17, d: 4.5, post: 4 }, FROM15),
      ...row(['114.805', '114.806', '114.807'], { angle: 17, d: 3.3, post: 6 }, FROM15), ...row(['114.811', '114.812', '114.813'], { angle: 17, d: 4.5, post: 6 }, FROM15),
      ...row(['114.814', '114.815', '114.816'], { angle: 30, d: 3.3, post: 4 }, FROM15), ...row(['114.820', '114.821', '114.822'], { angle: 30, d: 4.5, post: 4 }, FROM15),
      ...row(['114.817', '114.818', '114.819'], { angle: 30, d: 3.3, post: 6 }, FROM15), ...row(['114.823', '114.824', '114.825'], { angle: 30, d: 4.5, post: 6 }, FROM15),
    ],
  },
  {
    id: 'neo-anat', role: 'lacznik', for: ['cementowana'],
    name: 'Łącznik anatomiczny różowy', orig: 'GM Exact Click Anatomic Abutment', photo: 'neo-anat', torque: t20(37), src: kat(41),
    notes: ['Tylko pojedyncza korona, odcinek przedni.', 'Standardowy do siekaczy przyśrodkowych szczęki, wąski do siekaczy bocznych szczęki i siekaczy żuchwy.'],
    variants: [
      ...row(['114.862', '114.863', '114.864'], { angle: 0, kind: 'standardowy' }, FROM15), ...row(['114.865', '114.866', '114.867'], { angle: 17, kind: 'standardowy' }, FROM15),
      ...row(['114.868', '114.869', '114.870'], { angle: 0, kind: 'wąski' }, FROM15), ...row(['114.871', '114.872', '114.873'], { angle: 17, kind: 'wąski' }, FROM15),
    ],
  },
  {
    id: 'neo-cocr', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Łącznik do odlewu CoCr', orig: 'GM Exact CoCr Abutment Set', photo: 'neo-cocr', torque: t20(30), src: kat(49),
    warn: 'Jedyny łącznik zależny od średnicy implantu i tylko do implantów na poziomie kości, nie poniżej.',
    notes: ['Tylko pojedyncza korona. Cylinder 12 mm, skracany do 5 mm.', 'W zestawie łącznik, śruba i analog. Śruba i analog są laboratoryjne, do ust daj nową śrubę.', 'Katalog nie podaje wersji do implantu Ø7,0.'],
    variants: [{ code: '118.309', d: 4.1, kind: NARROW_IMPLANT }, { code: '118.310', d: 4.5, kind: REGULAR_IMPLANT }, { code: '118.311', d: 5, kind: WIDE_IMPLANT }],
  },
  {
    id: 'neo-block', role: 'lacznik', for: ['przykrecana', 'cementowana'],
    name: 'Blok tytanowy do frezowania', orig: 'GM Exact Titanium Block', photo: 'neo-block', torque: t20(29), src: kat(47),
    notes: ['Indywidualny łącznik frezowany w laboratorium. Śruba osobno.', 'Przykręcany tylko pojedynczo, cementowany także pod most.', 'Blok do uchwytu Amann Girrbach: s. 48.', 'Sprawdź przed zamówieniem: bloków Medentika nie ma w nowszym katalogu USA 2026.'],
    variants: [{ code: '135.252', d: 11.5, kind: 'uchwyt Medentika' }, { code: '135.253', d: 15.8, kind: 'uchwyt Medentika' }, { code: '135.226', d: 12, kind: 'uchwyt Amann Girrbach' }],
  },

  // ---------- most / All-on-X ----------
  {
    id: 'neo-mini', role: 'lacznik', for: ['most'],
    name: 'Mini Conical prosty', orig: 'GM Mini Conical Abutment', photo: 'neo-mini', torque: { ncm: '32', driver: HEX, src: pod(32) }, src: kat(39),
    warn: 'Prosty 32 Ncm, kątowy 20 Ncm. Każdy ma inny śrubokręt.',
    notes: ['Tylko prace wielopunktowe. Ø4,8 mm, jednoczęściowy, nieindeksowany.', 'Od brzegu dziąsła potrzeba co najmniej 4,5 mm miejsca plus 1,5–2 mm na materiał.'],
    variants: row(['115.243', '115.244', '115.245', '115.246', '115.247', '115.248']),
  },
  {
    id: 'neo-mini-angled', role: 'lacznik', for: ['most'],
    name: 'Mini Conical kątowy 17° i 30°', orig: 'GM Exact Mini Conical Abutment 17° / 30°', photo: 'neo-mini-angled', torque: t20(32), src: kat(39),
    notes: ['Tylko prace wielopunktowe. Ø4,8 mm, indeksowany, śruba w zestawie.', 'Wysokość dziąsłowa to niższa strona.', 'Wersji 45° i 60° tu nie ma: są tylko do Helix GM Long i Zygoma GM.'],
    variants: [...row(['115.275', '115.276', '115.277'], { angle: 17 }, FROM15), ...row(['115.278', '115.279', '115.280'], { angle: 30 }, FROM15)],
  },
  {
    id: 'neo-tibase-bridge', role: 'lacznik', for: ['most', 'cementowana'],
    name: 'Baza tytanowa do mostu', orig: 'GM Titanium Base for Bridge', photo: 'neo-tibase-bridge', torque: { ncm: '20', driver: NEO, src: pod(33) }, src: kat(44),
    warn: 'Tylko mosty i belki. Kąt między implantem a łącznikiem najwyżej 10° przy Ø3,5 i 16° przy Ø4,5 i Ø5,5.',
    notes: ['Nieindeksowana, śruba w zestawie.', 'Powierzchnia do cementowania: 4 mm przy Ø3,5, a 4,5 mm przy Ø4,5 i Ø5,5.'],
    variants: [
      ...row(['135.399', '135.400', '135.401', '135.402', '135.403'], { d: 3.5 }),
      ...row(['135.404', '135.405', '135.406', '135.407', '135.408'], { d: 4.5 }),
      ...row(['135.409', '135.410', '135.411', '135.412', '135.413'], { d: 5.5 }),
    ],
  },

  // ---------- osłony na łączniki ----------
  {
    id: 'neo-cap-mini', role: 'gojenie', for: ['most'],
    name: 'Osłona na Mini Conical', orig: 'Neo Mini Conical Abutment Protection Cylinder', photo: 'neo-cap-mini', torque: byHand(39), src: kat(39),
    notes: ['Producent nie podaje liczby Ncm.'],
    variants: [{ code: '106.268' }],
  },
  {
    id: 'neo-cap-micro', role: 'gojenie', for: ['przykrecana', 'most'],
    name: 'Osłona na Micro', orig: 'Neo Micro Abutment Protection Cylinder', photo: 'neo-cap-micro', torque: byHand(40), src: kat(40),
    notes: ['Producent nie podaje liczby Ncm.'],
    variants: [{ code: '106.267' }],
  },
  {
    id: 'neo-cap-abut', role: 'gojenie', for: ['przykrecana'],
    name: 'Osłona na GM Abutment', orig: 'Neo Abutment Protection Cylinder', photo: 'neo-cap-abut', torque: byHand(38), src: kat(38),
    notes: ['Producent nie podaje liczby Ncm.'],
    variants: [{ code: '106.221' }],
  },

  // ---------- śruby ----------
  {
    id: 'neo-screw', role: 'sruba', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Śruba łącznika Neo', orig: 'Neo GM Screw', photo: 'neo-screw', torque: { ncm: '20', driver: NEO, src: pod(17) }, src: kat(38),
    warn: 'Do bazy tytanowej, bazy do mostu i bazy CEREC zawsze długa, niezależnie od wysokości dziąsłowej.',
    notes: ['Tu kody śrub zapasowych. Łącznik ma już swoją.', 'Krótka: GM Abutment z dziąsłem 0,8 mm.', 'Zwykła: uniwersalny, anatomiczny i PEEK z dziąsłem 0,8–2,5 mm oraz GM Abutment i Mini Conical kątowy 1,5–2,5 mm.', 'Długa: te same łączniki od 3,5 mm.'],
    variants: [{ code: '116.290', kind: 'krótka, złota' }, { code: '116.291', kind: 'zwykła, srebrna' }, { code: '116.292', kind: 'długa, różowa' }],
  },
  {
    id: 'neo-screw-as', role: 'sruba', for: ['przykrecana', 'cementowana'],
    name: 'Śruba do bazy z kątowym kanałem', orig: 'Screw for GM Titanium Base AS', photo: 'neo-screw-as', torque: { ncm: '20', driver: AS, src: pod(17) }, src: kat(45),
    variants: [{ code: '116.288' }],
  },
  {
    id: 'neo-screw-sterile', role: 'sruba', for: ['przykrecana', 'cementowana', 'tymczasowa'],
    name: 'Śruba do CoCr, bloku i tymczasowego', orig: 'Sterile Screw GM', photo: 'neo-screw-sterile', torque: { ncm: '20', driver: NEO, src: pod(17) }, src: kat(49),
    notes: ['Do łącznika CoCr, bloku tytanowego i tytanowego łącznika tymczasowego. Do bloku kupuje się ją osobno.', 'Neotorque ma powłokę węglową, która zmniejsza tarcie i zwiększa docisk.'],
    variants: [{ code: '116.286', kind: 'tytanowa' }, { code: '116.285', kind: 'Neotorque' }],
  },
  {
    id: 'neo-screw-mini', role: 'sruba', for: ['przykrecana', 'most'],
    name: 'Śruba pracy na Mini Conical i Micro', orig: 'Replacement Coping Screw, Mini Conical / Micro', photo: 'neo-screw-mini', torque: t10(pod(17)), src: kat(39),
    variants: [{ code: '116.269', kind: 'tytanowa' }, { code: '116.270', kind: 'Neotorque' }],
  },
  {
    id: 'neo-screw-abut', role: 'sruba', for: ['przykrecana'],
    name: 'Śruba korony na GM Abutment', orig: 'Replacement Coping Screw, GM Abutment', photo: 'neo-screw-abut', torque: t10(pod(26)), src: kat(38),
    notes: ['Grubsza niż w innych łącznikach: 2,0 zamiast 1,4 mm. Nie zamieniaj ich.', 'Sprawdź przed zamówieniem: wersji Neotorque nie ma w nowszym katalogu USA 2026.'],
    variants: [{ code: '116.266', kind: 'tytanowa' }, { code: '116.267', kind: 'Neotorque' }],
  },

  // ---------- cylindry ----------
  {
    id: 'neo-cop-mini', role: 'cylinder', for: ['most', 'tymczasowa'],
    name: 'Cylindry na Mini Conical', orig: 'Neo Mini Conical Abutment Copings', photo: 'neo-cop-mini', torque: t10(pod(32)), src: kat(39),
    notes: ['Praca cyfrowa: One Step Hybrid. Tymczasowa: tytanowy.'],
    variants: [{ code: '118.382', kind: 'One Step Hybrid' }, { code: '118.302', kind: 'tytanowy, tymczasowy' }, { code: '118.303', kind: 'CoCr do odlewu' }, { code: '118.301', kind: 'wypalany' }],
  },
  {
    id: 'neo-cop-micro', role: 'cylinder', for: ['przykrecana', 'most', 'tymczasowa'],
    name: 'Cylindry na Micro', orig: 'Neo Micro Abutment Copings', photo: 'neo-cop-micro', torque: t10(kat(40)), src: kat(40),
    warn: 'Cylinder do korony i do mostu to różne kody.',
    notes: ['Praca cyfrowa: korona 118.363, most 118.381 (One Step Hybrid).'],
    variants: [
      { code: '118.363', kind: 'korona, cyfrowy' }, { code: '118.317', kind: 'korona, tytanowy tymczasowy' }, { code: '118.316', kind: 'korona, CoCr do odlewu' }, { code: '118.315', kind: 'korona, wypalany' },
      { code: '118.381', kind: 'most, One Step Hybrid' }, { code: '118.297', kind: 'most, tytanowy tymczasowy' }, { code: '118.296', kind: 'most, CoCr do odlewu' }, { code: '118.295', kind: 'most, wypalany' },
    ],
  },
  {
    id: 'neo-cop-abut', role: 'cylinder', for: ['przykrecana', 'tymczasowa'],
    name: 'Cylindry na GM Abutment', orig: 'GM Abutment Copings', photo: 'neo-cop-abut', torque: t10(pod(26)), src: kat(38),
    variants: [{ code: '118.362', kind: 'korona, cyfrowy' }, { code: '118.300', kind: 'tytanowy, tymczasowy' }, { code: '118.299', kind: 'CoCr do odlewu' }, { code: '118.298', kind: 'wypalany' }],
  },

  // ---------- proteza na zaczepach ----------
  {
    id: 'neo-tin', role: 'lacznik', for: ['proteza'],
    name: 'Zaczep złoty TiN', orig: 'GM Attachment TiN for Removable Prostheses', photo: 'neo-tin', torque: t20(39), src: ['tin', 2],
    warn: 'Nie stosować, gdy kąt między implantami przekracza 30° albo między łącznikami 40° (podręcznik, s. 39).',
    notes: ['Wersja z aktualnego podręcznika. 15° i 30° mają osobną śrubę.', '30° to nowość z 2025 r., więc sprawdź dostępność.'],
    variants: [
      ...row(['102.148', '102.149', '102.150', '102.151', '102.152', '102.153'], { angle: 0 }),
      ...row(['102.154', '102.155', '102.156', '102.157', '102.158', '102.159'], { angle: 15 }),
      ...row(['102.254', '102.255', '102.256', '102.257', '102.258'], { angle: 30 }, FROM15),
    ],
  },
  {
    id: 'neo-novaloc', role: 'lacznik', for: ['proteza'],
    name: 'Zaczep czarny Novaloc', orig: 'GM Novaloc', photo: 'neo-novaloc', torque: { ncm: '20', driver: NEO }, src: kat(52),
    notes: ['Wersja z katalogu 2022. Matryce i wkładki te same co do TiN.', '15° ma osobną śrubę.'],
    variants: [
      ...row(['102.161', '102.162', '102.163', '102.164', '102.165', '102.166'], { angle: 0 }),
      ...row(['102.167', '102.168', '102.169', '102.170', '102.171', '102.172'], { angle: 15 }),
    ],
  },
  {
    id: 'neo-mini-od', role: 'lacznik', for: ['proteza'],
    name: 'Nakładka zaczepowa na Mini Conical', orig: 'Mini Conical Abutment Coping for Removable Prosthesis', photo: 'neo-mini-od', torque: { ncm: '15', driver: NEO }, src: pod(40),
    notes: ['Zamienia Mini Conical w zaczep pod protezę. Łącznik dobierz w dziale „Most przykręcany”.', 'Później można przejść na pracę stałą.'],
    variants: [{ code: '118.391' }],
  },
  {
    id: 'neo-inserts', role: 'retencja', for: ['proteza'],
    name: 'Wkładki retencyjne', orig: 'Retention Insert', photo: 'neo-inserts', src: kat(52),
    notes: ['Do TiN, Novaloc i nakładki na Mini Conical.', 'Zakładane brązowym narzędziem.'],
    variants: [
      { code: '2010.710-NOV', kind: 'czerwona, ok. 300 g' }, { code: '2010.711-NOV', kind: 'biała, ok. 750 g' }, { code: '2010.712-NOV', kind: 'żółta, ok. 1200 g' },
      { code: '2010.713-NOV', kind: 'zielona, ok. 1650 g' }, { code: '2010.714-NOV', kind: 'niebieska, ok. 2100 g' }, { code: '2010.715-NOV', kind: 'czarna, ok. 2550 g' },
    ],
  },
  {
    id: 'neo-housing', role: 'retencja', for: ['proteza'],
    name: 'Obudowa matrycy', orig: 'Matrix Housing', photo: 'neo-housing', src: kat(52),
    notes: ['Z przekładką do polimeryzacji.'],
    variants: [{ code: '2010.701-NOV', kind: 'tytanowa' }, { code: '2010.702-NOV', kind: 'PEEK' }, { code: '2010.703-NOV', kind: 'przedłużona' }],
  },
  {
    id: 'neo-od-lab', role: 'lab', for: ['proteza'],
    name: 'Analogi i akcesoria do polimeryzacji', orig: 'Model Analog, Processing Collar, Block Out Spacer, Processing Insert', photo: 'neo-od-lab', src: kat(52),
    notes: ['Przy polimeryzacji w ustach użyj przekładki, żeby zostało miejsce na obudowę.', 'Analogu do zaczepu 30° źródła nie podają.'],
    variants: [{ code: '2010.721-NOV', kind: 'analog prosty' }, { code: '2010.720-NOV', kind: 'analog 15°' }, { code: '2010.724-NOV', kind: 'kołnierz' }, { code: '2010.723-NOV', kind: 'przekładka' }, { code: '2010.725-NOV', kind: 'wkładka robocza' }],
  },
  {
    id: 'neo-od-analog', role: 'lab', for: ['proteza'],
    name: 'Analog zaczepu do modelu drukowanego', orig: 'Novaloc Model Analog CADCAM', photo: 'neo-od-analog', src: ['usa', 17],
    warn: 'Sprawdź przed zamówieniem: kod jest tylko w katalogu USA 2026.',
    variants: [{ code: '2010.728-NOV', kind: '4 szt.' }, { code: '2010.729-NOV', kind: '10 szt.' }],
  },
  {
    id: 'neo-od-tools', role: 'narzedzie', for: ['proteza'],
    name: 'Narzędzia do wkładek', orig: 'Retention Insert Instrument, Processing Insert Removal Instrument, Matrix Housing Extraction Instrument', photo: 'neo-od-tools', src: kat(52),
    variants: [{ code: '2010.741-NOV', kind: 'brązowe, do wkładek retencyjnych' }, { code: '2010.731-NOV', kind: 'niebieskie, do wkładek roboczych' }, { code: '2010.751-NOV', kind: 'do wyjmowania obudowy' }, { code: '2010.101-NOV', kind: 'kaseta' }],
  },

  // ---------- gojenie ----------
  {
    id: 'neo-cover', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba zamykająca', orig: 'GM Cover Screw', photo: 'neo-cover', torque: hand10, src: kat(33),
    notes: ['2 mm do implantu osadzonego poniżej poziomu kości.'],
    variants: [{ code: '117.021', kind: 'na poziomie implantu' }, { code: '117.022', kind: '2 mm' }],
  },
  {
    id: 'neo-heal', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca', orig: 'GM Healing Abutment', photo: 'neo-heal', torque: hand10, src: kat(33),
    notes: ['Dobierz do łącznika. Ø3,3: Micro. Ø4,5: Mini Conical i GM Abutment. Do baz i łączników uniwersalnych średnica najbliższa łącznikowi (podręcznik chirurgiczny, s. 49).'],
    variants: [
      ...row(['106.207', '106.208', '106.209', '106.210', '106.211', '106.212'], { d: 3.3 }),
      ...row(['106.213', '106.214', '106.215', '106.216', '106.217', '106.218'], { d: 4.5 }),
      ...row(['106.250', '106.251', '106.252', '106.253'], { d: 5.5 }, FROM15),
      ...row(['106.254', '106.255', '106.256', '106.257'], { d: 6.5 }, FROM15),
    ],
  },
  {
    id: 'neo-heal-custom', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca do indywidualizacji', orig: 'GM Customizable Healing Abutment', photo: 'neo-heal-custom', torque: hand10, src: kat(33),
    notes: ['Tytan z PEEK. Zostaw co najmniej 0,5 mm materiału wokół śruby.'],
    variants: [
      ...row(['106.223', '106.224', '106.225', '106.226', '106.227'], { d: 5.5 }, FROM15),
      ...row(['106.228', '106.229', '106.230', '106.231', '106.232'], { d: 7 }, [2.5, 3.5, 4.5, 5.5, 6.5]),
    ],
  },
  {
    id: 'neo-heal-cocr', role: 'gojenie', for: ['gojenie'],
    name: 'Śruba gojąca pod łącznik CoCr', orig: 'GM Healing for CoCr Abutment', photo: 'neo-heal-cocr', torque: byHand(49), src: kat(49),
    warn: 'Zależna od średnicy implantu i tylko do implantów na poziomie kości.',
    notes: ['Producent nie podaje liczby Ncm.'],
    variants: [{ code: '106.237', kind: NARROW_IMPLANT }, { code: '106.238', kind: REGULAR_IMPLANT }, { code: '106.239', kind: WIDE_IMPLANT }],
  },

  // ---------- tymczasowe ----------
  {
    id: 'neo-temp', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy tytanowy', orig: 'GM Titanium Temporary Abutment', photo: 'neo-temp', torque: t20(21), src: kat(50),
    warn: 'Wersja do korony i do mostu to różne kody.',
    notes: ['Przykręcany, śruba w zestawie.', 'Wysokość 10 mm, można skrócić do 4 mm.'],
    variants: [
      ...row(['118.344', '118.345', '118.346', '118.347'], { d: 3.5, kind: 'do korony' }), ...row(['118.348', '118.349', '118.350', '118.351'], { d: 4.5, kind: 'do korony' }),
      ...row(['118.352', '118.353', '118.354', '118.355'], { d: 3.5, kind: 'do mostu' }), ...row(['118.356', '118.357', '118.358', '118.359'], { d: 4.5, kind: 'do mostu' }),
    ],
  },
  {
    id: 'neo-peek', role: 'lacznik', for: ['tymczasowa'],
    name: 'Łącznik tymczasowy PEEK', orig: 'GM Pro PEEK Abutment', photo: 'neo-peek', torque: t20(20), src: kat(51),
    warn: 'Do 6 miesięcy. Tylko pojedyncza korona cementowana.',
    notes: ['Szlifowany w ustach. Zostaw co najmniej 5 mm PEEK.'],
    variants: [
      ...row(['114.874', '114.875', '114.876', '114.877', '114.878', '114.879'], { d: 4.5 }),
      ...row(['114.880', '114.881', '114.882', '114.883', '114.884', '114.885'], { d: 6 }),
    ],
  },
  {
    id: 'neo-prov', role: 'cylinder', for: ['tymczasowa'],
    name: 'Czapeczka tymczasowa na łącznik', orig: 'Click Universal / Anatomic Abutment Provisional Coping', photo: 'neo-prov', torque: { driver: 'zatrzaskiwana na łączniku' }, src: kat(42),
    notes: ['Do łączników uniwersalnych i anatomicznych (te ostatnie: s. 41).'],
    variants: [
      { code: '118.304', kind: 'uniwersalny Ø3,3, trzon 4 mm' }, { code: '118.306', kind: 'uniwersalny Ø4,5, trzon 4 mm' }, { code: '118.305', kind: 'uniwersalny Ø3,3, trzon 6 mm' }, { code: '118.307', kind: 'uniwersalny Ø4,5, trzon 6 mm' },
      { code: '118.334', kind: 'anatomiczny' }, { code: '118.335', kind: 'anatomiczny wąski' },
    ],
  },

  // ---------- laboratorium ----------
  {
    id: 'neo-analog', role: 'lab', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Analog implantu', orig: 'GM Hybrid Repositionable Analog', photo: 'neo-analog', src: kat(127),
    notes: ['Do modelu drukowanego i gipsowego.', 'Katalog nie podaje analogu do implantu Ø7,0.'],
    variants: [{ code: '101.103', kind: NARROW_IMPLANT }, { code: '101.089', kind: REGULAR_IMPLANT }, { code: '101.090', kind: WIDE_IMPLANT }],
  },
  {
    id: 'neo-analog-screwed', role: 'lab', for: ['przykrecana', 'most', 'tymczasowa'],
    name: 'Analogi Mini Conical, Micro i GM Abutment', orig: 'Hybrid Repositionable Analog', photo: 'neo-analog-screwed', src: kat(127),
    variants: [{ code: '101.092', kind: 'Mini Conical' }, { code: '101.091', kind: 'Micro' }, { code: '101.101', kind: 'GM Abutment' }],
  },
  {
    id: 'neo-analog-uni', role: 'lab', for: ['cementowana'],
    name: 'Analog łącznika uniwersalnego', orig: 'Universal Abutment Hybrid Repositionable Analog', photo: 'neo-analog-uni', src: kat(127),
    variants: [{ code: '101.097', d: 3.3, post: 4 }, { code: '101.099', d: 4.5, post: 4 }, { code: '101.098', d: 3.3, post: 6 }, { code: '101.100', d: 4.5, post: 6 }],
  },

  // ---------- narzędzia ----------
  {
    id: 'neo-driver', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa', 'gojenie'],
    name: 'Śrubokręt Neo', orig: 'Neo Screwdriver', photo: 'neo-driver', src: kat(66),
    notes: ['Żółty, końcówka w kształcie gwiazdki.'],
    variants: [
      { code: '105.133', kind: 'do klucza, 16,5 mm' }, { code: '105.132', kind: 'do klucza, 22 mm' }, { code: '105.157', kind: 'do klucza, 32 mm' },
      { code: '104.058', kind: 'ręczny, 21 mm' }, { code: '104.060', kind: 'ręczny, 25 mm' }, { code: '104.070', kind: 'ręczny, 37 mm' },
      { code: '105.146', kind: 'do kątnicy, 16,5 mm' }, { code: '105.135', kind: 'do kątnicy, 24 mm' }, { code: '105.167', kind: 'do kątnicy, 37 mm' },
    ],
  },
  {
    id: 'neo-hex', role: 'narzedzie', for: ['przykrecana', 'most'],
    name: 'Śrubokręt sześciokątny', orig: 'Hexagonal Prosthetic Driver', photo: 'neo-hex', src: kat(66),
    notes: ['Tylko do prostego Mini Conical i do Micro, 32 Ncm.'],
    variants: [{ code: '105.137', kind: 'do klucza' }, { code: '105.138', kind: 'do kątnicy' }],
  },
  {
    id: 'neo-as', role: 'narzedzie', for: ['przykrecana', 'cementowana'],
    name: 'Śrubokręt do kątowego kanału śruby', orig: 'Angled Solution Screwdriver', photo: 'neo-as', src: kat(66),
    notes: ['Tylko do bazy AS. Wytrzymuje najwyżej 20 Ncm.'],
    variants: [
      { code: '105.150', kind: 'do klucza, 16,5 mm' }, { code: '105.151', kind: 'do klucza, 22,5 mm' }, { code: '105.152', kind: 'do klucza, 28,5 mm' },
      { code: '105.147', kind: 'do kątnicy, 20 mm' }, { code: '105.148', kind: 'do kątnicy, 26 mm' }, { code: '105.149', kind: 'do kątnicy, 32 mm' },
    ],
  },
  {
    id: 'neo-wrench', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'proteza', 'tymczasowa'],
    name: 'Klucz dynamometryczny', orig: 'Torque Wrench', photo: 'neo-wrench', src: kat(67),
    notes: ['Uchwyt ręczny pasuje do śrubokrętów od klucza.'],
    variants: [{ code: '104.050', kind: 'klucz' }, { code: '104.005', kind: 'uchwyt ręczny' }],
  },
  {
    id: 'neo-remover', role: 'narzedzie', for: ['przykrecana', 'cementowana', 'most', 'tymczasowa'],
    name: 'Zdejmowanie zakleszczonego łącznika', orig: 'Remover for Abutments with internal threads / Neo Screws', photo: 'neo-remover', src: kat(67),
    notes: ['Stożek trzyma łącznik także po wykręceniu śruby.', 'Wykręć śrubę, wkręć narzędzie w osi łącznika, w prawo, aż łącznik puści (podręcznik, s. 10).', 'Narzędzie do śrub niszczy śrubę: wyrzuć ją i daj nową.'],
    variants: [{ code: '130.118', kind: 'do łącznika' }, { code: '130.114', kind: 'do łącznika, długie' }, { code: '130.119', kind: 'do śruby Neo' }, { code: '130.115', kind: 'do śruby Neo, długie' }],
  },
]

const BIG = 'Tylko kość III i IV. Do kości I i II producent tej średnicy nie dopuszcza.'
/** Kod Acqua, a obok ten sam implant z powierzchnią NeoPoros: różni się tylko początek (140 / 109). */
const lengths = (...ends: [mm: number, end: string][]): Implant['lengths'] => ends.map(([l, end]) => [l, `140.${end}`, `109.${end}`])
const implants: Implant[] = [
  { key: 'gm', d: 0, name: 'Ø3,5–7,0', platform: GM, lengths: [] },
  { key: '35', d: 3.5, platform: GM, photo: 'neo-i35', lengths: lengths([8, '943'], [10, '944'], [11.5, '945'], [13, '946'], [16, '947'], [18, '988']) },
  { key: '375', d: 3.75, platform: GM, photo: 'neo-i375', lengths: lengths([8, '976'], [10, '977'], [11.5, '978'], [13, '979'], [16, '980'], [18, '981']) },
  { key: '40', d: 4, platform: GM, photo: 'neo-i40', lengths: lengths([8, '982'], [10, '983'], [11.5, '984'], [13, '985'], [16, '986'], [18, '987']) },
  { key: '43', d: 4.3, platform: GM, photo: 'neo-i43', lengths: lengths([8, '948'], [10, '949'], [11.5, '950'], [13, '951'], [16, '952'], [18, '989']) },
  { key: '50', d: 5, platform: GM, photo: 'neo-i50', lengths: lengths([8, '953'], [10, '954'], [11.5, '955'], [13, '956'], [16, '957'], [18, '990']) },
  { key: '60', d: 6, platform: GM, photo: 'neo-i60', lengths: lengths([8, '1009'], [10, '1010'], [11.5, '1011'], [13, '1012']), warn: BIG },
  { key: '70', d: 7, platform: GM, photo: 'neo-i70', lengths: lengths([8, '1059'], [10, '1060'], [11.5, '1061'], [13, '1062']), warn: BIG },
]

// średnica → [zwykłe 35 mm, krótkie 31 mm]; Ø6 i Ø7 są tylko krótkie
const TAPERED: Record<string, [code: string, short?: string]> = {
  '2,0': ['103.425', '103.559'], '3,5': ['103.561', '103.562'], '3,75': ['103.564', '103.565'], '4,0': ['103.567', '103.568'],
  '4,3': ['103.570', '103.571'], '5,0': ['103.573', '103.574'], '6,0': ['103.576'], '7,0': ['103.577'],
}
/** Ostatnie dwa wiertła w kości gęstej: konturowe (+) i pilotowe. */
const DENSE: Record<string, [contour: string, pilot: string, pilotName: string]> = {
  '3,5': ['103.578', '103.513', '2,8/3,5'], '3,75': ['103.579', '103.514', '3,0/3,75'], '4,0': ['103.580', '103.515', '3,3/4,0'],
  '4,3': ['103.581', '103.516', '3,6/4,3'], '5,0': ['103.582', '103.517', '4,3/5,0'],
}
const pic = (kind: string, mm: string) => `neo-d-${kind}${mm.replace(',', '')}`
const initial = (rpm: string): DrillStep => ({ name: 'Wiertło początkowe', code: '103.170', rpm, optional: true, note: 'Na 5–7 mm, potem wskaźnik kierunku. Przy płaskiej kości można zacząć od Ø2,0.', photo: 'neo-d-start' })
/** Gwiazdka przy średnicy = wiertło opcjonalne, tak jak w tabeli producenta. */
const tapered = (item: string, rpm: string): DrillStep => {
  const mm = item.replace('*', '')
  const [code, alt] = TAPERED[mm]
  return { name: `Wiertło stożkowe Ø${mm}`, code, alt, rpm, optional: item.endsWith('*') || undefined, photo: pic('t', mm) }
}
const dense = (last: string, items: string[]): DrillStep[] => {
  const rpm = '800–1200'
  const [contour, pilot, pilotName] = DENSE[last]
  return [
    initial(rpm), ...items.map((i) => tapered(i, rpm)),
    { name: `Wiertło konturowe Ø${last}+`, code: contour, rpm, note: 'Obowiązkowe w kości I i II, na całą długość implantu.', photo: pic('c', last) },
    { name: `Wiertło pilotowe Ø${pilotName}`, code: pilot, rpm, note: 'Pod szyjkę implantu. Głębokość zależy od poziomu osadzenia.', photo: pic('p', last) },
  ]
}
const soft = (...items: string[]): DrillStep[] => [initial('500–800'), ...items.map((i) => tapered(i, '500–800'))]

export const neo: System = {
  id: 'neo',
  name: 'Helix GM',
  maker: 'Neodent',
  photo: 'neo-i43',
  docs: { kat: 'Katalog Neodent 2022 (UE)', pod: 'Podręcznik protetyczny GM', chir: 'Podręcznik chirurgiczny GM', tin: 'Ulotka Attachment TiN 2025', usa: 'Katalog Neodent 2026 (USA)' },
  platforms: [{ key: GM, color: '#c9ad6a', ink: '#14151a', hint: 'Jedno połączenie' }],
  sizeNote: 'Części protetyczne są wspólne dla Ø3,5–7,0. Od średnicy implantu zależą tylko łącznik CoCr, jego śruba gojąca i analog. Implant Ø2,9 Helix GM Narrow ma inne połączenie (NGM) i te łączniki do niego nie pasują.',
  implants,
  parts,
  protocols: [
    { key: 'gesta', name: 'Kość I i II', hint: 'gęsta, z wiertłem konturowym i pilotowym' },
    { key: 'miekka', name: 'Kość III i IV', hint: 'miękka' },
  ],
  drills: {
    35: { gesta: dense('3,5', ['2,0']), miekka: soft('2,0', '3,5') },
    375: { gesta: dense('3,75', ['2,0', '3,5']), miekka: soft('2,0', '3,5', '3,75*') },
    40: { gesta: dense('4,0', ['2,0', '3,5', '3,75']), miekka: soft('2,0', '3,5', '4,0*') },
    43: { gesta: dense('4,3', ['2,0', '3,5', '3,75', '4,0']), miekka: soft('2,0', '3,5', '3,75', '4,3*') },
    50: { gesta: dense('5,0', ['2,0', '3,5', '3,75', '4,0*', '4,3']), miekka: soft('2,0', '3,5', '4,3', '5,0*') },
    60: { miekka: soft('2,0', '3,5', '3,75', '4,3', '5,0', '6,0') },
    70: { miekka: soft('2,0', '3,5', '4,3', '5,0', '6,0', '7,0*') },
  },
  drillNote: 'Pierwszy kod to wiertło zwykłe 35 mm, drugi to krótkie 31 mm. Długie 43 mm i wiertła do stoperów: katalog, s. 65. W kości III i IV wiertło pilotowe jest opcjonalne (s. 32).',
  drillSrc: ['chir', 28],
  implantSrc: kat(33),
  drillCodeSrc: kat(65),
  insertion: [
    { label: 'Moment wprowadzania', value: 'maks. 60 Ncm', note: 'kluczem dynamometrycznym', src: ['chir', 41] },
    { label: 'Moment kątnicą', value: 'maks. 32 Ncm', note: 'Dalej kluczem dynamometrycznym.', src: ['chir', 39] },
    { label: 'Obroty wprowadzania', value: '30 obr./min', src: ['chir', 39] },
    { label: 'Poziom osadzenia', value: '1–2 mm poniżej kości', note: 'Paski na kluczu: 1, 2 i 3 mm poniżej kości.', src: ['chir', 11] },
    { label: 'Obciążenie natychmiastowe', value: '32–60 Ncm', note: 'Przy zrównoważonym zgryzie i bez sił bocznych na koronie tymczasowej.', src: ['chir', 46] },
    { label: 'Klucz do implantu', value: 'GM Implant Driver', note: 'Do kątnicy 105.131, do klucza krótki 105.129 i długi 105.130.', src: kat(66) },
    { label: 'Ustawienie', value: 'znacznik klucza w stronę jamy ustnej', note: 'Sześć znaczników odpowiada sześciu ścianom indeksu Exact.', src: ['chir', 41] },
  ],
  cautions: [
    { text: 'Ø6,0 i Ø7,0 nie do kości typu I i II.', src: ['chir', 15] },
    { text: 'Głębokość wiercenia planuj z zapasem na osadzenie 1–2 mm poniżej kości.', src: ['chir', 26] },
    { text: 'W kości I i II wiertło konturowe jest obowiązkowe, a pilotowe bardzo zalecane.', src: ['chir', 11] },
    { text: 'Nie cofaj implantu, żeby poprawić głębokość: to osłabia stabilność pierwotną.', src: ['chir', 39] },
    { text: 'Klucza dynamometrycznego nie używaj do przenoszenia implantu, bo go nie trzyma.', src: ['chir', 41] },
    { text: 'Zostaw co najmniej 1,5 mm kości wokół implantu.', src: ['chir', 22] },
  ],
  verified: '2026-12-22',
}
