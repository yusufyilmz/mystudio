# MyStudio Figma sayfa planı

**Amaç** — [Figma dosyasındaki](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio) 18 sayfayı beşe indirmek. Dört proje ayrı sayfalarda, ortak bileşenler tek bir kütüphanede.

**Durum** — 2 Ocak 2027’de [beş sayfalı sürüm](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?version-id=2439918300026369021) kaydedildi. [Önceki sürüm](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?version-id=2439917965022445370) ve [kontrol sonuçları](#tamamlanma-kanıtları) kayıtlı. Bölüm bağlantıları canlı tasarımları açar. Akış listesinde henüz tasarlanmamış ekranlar da var.

[DevStudio](#devstudio) · [DevPortfolio](#devportfolio) · [PageForge](#pageforge) · [Mezatonline](#mezatonline) · [Shared Packages](#shared-packages) · [Taşıma planı](#taşıma-planı) · [Kontrol listesi](#uygulama-kontrol-listesi)

## Figma’da son görünüm

Sol menüde yalnızca beş sayfa var. Örneğin **DevPortfolio** sayfasını açtığınızda, ana sayfadan yayımlanmış portfolyoya kadar altı bölümü aynı çalışma alanında göreceksiniz. Mevcut masaüstü ve telefon tasarımları birlikte duruyor.

![Önerilen düzende sol menüde beş sayfa, DevPortfolio sayfasında altı bölüm ve her bölümde masaüstü ile telefon tasarımları](2027-01-02-figma-pages.png)

_Ekran tasarımları temsilidir. Figma’da aramayı kolaylaştırmak için sayfa, bölüm ve çerçeve adları İngilizce bırakıldı._

| Sol menüdeki sayfa | Kapsam | İlk incelenecek akış |
| --- | --- | --- |
| **[DevStudio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=753-10874)** | Kişisel çalışma alanı, takvim, iş takibi, spor ve yorum yönetimi | Web sitesi oluşturmadan kişisel bir araca girin. |
| **[DevPortfolio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57982)** | İlk kurulum, portfolyo düzenleme, CV ve yayınlama | Bir düzen seçin, profili düzenleyin ve yalnızca size açık bir CV indirin. |
| **[PageForge](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57985)** | Şablonlar, site oluşturma, sayfa düzenleme ve yayınlama | Şablonla site oluşturun, bir sayfa ekleyin ve siteyi önizleyin. |
| **[Mezatonline](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4355-24128)** | Kendine ait tasarım ve geliştirme panosu olan açık artırma platformu | Telefonda filtre paneli kapalıyken kataloğu sıralayın. |
| **[Shared Packages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041)** | Ortak arayüz bileşenleri, görsel varlıklar, hazır bölümler ve Section Builder | Hakkımda bölümünü düzenleyip tekrar açın. Yayındaki içeriğin değişmediğini doğrulayın. |

**Sayfa → Bölüm → Çerçeve.** Örneğin `DevPortfolio` sayfasında `DevPortfolio - Create Portfolio` bölümünü açın. `Portfolio · details / Desktop (1440)` ve `Portfolio · details / Mobile (375)` çerçevelerini karşılaştırın. Bölümün başındaki proje adı, arama sonuçlarında ve paylaşılan bağlantılarda ekranın hangi ürüne ait olduğunu gösterir.

Kapak, dizin, platform, şablon, prototip, arşiv veya her ürünün bileşenleri için ayrı sayfa açmayın. Her proje kendi `Home Page` bölümüyle, Shared Packages ise `Foundations` ile başlasın. Ana akış önce gelsin. İlgili ekran durumlarını yanına yerleştirin.

## Bölümler

Her satır, ilgili proje veya kütüphane sayfasındaki bir Figma bölümünü gösterir. Son sütundaki kodlarla [akış listesindeki](#akış-listesi) ilgili görevlere ve kontrollere ulaşabilirsiniz.

### DevStudio

| Bölüm | İçerik | Akış |
| --- | --- | --- |
| [DevStudio - Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20010) | Kişisel ana ekran, giriş sonrası dönüş, sitesi olmayan kullanıcı, mevcut siteler ve kısayollar | W1, W7 |
| [DevStudio - Calendar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20011) | Ay, hafta, gün, görev ekleme ve düzenleme, hatırlatıcılar ve dış hizmet bağlantıları | W2, W8 |
| [DevStudio - Jobs](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20012) | İş ilanı arama, ilan ekleme, kaydedilen ilanlar, iş takibi, başvurular ve yönlendirilen bildirimler | W3 |
| [DevStudio - Fitness](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20013) | Bugünün programı, haftalık görünüm, antrenman, öğün ve günlük ilerleme | W4 |
| [DevStudio - Reviews](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20014) | Yalnızca moderatörlere açık giriş, bekleyen yorumlar, onay veya ret, yeniden deneme ve geri dönüş | W5 |
| [DevStudio - Assistant](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20015) | Tam sayfa sohbet, sohbet paneli, kullanım bilgileri ve kaydedilen yanıtlar | W11, W12 |
| [DevStudio - Account](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20016) | Dil, faturalandırma, bağlantılar, bildirimler ve oturumu kapatma | W6, W7, W9 |
| [DevStudio - Boards](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20017) | Yönetici çalışma alanı ve öneri olarak işaretlenmiş kişisel pano tasarımı | W10 |

Oluşturma işlemini ilgili aracın içinde tutun. Takvimde **Görev ekle**, iş takibinde **İlan ekle** eylemini kullanın. İkisine de ana ekrandan kısayol verilebilir. Site oluşturma PageForge’a, portfolyo oluşturma DevPortfolio’ya ait. Bugün görünümü, kişisel panolar ve yapay zekâ gelen kutusu gibi henüz kullanıma açılmamış özellikleri öneri olarak işaretleyin.

### DevPortfolio

| Bölüm | İçerik | Akış |
| --- | --- | --- |
| [DevPortfolio - Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20018) | Ürün tanıtımı, örnekler, düzen önizlemesi ve oturum açma | D1, F1 |
| [DevPortfolio - Create Portfolio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20019) | Seçilen düzen, profil bilgileri, JSON içeriğini aktarmadan önce inceleme ve yarım kalan kuruluma dönme | D1 |
| [DevPortfolio - Portfolio Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20020) | İçerik, tasarım, sıralama, medya, sürüm geçmişi, kurtarma ve önizleme | D2–D4, D8 |
| [DevPortfolio - CV Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20021) | Alan görünürlüğü, alternatif CV’ler, kayıtlı sürümler ve kişisel PDF | D5 |
| [DevPortfolio - Publish](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20022) | Site ve CV’yi gözden geçirme, yayın zamanlama, parola koruması ve yayından kaldırma | D6 |
| [DevPortfolio - Public Portfolio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20023) | Yayındaki profil, herkese açık CV, ziyaretçi sohbeti, erişim kontrolü ve içeriğe ulaşılamayan durumlar | D7 |

Karşılaştırma için mevcut Studio düzenleyicisini portfolyo düzenleyicisinin yanında gösterin. Ziyaretçi bağlantısını bugün Studio sunsa da herkese açık portfolyo tasarımının tek kaynağı DevPortfolio olsun.

### PageForge

| Bölüm | İçerik | Akış |
| --- | --- | --- |
| [PageForge - Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20024) | Ürün girişi, site listesi, henüz site yokken gösterilen ekran ve siteye geri dönüş | F1, F3 |
| [PageForge - Templates](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20025) | Şablonlara göz atma, ayrıntılar, başlangıç tasarımları, canlı önizleme ve uygulama | F2 |
| [PageForge - Create Website](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20026) | Boş siteyle başlama, şablonla kurulum, içe aktarma, yapay zekâ önerisi ve site adresi | F2 |
| [PageForge - Website Settings](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20027) | Site menüsü, alan adları, diller, medya, koleksiyonlar ve site uygulamaları | F3, F5 |
| [PageForge - Create Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20028) | Mevcut siteye boş bir sayfa veya şablondan bir sayfa ekleme | F2, F3 |
| [PageForge - Page Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20029) | Sayfa yapısı, yerleşim, bölüm seçimi, özellik paneli ve kurtarma | F3, S1–S3 |
| [PageForge - Preview & Publish](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20030) | Farklı ekran genişliklerinde önizleme, hedef kitle, kontroller, yayınlama ve hatalar | F4 |
| [PageForge - Published Website](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20031) | Ziyaretçi sayfaları, koleksiyon ayrıntıları ve yayına uygun örnekler | F4, F5 |

**Create Website** yeni bir site oluşturur. **Create Page** seçili siteye sayfa ekler. Düzenleyicide ortak Section Builder bileşenlerinin bağlı örneklerini kullanın. Mevcut rotaları Studio sunsa da PageForge’un tasarımları ayrı bir projede yer alır.

### Mezatonline

| Bölüm | İçerik | Mevcut ekran grupları |
| --- | --- | --- |
| [Mezatonline - Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20032) | Ana sayfa, oturum açma ve herkese açık gizlilik bildirimi | 01, 04, 20 |
| [Mezatonline - Auctions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20033) | Katalog, lot ayrıntıları, teklif verme, teklif koşulları ve özel etkinlikler | 02–03, 19, 21 |
| [Mezatonline - Account](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20034) | Profil, sipariş ayrıntıları, bildirimler, satın alınanlar ve kaydedilenler | 05, 11, 22–24 |
| [Mezatonline - Shop](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20035) | Mağaza, ürün ayrıntıları, düzenleme, ilanlar, başvurular, kurallar ve doğrulama | 06–10, 12–13 |
| [Mezatonline - Moderation](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20036) | Ürün, müzayede ve işletme kararları, incelemeler ve yetkisiz erişim durumları | 14–17 |
| [Mezatonline - Live Auctions](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20037) | İzleyici ve satıcı ekranları, kurulum, operatör onayı ve herkese açık oturum | 25–29 |

Görevleri bulmayı kolaylaştırmak için 28 ekran grubunun numaralarını koruyun. Türkçe ve İngilizce sürümleri yan yana tutun. Yalnızca Mezatonline’da kullanılan 18, 18b ve 18c bileşenlerini aynı sayfada [tek bir yerel bölümde](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20038) toplayın. M1–M3 işlerini Mezatonline’ın kendi panosunda takip edin.

### Shared Packages

| Bölüm | Ortak kullanılan öğeler |
| --- | --- |
| [Shared Packages - Foundations](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20039) | Tasarım değişkenleri, renkler, tipografi, boşluklar, efektler, hareket ve odak göstergeleri |
| [Shared Packages - Components](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20040) | Kontroller, formlar, gezinme, yerleşim, açılır paneller ve geri bildirim |
| [Shared Packages - Assets](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20041) | Ürünlerin ortak kullandığı simgeler, çizimler, görseller ve yer tutucular |
| [Shared Packages - Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20042) | Yeniden kullanılabilen bölüm yapıları, içerik grupları ve hazır ayarlar |
| [Shared Packages - Section Builder](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5751-272182) | Ortak düzenleyici alanı, seçim, yerleşim kontrolleri, özellik paneli ve mobil alt panel |

**Yinelenen bileşenleri azaltın.** Aynı davranış için tek ana bileşen kullanın. Durum, metin ve simge farklılıklarını mevcut özellikler, varyantlar ve içerik alanlarıyla yönetin. Tek ürüne özgü parçaları ilgili ekranla birlikte tutun. Bir ekranı yalnızca gerçekten tekrar kullanılıyorsa bileşene dönüştürün. Birleştirmeden önce yerel değişiklikleri, varyantları ve bileşenin kullanıldığı yerleri karşılaştırın. Kaç bileşen ailesinin birleştiğini ve hangilerinin neden ayrı kaldığını kaydedin.

## Çalışma alanının düzeni

- Bölümleri kullanım sırasına göre, aralarında gereksiz boşluk bırakmadan dizin. Masaüstü ve telefon tasarımlarını yan yana koyun. Yalnızca yerleşimin değiştiği durumlarda tablet görünümü ekleyin.
- Yükleniyor, boş, erişim reddedildi, hata ve kurtarma durumlarını ilgili ekranın altında gruplayın. Birden fazla ekranda aynı davranış varsa ortak örnek kullanın.
- Önce onaylı tasarımları gösterin. Önerileri ilgili bölüm içinde etiketleyin ve ana prototipin dışında tutun. Tasarımına henüz başlanmamış fikirleri görev panosunda bırakın.
- Her ekranın tek bir ana tasarımı olsun. Diğer ürünlerden bu tasarıma bağlantı verin. Yönlendirme, tema, alternatif adres veya proje dizini için aynı çerçeveyi çoğaltmayın.

## Taşıma planı

**Kapsam** — Figma’daki sayfaları yeniden düzenleyin, aynı işi yapan bileşenleri birleştirin ve tasarımları mevcut görevleriyle eşleştirin. Dört ürün adı, tasarımların hangi projeye ait olduğunu belirtir. Uygulama rotaları, kod, yayınlama ve dağıtım süreçleri değişmeyecek.

Mevcut sayfalardan beşinin kimliği korundu. Aşağıdaki tablonun ilk sütunundaki sayfa bağlantıları düzenleme öncesi sürümü açar. Güncel bölüm bağlantıları [yukarıdaki listede](#bölümler).

<details>
<summary>Mevcut 18 sayfa ve bileşenleri nereye taşınacak?</summary>

| Mevcut sayfa veya grup | Hedef | Yapılacak işlem |
| --- | --- | --- |
| [App Pages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=753-10874&version-id=2439917965022445370) | **DevStudio** | Kişisel araçları burada toplayın. Ziyaretçi ve site yapılandırma örneklerini PageForge’a taşıyın. [Kısayolları](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4421-2494) ana sayfaya ekleyin. [Ticaret ekranlarını](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4453-7470) gelecek dönem önerisi olarak tutun. |
| [Marketing & Access](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57982&version-id=2439917965022445370) | **DevPortfolio** | Home Page ve Create Portfolio bölümlerini burada oluşturun. Site tanıtım örneklerini PageForge’a, kişisel çalışma alanına girişi DevStudio’ya, ortak erişim kontrollerini Shared Packages’a taşıyın. |
| [Site Editor](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57985&version-id=2439917965022445370) | **PageForge** | Site düzenleyicisi burada kalsın. [Portfolyo ve CV’yi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19061) DevPortfolio’ya, [hesap ekranlarını](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5486-131389) DevStudio’ya, [düzenleyicinin ana bileşenini](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1344-3205) Shared Packages’a taşıyın. |
| [Mezatonline](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4355-24128&version-id=2439917965022445370) | **Mezatonline** | Mevcut ekranları altı ürün bölümünde gruplayın. Dil sürümlerini ve üç yerel bileşen ailesini aynı sayfada tutun. |
| [@mystudio/ui](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1174-1041&version-id=2439917965022445370) | **Shared Packages** | [Düzenleyicileri](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-72399), [planlama](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-52035), [sosyal özellikler](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-26828) ve [klavye odağı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4720-24241) örneklerini diğer kontrollerle birlikte beş kütüphane bölümüne dağıtın. |
| [Assets](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1210-1040&version-id=2439917965022445370) ve [Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2135-843&version-id=2439917965022445370) | Shared Packages | [Görselleri](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3475-27267), [bölüm yapılarını](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3352-36044) ve [bölüm şablonlarını](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3352-36045) aktarın. Tam site şablonları PageForge’da kalsın. |
| [Dashboard & Site Management](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57983&version-id=2439917965022445370) | DevStudio ve PageForge | Kişisel ana ekranı DevStudio’ya, site oluşturma ve yönetimi ekranlarını PageForge’a taşıyın. |
| [AI & Assistant](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57987&version-id=2439917965022445370) ve [Account & Billing](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57988&version-id=2439917965022445370) | DevStudio ve PageForge | [Kişisel sohbeti](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19883) ve [faturalandırmayı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19880) DevStudio’ya taşıyın. [Yapay zekâyla site oluşturmayı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19854) PageForge’daki Create Website bölümüne ekleyin. |
| [Site Creation](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57984&version-id=2439917965022445370) ve [Preview & Publishing](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57986&version-id=2439917965022445370) | PageForge | Site ve sayfa oluşturma akışlarını ayırın. Önizlemeler ile yayınlama akışını yan yana yerleştirin. |
| [Discovery & Details](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=741-57941&version-id=2439917965022445370), [Preview & Application](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57989&version-id=2439917965022445370) ve [Template Pages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=527-314&version-id=2439917965022445370) | PageForge | Şablonları inceleme, önizleme ve uygulama adımlarını Templates altında birleştirin. [Portfolyo yerleşimini](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2135-860) örnek olarak tutun. Ortak bölümün ana bileşenini kütüphanede yönetin. |
| [Website Pages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=103-314&version-id=2439917965022445370) | PageForge ve DevPortfolio | Herkese açık portfolyoyu, CV’yi ve ziyaretçi sohbetini DevPortfolio’ya taşıyın. Diğer yayındaki sayfalar PageForge’a ait. |
| [Cover](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2-287&version-id=2439917965022445370) ve [Platform directory](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57981&version-id=2439917965022445370) | Ayrı sayfa açılmayacak | [Dizin](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2446-856) ve [uygulama listesi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4649-234651) yerine doğrudan bölüm bağlantılarını kullanın. [Studio](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2447-918) ve [şablon](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2447-921) prototiplerinin kısayollarını kontrol edin. Bu sayfaları kaldırmadan önce başka yerde bulunmayan örnekleri taşıyın. |

**Bağlantıların taşınması.** İki uygulamanın panolarında 47 farklı tasarım bağlantısı var. Başlangıçta iki hedef doğrudan bir Figma sayfasıydı. App Pages sayfasını DevStudio için kullanmak, [STU-APP](https://app.notion.com/p/44531f7bdb5681fbb8dcf290f7fd0ac5) ve [STU-APP-01](https://app.notion.com/p/44531f7bdb5681b6b44de17e3acc7d6d) bağlantılarının aynı projeye yönelmesini sağlar. Account & Billing sayfası kaldırılmadan önce [STU-PG-05.06](https://app.notion.com/p/44531f7bdb5681fe8109ebb6b294d873) kartındaki `1196:57988` hedefi [Account](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20016) bölümüne taşındı. Diğer 45 bağlantının hedef kimlikleri değişmedi. [Depodaki tasarım dizini](../designs/ui-review.md#figma-library) yeni sayfaları gösteriyor. Akış listesindeki bağlantılar güncel tasarımlara gider.

</details>

## Akış listesi

Bu liste, DevPortfolio ve DevStudio’daki 67 açık kartın tamamını, ortak çalışmaları ve Mezatonline’ın ayrı görev listesini kapsar. Her satır, yukarıdaki bölümlerden birinde yapılacak bir tasarım kontrolünü açıklar.

İlk sürüm için [portfolyo hedeflerini](https://app.notion.com/p/44531f7bdb56817492f8c0e4f977d960) ve [kişisel çalışma alanının gereksinimlerini](https://app.notion.com/p/44531f7bdb568181a513c68b6bb582b6) esas alın. Her satırda hedef kullanıcıyı, başlangıç noktasını, mevcut tasarımı ve beklenen sonucu bulabilirsiniz. Önce mevcut tasarımı **inceleyin**. Eksik ekranları ana bileşenlere bağlı örneklerle **oluşturun**. Ortak bir kontrolü ancak aynı eksikliği farklı kullanım yerlerinde doğruladıktan sonra **genişletin**. Ürüne özgü izinler ve metinler ilgili uygulamada kalsın.

<details>
<summary>DevStudio · kişisel araçlar ve erişim</summary>

[Uygulama haritasını](https://app.notion.com/p/44531f7bdb56815bb1ebfa5e938cdd07) ve [erişim kurallarını](https://app.notion.com/p/44531f7bdb5681679c84d5af2a2113ae) izleyin. Kapsamı [STU-APP](https://app.notion.com/p/44531f7bdb5681fbb8dcf290f7fd0ac5), tasarım incelemesini [STU-APP-01](https://app.notion.com/p/44531f7bdb5681b6b44de17e3acc7d6d) üzerinden takip edin. İlk beş satır temel akışı oluşturur.

| Kimlik ve görev | Mevcut davranış ve Figma referansı | Sonraki incelemede gösterilecekler |
| --- | --- | --- |
| W1 · Oturum açıldıktan sonraki ana sayfa · [DS-01](https://app.notion.com/p/44531f7bdb5681e5bf33e68293472d35), [DS-03](https://app.notion.com/p/44531f7bdb5681c1b00beba9b376b6ff), [DS-04](https://app.notion.com/p/44531f7bdb5681d1a78be524bd024b88) | `/studio` için [masaüstü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=460-5726) ve [telefon](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=460-5906) tasarımları var. [Management](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7687) bölümünde [My Pages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4421-2494) kısayolları yer alıyor. | Hiç sitesi olmayan, birden fazla sitesi olan ve site oluşturucusu kapalı kullanıcılar Calendar, Jobs ve Fitness’a tek adımda ulaşabilsin. Hesaba, mevcut sitelere ve önceki portfolyo düzenleyicisine erişimi koruyun. Her uygulama kendi oturumunu doğrulasın. Hesap değiştiğinde veya oturum süresi dolduğunda önceki kullanıcının verileri görünmesin. |
| W2 · Calendar · [PFG-089](https://app.notion.com/p/44531f7bdb56817cafdccecd188d6aa1), [USR-PG-09.04](https://app.notion.com/p/44531f7bdb56811e8c18eb11ff48abb2), [STU-APP-03](https://app.notion.com/p/44531f7bdb56814a9209f93ed2f8afa3) | [Calendar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7690) ekranı `/studio/calendar` adresinde. [Kişisel bağlantı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-33657) tasarımında hesap seçimi ve bağlantı süresinin dolması ele alınmış. | Ay, hafta, seçili gün, kaynak filtresi ve yerel görev penceresini inceleyin. Bağlantı yokken, Google öğeleri salt okunur olduğunda, erişim iptal edildiğinde ve yenileme başarısız olduğunda ne olacağını gösterin. Kullanıcı yeniden deneyebilsin ve yerel görevlerini düzenleyebilsin. |
| W3 · Jobs · [PFG-042](https://app.notion.com/p/44531f7bdb5681e3b216f375d90d6933), [PFG-105](https://app.notion.com/p/44531f7bdb56813baac2c99f7eaa2780), [USR-PG-09.07](https://app.notion.com/p/44531f7bdb568180bc24e8820c913f43) | [Career](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7693) ekranı `/studio/jobs` adresinde. [Jobs](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5706) bölümünde [hesap sahibinin telefon görünümü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1222-5739) ve [herkese açık önizleme](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1222-5763) var. [İlan bildirimleri](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-36398) ayrı ele alınıyor. | Discover, Saved, Tracker, Applications ve Settings sekmelerini inceleyin. Elle ilan eklemeyi ve yönlendirilen bildirimleri gözden geçirmeyi gösterin. Yinelenen ilan, eksik puan, kapalı e-posta yönlendirmesi ve aynı sekmede yeniden deneme durumlarını kapsayın. Notlar gizli kalsın. |
| W4 · Fitness · [PFG-035](https://app.notion.com/p/44531f7bdb56813d82bdc4a81fa78743), [PFG-096](https://app.notion.com/p/44531f7bdb56816ba256c80432ac2fa8), [USR-PG-09.05](https://app.notion.com/p/44531f7bdb5681b4af95c9b2e10ec224) | [Fitness](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7691) ekranı `/studio/fitness` adresinde. [Dashboard](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5701), [Today](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19863), [hafta](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19864), [antrenman](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19865), [öğün](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19866) ve [hatırlatıcılar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19867). | Boş, kısmen tamamlanmış ve tamamlanmış günleri inceleyin. Bir öğünü ve iki antrenmanı açıp her seferinde yerel saate göre aynı güne dönün. Güncelliğini yitirmiş verileri, hatırlatma saatini ve cihaz kaydını ayrı ayrı gösterin. Ayrıntılı kontrolleri [PFG-097](https://app.notion.com/p/44531f7bdb5681308a38e30d9007c9c8), [PFG-098](https://app.notion.com/p/44531f7bdb5681319334c0fa1214b123), [PFG-099](https://app.notion.com/p/44531f7bdb5681c6a396cfb2c9623f1d) ve [PFG-100](https://app.notion.com/p/44531f7bdb56816d9624e31d0515e16c) kartlarında takip edin. |
| W5 · Moderatör · [DS-02](https://app.notion.com/p/44531f7bdb56813eb31cdc4314f31152) | `/studio/reviews` yetkili kullanıcıyı kendi portfolyo düzenleyicisine yönlendiriyor. İnceleme kuyruğu için ayrı bir Figma çerçevesi doğrulanamadı. | Tasarıma başlamadan önce mevcut sekmenin görüntüsünü alın. Bekleyen kayıtları, başarısız işlemi, yeniden denemeyi, onayı, reddi, boş kuyruğu ve Studio’ya dönüşü gösterin. Moderasyon yetkisi olmayan kullanıcılara kısayolu göstermeyin. Varsayılan olarak yetki kontrolü yapan mevcut yönlendirmeyi koruyun. |
| W6 · Hesap · [STU-PG-05.06](https://app.notion.com/p/44531f7bdb5681fe8109ebb6b294d873), [USR-PG-09.01](https://app.notion.com/p/44531f7bdb5681c5b936de63cef70bd2) | `/studio/account` dil seçimi sunuyor. `/studio/billing` kullanım bilgilerini ve ödeme sonrası dönüşü içeriyor. [Hesap](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5486-131389) ve [faturalandırma](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19881) şu anda farklı sayfalarda. | İkisini Account altında toplayın. Değişikliklerin kaydedildiği ve kaydedilemediği durumları inceleyin. Test ortamında ödeme sonrası dönüşü ayrıca gösterin. Henüz desteklenmeyen ayarları öneri olarak işaretleyin. |
| W7 · Kısayollar ve izinler · [STU-APP-15](https://app.notion.com/p/44531f7bdb56813abfa3d9c1414e4007), [STU-APP-02](https://app.notion.com/p/44531f7bdb5681c9906ff875dcad50c2) | [My Pages](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4421-2494) ve [Connections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-34848) öneri aşamasında. | Mevcut sabitleme, yeniden adlandırma, klavyeyle sıralama ve sabitlemeyi kaldırma işlemlerini kullanın. Sağlayıcı akışlarına geçmeden önce kaynağı, istenen yetkiyi, izin reddini, sürenin dolmasını ve bağlantıyı kesmeyi gösterin. |
| W8 · Planlama · [USR-PG-09.02](https://app.notion.com/p/44531f7bdb5681979addeb95187feab0), [PFG-039](https://app.notion.com/p/44531f7bdb568170920aee7693a99069), [PFG-094](https://app.notion.com/p/44531f7bdb568113a9dfe6b10d4db168), [PFG-095](https://app.notion.com/p/44531f7bdb5681ef9012dc903ed72488), [STU-APP-13](https://app.notion.com/p/44531f7bdb5681659e80fe92c217a20b) | Calendar’da görevler düzenlenebiliyor. [Productivity](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7688) bölümünde [Tasks](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5695) ile eski site tasarımlarının [gün](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19861) ve [hafta](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19862) görünümleri bir arada. [Today](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-35839) ve kişisel [gün](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4415-2199) ve [hafta](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4415-2204) ekranları öneri aşamasında. | Tüm görünümleri aynı görev kaynağından besleyin. Tarihi değiştirin, bir görevi tamamlayın ve geri dönün. Kısayolları günlük ajandadan ayrı tutun. |
| W9 · Bildirimler · [USR-PG-09.NOTIFICATIONS](https://app.notion.com/p/44531f7bdb5681379242cca9863bf98c), [STU-APP-05](https://app.notion.com/p/44531f7bdb568183afcdd72a18dd9743), [STU-APP-06](https://app.notion.com/p/44531f7bdb5681c78c31e4923d530946) | Her aracın kendi bildirim kontrolleri var. [Ortak gelen kutusu](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2361-1356), [abonelik görünümü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-33112) ve [hatırlatıcılar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5696) referans olarak kullanılabilir. | Okunmamış bildirimi, okundu olarak işaretlemeyi, ertelemeyi, iptali, anlık bildirim izninin reddini ve cihaz bazında izin vermeyi inceleyin. Bildirimi kapatmak ilgili kaydı silmesin. |
| W10 · Panolar · [USR-PG-09.03](https://app.notion.com/p/44531f7bdb56814fba8bc84a6a086b61), [PFG-040](https://app.notion.com/p/44531f7bdb56812c9e2cee174414800b), [STU-APP-04](https://app.notion.com/p/44531f7bdb56813098b3f18c1584802f), [PFG-102](https://app.notion.com/p/44531f7bdb5681889937d69f6aac6874), [PFG-103](https://app.notion.com/p/44531f7bdb56814d8964e256fc97f199) | `/studio/trello` yalnızca yöneticilere açık. [Proje yönetimi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7689) bölümünde [kişisel Trello bağlantısı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-34127) ve [panolar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5697) için [liste](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19875) ve [pano](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19876) görünümleri var. | Hesap sahibinin verdiği izni, kaynak seçimini, panoyu, doğrudan bağlantıyla açılan kartı ve erişim iptalini gösterin. Kişisel erişim sağlanamazsa yönetici hesabının kimlik bilgilerini kullanmayın. |
| W11 · Asistan · [USR-PG-09.06](https://app.notion.com/p/44531f7bdb56810081f8c3a3ea8662c9), [PFG-041](https://app.notion.com/p/44531f7bdb5681a59b8fd324cce56463), [PFG-104](https://app.notion.com/p/44531f7bdb5681acbe65fdaed592c4bc), [STU-PG-SCREEN-STUDIO-CHAT](https://app.notion.com/p/44531f7bdb56818e9a99df24935de5cf), [PFG-034](https://app.notion.com/p/44531f7bdb5681f49b07f952fd0550cb) | `/studio/chat` doğrudan veya panel olarak açılıyor. [AI & Assistant](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4454-7692) bölümünde [kişisel asistan](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5705), [sohbet](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19878) ve [kullanım bilgileri](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-35551) var. | Doğrudan girişi, Geri işlemini, odağın geri dönmesini, kaynak etiketlerini, sağlayıcıya erişilememesini ve kotayı inceleyin. Calendar, Chat veya Board bağlantısı açıldığında erişimi yeniden doğrulayın. |
| W12 · Kaydedilen kararlar · [STU-APP-16](https://app.notion.com/p/44531f7bdb56816eb642ee8e12e9465f), [STU-APP-10](https://app.notion.com/p/44531f7bdb568191ac9be7d682fa1f64) | [AI Inbox](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4441-5108) ve [zamanlanmış özet](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-34982) öneri aşamasında. | Sohbetten kaydedilmiş bir sonuca, bir karara ve erişim süresi dolmuş bir kaynağa bağlantı verin. Zamanlamaya geçmeden önce W7, W9 ve W11’i tamamlayın. |

**Önce uygulanabilirliği değerlendirin.** Doğrudan LinkedIn erişimi [STU-APP-14](https://app.notion.com/p/44531f7bdb5681deb522e9bb77bf632e), isteğe bağlı ChatGPT bağlantısı [STU-APP-11](https://app.notion.com/p/44531f7bdb5681f8b20fe4717a7d0041), [Shopify](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-32579) bağlantısı [STU-APP-07](https://app.notion.com/p/44531f7bdb568195ae5af04aa4310ecd), [katalog](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-33302) [STU-APP-08](https://app.notion.com/p/44531f7bdb56816e9d31ff4ba63ae72f), [ürün taslağı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-34684) [STU-APP-09](https://app.notion.com/p/44531f7bdb568189997ed046cdf6f17b), [Android yardımcı uygulaması](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4414-37220) [STU-APP-12](https://app.notion.com/p/44531f7bdb56818e97b5df50081c3aa9) ve genel amaçlı e-posta [DS-06](https://app.notion.com/p/44531f7bdb5681449878f16110267e1c) ilk sürümün menüsünde yer almasın.

</details>

<details>
<summary>DevPortfolio · ilk kurulum, düzenleyici, CV ve yayınlama</summary>

Bu kontrolleri DevPortfolio’nun altı bölümü altında toplayın. Önce [düzenleyicileri karşılaştırın](https://app.notion.com/p/44531f7bdb5681cbb42fe41e6afe2eb6). Öneriyi eklemeden önce mevcut DevPortfolio ve Studio örneklerini yan yana yerleştirin. Her akışın başlangıcında masaüstü ve telefon tasarımlarını birlikte gösterin.

| Kimlik ve görev | Mevcut davranış ve Figma referansı | Sonraki incelemede gösterilecekler |
| --- | --- | --- |
| D1 · Yeni veya geri dönen kullanıcı · [DP-05](https://app.notion.com/p/44531f7bdb5681a287fee21fcf3a2cf3) | `/`, `/tr`, `/examples/{slug}`, `/login`, `/start`, `/setup`. [Ana sayfa](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19813), [örnekler](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19815) ve [oturum açma](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19816) platform tasarımlarıdır. Kuruluma özel tasarımların kapsamı doğrulanamadı. | Kurulum ekranını çalışan uygulamayı esas alarak oluşturun. Oturum açarken seçili düzeni koruyun. Ad, meslek ve kullanıcı adı alanlarını, isteğe bağlı JSON incelemesini, geçersiz girdiyi ve yarım kalan kurulumu gösterin. Geri dönenler mevcut profillerinin üzerine yazmadan devam edebilsin. `/start` adımını yönlendirme olarak gösterin. |
| D2 · Düzenleyicilerin karşılaştırılması · [DP-01](https://app.notion.com/p/44531f7bdb5681989af5cafaba076871), [PFG-086](https://app.notion.com/p/44531f7bdb56814ba07adf389942c8af) | Her iki uygulamada da `/{username}/edit` adresi var. [Düzenleyici ailesindeki](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19855) [masaüstü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=555-20009) ve [telefon](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=555-20339) tasarımları ortak referanslardır. | Kaydedilmiş aynı profili iki uygulamada da inceleyin. Her aracı “Mevcut”, “Eksik” veya “Yalnızca Studio’da” olarak sınıflandırın. Kütüphane, medya, sıralama, geçmiş, içe aktarma, yapay zekâ, Reviews ve PDF sürümlerini karşılaştırın. Content, Design ve Outputs gruplarını koruyun. |
| D3 · Düzenleme ve sıralama · [DP-02](https://app.notion.com/p/44531f7bdb568195b76fefad331cbfa1), [DP-03](https://app.notion.com/p/44531f7bdb568106bea8ccacad13da56), [DP-24](https://app.notion.com/p/44531f7bdb56818e9eb7efb1d82a4fef) | Mevcut alanlar ve önizleme. [Preview](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=583-23110), [Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=583-23394), [Edit](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=583-23672) ve [portfolyo düzeni](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2135-860). | S2’den sonra bölüm seçimini tasarlayın. Bir proje başlığını değiştirin, klavyeyle Projects bölümünü Experience’ın üstüne taşıyın, işlemi geri alın ve kaydırma konumunu koruyarak odağı geri getirin. Kayıtlı bölüm eklemeyi, kapak görselini değiştirmeyi veya kaldırmayı, iptali, reddedilen medyayı ve yalnızca profil sahibine açık kütüphaneyi gösterin. |
| D4 · Değişiklikleri kurtarma · [DP-04](https://app.notion.com/p/44531f7bdb5681fca956c39db9f0428a) | Taslak ve sürüm yönetimi mevcut. [Düzenleme durumlarını](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=555-19801) başlangıç noktası olarak kullanın. | Kaydetmeden çıkmayı, sunucu yanıtının kaybolmasını, yeniden denemeyi, ikinci sekmeyle çakışmayı ve kurtarmayı ekleyin. Güncel olmayan veya çakışması çözülmemiş bir taslak yayımlanamasın ve kayıtlı PDF gibi görünmesin. |
| D5 · Özel CV · [PFG-087](https://app.notion.com/p/44531f7bdb5681039ffbc933b9c11c54) | [CV düzenleyicisinin](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19856) [masaüstü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=555-20669) ve [telefon](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=555-20803) görünümleri var. Ayarlar, kayıtlı varyantlar ve `/api/cv` düzenleyicinin içinde kullanılıyor. | Web sitesi ve PDF için seçilen alanları yan yana inceleyin. Özel bir sürüm kaydedin, taslağı değiştirin ve kayıtlı sürümü yeniden açın. Hangi sürümün indirilebileceğini gösterin. |
| D6 · Yayınlama ve yayından kaldırma · [DP-06](https://app.notion.com/p/44531f7bdb5681a8a354e350736a93e9) | Portfolyo, düzenleyici içindeki bir panelden yayımlanıyor. [Görünürlük](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19846) ve [yayınlama](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19847) tasarımları site akışına ait. | Site ve CV için ayrı özetler hazırlayın. İncelemenin engellendiği durumu, açık onayla yayınlamayı, zamanlama seçeneğini, kullanılamayan seçenekleri, parola kontrolünü ve onayla yayından kaldırmayı gösterin. Sonraki düzenlemeler kaydedildiğinde ziyaretçinin gördüğü içerik değişmesin. |
| D7 · Ziyaretçi · [PFG-083](https://app.notion.com/p/44531f7bdb5681f98422ea104940dbfe), [PFG-084](https://app.notion.com/p/44531f7bdb56813fa9f0db7064a1ba8c), [PFG-085](https://app.notion.com/p/44531f7bdb5681a699dcd164afdd02f2) | [Portfolyoyu](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19827), [herkese açık CV’yi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19831) ve [ziyaretçi sohbetini](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19832) Studio sunuyor. | `/{username}` adresini, bu adın altındaki `/cv.pdf` yolunu, erişim kontrolünü, eski adın yönlendirmesini ve 404 yanıtını inceleyin. Yalnızca herkese açık alanları kullanın. Parolayla korunan portfolyolarda sohbeti gizleyin. [Sohbete erişilemediği durumu](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1063-39704) kontrol edin. |
| D8 · İleride eklenecek yardımcı araçlar · [DP-08](https://app.notion.com/p/44531f7bdb56819ea21eeb5ed464d1ef), [DP-09](https://app.notion.com/p/44531f7bdb56819f9e47e88702206dc9), [DP-11](https://app.notion.com/p/44531f7bdb56811dbd38d67a33b44d05) | Studio içe aktarma ve asistan araçlarını düzenleyiciye bağlıyor. DevPortfolio’ya özel düzenleme durumları doğrulanamadı. | Temel akıştan sonra CV veya Google’dan gelen değişiklikleri kullanıcı incelemesine sunun. Önerinin kabulünü ve reddini gösterin. Elle düzenleme her zaman mümkün olsun. Moderasyona ve kullanıcıya atanmış portfolyolara erişim yetkiyle sınırlı kalsın. |

</details>

<details>
<summary>PageForge · web sitesi oluşturma ve yayınlama</summary>

Site tasarımlarını ve yayınlarını PageForge’da tutun. Her üründe ortak giriş kontrollerini kullanın. Uygulama ayrıntıları mevcut site oluşturucu planlarında yer alıyor.

| Kimlik ve sorumlu | Giriş noktası ve referans | İnceleme kapsamı |
| --- | --- | --- |
| F1 · Ürüne giriş · [uygulamalar arası uyum](2026-12-29-app-page-alignment.md) | [Tanıtım](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1196-57982), `/`, `/tr`, örnekler, oturum açma, kullanım koşulları, gizlilik ve sohbet önizlemesi | Platformun üst ve alt bilgisini sayfada yalnızca bir kez kullanın. Doğrudan oturum açma ekranını Studio’daki açılır giriş penceresiyle karşılaştırın. Odağı geri getirin ve kullanıcının doğru hedefe yönlendirildiğini kontrol edin. |
| F2 · Site oluşturma · [basit düzenleyici](2026-12-24-easy-builder-and-ai.md) | `/studio/sites/templates` galeri, ayrıntı, önizleme ve kurulum sunuyor. [Kütüphane](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=679-6152) → [ayrıntı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=679-6153) → [önizleme](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=679-6154) → [uygula](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=679-6157) → [oluştur](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19058). | Başlangıç şablonunu, Geri işlemini, geçersiz şablonu, boş siteyle başlamayı ve [içe aktarmayı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19059) inceleyin. [Kayıtlı şablonları](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19684) “Fikir aşamasında” olarak işaretleyin. Portfolyo kurulumunu ayrı tutun. |
| F3 · Site sahibi · [sayfa oluşturucu](2026-12-13-pageforge-page-builder.md) | `/studio/sites/{siteId}` ve bu siteye ait [yönetim](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19843), [sayfalar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19060), [koleksiyonlar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19062), [medya](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5486-131390) ve [bölüm düzenleyicisi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5486-131394) | Aynı sitede diller, ayarlar, koşula bağlı alan adı seçenekleri, sayfa seçimi, özellikler paneli ve kurtarma adımlarını izleyin. Kullanıcı yapay zekâ önerilerini inceleyebilsin ve uyguladığı değişikliği geri alabilsin. S1 ve S2’yi yeniden kullanın. |
| F4 · Yayıncı ve ziyaretçi · [yayın sınırları](../reference/pageforge-release-boundaries.md) | [Önizleme](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19063) → [görünürlük](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19064) → [yayımla](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19065) → [web sitesi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20031) | [08.01](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4462-8514) içindeki Engineer şablonundan başlayarak yayımlanan sayfaya kadar ilerleyin. Özel önizlemeyi, engellenen medya dosyasını, incelemeden geçmiş yayını ve erişilemeyen sayfayı ayrı ayrı gösterin. Bu akış çalıştıktan sonra diğer ailelerden örnekler deneyin. |
| F5 · Site uygulamaları · [ilk kapsam](https://app.notion.com/p/43531f7bdb56811cb2effb0bbac22116) | `/studio/sites/{siteId}/apps` ve `/{username}/sample-fitness` şimdilik yer tutucu. [Uygulama kütüphanesi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19858), [herkese açık Calendar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5699), [ziyaretçi önizlemesi](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5700) ve [Fitness demosu](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1216-5704) sonraki aşamalara ait. | Bu örnekleri PageForge’da W2–W4’ten ayrı tutun. Yalnızca kurgusal veya yayımlanmak üzere açıkça seçilmiş içeriği gösterin. Ziyaretçi ekranları hiçbir zaman doğrudan kişisel kayıtlardan veri almasın. |

</details>

<details>
<summary>Mezatonline · pazar yeri ve canlı müzayedeler</summary>

[Sayfa listesi](https://app.notion.com/p/43131f7bdb5681aeb4a8ec8fe08d685d) 28 ekran ailesini 28 [görev kartıyla](https://app.notion.com/p/41f31f7bdb56805883b1f3c045dd5e1c?v=44531f7bdb568166ad08000c1923a174) eşleştiriyor. Bu listeyi esas alın. [18](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4516-1176), [18b](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5092-68756) ve [18c](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5219-71691) bölümlerinde yeniden kullanılabilir tasarım öğeleri yer alıyor.

| Kimlik ve sorumlu | Mevcut tasarım | Sonraki kontrol |
| --- | --- | --- |
| M1 · Teklif veren · [MT-086](https://app.notion.com/p/42131f7bdb5681b2a375f52da97e31a1), [MT-152](https://app.notion.com/p/44231f7bdb5681f39d37f04e40175096) | [Katalog](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4516-1160), [Kış telefon görünümü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4537-8137), [Indigo telefon görünümü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4359-2537) | 375 px genişlikte filtreleri açmadan önce ve kapatma düğmesine tıklayıp paneli kapattıktan sonra TR ve EN görünümlerini karşılaştırın. Sıralamayı bir kez değiştirin. Arama ve filtreler korunsun, ilk sayfaya dönülsün ve yenileme sürerken sonuçlar yükleniyor işaretiyle görünür kalsın. Ardından Geri işlemini, sayfayı yenilemeyi ve klavye odağını kontrol edin. Yerel klavye testine ait kayıt mevcut. |
| M2 · Mevcut yollar · [sayfa listesi](https://app.notion.com/p/43131f7bdb5681aeb4a8ec8fe08d685d) | 01–04, 19 ve 11 keşiften siparişe uzanan akışı, 05–10, 12–13 ve 21–24 üye ve mağaza işlemlerini, 14–17 ekip işlemlerini kapsıyor. | İncelemedeki 22 aileyi mevcut kartlarından takip edin. Giriş penceresini ve tam sayfa giriş ekranını, kaydedilmemiş değişiklikleri ve [yetki yetersizliği nedeniyle reddedilen kararları](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5169-71228) inceleyin. [20 numaralı gizlilik sayfası](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4870-26090) için ürün sahibinin onayını [MT-130](https://app.notion.com/p/43e31f7bdb5681c789a2f1d3d1689cbd) üzerinden ayrıca takip edin. |
| M3 · Canlı müzayedeler · [MT-134](https://app.notion.com/p/44231f7bdb5681a684c6fcc65433eb13), [MT-135](https://app.notion.com/p/44231f7bdb568185b1afe0cda3df2a6f) | [İzleyici](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5006-30025), [satıcı](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5009-31932), [hazırlık](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5037-49370), [operatör](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5037-51139) ve [herkese açık sayfa](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5037-53146) tasarımları mevcut. | Onaylanmış izleyici ve satıcı durumlarını koruyun. Beş geliştirme kartı için adres ve rol kararları bekleniyor. Önerileri pilot akışın dışında tutun. |

</details>

<details>
<summary>Shared Packages · kontroller, ortak bölümler ve düzenleyici davranışı</summary>

| Kimlik ve sorumlu | Kaynak ve referans | Tasarım çalışması ve kabul ölçütleri |
| --- | --- | --- |
| S1 · Düzenleyici kontrolleri · [PF-UI-01](https://app.notion.com/p/44531f7bdb568180b777df7ad7f8b9a5), [PF-UI-03](https://app.notion.com/p/44531f7bdb568158a6a2cc06dff4ff1b), [PFG-136](https://app.notion.com/p/44531f7bdb56811f88e5d6592f12664b) | [Section Builder](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5486-131394), [düzenleyici kontrolleri](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=2815-12731) ve [formlar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5398-82929) | Geniş özellikler panelini ve telefonda açılan paneli inceleyin. Stack, Row, Split ve Grid seçeneklerini klavyeyle sırayla seçin. Aynı anda tek seçenek etkin kalsın. Panel kapandığında odak geri dönsün. Yeniden kullanılan kontrolü veya eksik varyantı açıkça kaydedin. |
| S2 · About denemesi · [DP-19](https://app.notion.com/p/44531f7bdb568177bfcbe2931195a39d), [DP-20](https://app.notion.com/p/44531f7bdb5681c38868fe3db87ebcdb), [DP-21](https://app.notion.com/p/44531f7bdb568178bda9ec6bf359060f), [DP-22](https://app.notion.com/p/44531f7bdb56810c9f5ee83b0e8e4ce1) | [Identity & Text](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3314-10434), [Portfolio & Resume](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=3452-13677), mevcut Profile formu | Aynı alanları kullanarak About bölümünü özel taslakta düzenleyin. Özeti, paragrafları, sıralamayı ve görünürlüğü ayrı tutun. Düzenlenebilir bir blok tasarlamadan önce [PFG-129](https://app.notion.com/p/44531f7bdb56817a9d0cd49d3db2a6a7), [PFG-148](https://app.notion.com/p/44531f7bdb5681089991da95f96e9767) ve [PFG-149](https://app.notion.com/p/44531f7bdb5681abaa93dfe6a4f63161) kartlarını kontrol edin. Desteklenmeyen içerikler için mevcut formu koruyun. |
| S3 · Seçim ve kurtarma · [DP-23](https://app.notion.com/p/44531f7bdb56818fb525d907b240b077), [DP-25](https://app.notion.com/p/44531f7bdb56818a9c1ae42499db87df), [DP-26](https://app.notion.com/p/44531f7bdb56819e9194c92f331ed625) | [Düzenleyici](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=676-19844) ve [klavye açıkken telefon görünümü](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=583-23950) | Seçim, iptal, geri alma, ileri alma, başarısız kayıt ve yeniden açma işlemlerini inceleyin. Özel taslaktaki değişiklikler son yayını ve kaydedilmiş PDF sürümlerini etkilemesin. İkinci sekmede çakışma olduğunda önceki sürümü gösterin. |
| S4 · Yeniden kullanım takibi · [PF-UI-07](https://app.notion.com/p/44531f7bdb568120b69ed85b470afa39), [UI-FIGMA-DTCG](https://app.notion.com/p/44531f7bdb56816e9163e0e3c258938d) | [Tema](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=4774-72412), [efektler](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5398-82922), [açılır katmanlar](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5398-82930) | Kullanımdaki kontrolleri ana bileşenleriyle ve Storybook örnekleriyle karşılaştırın. Seçici, tipografi, hareket ve seçim eksiklerini sırasıyla [PF-UI-02](https://app.notion.com/p/44531f7bdb568129933cc8d7ccd1e148), [PF-UI-04](https://app.notion.com/p/44531f7bdb5681579c62d2f9ef8b359e), [PF-UI-05](https://app.notion.com/p/44531f7bdb5681a79bfbc37b682c83fa) ve [PF-UI-06](https://app.notion.com/p/44531f7bdb568140902eedd358657442) kartlarında takip edin. Yayınlama ve tasarım değişkenleriyle ilgili değişiklikleri kendi kartlarında tutun. |

</details>

## Kod incelemesi bulguları

<details>
<summary>Tasarımcı ve geliştirici için rota, bileşen ve test kaynakları</summary>

**İlgili çalışmalar** — [MyStudio](https://app.notion.com/p/44531f7bdb568126915bdb22f1642f8a) sayfasından [DevPortfolio](https://app.notion.com/p/44531f7bdb5681059411def7a9f590e7), [DevStudio](https://app.notion.com/p/44531f7bdb56818187c7c39534cf5319), [Shared Packages](https://app.notion.com/p/44531f7bdb5681e0824de17b4a3de0a7) ve [Mezatonline](https://app.notion.com/p/41f31f7bdb5680088a79de7c044be391) panolarına ulaşılabilir. [Devir kararına](https://app.notion.com/p/44531f7bdb568136a427f3c8edb389ff) göre tam kapsamlı web sitelerinden PageForge sorumlu. Bu rotaları hâlâ Studio sunuyor. [Bölüm oluşturucu](2026-12-13-pageforge-section-builder.md), [sayfa oluşturucu](2026-12-13-pageforge-page-builder.md), [basit editör](2026-12-24-easy-builder-and-ai.md) ve [uygulamalar arası uyum](2026-12-29-app-page-alignment.md) planları geçerliliğini koruyor.

**Başlangıç noktası** — İlk incelemede `dependabot/dependencies-51892c5ff4` dalı `a0bbe2e89deef90a77de9004cd5f2c2d28086dba` commit’indeydi ve çalışma ağacı temizdi. Sonraki değişiklikler sayfa ve doküman bağlantılarını da kapsıyor.

### İncelenen dosyalar

Dosya yolları deponun kök dizininden başlar. `D` ile `apps/devportfolio/src` dizini, `S` ile `apps/devstudio/src` dizini, `W` ile `S/app/(studio-internal)/studio` dizini, `U` ile de `S/app/(studio)/[username]` dizini kastedilir.

| Dosya ve satırlar | Bulgu | İlgili akışlar |
| --- | --- | --- |
| `docs/reference/mydevportfolio.md:3–17,23–48`, `D/utils/origins.ts:11–22,41–66` | Uygulamalar ayrı oturumlar kullanır ve yalnızca tanımlı yerleşim kimliklerini kabul eder. Studio’dan DevPortfolio’ya geçiş için kullanılan adaptör yalnızca testlerde çalışır. Mevcut editöre erişim sürer. | D1–D7, W1 |
| `D/app/examples/[slug]/page.tsx:8–22`, `D/app/start/page.tsx:9–21`, `D/features/platform/setup/Setup.tsx:91–151,257–324` | Örnek bağlantıları seçilen yerleşimi korur. Kurulumda kullanıcı bilgileri gizli kalır. Taslak kurtarılabilir, en fazla 250 KB boyutunda bir JSON dosyası incelenerek içe aktarılabilir veya bilgiler elle girilebilir. | D1 |
| `D/features/portfolio/editor/PortfolioEditor.tsx:74–101,173–299`, `OwnerEditor.tsx:37–71` (aynı dizinde) | 16 panel üç gruba ayrılır. Geniş ekranlarda önizleme görünür. Telefonda düzenleme ve önizleme arasında geçiş yapılır. Geçmiş, indirmeler, varyantlar ve yayınlama araçları editörün içindedir. | D2–D6 |
| `U/edit/page.tsx:44–83`, `S/features/pageforge/portfolios/editor/StudioProfileEditor.tsx:30–38` | Studio sıralama, bölüm kütüphanesi, kapak görseli yükleme, içe aktarma, yapay zekâ ve yetkiye bağlı moderasyon araçlarını editöre bağlar. Kullanıcı adı hesap sahibininkiyle eşleşmezse istek reddedilir. | D2–D4, D8, W5 |
| `public-packages/ui/src/portfolio/cv/fields/ProfileFields.tsx:72–90`, `packages/pageforge/src/document/portfolio/import-draft.ts:5–37` | Form, özet ile paragrafları ayrı tutar. İçe aktarma işlemi bunları birleştirir, metni 12.000 karakterle sınırlar ve görünür projeleri düz metne çevirir. Bu işlem, düzenlemenin kayıpsız geri alınabildiğini kanıtlamaz. | S2–S3 |
| `packages/pageforge/src/editor/portfolio/publication/PublicationControls.tsx:71–148`, `U/[[...path]]/page.tsx:30–51`, `U/cv.pdf/route.ts:14–39` | Yayınlama kontrolleri kayıtlı sürüme dayanır. Kök adreste yayındaki site önceliklidir. Herkese açık CV için erişim denetlenir. Eski kullanıcı adından yapılan yönlendirmelerde PDF’yi tarayıcıda görüntüleme tercihi korunur. | D4–D7, F4 |
| `S/components/layout/PlatformFrame.tsx:37–107`, `S/features/studio/StudioHome.tsx:21–83`, `S/components/account-menu/ProfileMenuClient.tsx:46–111` | Platform, giriş ekranının mevcut sayfanın üzerinde açılmasını yönetir. Studio ana sayfasında site ve hesap işlemleri bulunur. Menüden Calendar ve Jobs’a, Calendar üzerinden de Fitness’a erişilir. | F1, W1 |
| `S/features/calendar/CalendarWorkspace.tsx:273–368,405–430`, `W/jobs/page.tsx:22–58`, `S/features/jobs/JobsClient.tsx:114–158,202–219`, `S/features/fitness/FitnessWorkspace.tsx:178–282` | Yerel görev penceresi, isteğe bağlı uyarılar içeren iş sekmeleri, sürüm kontrolü yapılan günlük etkinlikler ve bildirimler bulunur. Jobs kişiye özel bir çalışma alanı gerektirir. Kullanıcı adının henüz alınmadığı durumu ayrıca kontrol edin. | W2–W4 |
| `W/reviews/page.tsx:7–12`, `W/account/page.tsx:11–20`, `W/billing/page.tsx:20–40`, `W/trello/page.tsx:50–62`, `S/features/assistant/StudioChatLoader.tsx:25–60` | Reviews yetkili moderatörü belirler. Hesap ekranında dil değiştirilir, faturalandırma ekranında kimlik doğrulanır. Trello yönetici yetkisi gerektirir. Chat çalışma alanının anlık görüntüsünü kullanır. | W5–W11 |
| `S/lib/pageforge/routes.ts:1–44`, `W/sites/templates/page.tsx:22–64`, `W/sites/[siteId]/pages/[pageId]/page.tsx:29–72`, `W/sites/[siteId]/(manage)/release/page.tsx:13–39` | Galeri, canlı önizleme, editör ve yayın öncesi inceleme ayrı durumlar kullanır. Taslak okunamazsa kullanıcı yeniden deneyebilir. | F2–F4 |
| `S/features/pageforge/site-builder/SiteAppsView.tsx:3–20`, `U/sample-fitness/page.tsx:4–15` | Her iki ekranda da özelliğin yakında kullanıma sunulacağı açıkça belirtilir. | F5 |

### Davranış kuralları ve kod parçaları

- `D/utils/origins.ts:59–66` kullanıcı adını almış ve şablonunu seçmiş hesap sahibini `editCvPath(handle)` adresine yönlendirir. Diğer hesap sahipleri kurulum ekranına gider.
- `packages/pageforge/src/editor/portfolio/publication/PublicationControls.tsx:71` içindeki `disabled || busy || dirty || !status || stale` koşulu sağlandığında yayınlama engellenir.
- `U/edit/page.tsx:51–54` yalnızca `snapshot.id === "main"` koşulu sağlandığında Reviews sekmesini gösterir. Onay ve ret işlemlerinde sunucunun ayrıca yetki kontrolü yapması gerekir.
- `U/cv.pdf/route.ts:14–39` PDF’yi tarayıcıda göstermek için `?view=1` parametresini kabul eder. Erişim yoksa ve eski kullanıcı adı üzerinden geçerli bir yönlendirme de bulunamazsa 404 döner.

### Örnek alınacak testler

Telefon önizlemesi ve kaydedilmemiş değişikliklerin korunması için `D/features/portfolio/editor/PortfolioEditor.test.tsx:27–69` dosyasına, ziyaretçi test verileri için `apps/devportfolio/uitests/compatibility/studio.spec.ts:51–82` dosyasına, site oluşturucunun kapalı olduğu senaryo için `S/features/studio/StudioHome.test.tsx:9–31` dosyasına ve moderatörün başarısız bir işlemi yeniden denediği akış için `apps/devstudio/uitests/e2e/edit/testimonial-reviews.spec.ts:11–48` dosyasına bakın.

### Çağıran kod ve yan etkiler

Akış listesi rota girişlerini, iç içe panelleri ve yönlendirmeleri kapsar. Tasarımla sınırlı bir çalışma paketin dışa aktardığı öğeleri, veri depolamayı, dağıtımı veya sunucu davranışını değiştirmez. DevPortfolio içerik düzenlemeden, Studio mevcut herkese açık adreslerden ve yedek editör adreslerinden sorumludur. PageForge oluşturma araçlarını, ortak arayüz paketi ise görsel bileşenleri sağlar. Formdaki düzenlemeler kişiye özel bir taslak sürümü oluşturur. Ziyaretçilerin gördüğü sürüm yalnızca kullanıcı açıkça yayınlama işlemini seçtiğinde değişir.

### Geçerli kurallar

[Ekran ve yerleşim kurallarını](../../DESIGN.md#product-surfaces), [farklı ekran boyutları ve durumlar için kontrolleri](../designs/ui-review.md#theme-and-state-matrix), [sorumluluk dağılımını](../architecture.md#workspace-ownership) ve [ortak arayüzün sınırlarını](../conventions.md#shared-ui-and-pageforge) izleyin. Diğer şablonlara geçmeden önce Engineer örneğini baştan sona karşılaştırın.

### Çalıştırılan komutlar

| İnceleme | Sonuç |
| --- | --- |
| Her iki uygulamanın rota ağacı için `git status --short`, `git rev-parse HEAD`, `git ls-files` | Başlangıçta çalışma ağacı temizdi. Mevcut rotalar, iletişim kutuları ve yönlendirmeler yukarıda ayrı ayrı ele alındı. |
| `pnpm --silent lookup --ai "SectionFrame" --package @mystudio/ui --limit 1 --max-tokens 1000` | Paketin dışarıya açtığı giriş noktası `@mystudio/ui/sections/core`. |
| `pnpm exec devtools --ai figma inspect` komutu [Site Structure](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=1197-19060) üzerinde çalıştırıldı. | Yerel komut satırı aracı Figma’ya erişemedi. Figma bağlantısı üzerinden 18 sayfanın tamamı, üst düzey öğeleri ve seçili alt bölümleri okundu. İki uygulama panosundaki Design alanlarının işaret ettiği 47 farklı hedefin tümüne erişildi. |

### Elenen seçenekler ve belirsizlikler

Her rota için ayrı bir çalışma alanı, ikinci bir ana bileşen kütüphanesi veya yeni bir proje panosu açılmayacak. İlgili altı sayfada dört katman derinliğine kadar yapılan ad aramasında kuruluma, sitesi olmayan kullanıcının ana sayfasına veya Reviews kuyruğuna özel bir tasarım kesin olarak saptanamadı. Bu ekranları oluşturmadan önce daha derindeki katmanları inceleyin ve çalışan uygulamayla karşılaştırın. Onaylı çerçeve sürümleri, canlı prototipin davranışı, görsel uyum, sağlayıcı izinleri ve sunucuda çalışan uygulamaya erişim **doğrulanmadı**.

### Dosya sağlama toplamları

Uygulamaya geçmeden önce `grep -E '^[0-9a-f]{40}  ' docs/plans/2027-01-02-figma-pages.md | shasum -c --quiet` komutunu çalıştırın. Değişen dosyaları yeniden inceleyin ve dış kaynak bağlantılarını ayrıca güncelleyin.

```text
379e94fb90d1d41812c7da3bb0d81ea03a6ec7ae  docs/reference/mydevportfolio.md
9c60c8401d8d7393d59a8781f684a27f4501a79a  docs/designs/ui-review.md
1e9c48ecf696a77861cbcb708e622cef24bdeefe  DESIGN.md
5823b244f9426042d0acff699d4cfe7fcc2c534b  docs/architecture.md
c7353a1506a264e6e3791e803f779cd38d6e6648  docs/conventions.md
84a66711a4b7f1213a13e105c542c9123d330414  apps/devportfolio/src/app/examples/[slug]/page.tsx
781789b68a0b95bbb64fb9f58fd9a7148a675c3b  apps/devportfolio/src/app/start/page.tsx
05771d09a7993cbd528225f641ac2eb490f7ee94  apps/devportfolio/src/utils/origins.ts
f738d760f0c4b286fdb85c4f7239aceaaf1e02b3  apps/devportfolio/src/features/platform/setup/Setup.tsx
70ee3e2e256874fb0b99f0a82bc7c5905d27ade7  apps/devportfolio/src/features/portfolio/editor/OwnerEditor.tsx
6d9ca38206506bc3af998ec5bfa88a7de988aaae  apps/devportfolio/src/features/portfolio/editor/PortfolioEditor.tsx
c4fffa752ef8e7480dc40a1ff43d0a2b040f510f  apps/devportfolio/src/features/portfolio/editor/PortfolioEditor.test.tsx
1ac50a76d774551cbfcb56ca6a1292c9f9cf3a97  apps/devportfolio/uitests/compatibility/studio.spec.ts
3521704679493f4d8a150afb401970e16911f989  public-packages/ui/src/portfolio/cv/fields/ProfileFields.tsx
382eeb1bf5708912beabdd9fd26ef29158c5341c  packages/pageforge/src/document/portfolio/import-draft.ts
bb23079090dbc90dd11da39bab7c77f2ad8ba9c0  packages/pageforge/src/editor/portfolio/publication/PublicationControls.tsx
020c4a5f45c1c144d98a79a857ade2cbffe79476  apps/devstudio/src/features/pageforge/portfolios/editor/StudioProfileEditor.tsx
c3b870019ecbc9d309839d5db6a8b2d8024fc951  apps/devstudio/src/app/(studio)/[username]/edit/page.tsx
3470cb0a59de0c0921ac5aae2067617cf073927a  apps/devstudio/src/app/(studio)/[username]/[[...path]]/page.tsx
718d8f36709eff78560a25c58ecd49dd7b1bcd57  apps/devstudio/src/app/(studio)/[username]/cv.pdf/route.ts
a410c72d8bd9338c92d8a51b2cb1cd3c34e8b111  apps/devstudio/src/components/layout/PlatformFrame.tsx
5e47a507da4b400a72cd3ca2dc86f07255fe6652  apps/devstudio/src/features/studio/StudioHome.tsx
a95e66d449dc48d918c064b3108dae969dc84b60  apps/devstudio/src/features/studio/StudioHome.test.tsx
27f966fdb30669e41633c5d27ea8f3bb62702f20  apps/devstudio/src/components/account-menu/ProfileMenuClient.tsx
1c5d2e79c980e9e1dc7d19a674f0c7d9fc9276f5  apps/devstudio/src/app/(studio-internal)/studio/reviews/page.tsx
b3d974a7a1100e9dd43fc46f631408d798eca9a4  apps/devstudio/uitests/e2e/edit/testimonial-reviews.spec.ts
d51a5a4493efe9b95d3bcde6b3b7ab514248fb8e  apps/devstudio/src/features/calendar/CalendarWorkspace.tsx
671c8dceeefa450c29bf38fe5e44527f521f1c0b  apps/devstudio/src/app/(studio-internal)/studio/jobs/page.tsx
a391561d8a347b9dd76a03a39ce452286e758927  apps/devstudio/src/features/jobs/JobsClient.tsx
12d1ad9fe9740591c3000246e08d603c0b1456a8  apps/devstudio/src/features/fitness/FitnessWorkspace.tsx
41f10f687376e65a46c4d93e458d883dd9c97c64  apps/devstudio/src/features/assistant/StudioChatLoader.tsx
0ddf110018be152486da69b4430dbd196a27ee96  apps/devstudio/src/app/(studio-internal)/studio/trello/page.tsx
1b9aa06cca17f54f884b293ba22936b09b894b52  apps/devstudio/src/app/(studio-internal)/studio/account/page.tsx
8376aa71319d32922d7813b6357e30429d81045f  apps/devstudio/src/app/(studio-internal)/studio/billing/page.tsx
6deeaf81b4a82e83829807a6ed99b8b2cb769f38  apps/devstudio/src/lib/pageforge/routes.ts
ef574c38666ec513fdc078c00ab1e1b450717005  apps/devstudio/src/app/(studio-internal)/studio/sites/templates/page.tsx
503c964e61e117c346a133ba79a8abda98e247ff  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/pages/[pageId]/page.tsx
35b4a077759cb2f86d6b04295c2718a9092ff95e  apps/devstudio/src/app/(studio-internal)/studio/sites/[siteId]/(manage)/release/page.tsx
669950bc24703184229558cbd0210109b4a9457f  apps/devstudio/src/features/pageforge/site-builder/SiteAppsView.tsx
ca946705d97273cb89d9d4358a108eca05a582b7  apps/devstudio/src/app/(studio)/[username]/sample-fitness/page.tsx
```

</details>

## Uygulama adımları

### 1. Beş hedef sayfayı ve ortak bileşenleri hazırlayın

1. **P1.1** Mevcut sürüme ad verip kaydedin. Sayfaları, özgün düğüm kimliklerini, görevleri, bileşen anahtarlarını ve prototip başlangıç noktalarını listeleyin. Taşıma tablosundaki her sayfanın güncel düğümünü `pnpm exec devtools --ai figma inspect --url "$FIGMA_NODE_URL" --limit 15` komutuyla veya bağlı Figma aracıyla kontrol edin. Beş hedef sayfayı hazırlayın. Tüm içerik ve bağlantıların nereye taşınacağını belirleyene kadar kaynak sayfaları koruyun.
2. **P1.2** `pnpm exec devtools --ai figma audit --file "$FIGMA_FILE_KEY" --scope file --duplicates --unused` komutunu çalıştırın. Tarama dışında kalan öğeleri kontrol edin. D2’deki iki düzenleyiciyi aynı kurgusal profille karşılaştırın. Her kontrol için yeniden kullanım, mevcut bileşenlerle oluşturma, birleştirme adayı veya ürüne özel seçeneklerinden birini belirleyin. Özgün ana bileşenleri taşıyın. Ailenin tamamını taşımadan önce özelleştirilmiş bir örneği sınayın.
3. **P1.3** S1–S4 ile Section Builder’da küçük bir deneme yapın. About bölümünde yalnızca ikinci paragrafı değiştirin. İptal edin, değişikliği tekrarlayın, geri alın, yineleyin, yayınlamadan kaydedin ve yeniden açın. Özeti, görünürlük ayarlarını, gizli projeyi ve yalnızca CV’de görünen alanı koruyun. Desteklenmeyen bloklar için mevcut form kullanılabilir kalsın.

**Kabul ölçütü** — Her kaynağın hedefi belli olmalı. En az bir özelleştirilmiş örnek, ana bileşen bağlantısını ve değişikliklerini korumalı. About akışı tam olarak neyin değiştiğini göstermeli. Karara bağlanmamış birleştirmeleri ve doğrulanmamış kayıt davranışlarını açık bırakın.

### 2. DevPortfolio ve DevStudio’yu düzenleyin

İki projeyi paralel hazırlayın. Dosyada aynı anda tek kişi değişiklik yapsın. Mümkün olduğunda özgün çerçeveleri taşıyın. Uygulamada bulunan bir ekranın tasarımı yoksa değişiklik önermeden önce kurgusal verilerle ekran görüntüsünü alın ve mevcut görünümü düzenlenebilir biçimde yeniden oluşturun.

1. **P2.1** D1’i temel alarak DevPortfolio’daki Home Page ve Create Portfolio bölümlerini oluşturun. [Başlangıç ekranında](http://127.0.0.1:3002/start) ilk kez gelen kullanıcıyla geri dönen kullanıcıyı karşılaştırın. Seçilen düzeni koruyun ve geçersiz bir dosya içe aktarıldığında kullanıcının nasıl devam edebileceğini gösterin.
2. **P2.2** D2–D7’yi portfolyo düzenleyicisi, CV, yayınlama ve herkese açık görünüm bölümlerine yerleştirin. Aynı profilde özel bir değişiklik yapın, sonucu inceleyin ve yayınlama adımına kadar ilerleyin. Studio’daki mevcut düzenleyiciye dönüş yolunu koruyun. İçerik sahibinin, moderatörün ve ziyaretçinin göreceği durumları ayrı gösterin.
3. **P2.3** [DevStudio](http://127.0.0.1:3001/studio) için W1 ile başlayın. Kullanıcı bir sitesi, kullanıcı adı veya bağlı hizmet hesabı olmadan Calendar, Jobs ve Fitness’a tek adımda erişebilsin. Denemeyi birden fazla siteyle ve site oluşturucu devre dışıyken tekrarlayın.
4. **P2.4** W2–W6’yı kontrol paneline bağlayın. Bir görevi tamamlayın, iş ilanı ekleyin ve bir antrenmanı açın. Reviews kuyruğunu ve dönüş yolunu yalnızca yetkili moderatörlere gösterin.

**Kabul ölçütü** — Masaüstü ve telefon akışları doğru Home Page bölümünden başlamalı. Ziyaretçiler özel araçları, moderasyon yetkisi olmayan hesap sahipleri de moderasyon verilerini görmemeli.

### 3. PageForge, Mezatonline ve sonraki aşamalara ait önerileri düzenleyin

1. **P3.1** PageForge’da F1–F5 akışlarını izleyin. Bir başlangıç şablonu seçin, site oluşturun, sayfa ekleyin, bir bölümü düzenleyin, önizlemeyi açın ve yayımlanacak sürümü inceleyin. Kişisel uygulama kayıtlarını herkese açık örneklerin dışında tutun. Erişilemeyen bir taslağı ve yayınlamanın engellendiği bir durumu gösterin.
2. **P3.2** W7–W12 ve D8 önerilerini ilgili ekranların yanına yerleştirin. İzin gerektiren özellikleri görev kartları hazır olana kadar ana prototipin dışında tutun. Henüz kimseye atanmamış fikirleri bekleyen işler listesinde bırakın.
3. **P3.3** Mezatonline’daki 28 ekran ailesini ve yerel bileşenleri yeniden gruplandırın. M1–M3’ü Mezatonline’ın kendi panosunda takip edin. Önce mobil sıralamayı ele alın. Gizlilik onayını ve canlı müzayede oturumlarına ilişkin kararları ayrı tutun.

**Kabul ölçütü** — Create Website ile Create Page işlemlerinin farklı sonuçları açıkça görülmeli. Mezatonline’daki 28 ekran ailesinin her biri tek bir yerde bulunmalı. Öneri aşamasındaki her özellik açıkça işaretlenmeli.

### 4. Gereksiz gezinme adımlarını kaldırın ve sonucu doğrulayın

1. **P4.1** Taşıma tablosunu kullanarak görev ve doküman bağlantılarını yeni hedeflere yönlendirin. Taşıma öncesi ve sonrasındaki sayfa, bileşen ailesi, varyant ve çözülemeyen bağlantı sayılarını karşılaştırın. Eski 13 sayfayı ancak kalan içerikleri, bu sayfalara gelen bağlantıları ve dosya dışındaki kullanımları tek tek kontrol ettikten sonra kullanımdan kaldırın. Taşınamayan öğeleri raporda görünür tutun.
2. **P4.2** Aşağıdaki kontrolleri tek seferde yapın. Sürümü, düğümü, görevi, rolü, genişliği, dil ve bölge ayarını ve sonucu kaydedin. **Koru** kararı için doğrulama kanıtını, **İyileştir** için kalan değişikliği, **Engellendi** için eksik kanıtı belirtin.

**Kabul ölçütü** — Belirlenen sırada beş sayfa kalmalı. İncelemeyi yapan kişi her ana akışa doğrudan proje sayfasından ulaşabilmeli. İzlenen tüm bağlantılar doğru tasarımları açmalı ve desteklenen örnek özelleştirmeleri çalışmaya devam etmeli.

## Doğrulama

| Kontrol | Deneme yöntemi ve beklenen sonuç | Sonuç |
| --- | --- | --- |
| Yapı | Sayfa sayısının 18’den 5’e düştüğünü, dört ürün başlangıç noktası ve bir kütüphane olduğunu doğrulayın. Uygulama tasarımlarına giden 47 bağlantının tamamını ve 28 Mezatonline ekran grubunu kontrol edin. İç içe kullanılan bir bileşen örneğini yeniden açın, özelleştirin ve ana bileşenine gidin. Çerçevelerin çakışıp çakışmadığını ve prototipteki dönüş yollarını kontrol edin. | Beş sayfa, 34 bölüm, 159 başlangıç ve ana hedefler doğrulandı. Prototip oynatımı ve ürün testleri açık. |
| Görünüm ve etkileşim | Mevcut 1440 px tasarımları 375 veya 390 px karşılıklarıyla karşılaştırın. 768 ve 1280 px genişliklerdeki düzen değişikliklerini kontrol edin. 320 px genişlikte ve %200 yakınlaştırmada sınayın. Uzun Türkçe ve İngilizce metinleri, açık ve koyu modları, Winter ve Royal Indigo temalarını deneyin. Odak sırasını, Escape tuşunu, odağın geri dönmesini, sürüklemeye alternatif işlemleri, azaltılmış hareketi, ana eylemler için 44 px dokunma alanlarını ve kontrastı kontrol edin. Uygulamada ekran okuyucunun çıktısını sınayın. | Çalıştırılmadı |
| Ekran durumları | İlgili ekranlarda yükleniyor, boş, kısmi veri, erişim reddi, çevrimdışı, işlem sürüyor, güncelliğini yitirmiş veri, hata, yeniden deneme ve başarı durumlarını kontrol edin. Metinlerin düzenlenebildiğini, örneklerin ana bileşenlere bağlı kaldığını ve önizleme temasının uygulamanın genel arayüzünü etkilemediğini doğrulayın. | Çalıştırılmadı |
| DevPortfolio | D1–D7’yi masaüstünde ve telefonda deneyin. İkinci bir oturumda tekrarlayın. [DP-10](https://app.notion.com/p/44531f7bdb56810a8851c233b0bfbe2f), D6 ve [PFG-086](https://app.notion.com/p/44531f7bdb56814ba07adf389942c8af) sonrasında [DP-07](https://app.notion.com/p/44531f7bdb5681e58b17cc445ff6fd53) ile mevcut düzenleyiciye dönüşü deneyin. Kaydedilen alanları web sitesi ve her iki CV çıktısıyla karşılaştırın. | Çalıştırılmadı |
| DevStudio | W1–W5’i iki farklı hesap sahibiyle deneyin. Sitesiz hesap, birden fazla site ve site oluşturucunun kapalı olduğu durumları kontrol edin. Hesabı değiştirdikten sonra doğrudan URL ile erişimi ve tarayıcının Geri düğmesini sınayın. Temel görevler ve tasarım kapsamı incelemesi tamamlandıktan sonra [DS-05](https://app.notion.com/p/44531f7bdb5681a2a557d81b79ca9f04) adımına geçin. | Çalıştırılmadı |
| PageForge | Templates üzerinden bir site oluşturup aynı siteye ikinci bir sayfa ekleyin. Önizlemedeki değişikliklerin yayındaki sürümün yerini almadığını doğrulayın. Kaydetme başarısız olduğunda seçilen sitenin ve sayfanın korunduğunu kontrol edin. | Çalıştırılmadı |
| Mezatonline | M1’i 375 px genişlikte deneyin. Ardından [pazaryeri kontrol listesini](https://app.notion.com/p/44531f7bdb56818f9bacf569fddaffc1) 360, 768 ve 1280 px genişliklerde uygulayın. Kurgusal müzayede ürünleri ve temsili ödemeler kullanın. | Çalıştırılmadı |
| Çalışan uygulamanın doğrulanması | Uygulamayı kontrol ederken sırayla `pnpm --filter devstudio build:e2e`, `pnpm test:e2e:devstudio`, `pnpm --filter devportfolio build:e2e` ve `pnpm test:e2e:devportfolio` komutlarını çalıştırın. Testler aynı bağlantı noktasını kullandığından [uyumluluk testlerini](../reference/mydevportfolio.md#rehearsal-and-rollback) ayrı çalıştırın. | Çalıştırılmadı |
| Dokümantasyon | `pnpm check:docs --ai` ve `pnpm check:links --ai` komutlarını çalıştırın. Gerekirse otomatik oluşturulan konu dizinini yenileyin. | 2 Ocak 2027’de geçti. Bağlantı kontrolü yalnızca iç bağlantıları kapsadı. |

## Riskler ve geri alma

Yoğun içerikli sayfaları birleştirmek gezinmeyi yavaşlatabilir. Önce temsili bir ana bileşen ailesi ve bir ekran grubuyla deneme yapın. Açma, yakınlaştırma, seçme ve düzenleme işlemlerini kontrol edin. Yeni içerik eklemeden önce tekrarlanan örnekleri azaltın. Adlandırılmış bir sürümü, taşıma listesini ve risk altındaki her ortak tasarım öğesinin bağımsız, düzenlenebilir bir kopyasını saklayın. Sorun çıkarsa yalnızca etkilenen düğümleri, bağlantıları ve özelleştirmeleri geri yükleyin. Başkalarının çalışmalarını geri almayın. Bu çalışma dosya düzeni ve ilgili bağlantılarla sınırlı. Kütüphane yayımlanmadı.

<!-- Görev izleme aracı için başlık
## Execution checklist
-->

## Uygulama kontrol listesi

- [x] **P1.1** Mevcut 18 sayfayı beş hedef sayfayla eşleştirin ve başlangıç durumunu kaydedin.
- [ ] **P1.2** Yinelenen bileşen ailelerini inceleyin, iki düzenleyiciyi karşılaştırın ve ortak bir bileşen örneğini sınayın.
- [ ] **P1.3** About tasarımının alanları ve her çıktıya özgü görünürlük kurallarını koruduğunu doğrulayın.
- [ ] **P2.1** DevPortfolio’daki Home Page ve Create Portfolio bölümlerini düzenleyin.
- [ ] **P2.2** Portfolyo düzenleyicisi, CV, yayınlama ve ziyaretçi bölümlerini birbirine bağlayın.
- [ ] **P2.3** DevStudio’daki Home Page bölümünü ve erişim durumlarını düzenleyin.
- [ ] **P2.4** Calendar, Jobs, Fitness, erişimi kısıtlı Reviews ve Account bölümlerini birbirine bağlayın.
- [ ] **P3.1** PageForge’da site oluşturmadan yayınlamaya kadar tüm akışı düzenleyin.
- [ ] **P3.2** Sonraki aşamalara ait önerileri ilgili ekranlarla gruplandırın.
- [ ] **P3.3** Mezatonline ekran ailelerini gruplandırın ve mobil sıralamayı inceleyin.
- [ ] **P4.1** Bağlantıları güncelleyin, gereksiz gezinme adımlarını kaldırın ve yerini yeni yapıya bırakan sayfaları kullanımdan kaldırın.
- [x] **P4.2** Son yapının beş sayfadan oluştuğunu doğrulayın ve karara bağlanmamış konuları kaydedin.

<!-- mark-task.mjs tarafından tanınan başlık
## Completion evidence
-->

## Tamamlanma kanıtları

| Görev | Doğrulanmış kanıt |
| --- | --- |
| P1.1 | [Önceki sürüm](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?version-id=2439917965022445370) ilk değişiklikten önce kaydedildi. Eski 18 sayfanın üst düzeyindeki 163 grubun tamamı yeni konumlarında bulundu. |
| P1.2 · Kısmi | 455 bileşen seti, 4.316 ana bileşen ve 2.766 varyant korundu. Bileşen anahtarları topluca karşılaştırıldı. EditorWorkspace örneği `1344:3207` yeniden açıldığında aynı ana bileşene bağlıydı. Mezatonline’daki 13 aynı adlı set çifti için davranış eşitliği kanıtlanmadığından birleştirme yapılmadı. |
| P2 · Kısmi | DevStudio’da 8, DevPortfolio’da 6 bölüm var. Reviews, Create Portfolio ve Publish içinde mevcut tasarımlara ve görevlerine giden notlar yer alıyor. Eksik moderasyon kuyruğu, kurulum formu ve yayın paneli tasarlanmadı. |
| P3 · Kısmi | PageForge’da 8 bölüm, Mezatonline’da 6 ekran bölümü ve 1 yerel bileşen bölümü var. 28 ekran ailesi özgün kimlikleriyle bulundu. Shared Packages’taki 5 bölümün ilk sırasında Foundations var. |
| P4.1 · Bağlantılar | 19 Notion kaydında 21 içerik bağlantısı ve bir Tasarım alanı güncellendi. Figma’da 127 metin bağlantısı ve 29 bileşenin doküman bağlantısı tekrar okunarak doğrulandı. Dolu sayfa silinmedi. |
| P4.2 · Yapı | [Son sürüm](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?version-id=2439918300026369021) beş sayfa ve 34 bölüm içeriyor. Bölümler ve doğrudan altlarındaki gruplar çakışmıyor. 159 başlangıç kimliği korundu. Uygulama testleri ve prototip oynatımı kapsam dışı kaldı. |

### Bağlantı kontrolü

| Kaynak | Önceki kimlik | Güncel hedef |
| --- | --- | --- |
| STU-PG-05.06, alan ve içerik | `1196:57988` | [Account](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20016) |
| Kapsam ve devir belgeleri | `1196:57984` | [Create Website](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20026) |
| Kapsam ve devir belgeleri | `527:314` | [Templates](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20025) |
| SEC-CC ve SEC-CC-00–14 | `2135:843` | [Sections](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20042) |
| Salt okunur `.agents/skills/design-review/references/host.md` satır 45 | `1196:57983` | Dosya değiştirilemedi. [DevStudio - Home Page](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5752-20010) kullanılmalı. |

**Güncel hedefler.** Plandaki 165 canlı Figma hedefi, uygulama kartlarındaki 47 hedef, uygulama ve paket belgelerindeki 57 hedef, Mezatonline kartlarındaki 36 hedef ve 28 ekran ailesi doğrulandı. Bu kümeler birbiriyle örtüşüyor. Mezatonline’daki [Sidebar örneği](https://www.figma.com/design/KAr3jKpPrQdfRX4tJ2lR1O/mystudio?node-id=5106-53229) ortak kütüphaneye gidiyor. Kalan 35 kart hedefi Mezatonline’da. Figma içindeki bağlantılar artık silinen sayfaları göstermiyor.

**Kontrol yöntemi.** Sayfa ve bölüm kimliklerini, ana bileşen anahtarlarını, prototip hedeflerini, metin ve doküman bağlantılarını bağlı Figma aracıyla taradım. Komut satırındaki denetim Figma API’sine ulaşamadı. Görünür bileşen örneklerinin iki sayımı farklı sonuç verdi (66.004 ve 68.863). Gizli alt öğeler dahil özgün grupları yeniden taradığımda ana bileşeni bulunamayan örnek çıkmadı. Her özelleştirmenin birebir aynı kaldığı doğrulanmadı.

**Açık kontroller**

- Dosyada 18 eski etkileşim hedefi toplu taramada bir sayfaya bağlanamadı. Kimlikle tek tek açıldıklarında 10’u harici kütüphane bileşeni, 8’i sayfaya bağlı olmayan yerel bileşendi. Bu 8 hedef, Project card, Team, Timeline, Shop Items ve Pricing içindeki üzerine gelme durumlarına ait. Aynı hedefler düzenlemeden önce de işaretlenmişti. Varyant bağlantıları değiştirilmedi.
- Sayfalar arası geçişlerin hedefleri bulundu. Özellikle PageForge ile DevStudio arasındaki hesap ve yardım geçişleri ile Section Builder örneklerindeki açılır panellerin çalışması prototip oynatıcısında sınanmadı.
- Eski doküman ve kayıtlarda önceden de çözülemeyen 36 farklı kimlik vardı. Aşağıdaki kimlikler yeni tasarımın parçası olarak yeniden oluşturulmadı. Eski İngilizce örnekler Türkçe tasarımlara yönlendirilmedi.
- Yayımlanmış Storybook ana sayfası ve 12 güncel kaynak dosyası doğrulandı. Yerel Storybook sunucusuna ulaşılamadı. Tarayıcı bağlantısı kesildiği için 16 örnek portfolyo, Fitness önizlemesi ve Instagram bağlantısının canlı yanıtı doğrulanamadı. E-posta bağlantısı gönderim yapılmadan kontrol edildi.

<details>
<summary>Önceden çözülemeyen hedefler</summary>

| Kaynak | Kimlikler |
| --- | --- |
| [Mezatonline kayıtları](https://app.notion.com/p/43131f7bdb5681aeb4a8ec8fe08d685d), MT-109–111 ve geçmiş taslaklar | `1155:20893`, `1155:20896`, `1155:20901`, `1158:6758`, `1158:6765`, `1173:1040`, `4535:7656`, `4535:7762`, `4537:8390`, `4537:8660`, `4537:9259`, `4537:9446`, `4539:9107`, `4539:9171`, `4547:9238`, `4547:9294`, `4552:9195`, `1149:734`, `1155:20892`, `1155:20895`, `1158:6760`, `1158:6767` |
| `docs/conventions.md` | `2615:1402` |
| `docs/designs/december-2026-handoff.md` | `3869:17696`, `3801:61284` |
| `docs/plans/2026-12-12-ui-editors.md` | `1155:20899`, `3788:15490`, `2036:1207`, `1414:3350`, `1412:2661`, `860:16836`, `2821:13058` |
| `docs/plans/2026-12-12-ui-socials.md` | `1155:20898` |
| `docs/testing/manual-testing.md` | `344:15670`, `2783:1256` |
| `public-packages/ui/docs/figma/ui-migration-register.csv` | `995:21009` |

</details>
