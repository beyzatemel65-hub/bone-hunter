# 🐶 Kemik Avcısı (Bone Hunter)

Siyah bir köpeğin, süre bitmeden zorlu parkurlardaki bütün kemikleri toplamaya çalıştığı bir mobil platform oyunu.
**Expo / React Native** ile yazıldı. iOS, Android ve web tarayıcısında çalışır.

**▶ Tarayıcıda oyna:** https://beyzatemel65-hub.github.io/bone-hunter/

![Testler](https://github.com/beyzatemel65-hub/bone-hunter/actions/workflows/test.yml/badge.svg)

<p align="center">
  <img src="docs/screenshots/menu.png" width="49%" alt="Ana menü" />
  <img src="docs/screenshots/park.png" width="49%" alt="Park bölümü" />
  <img src="docs/screenshots/sehir.png" width="49%" alt="Şehir bölümü" />
  <img src="docs/screenshots/gece.png" width="49%" alt="Gece Parkuru bölümü" />
</p>

## Oynanış

- Her bölümde belli bir süre ve parkura dağılmış kemikler var. Amaç, süre bitmeden **bütün kemikleri** toplamak.
- Dikene ya da havada uçan **kuşlara** çarparsan veya boşluğa düşersen son kontrol noktasına dönersin ve **3 saniye** kaybedersin.
- Ne kadar çok süre kalırsa o kadar çok yıldız kazanırsın (1–3 ★). Bir bölümü bitirmek sonrakini açar.

| Bölüm | Kemik | Süre | Yenilik |
|---|---|---|---|
| 1. Park | 8 | 45 sn | Temel zıplama, boşluklar, ilk kuş |
| 2. Şehir | 10 | 55 sn | Hareketli platformlar, dikenler, kuşlar |
| 3. Gece Parkuru | 12 | 60 sn | Kule tırmanışı, art arda hareketli platformlar |

### Kontroller

| | Telefon | Bilgisayar (web) |
|---|---|---|
| Yürü | Ekranın sol yarısına dokun (◀ ▶) | ← → veya A D |
| Zıpla | Ekranın sağ yarısına dokun | Boşluk, ↑ veya W |
| Çift zıplama | Havadayken bir kez daha dokun | Havadayken bir kez daha bas |
| Duraklat | Sağ üstteki II düğmesi | Esc veya P |

Parmağı erken kaldırırsan zıplama kısalır, basılı tutarsan köpek daha yükseğe çıkar.

## Teknik Detaylar

- **Kuşlar:** Belirli bir alanda gidip gelen, kanat çırpan uçan engeller. Konumları zamana bağlı bir fonksiyonla hesaplanıyor, böylece hem oyun mantığı hem çizim aynı formülü kullanıyor.
- **Kendi fizik motoru:** Yerçekimi, ivmelenme, katı bloklar ve alttan geçilebilen tek yönlü platformlarla AABB çarpışma tespiti. Oyunun daha akıcı hissettirmesi için *coyote time* (kenardan düştükten hemen sonra zıplayabilme), *jump buffer* (yere inmeden az önce basılan zıplamayı hatırlama) ve değişken zıplama yüksekliği var.
- **Sabit zaman adımlı oyun döngüsü:** `requestAnimationFrame` ile çalışır ve fizik her zaman 1/120 saniyelik adımlarla hesaplanır. Böylece oyun hızlı ve yavaş telefonlarda aynı şekilde davranır.
- **Mantık ile çizim ayrı:** `src/game/engine.js` React'ten tamamen bağımsız, saf JavaScript. Bu sayede oyun mantığı Node.js'te doğrudan test edilebiliyor.
- **Çoklu dokunuş:** Tek bir dokunma katmanı bütün parmakları okur. Böylece aynı anda hem yürünüp hem zıplanabilir.
- **Resim dosyası yok:** Köpek, kemikler ve arka planlar tamamen React Native `View` bileşenleriyle çiziliyor. Arka planda paralaks kaydırma var.
- **Performans:** Değişmeyen bölüm parçaları `React.memo` ile her karede yeniden çizilmiyor. Kamera köpeği yumuşak bir geçişle takip ediyor.
- **İlerleme kaydı:** Yıldızlar ve en iyi süreler `AsyncStorage` ile cihazda saklanıyor.
- **Otomatik testler:** Fizik ve kurallar için birim testleri var. Bunlara ek olarak bir *ışın araması (beam search)* botu her bölümü kendi kendine oynayarak bölümlerin gerçekten bitirilebildiğini doğruluyor.
- **CI/CD:** GitHub Actions her `push`'ta testleri çalıştırıyor ve web sürümünü GitHub Pages'te yayınlıyor.

## Proje Yapısı

```
App.js                     Ekran yönetimi (menü ↔ oyun), yön kilidi, ilerleme
src/
  game/
    constants.js           Fizik sabitleri
    engine.js              Oyun motoru (fizik, çarpışma, kurallar)
    levels.js              Bölüm tasarımları
    storage.js             İlerleme kaydı
  components/
    Dog.js, Bone.js        Karakter ve kemik çizimleri
    Bird.js                Uçan kuş engeli
    World.js               Arka plan, zemin, platformlar, dikenler, bayraklar
    themes.js              Bölüm renk paletleri
  screens/
    MenuScreen.js          Ana menü ve bölüm seçimi
    GameScreen.js          Oyun döngüsü, kontroller, HUD, sonuç ekranı
tests/
  engine.test.mjs          Motor testleri ve bölüm çözücü bot
```

## Çalıştırma

Gerekenler: [Node.js](https://nodejs.org) 20 veya üstü. Telefonda denemek için App Store / Google Play'den **Expo Go** uygulaması.

```bash
npm install
npx expo start      # QR kodu Expo Go ile okut
npm run web         # tarayıcıda aç
npm test            # testleri çalıştır
```

## Yeni Bölüm Eklemek

Bölümler `src/game/levels.js` içinde veri olarak tanımlanır. Yeni bir nesne eklemek yeterli:

```js
{
  name: 'Yeni Bölüm', theme: 'park', time: 50, width: 3000,
  start: { x: 60, y: 340 },
  solids: [ground(0, 800), block(500, 300, 60, 40)],
  ledges: [ledge(300, 250, 140)],
  movers: [mover(900, 280, 90, 60, 0, 3)],
  spikes: [spikes(650, 4)],
  birds: [bird(900, 220, 150, 70)],
  checkpoints: [checkpoint(1000)],
  bones: [bone(370, 215)],
}
```

`npm test` yeni bölümün bitirilebilir olup olmadığını da kontrol eder.

---

*English:* **Kemik Avcısı** ("Bone Hunter") is a time-attack mobile platformer built with Expo / React Native. A black dog has to collect every bone on the course before the timer runs out. It features a custom physics engine kept separate from the UI (with coyote time, jump buffering and one-way and moving platforms), a fixed-timestep game loop, multi-touch controls, unit tests plus a beam-search bot that proves each level is beatable, and CI/CD with GitHub Actions and Pages.

## Lisans

[MIT](LICENSE) © 2026 Beyza Temel
