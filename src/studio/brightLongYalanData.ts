import type { LightingMode, PhraseCue, SfxCue, ShotLocation } from './types';

export const LONG_YALAN_AUDIO_URLS: readonly string[] = [
  '/assets/aistudio/mert_yalan_oldu_21a94abb.wav',
  '/assets/aistudio/bolum2_1171e6e3.wav',
  '/assets/aistudio/bolum3_62cda008.wav',
];

export const LONG_YALAN_PART_DURATIONS: readonly number[] = [174.54, 178.92, 187.04];
export const LONG_YALAN_CHAPTER_GAP = 0.45;
export const LONG_YALAN_AUDIO_DURATION =
  174.54 + LONG_YALAN_CHAPTER_GAP + 178.92 + LONG_YALAN_CHAPTER_GAP + 187.04; // 541.40s
export const LONG_YALAN_CLOSING_HOLD = 1.1;

const P2 = 174.54 + LONG_YALAN_CHAPTER_GAP; // 174.99
const P3 = P2 + 178.92 + LONG_YALAN_CHAPTER_GAP; // 354.36

export type LongCutStyle =
  | 'wide_establish'
  | 'close_mert'
  | 'close_speaker'
  | 'two_shot'
  | 'split_vs'
  | 'crowd_pan'
  | 'board_zoom'
  | 'flashback_cloud'
  | 'desk_insert'
  | 'cctv_feed'
  | 'dramatic_closeup';

export type LongSpeakerRole =
  | 'narrator'
  | 'mert'
  | 'can'
  | 'selin_hoca'
  | 'mudur'
  | 'baba'
  | 'berkecan';

export interface LongBeatMeta {
  cut: LongCutStyle;
  speaker: LongSpeakerRole;
  bubble?: string;
  clockText: string;
  clockRed?: boolean;
  clockBroken?: boolean;
  badgeText?: string;
  badgeColor?: string;
  magicBurst?: boolean;
  blackout?: boolean;
}

interface RawSegment {
  shotId: number;
  shotTitle: string;
  location: ShotLocation;
  lighting: LightingMode;
  start: number;
  end: number;
  phrase: string;
  keyCue: string;
  meta: LongBeatMeta;
}

