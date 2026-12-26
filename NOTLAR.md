# Popeye Fish • v0.01

Phaser 4, 1280×720 yatay. Paket adı `com.jawk.popeyefish`. Çalıştırmak için proje kökünde `python -m http.server 8000` komutunu verip tarayıcıda http://localhost:8000 adresini açın. Oyun kaynakları yereldir.

## Yarış

Popeye ve Kaptan Barnacle aynı koyda yarışır. Hedefe ilk ulaşan kazanır. Süre dolarsa önde olmak yetmez. İlk hedef 110 saniyede 30 kg, 30. hedef 90 saniyede 90 kg. Ardından her yarışta yeni bir rastgele parkur gelir. Menü son açılan bölümden başlatır. Rekor, dil ve ses ayarı cihazda saklanır.

- Suya dokunup sürükleyin. Kanca kısa gecikmeyle hedefi izler, ilk temas ettiği balığı alır. Takılınca otomatik çeker. Daha hızlı çekmek için Makara düğmesini basılı tutun.
- Tarayıcıda fareyle sürükleme veya oklar, sağ tuş veya Boşluk ile makara, P ile duraklatma ve O ile tam ekran kullanılır. Uygulamada geri tuşu oyunu duraklatır. Ana menüde iki saniye içinde iki basış uygulamadan çıkar.
- Sırasıyla 2, 3, 5, 6, 9 ve 12 kg. Taçlı altın balık 20 kg. Ağır av daha yavaş gelir. Çizme ve teneke 0 kg.
- Köpekbalığı iki tarafın da avını alır. 8. bölümden itibaren devriyede ani dönüşler görülür, 16. bölümde ikinci köpekbalığı gelir. Denizanası avı kaçırır ve oltayı 0,85 sn titreştirir. Ispanak 6 sn hızlı çekiş sağlar ve köpekbalıklarını uzaklaştırır.
- Kilogram başına 100 puan. Zaferde kalan tam saniye başına 10, ağırlık farkının kilogramı başına 25 puan eklenir. Tekrar deneme bölüm girişindeki puana döner.
- Ses düğmesi sırasıyla müziği kapatır, efektleri de kapatır, ikisini açar.

## AdMob

| Alan | Değer |
| --- | --- |
| appId | ca-app-pub-7983529419004158~8747093670 |
| interstitialId | ca-app-pub-7983529419004158/3438092529 |
| rewardedId | ca-app-pub-7983529419004158/6615754352 |
| rewardedInterstitialId | ca-app-pub-7983529419004158/4396464326 |
| maxAdContentRating | Teen |
| isTestMode | false |

Her üç bölüm sonunda geçiş denenir. Başlangıçtan ve son geçişten itibaren 60 sn, ödülden itibaren 45 sn beklenir. Kaybedince oyun başına bir kez +30 sn verilir. Rakip hedefe varmışsa devamı mümkün kılmak için rakip hedefin 15 kg altına döner ve 6 sn bekler. Her beşinci zaferde sonraki bölüme +20 sn ile başlama teklifi çıkar. Tarayıcıda reklam isteği gönderilmez, ödül doğrudan verilir.

## Geliştirme

Node 22.12+ ile `npm ci`, ardından `npx playwright install chromium` veya kurulu Chromium için CHROME_PATH ortam değişkeni. `npm run sprites` atlası, kapak ile simgeyi oluşturur. `npm test` yarış ve tarayıcı testlerini yürütür. Oyun 1/60 sn sabit adımla çalışır. Uzun süre düşük kare hızında kabarcık, ışın, bitki ve parçacıkları azaltır.

Android hazırlığı için sırasıyla `node scripts/hazirla.js www`, `node scripts/hazirla.js config`, ilk kurulumda `npx cap add android`, ardından `npx cap sync android` ve `node scripts/hazirla.js android` çalıştırılır. Android iş akışı yalnız elle başlatılır. Canlı reklam, sistem çubukları, titreşim ve çentik davranışını yayından önce gerçek cihazda kontrol edin.
