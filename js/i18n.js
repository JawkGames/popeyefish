import { LANGUAGES, deviceLanguage } from './languages.js';
import { read, save } from './save.js';
const rows = {
  en: 'Play|Best|Score|Resume|Menu|Game over|Retry|Next|Paused|Language|Watch ad|Unavailable|Stage|Reel|Victory!|Tap the water, drag to a fish and hold REEL.|Time|Lead',
  tr: 'Oyna|Rekor|Skor|Devam|Menü|Oyun bitti|Yeniden|İleri|Duraklatıldı|Dil|Reklam izle|Kullanılamıyor|Bölüm|Makara|Kazandın!|Suya dokun, balığa sürükle ve MAKARA’ya basılı tut.|Süre|Fark',
  es: 'Jugar|Récord|Puntos|Continuar|Menú|Fin del juego|Reintentar|Siguiente|Pausa|Idioma|Ver anuncio|No disponible|Nivel|Recoger|¡Victoria!|Toca el agua, arrastra al pez y mantén RECOGER pulsado.|Tiempo|Ventaja',
  hi: 'खेलें|सर्वश्रेष्ठ|अंक|जारी रखें|मेनू|खेल खत्म|फिर खेलें|आगे|विराम|भाषा|विज्ञापन देखें|उपलब्ध नहीं|स्तर|खींचें|जीत!|पानी छुएँ, मछली तक खींचें और बटन दबाए रखें।|समय|बढ़त',
  pt: 'Jogar|Recorde|Pontos|Continuar|Menu|Fim de jogo|Repetir|Avançar|Pausa|Idioma|Ver anúncio|Indisponível|Fase|Recolher|Vitória!|Toque na água, arraste até o peixe e segure RECOLHER.|Tempo|Vantagem',
  fil: 'Maglaro|Pinakamataas|Puntos|Ituloy|Menu|Tapos na|Ulitin|Susunod|Nakahinto|Wika|Manood ng ad|Hindi magagamit|Antas|Hilahin|Panalo!|Pindutin ang tubig, i-drag sa isda at pindutin nang matagal ang HILAHIN.|Oras|Lamang',
  id: 'Main|Rekor|Skor|Lanjut|Menu|Permainan usai|Ulangi|Berikut|Jeda|Bahasa|Tonton iklan|Tidak tersedia|Level|Gulung|Menang!|Sentuh air, geser ke ikan dan tahan GULUNG.|Waktu|Selisih',
  ru: 'Играть|Рекорд|Счёт|Продолжить|Меню|Конец игры|Повторить|Далее|Пауза|Язык|Смотреть рекламу|Недоступно|Уровень|Тянуть|Победа!|Коснитесь воды, ведите к рыбе и удерживайте «Тянуть».|Время|Отрыв',
  ko: '시작|최고|점수|계속|메뉴|게임 종료|다시 시도|다음|일시 정지|언어|광고 보기|사용 불가|단계|감기|승리!|물을 터치하고 물고기까지 끈 뒤 감기를 길게 누르세요.|시간|격차',
  ms: 'Main|Terbaik|Skor|Sambung|Menu|Tamat|Cuba lagi|Seterusnya|Jeda|Bahasa|Tonton iklan|Tidak tersedia|Tahap|Gulung|Menang!|Sentuh air, seret ke ikan dan tahan GULUNG.|Masa|Beza',
  it: 'Gioca|Record|Punti|Riprendi|Menu|Fine gioco|Riprova|Avanti|Pausa|Lingua|Guarda annuncio|Non disponibile|Livello|Avvolgi|Vittoria!|Tocca l’acqua, trascina sul pesce e tieni premuto AVVOLGI.|Tempo|Distacco',
  de: 'Spielen|Rekord|Punkte|Weiter|Menü|Spiel vorbei|Nochmal|Weiter|Pause|Sprache|Werbung ansehen|Nicht verfügbar|Level|Einholen|Sieg!|Tippe aufs Wasser, ziehe zum Fisch und halte EINHOLEN gedrückt.|Zeit|Vorsprung',
  fr: 'Jouer|Record|Score|Reprendre|Menu|Partie finie|Réessayer|Suite|Pause|Langue|Voir une pub|Indisponible|Niveau|Mouliner|Victoire !|Touche l’eau, glisse vers le poisson et maintiens MOULINER.|Temps|Avance',
  ar: 'العب|الأفضل|النقاط|متابعة|القائمة|انتهت اللعبة|إعادة|التالي|توقف مؤقت|اللغة|شاهد إعلانًا|غير متاح|المرحلة|اسحب|فزت!|المس الماء واسحب إلى السمكة ثم اضغط مطولًا على زر السحب.|الوقت|الفارق',
  ur: 'کھیلیں|بہترین|اسکور|جاری رکھیں|مینو|کھیل ختم|دوبارہ|اگلا|وقفہ|زبان|اشتہار دیکھیں|دستیاب نہیں|مرحلہ|کھینچیں|فتح!|پانی کو چھوئیں، مچھلی تک لے جائیں اور بٹن دبائے رکھیں۔|وقت|فرق',
  ja: 'プレイ|最高|スコア|再開|メニュー|ゲーム終了|再挑戦|次へ|一時停止|言語|広告を見る|利用不可|ステージ|巻く|勝利！|水面をタップし、魚までドラッグして「巻く」を長押し。|時間|差',
};
const keys =
  'play best score resume menu over retry next pause language ad error stage reel win hint time lead'.split(
    ' ',
  );
export let lang, rtl;
export const t = {};
export function select(code) {
  lang = LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
  rtl = !!lang.rtl;
  const words = rows[lang.code].split('|');
  keys.forEach((k, i) => (t[k] = words[i]));
  save('language', lang.code);
}
select(read('language', deviceLanguage()));