const RAW_SEGMENTS: RawSegment[] = [
  // ================= BÖLÜM 1 (0.00 -> 174.54) =================
  {
    shotId: 1,
    shotTitle: '00:00 Veli Toplantısı Yalanı',
    location: 'classroom',
    lighting: 'day',
    start: 0.0,
    end: 3.6,
    phrase: 'Öğretmene "Hocam babam bugün veli toplantısına geliyor" dedim.',
    keyCue: 'p1_lie_dad',
    meta: {
      cut: 'two_shot',
      speaker: 'mert',
      bubble: 'Hocam, babam bugün toplantıya geliyor!',
      clockText: '00:00:00',
      badgeText: '⚡ 24 SAAT KURALI BAŞLIYOR',
      badgeColor: '#2563EB',
    },
  },
  {
    shotId: 1,
    shotTitle: '300 KM Uzaktaki Baba',
    location: 'flashback',
    lighting: 'day',
    start: 3.6,
    end: 6.78,
    phrase: 'Oysa babam 300 kilometre uzakta, şehir dışındaydı.',
    keyCue: 'p1_dad_300km',
    meta: {
      cut: 'split_vs',
      speaker: 'narrator',
      clockText: '00:00:00',
      badgeText: '✈️ BABA: 300 KM UZAKTA',
      badgeColor: '#0EA5E9',
    },
  },
  {
    shotId: 2,
    shotTitle: 'Kapı Açılıyor: Baba Geldi!',
    location: 'classroom',
    lighting: 'day',
    start: 6.78,
    end: 11.66,
    phrase: 'Tam öğle zilinde sınıfın kapısı açıldı ve içeri babam girdi.',
    keyCue: 'p1_dad_enters',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'baba',
      bubble: 'Merhaba hocam, toplantı için geldim.',
      clockText: '24:00:00',
      magicBurst: true,
      badgeText: '🤯 YALAN GERÇEK OLDU!',
      badgeColor: '#EA580C',
    },
  },
  {
    shotId: 2,
    shotTitle: 'Tahtadaki Sayaç: 23:59',
    location: 'classroom',
    lighting: 'day',
    start: 11.66,
    end: 17.06,
    phrase: 'O saniye tahtanın köşesinde dijital bir sayaç belirdi: 23 saat 59 dakika.',
    keyCue: 'p1_timer_appears',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '23:59:58',
      magicBurst: true,
      badgeText: '⏳ SAYAÇ AKTİF: 23:59',
      badgeColor: '#D97706',
    },
  },
  {
    shotId: 3,
    shotTitle: '24 Saat Kuralı',
    location: 'classroom',
    lighting: 'day',
    start: 17.06,
    end: 23.82,
    phrase: 'Anlamam biraz sürdü ama söylediğim her yalan 24 saat boyunca gerçek oluyordu.',
    keyCue: 'p1_rule_24h',
    meta: {
      cut: 'close_mert',
      speaker: 'narrator',
      clockText: '23:59:42',
      badgeText: '✨ HER YALAN 24 SAAT GERÇEK!',
      badgeColor: '#7C3AED',
    },
  },
  {
    shotId: 4,
    shotTitle: 'İkinci Ders Ödev Krizi',
    location: 'classroom',
    lighting: 'day',
    start: 23.82,
    end: 29.81,
    phrase: 'Önce tesadüf sandım. İkinci derste ödevimi unutunca sıranın altından fısıldadım.',
    keyCue: 'p1_homework_panic',
    meta: {
      cut: 'wide_establish',
      speaker: 'narrator',
      clockText: '22:45:10',
    },
  },
  {
    shotId: 4,
    shotTitle: 'Kedi Yalanı!',
    location: 'classroom',
    lighting: 'day',
    start: 29.81,
    end: 32.95,
    phrase: '"Hocam, defterimi evde kedim parçaladı."',
    keyCue: 'p1_cat_lie',
    meta: {
      cut: 'close_mert',
      speaker: 'mert',
      bubble: 'Hocam, defterimi evde kedim parçaladı!',
      clockText: '22:44:50',
      magicBurst: true,
    },
  },
  {
    shotId: 5,
    shotTitle: 'Selin Hoca Şüpheleniyor',
    location: 'classroom',
    lighting: 'day',
    start: 32.95,
    end: 36.87,
    phrase: '"Mert, yine mi bahane? Getir bakayım şu defteri."',
    keyCue: 'p1_teacher_doubt',
    meta: {
      cut: 'close_speaker',
      speaker: 'selin_hoca',
      bubble: 'Mert, yine mi bahane? Getir bakayım!',
      clockText: '22:44:30',
    },
  },
  {
    shotId: 5,
    shotTitle: 'Parçalanmış Defter Şoku',
    location: 'classroom',
    lighting: 'day',
    start: 36.87,
    end: 42.92,
    phrase: 'Çantayı açtığımda sınıf dondu kaldı. Defterin ortasında kocaman diş ve pati izleri vardı.',
    keyCue: 'p1_notebook_chewed',
    meta: {
      cut: 'desk_insert',
      speaker: 'narrator',
      clockText: '22:44:12',
      magicBurst: true,
      badgeText: '🐾 KEDİ PATİSİ & DİŞ İZİ!',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 6,
    shotTitle: 'Can İnanamıyor!',
    location: 'classroom',
    lighting: 'day',
    start: 42.92,
    end: 48.91,
    phrase: 'Yanımdaki Can gözlerini kocaman açıp baktı: "Kanka, senin kedin yok ki?"',
    keyCue: 'p1_can_no_cat',
    meta: {
      cut: 'two_shot',
      speaker: 'can',
      bubble: 'Kanka... Senin kedin yok ki?!',
      clockText: '22:00:00',
    },
  },
  {
    shotId: 6,
    shotTitle: 'Sayaç 22 Saate İndi',
    location: 'classroom',
    lighting: 'day',
    start: 48.91,
    end: 57.7,
    phrase: 'İşte o an kuralı çözdüm. Tahtadaki sayaç 22 saate inmişti. Artık okulun en ezilen çocuğu olmaktan kurtulabilirdim.',
    keyCue: 'p1_power_realized',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '22:00:00',
      badgeText: '👑 ARTIK KRAL OLABİLİRİM',
      badgeColor: '#7C3AED',
    },
  },
  {
    shotId: 7,
    shotTitle: '24 Saat Sınırı',
    location: 'flashback',
    lighting: 'day',
    start: 57.7,
    end: 67.24,
    phrase: 'Ama hemen fark ettim: Bu güç her şeyi sonsuza kadar değiştirmiyordu. Babam ve defterdeki izler bir gün sonra kaybolabilirdi.',
    keyCue: 'p1_limit_warning',
    meta: {
      cut: 'flashback_cloud',
      speaker: 'narrator',
      clockText: '21:55:10',
      badgeText: '⚠️ HER ŞEY 24 SAAT SONRA SİLİNİR',
      badgeColor: '#EA580C',
    },
  },
  {
    shotId: 7,
    shotTitle: 'Büyük Sır',
    location: 'classroom',
    lighting: 'day',
    start: 67.24,
    end: 75.58,
    phrase: 'Zamanım sınırlıydı ve bu sırrı kimseye anlatamazdım. İlk kez okulda söz sahibi olabileceğimi düşünüyordum.',
    keyCue: 'p1_secret_ambition',
    meta: {
      cut: 'close_mert',
      speaker: 'narrator',
      clockText: '21:30:00',
    },
  },
  {
    shotId: 8,
    shotTitle: 'Teneffüs Koridoru',
    location: 'school_hallway',
    lighting: 'day',
    start: 75.58,
    end: 84.9,
    phrase: 'Teneffüs zili çaldı ve koridor kalabalıkla doldu. İçimden bir daha yalan söylememeye söz verdim.',
    keyCue: 'p1_hallway_crowd',
    meta: {
      cut: 'crowd_pan',
      speaker: 'narrator',
      clockText: '20:40:12',
      badgeText: '🔔 TENEFFÜS ZİLİ',
      badgeColor: '#0284C7',
    },
  },
  {
    shotId: 9,
    shotTitle: 'Berkecan Kantin Sırasında',
    location: 'cafeteria',
    lighting: 'day',
    start: 84.9,
    end: 93.39,
    phrase: 'Ama üçüncü teneffüste kantin sırasını bozan Berkecan önüme geçip "Çekil ufaklık" dedi.',
    keyCue: 'p1_berkecan_cut',
    meta: {
      cut: 'two_shot',
      speaker: 'berkecan',
      bubble: 'Çekil ufaklık, sıra benim!',
      clockText: '19:15:40',
    },
  },
  {
    shotId: 9,
    shotTitle: 'Öğrenci Temsilcisi Yalanı!',
    location: 'cafeteria',
    lighting: 'day',
    start: 93.39,
    end: 97.46,
    phrase: '"Bana öyle konuşamazsın, çünkü bu okulun yeni öğrenci temsilcisiyim!"',
    keyCue: 'p1_rep_lie',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'mert',
      bubble: 'Ben bu okulun yeni öğrenci temsilcisiyim!',
      clockText: '19:15:20',
      magicBurst: true,
      badgeText: '⚡ YALAN #3 TETİKLENDİ!',
      badgeColor: '#2563EB',
    },
  },
  {
    shotId: 10,
    shotTitle: 'Okul Anonsu Şoku!',
    location: 'school_hallway',
    lighting: 'day',
    start: 97.46,
    end: 107.3,
    phrase: '"Dikkat! Okul meclisinin acil kararıyla yeni öğrenci temsilcimiz 8-B sınıfından Mert seçilmiştir! Derhal odama gel."',
    keyCue: 'p1_pa_announce',
    meta: {
      cut: 'crowd_pan',
      speaker: 'mudur',
      bubble: '📢 Yeni temsilcimiz 8-B sınıfından Mert! Derhal odama gel!',
      clockText: '19:14:55',
      magicBurst: true,
      badgeText: '📢 MÜDÜR ANONSU',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 10,
    shotTitle: 'Berkecan Dondu, Herkes Alkışladı',
    location: 'school_hallway',
    lighting: 'day',
    start: 107.3,
    end: 117.4,
    phrase: 'Koridordaki herkes dönüp alkışladı. Berkecan’ın alaycı yüzü silinmişti. Müdürün odasına yürüdüm.',
    keyCue: 'p1_crowd_clap',
    meta: {
      cut: 'split_vs',
      speaker: 'narrator',
      clockText: '19:12:30',
      badgeText: '👏 OKUL ALKIŞLIYOR',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 11,
    shotTitle: 'Müdür Odasındaki Dev Dosya',
    location: 'principal_office',
    lighting: 'day',
    start: 117.4,
    end: 123.77,
    phrase: 'Masasının üstünde kocaman bir dosya vardı. Müdür dosyayı önüme koydu: Öğrenci temsilcisi görevleri.',
    keyCue: 'p1_office_folder',
    meta: {
      cut: 'two_shot',
      speaker: 'mudur',
      bubble: 'İşte yeni görevlerin Mert.',
      clockText: '18:50:12',
    },
  },
  {
    shotId: 11,
    shotTitle: 'Bitmeyen Sorumluluk Listesi',
    location: 'principal_office',
    lighting: 'day',
    start: 123.77,
    end: 139.8,
    phrase: 'Şikayetler, kantin kavgaları, tören konuşması, kayıp eşyalar ve yarınki toplantı... En altta imzamı bekleyen boş bir satır vardı.',
    keyCue: 'p1_duties_list',
    meta: {
      cut: 'desk_insert',
      speaker: 'narrator',
      clockText: '18:48:00',
      badgeText: '📋 5 BÜYÜK SORUMLULUK + İMZA',
      badgeColor: '#D97706',
    },
  },
  {
    shotId: 12,
    shotTitle: 'Müdürün Gözlüğü Üstünden Bakışı',
    location: 'principal_office',
    lighting: 'day',
    start: 139.8,
    end: 149.8,
    phrase: '"Ben sadece sırada önüme geçmesinler diye söyledim." Müdür baktı: "Ama artık temsilcisin Mert, herkes senden çözüm bekliyor."',
    keyCue: 'p1_mudur_expect',
    meta: {
      cut: 'close_speaker',
      speaker: 'mudur',
      bubble: 'Artık temsilcisin Mert. Herkes çözüm bekliyor!',
      clockText: '18:45:10',
    },
  },
  {
    shotId: 12,
    shotTitle: 'Can’dan Başparmak & Gizli Hesap',
    location: 'school_hallway',
    lighting: 'day',
    start: 149.8,
    end: 165.8,
    phrase: 'Kapıda Can başparmağını kaldırdı. Ama ben içimden hesap yapıyordum: Peki 24 saat bitince ne olacaktı?',
    keyCue: 'p1_can_thumbsup',
    meta: {
      cut: 'two_shot',
      speaker: 'can',
      bubble: '👍 Kralsın kanka!',
      clockText: '18:30:00',
    },
  },
  {
    shotId: 13,
    shotTitle: 'Bölüm 1 Sonu: Gizli Fatura',
    location: 'school_hallway',
    lighting: 'dusk',
    start: 165.8,
    end: P2,
    phrase: 'Herkes bana yol açtı, ilk defa okulun kralı gibi hissediyordum. Ta ki gizli faturayı görene kadar...',
    keyCue: 'p1_hidden_bill',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'narrator',
      clockText: '18:00:00',
      badgeText: '⚠️ GİZLİ FATURA KAPIDA...',
      badgeColor: '#DC2626',
    },
  },

  // ================= BÖLÜM 2 (P2 -> P3) =================
  {
    shotId: 14,
    shotTitle: 'Kantin İkramı Mucizesi',
    location: 'cafeteria',
    lighting: 'day',
    start: P2,
    end: P2 + 8.52,
    phrase: 'İlk saatler rüya gibiydi. "Okul bütçesinden ikram var" dedim, müdür yardımcısı koşa koşa tepsilerle geldi!',
    keyCue: 'p2_free_toast',
    meta: {
      cut: 'crowd_pan',
      speaker: 'mert',
      bubble: 'Herkese okul bütçesinden bedava tost!',
      clockText: '17:20:00',
      magicBurst: true,
      badgeText: '🥪 BEDAVA TOST YAĞMURU!',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 15,
    shotTitle: 'Matematik Sınavı & Elektrik Kesintisi',
    location: 'classroom',
    lighting: 'night',
    start: P2 + 8.52,
    end: P2 + 15.63,
    phrase: 'Matematik sınavında tek soru çözemeyince "Bu sınıfın sınavı ertelendi" diye mırıldandım. Tam o anda okulun elektriği kesildi!',
    keyCue: 'p2_math_blackout',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'mert',
      bubble: 'Bu sınıfın sınavı ertelendi...',
      clockText: '16:10:00',
      magicBurst: true,
      blackout: true,
      badgeText: '⚡ OKUL ELEKTRİĞİ KESİLDİ!',
      badgeColor: '#7C3AED',
    },
  },
  {
    shotId: 15,
    shotTitle: 'Selin Hoca Sınavı İptal Ediyor',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 15.63,
    end: P2 + 22.01,
    phrase: '"Evet, sınav bugün iptal. Herkes kağıtları bırakıp sakin olsun."',
    keyCue: 'p2_exam_canceled',
    meta: {
      cut: 'close_speaker',
      speaker: 'selin_hoca',
      bubble: 'Evet, sınav bugün iptal. Kağıtları bırakın!',
      clockText: '16:08:40',
      blackout: true,
    },
  },
  {
    shotId: 16,
    shotTitle: 'Sahte Mucize Kahramanı',
    location: 'classroom',
    lighting: 'day',
    start: P2 + 22.01,
    end: P2 + 34.25,
    phrase: 'Sınıftakiler nasıl yaptığımı soruyordu. Herkes mucize gördüğünü sanıyordu, bense köşedeki sayaca bakıyordum.',
    keyCue: 'p2_staring_counter',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '15:40:00',
      badgeText: '⏳ SAYAÇ ERİYOR...',
      badgeColor: '#D97706',
    },
  },
  {
    shotId: 17,
    shotTitle: 'Kontrol Bende & Görev Yığını',
    location: 'principal_office',
    lighting: 'day',
    start: P2 + 34.25,
    end: P2 + 48.24,
    phrase: 'Kendime "Kontrol bende" diye tekrarladım. Sonra görev listesine göz attım...',
    keyCue: 'p2_checklist_shock',
    meta: {
      cut: 'desk_insert',
      speaker: 'narrator',
      clockText: '14:55:00',
    },
  },
  {
    shotId: 17,
    shotTitle: 'Yarınki Tören ve Bütçe Krizi',
    location: 'flashback',
    lighting: 'dusk',
    start: P2 + 48.24,
    end: P2 + 63.84,
    phrase: 'Yarınki tören konuşması, gezi bütçesi ve veli sunumu... Bense tek cümleyle halledebileceğime inanıyordum.',
    keyCue: 'p2_overconfident',
    meta: {
      cut: 'flashback_cloud',
      speaker: 'narrator',
      clockText: '14:35:00',
      badgeText: '😵 TÖREN + GEZİ BÜTÇESİ + VELİ SUNUMU',
      badgeColor: '#EA580C',
    },
  },
  {
    shotId: 18,
    shotTitle: '14:20 — Her Yalan Yeni Borç',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P2 + 63.84,
    end: P2 + 71.75,
    phrase: 'Ama saat 14:20’ye indiğinde fark etmediğim bir şey vardı: Her yeni yalan omuzlarıma yeni bir borç yüklüyordu.',
    keyCue: 'p2_1420_debt',
    meta: {
      cut: 'close_mert',
      speaker: 'narrator',
      clockText: '14:20:00',
      badgeText: '⌛ 14:20 KALDI',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 19,
    shotTitle: 'Can’dan Acil Uyarı!',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P2 + 71.75,
    end: P2 + 81.09,
    phrase: '"Mert, dur artık! Herkes senden tören konuşması, gezi bütçesi ve veli sunumu bekliyor. Baban da hala koridorda bekliyor!"',
    keyCue: 'p2_can_warning',
    meta: {
      cut: 'two_shot',
      speaker: 'can',
      bubble: 'Mert dur artık! Baban da hala koridorda bekliyor!',
      clockText: '14:18:30',
    },
  },
  {
    shotId: 19,
    shotTitle: 'Koridorda Bekleyen Baba',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P2 + 81.09,
    end: P2 + 92.21,
    phrase: 'Can parmağıyla görevleri saydı, endişesi büyüyordu. Koridorda babamın beklediğini de unutmamıştı.',
    keyCue: 'p2_dad_waiting',
    meta: {
      cut: 'split_vs',
      speaker: 'narrator',
      clockText: '14:15:00',
    },
  },
  {
    shotId: 20,
    shotTitle: 'Kibirli Cevap: Tek Cümleme Bakar!',
    location: 'school_hallway',
    lighting: 'day',
    start: P2 + 92.21,
    end: P2 + 103.66,
    phrase: 'Omuz silkip gülümsedim: "Rahat ol Can, tek cümleme bakar. Süre bitene kadar kral benim!"',
    keyCue: 'p2_arrogant_king',
    meta: {
      cut: 'close_mert',
      speaker: 'mert',
      bubble: 'Rahat ol Can! Süre bitene kadar kral benim!',
      clockText: '14:10:00',
      badgeText: '👑 KİBİR ZİRVEDE',
      badgeColor: '#7C3AED',
    },
  },
  {
    shotId: 21,
    shotTitle: 'Prova Paniği & Sınıfa Dönüş',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 103.66,
    end: P2 + 118.42,
    phrase: 'Can’ın uyarısı içime kurt düşürdü. Töreni prova etmeye çalıştım ama her cümle başka bir soruna yol açıyordu.',
    keyCue: 'p2_rehearsal_fail',
    meta: {
      cut: 'wide_establish',
      speaker: 'narrator',
      clockText: '11:30:00',
    },
  },
  {
    shotId: 22,
    shotTitle: 'Akıllı Tahta Patladı!',
    location: 'classroom',
    lighting: 'night',
    start: P2 + 118.42,
    end: P2 + 125.8,
    phrase: 'Akıllı tahtada sunumu açmaya çalışırken ekran bir anda karardı. Öğretmenler sınıfa koştu!',
    keyCue: 'p2_smartboard_crash',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '09:15:00',
      blackout: true,
      badgeText: '💥 AKILLI TAHTA BOZULDU!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 22,
    shotTitle: 'Çanta Araması Başlıyor',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 125.8,
    end: P2 + 130.76,
    phrase: 'Öğrenciler fısıldaştı. Müdür kimin yaptığını öğrenmek için çantaları kontrol ettiriyordu.',
    keyCue: 'p2_bag_search',
    meta: {
      cut: 'crowd_pan',
      speaker: 'narrator',
      clockText: '09:12:00',
    },
  },
  {
    shotId: 23,
    shotTitle: 'Kablo Can’ın Çantasından Çıktı!',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 130.76,
    end: P2 + 141.57,
    phrase: 'Tam o sırada büyük patlama yaşandı: Akıllı tahtanın kablosu yanlışlıkla Can’ın çantasından çıktı! Can bembeyaz oldu.',
    keyCue: 'p2_cable_in_can_bag',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'can',
      bubble: 'Ben yapmadım, nasıl girdi bilmiyorum!',
      clockText: '08:40:00',
      badgeText: '😱 CAN SUÇLANIYOR!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 24,
    shotTitle: 'Can Yardım İstiyor',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 141.57,
    end: P2 + 151.9,
    phrase: 'Müdür yardımcısı tutanağı açarken Can bana dönüp yardım ister gibi baktı. Arkadaşımı ceza alırken izleyemezdim.',
    keyCue: 'p2_can_plea',
    meta: {
      cut: 'two_shot',
      speaker: 'narrator',
      clockText: '08:15:00',
    },
  },
  {
    shotId: 24,
    shotTitle: 'Fedakarlık Yalanı: Ben Bozdum!',
    location: 'classroom',
    lighting: 'dusk',
    start: P2 + 151.9,
    end: P2 + 156.7,
    phrase: 'Öne atıldım: "Hocam o yapmadı, sistemi ben bozdum!"',
    keyCue: 'p2_mert_takes_blame',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'mert',
      bubble: 'Hocam o yapmadı! Sistemi ben bozdum!',
      clockText: '07:59:00',
      magicBurst: true,
      badgeText: '⚠️ TEHLİKELİ YALAN!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 25,
    shotTitle: 'Sahte Güvenlik Kamerası Kaydı!',
    location: 'cctv_room',
    lighting: 'noir',
    start: P2 + 156.7,
    end: P2 + 165.9,
    phrase: '"Ne? Hem temsilci olup hem okula zarar mı verdin? Güvenlik kayıtlarında bile yüzün görünüyor! Hemen babanı çağırıyorum!"',
    keyCue: 'p2_fake_cctv',
    meta: {
      cut: 'cctv_feed',
      speaker: 'mudur',
      bubble: 'Güvenlik kaydında yüzün görünüyor! Babanı çağırıyorum!',
      clockText: '06:30:00',
      clockRed: true,
      badgeText: '📹 SAHTE CCTV OLUŞTU!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 26,
    shotTitle: 'Sayaç Kırmızıya Döndü: 06 Saat!',
    location: 'classroom',
    lighting: 'night',
    start: P2 + 165.9,
    end: P3,
    phrase: 'Yalanım güvenlik kamerası bile olmayan bir suçu üzerime yıkmıştı. Tahtadaki sayaç kırmızıya döndü: 06 saat!',
    keyCue: 'p2_red_06_hours',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '06:00:00',
      clockRed: true,
      badgeText: '🚨 KIRMIZI ALARM · 06:00 KALDI',
      badgeColor: '#DC2626',
    },
  },

  // ================= BÖLÜM 3 (P3 -> 542.50) =================
  {
    shotId: 27,
    shotTitle: 'Kural Tersine İşliyor!',
    location: 'school_hallway',
    lighting: 'night',
    start: P3,
    end: P3 + 10.51,
    phrase: '"Yanlış anlaşıldı, tamir etmeye çalışıyordum!" diye bağırdım ama kural artık tersine işliyordu.',
    keyCue: 'p3_rule_backfires',
    meta: {
      cut: 'close_mert',
      speaker: 'mert',
      bubble: 'Yanlış anlaşıldı, tamir ediyordum!',
      clockText: '00:45:00',
      clockRed: true,
      badgeText: '🚨 KURAL TERSİNE DÖNDÜ!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 27,
    shotTitle: 'Koridordan Babanın Sesi Geliyor',
    location: 'school_hallway',
    lighting: 'night',
    start: P3 + 10.51,
    end: P3 + 19.8,
    phrase: 'Söylediğim her yeni yalan krizi iki kat büyütüyor, üstüne koridordan babamın sesi yaklaşıyordu.',
    keyCue: 'p3_dad_voice_closer',
    meta: {
      cut: 'split_vs',
      speaker: 'narrator',
      clockText: '00:38:00',
      clockRed: true,
    },
  },
  {
    shotId: 28,
    shotTitle: 'Kırmızı Disiplin Dosyası',
    location: 'principal_office',
    lighting: 'night',
    start: P3 + 19.8,
    end: P3 + 26.24,
    phrase: 'Öğrenciler fısıldaşıyor, öğretmenler tartışıyor. Ben ise müdürün masasındaki kırmızı disiplin dosyasına bakıyordum.',
    keyCue: 'p3_red_file',
    meta: {
      cut: 'desk_insert',
      speaker: 'narrator',
      clockText: '00:31:00',
      clockRed: true,
      badgeText: '📁 KIRMIZI DİSİPLİN DOSYASI',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 28,
    shotTitle: 'Her Cümle Başkasının Başına İş Açtı',
    location: 'school_hallway',
    lighting: 'night',
    start: P3 + 26.24,
    end: P3 + 33.72,
    phrase: 'Babamın ayak sesleri yaklaştıkça boğazım düğümleniyordu. Her cümle başka birinin başına iş açmıştı.',
    keyCue: 'p3_footsteps_panic',
    meta: {
      cut: 'close_mert',
      speaker: 'narrator',
      clockText: '00:25:00',
      clockRed: true,
    },
  },
  {
    shotId: 29,
    shotTitle: 'Can’ın Büyük Yüzleşmesi!',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P3 + 33.72,
    end: P3 + 44.5,
    phrase: '"Mert beni kurtardığını sandın ama yalanların yüzünden bütün sınıfın gezisi iptal oldu! Gücün varsa neden hep kaçmak için kullanıyorsun?"',
    keyCue: 'p3_can_confrontation',
    meta: {
      cut: 'two_shot',
      speaker: 'can',
      bubble: 'Gücün varsa neden hep kaçmak için kullanıyorsun?!',
      clockText: '00:18:00',
      clockRed: true,
    },
  },
  {
    shotId: 30,
    shotTitle: 'Gerçek Bedel',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P3 + 44.5,
    end: P3 + 57.85,
    phrase: 'Can’ın sözleri canımı acıttı. Kaybettiğimiz geziyi ve arkadaşlarımı gördüm. İlk kez yaptığım seçimin konuştuğunu anladım.',
    keyCue: 'p3_mert_awakening',
    meta: {
      cut: 'crowd_pan',
      speaker: 'narrator',
      clockText: '00:14:00',
      clockRed: true,
    },
  },
  {
    shotId: 31,
    shotTitle: 'Koridorun Sonundaki Baba',
    location: 'school_hallway',
    lighting: 'dusk',
    start: P3 + 57.85,
    end: P3 + 71.74,
    phrase: 'Durdum. Koridorun sonunda öğretmenle konuşan babama, sonra kırmızı dosyaya baktım. Bugün yalanla kurtulsam yarın kimin canı yanacaktı?',
    keyCue: 'p3_dad_and_file',
    meta: {
      cut: 'split_vs',
      speaker: 'narrator',
      clockText: '00:11:00',
      clockRed: true,
    },
  },
  {
    shotId: 32,
    shotTitle: 'Son 10 Saniye & Büyük İtiraf!',
    location: 'classroom',
    lighting: 'dusk',
    start: P3 + 71.74,
    end: P3 + 77.83,
    phrase: 'Sayaç son 10 saniyeye inmişti. Derin bir nefes aldım ve tüm okulun duyacağı şekilde konuştum:',
    keyCue: 'p3_final_10s',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'narrator',
      clockText: '00:00:10',
      clockRed: true,
      badgeText: '⏱️ SON 10 SANİYE!',
      badgeColor: '#DC2626',
    },
  },
  {
    shotId: 32,
    shotTitle: 'İtiraf: Kimse Bozmadı, Ben Yalan Söyledim',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 77.83,
    end: P3 + 89.87,
    phrase: '"Hocam akıllı tahtayı kimse bozmadı, kablo kendi çıktı! Arkadaşımı korumak için yalan söyledim. Temsilcilik de hakkım değildi, sorumluluğu alıyorum!"',
    keyCue: 'p3_confession',
    meta: {
      cut: 'crowd_pan',
      speaker: 'mert',
      bubble: 'Hocam tahtayı kimse bozmadı! Bütün sorumluluğu alıyorum!',
      clockText: '00:00:03',
      clockRed: true,
      badgeText: '🗣️ DÜRÜST İTİRAF',
      badgeColor: '#0EA5E9',
    },
  },
  {
    shotId: 33,
    shotTitle: 'Sayaç 00:00’da Dondu ve Silindi!',
    location: 'classroom',
    lighting: 'day',
    start: P3 + 89.87,
    end: P3 + 100.32,
    phrase: 'Tahtadaki sayaç 0’da dondu ve bir anda yok oldu. Sahte güvenlik görüntüsü silinmiş, tahta kendiliğinden açılmıştı!',
    keyCue: 'p3_counter_shatter',
    meta: {
      cut: 'board_zoom',
      speaker: 'narrator',
      clockText: '00:00:00',
      clockBroken: true,
      magicBurst: true,
      badgeText: '✨ SAYAÇ DURDU & SAHTE KAYIT SİLİNDİ!',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 33,
    shotTitle: 'Müdür Gözlüğünü Düzeltti, Baba Geldi',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 100.32,
    end: P3 + 115.54,
    phrase: 'Müdür şaşkınlıkla gözlüğünü düzeltti. Sonra babam yanıma gelip omzuma dokundu. Artık savunma yapmıyordum.',
    keyCue: 'p3_dad_shoulder',
    meta: {
      cut: 'two_shot',
      speaker: 'narrator',
      clockText: '00:00:00',
      clockBroken: true,
    },
  },
  {
    shotId: 34,
    shotTitle: 'Can’dan Özür & Düğüm Çözülüyor',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 115.54,
    end: P3 + 142.34,
    phrase: 'Müdür dosyayı kapatırken Can’a dönüp "Gerçekten özür dilerim" dedim. Can başını hafifçe salladı, içimdeki düğüm çözüldü.',
    keyCue: 'p3_apology_can',
    meta: {
      cut: 'two_shot',
      speaker: 'mert',
      bubble: 'Can, gerçekten özür dilerim.',
      clockText: '00:00:00',
      clockBroken: true,
      badgeText: '🤝 GERÇEK DOSTLUK',
      badgeColor: '#16A34A',
    },
  },
  {
    shotId: 35,
    shotTitle: 'Baba: Aferin Oğlum!',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 142.34,
    end: P3 + 153.96,
    phrase: 'Babama baktım. "Aferin oğlum. Hatayı kabul etmek herkesten zordur."',
    keyCue: 'p3_dad_proud',
    meta: {
      cut: 'close_speaker',
      speaker: 'baba',
      bubble: 'Aferin oğlum. Hatayı kabul etmek herkesten zordur.',
      clockText: '00:00:00',
      clockBroken: true,
    },
  },
  {
    shotId: 35,
    shotTitle: 'Büyük Ters Köşe: Nasıl Hala Buradasın?!',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 153.96,
    end: P3 + 162.24,
    phrase: '"Bir dakika... Baba! Sayaç bitti, bütün yalanlar bozuldu ama sen hala buradasın! Nasıl yani?"',
    keyCue: 'p3_twist_question',
    meta: {
      cut: 'dramatic_closeup',
      speaker: 'mert',
      bubble: 'Sayaç bitti, yalanlar bozuldu... Sen nasıl hala buradasın?!',
      clockText: '00:00:00',
      clockBroken: true,
      badgeText: '🤯 SON TERS KÖŞE!',
      badgeColor: '#7C3AED',
    },
  },
  {
    shotId: 36,
    shotTitle: 'Sabahın İlk Uçağı Sürprizi!',
    location: 'flashback',
    lighting: 'day',
    start: P3 + 162.24,
    end: P3 + 170.63,
    phrase: '"Sürpriz yapacaktım aslanım, sabahın ilk uçağıyla zaten senin için erken dönmüştüm."',
    keyCue: 'p3_early_flight_twist',
    meta: {
      cut: 'split_vs',
      speaker: 'baba',
      bubble: 'Sabahın ilk uçağıyla senin için erken dönmüştüm aslanım!',
      clockText: '00:00:00',
      clockBroken: true,
      badgeText: '✈️ YALAN DEĞİL · GERÇEK SEVGİ ❤️',
      badgeColor: '#EA580C',
    },
  },
  {
    shotId: 36,
    shotTitle: 'Kapanış Sorusu: İlk Hangi Yalanı Söylerdin?',
    location: 'school_hallway',
    lighting: 'day',
    start: P3 + 170.63,
    end: LONG_YALAN_AUDIO_DURATION + LONG_YALAN_CLOSING_HOLD,
    phrase: 'Peki senin elinde 24 saatlik bu güç olsa, ilk hangi yalanı söylerdin? Yorumlara yaz!',
    keyCue: 'p3_outro_cta',
    meta: {
      cut: 'wide_establish',
      speaker: 'mert',
      bubble: 'Sen olsan ilk hangi yalanı söylerdin? Yorumlara yaz! 👇',
      clockText: '24:00:00',
      clockBroken: true,
      badgeText: '💬 SEN OLSAN İLK NE YALAN SÖYLERDİN?',
      badgeColor: '#2563EB',
    },
  },
];

export const BRIGHT_LONG_YALAN_PHRASES: PhraseCue[] = RAW_SEGMENTS.map((seg, idx) => ({
  id: `long_yalan_p${idx + 1}`,
  shotId: seg.shotId,
  shotTitle: seg.shotTitle,
  phrase: seg.phrase,
  keyCue: seg.keyCue,
  start: Number(seg.start.toFixed(2)),
  end: Number(seg.end.toFixed(2)),
  defaultStart: Number(seg.start.toFixed(2)),
  defaultEnd: Number(seg.end.toFixed(2)),
  location: seg.location,
  lighting: seg.lighting,
}));

export const BRIGHT_LONG_YALAN_META_BY_ID: Record<string, LongBeatMeta> = Object.fromEntries(
  RAW_SEGMENTS.map((seg, idx) => [`long_yalan_p${idx + 1}`, seg.meta])
);

export function buildBrightLongYalanSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byKey = (k: string) => phrases.find((p) => p.keyCue === k);
  const cues: SfxCue[] = [];
  const pushAt = (id: string, key: string, offset: number, kind: SfxCue['kind'], gain = 0.72) => {
    const p = byKey(key);
    if (!p) return;
    cues.push({ id, at: Number((p.start + offset).toFixed(2)), kind, gain });
  };

  // Part 1 cues
  pushAt('ly_door_dad', 'p1_dad_enters', 0.2, 'door_creak', 0.65);
  pushAt('ly_timer_ping', 'p1_timer_appears', 0.1, 'scan_ping', 0.72);
  pushAt('ly_timer_pop', 'p1_timer_appears', 1.4, 'magic_pop', 0.68);
  pushAt('ly_cat_bite', 'p1_notebook_chewed', 0.4, 'bite', 0.78);
  pushAt('ly_cat_pop', 'p1_notebook_chewed', 1.1, 'magic_pop', 0.65);
  pushAt('ly_recess_bell', 'p1_hallway_crowd', 0.05, 'chime', 0.78);
  pushAt('ly_pa_ding', 'p1_pa_announce', 0.02, 'elevator_ding', 0.8);
  pushAt('ly_pa_pop', 'p1_pa_announce', 0.5, 'magic_pop', 0.65);
  pushAt('ly_folder_thud', 'p1_office_folder', 0.6, 'thud', 0.72);
  pushAt('ly_paper_flip', 'p1_duties_list', 0.3, 'paper', 0.65);
  pushAt('ly_bill_sting', 'p1_hidden_bill', 2.4, 'sting_low', 0.75);

  // Part 2 cues
  pushAt('ly_tray_whoosh', 'p2_free_toast', 1.2, 'whoosh', 0.68);
  pushAt('ly_power_down', 'p2_math_blackout', 4.1, 'power_down', 0.85);
  pushAt('ly_tick_1420', 'p2_1420_debt', 0.4, 'clock_tick', 0.78);
  pushAt('ly_tick_1420_2', 'p2_1420_debt', 1.1, 'clock_tick', 0.75);
  pushAt('ly_board_zap', 'p2_smartboard_crash', 3.6, 'zap', 0.82);
  pushAt('ly_board_down', 'p2_smartboard_crash', 4.0, 'power_down', 0.8);
  pushAt('ly_bag_panic', 'p2_cable_in_can_bag', 0.4, 'sting_low', 0.78);
  pushAt('ly_cctv_shutter', 'p2_fake_cctv', 0.5, 'shutter_sting', 0.82);
  pushAt('ly_red_alarm', 'p2_red_06_hours', 2.6, 'siren', 0.58);

  // Part 3 cues
  pushAt('ly_steps_1', 'p3_footsteps_panic', 0.2, 'footstep', 0.78);
  pushAt('ly_steps_2', 'p3_footsteps_panic', 0.85, 'footstep', 0.8);
  pushAt('ly_steps_3', 'p3_footsteps_panic', 1.5, 'footstep', 0.82);
  pushAt('ly_heart_1', 'p3_final_10s', 0.2, 'heartbeat', 0.82);
  pushAt('ly_heart_2', 'p3_final_10s', 1.2, 'heartbeat', 0.82);
  pushAt('ly_tick_final', 'p3_final_10s', 2.1, 'clock_tick', 0.8);
  pushAt('ly_shatter_ice', 'p3_counter_shatter', 0.3, 'ice_shimmer', 0.85);
  pushAt('ly_power_restore', 'p3_counter_shatter', 1.4, 'chime', 0.75);
  pushAt('ly_twist_harp', 'p3_early_flight_twist', 0.2, 'harp_dream', 0.74);
  pushAt('ly_outro_pop', 'p3_outro_cta', 0.4, 'magic_pop', 0.7);

  return cues;
}
