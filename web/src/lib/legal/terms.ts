import type { LegalBlock } from "@/components/content/LegalPage";
import type { Locale } from "@/lib/i18n";

export const TERMS: Record<Locale, LegalBlock[]> = {
  tr: [
    { h2: "Sürücü Bilgisi" },
    {
      p: "Sitemizden rezervasyon aşamasında araç detayları sayfasında belirtilen sürücü yaşı ve ehliyet yılı şartlarına uygun kişiler sürücü olarak tanımlanabilir. Sürücü ve ek sürücülerden araç teslimi esnasında ehliyet ibrazı ve kiralama kontratını imzalamaları istenir. Kiralama kontratında belirtilmeyen kişilerin aracı kullanmaları halinde meydana gelebilecek hasarlarda kasko ve sigorta geçersiz kalır.",
    },
    { h2: "Kiralama Süresi" },
    {
      p: "En az kiralama süresi 24 saat (1 gün) dir. Aylık veya daha uzun vadeli kiralamalar için lütfen çağrı merkezimizi {phone} arayınız.",
    },
    { p: "Olası gecikmeler durumunda:" },
    {
      ul: [
        "Olası gecikme durumlarında çağrı merkezimize bilgi vermeniz gerekmektedir.",
        "2 saati aşan gecikmelerde veya gecikmenin zamanında haber verilmediği durumlarda geçerli gün araç kira bedeli tahsil edilir.",
      ],
    },
    { h2: "Yakıt" },
    {
      p: "Araçlarımız genellikle boş depo teslim edilip alınır veya teslim edildiği kadarıyla iade alınır. Bu uygulamamız müşterilerimizi olası yanlış hesaplara karşı korumak amacıyla uygulanır.",
    },
    { h2: "Araç Teslimi" },
    { p: "**Teslim alma:** Araç teslimi rezervasyon formunuzda belirtilen lokasyonda yapılır." },
    {
      p: "**Havalimanı:** Havalimanı teslimlerinde havalimanı otoparkı kullanılır ve teslimat personeli ile iletişim kurularak yapılır. Teslim saatinden önce mail adresinize ve telefonunuza aracın hazır olduğu konum ve personel iletişim bilgisi gönderilir. İniş saatiniz vermiş olduğunuz uçuş numarasına göre takip edilir. Bagaj alma süresi göz önünde bulundurularak havalimanında hazır beklenir. Yoğunluk durumuna göre aracınız, rezervasyonda belirtilen iniş saati itibariyle otoparkta hazır bulundurulur ve teslim işlemleri otoparkta yapılır. Otopark ücreti {short} tarafından ödenir.",
    },
    {
      p: "**Adresten teslim alma ve adrese teslim etme:** Aracınızı belirli bir adresten teslim almak istediğinizde en yakın şubemize olan uzaklık 10 km’den fazla olduğu durumda ekstra teslim ücreti uygulanır. Bu ücretin belirlenmesi için çağrı merkezimiz sizinle e-posta veya telefon ile iletişime geçecektir.",
    },
    {
      p: "**Otogar:** Otobüs terminallerinde şubemiz bulunmadığı için otogar mevkiine olan uzaklık hesaplanarak teslim ücreti hesaplanabilir.",
    },
    { h2: "Sigortalar ve Güvenceler" },
    {
      p: "Sigorta detayları kiralama sözleşmesinde ve internet sitemizde açık olarak belirtilmiştir. Sigorta uygulaması, kiraladığınız mevkii ve araca göre farklılıklar gösterebileceği için rezervasyon aşamasında, rezervasyon onay belgeniz veya kiralama sözleşmesinde belirtilen maddeler geçerlidir.",
    },
    {
      ul: [
        "**Full Kasko (Tam Kasko):** Araçlarımız kaza, çarpma, çalınma gibi durumlara karşı tam sigorta kapsamındadır. Diğer durumlar için Mini Hasar Paketi seçeneklerini gözden geçiriniz.",
        "**Mini Hasar Paketi:** Lastik yırtılması, cam kırılması, far kırılması gibi polis raporu tutulamayan durumlarda sizi koruma altına alır. Mini Hasar paketinin dahil olup olmadığı ve detayları rezervasyon aşamasında belirtildiği gibidir.",
        "**Ferdi Kaza Sigortası:** Sürücü ve araç içindeki kişileri sigorta limitleri dâhilinde güvence altına alan bir sigortadır.",
        "**İhtiyari Mali Mesuliyet Sigortası:** Zorunlu mali mesuliyet (trafik) sigortasına ilave üçüncü şahıslara karşı belirlenmiş limitler çerçevesindeki zararları kapsayan sigortadır.",
      ],
    },
    { h2: "Trafik Cezaları" },
    {
      p: "Araç plakasına yazılmış radar, otoyol ve köprü kaçak geçiş vb. cezaları ilgili kurum tarafından tarafımıza bildirilir. Belirli tarih ve saatte cezanın size ait olduğu anlaşılması durumunda tarafınıza ilgili belge e-posta ile iletilir. Ödemenizi bu belgede belirtilen süre içerisinde yapmanız talep edilir veya kredi kartınızdan tahsil yoluna gidilir. Ceza tutarının ödenmemesi durumunda kiralama sözleşmeniz, kimlik bilgileriniz ve ceza tebligatı ile birlikte anlaşmalı hukuk bürolarına devredilerek yasal takip işlemi adınıza başlatılır.",
    },
    { h2: "Kilometre Kullanım Sınırları" },
    {
      p: "Yol hakkı günlük 300 km, 10 gün 2.200 km, aylık 3.800 km’dir. Seçtiğiniz gün sayısına göre dahil kilometre rezervasyon özetinde yazılır. Bu sınırı aşan kilometre, teslimde bildirilen birim bedelle hesaplanır. Daha fazla kullanım için çağrı merkezimizle iletişime geçebilirsiniz.",
    },
    { h2: "Ödeme Koşulları ve Güvenlik" },
    {
      p: "Araç kira ücreti, ek ürün ve hizmet ücretleriyle birlikte teminat tutarı kira başlangıcında kiracının şahsına ait kredi kartından veya nakit olarak peşin olarak tahsil edilmektedir. Kiralama sonunda oluşabilecek ücret farklılığına göre kredi kartından tahsil veya iade gerçekleştirilmektedir. Kiracının şubemizde bizzat bulunması gerekmekte ve ek sürücü veya farklı kişiye ait kredi kartı kabul edilmemektedir.",
    },
    {
      p: "**Teminat ücreti:** Depozito kira bedelinden ayrıdır. 1–3 gün 5.000 TL, 4–10 gün 10.000 TL, 11 gün ve üzeri 20.000 TL’dir. Tutar kiralama başlangıcında tahsil edilir. Araç size teslim edildiği gibi geri alınırsa bu tutar tamamen iade edilir.",
    },
    {
      p: "**Güvenlik:** Rezervasyonunuzu daha güvenli yapabilmeniz için zakrentacar.com SSL güvenlik sertifikası kullanmaktadır.",
    },
    { h2: "Rezervasyon, Sözleşme ve Değişiklik" },
    {
      p: "**Web sitemizden veya çağrı merkezimiz üzerinden yapılan rezervasyonlar:** Rezervasyonunuz onaylandıktan sonra ve geliş tarihinizden önce araç grubu, rezervasyon tarihini değiştirebilir, ek ürün ekleyebilir ve çıkarabilirsiniz. Bazı değişiklikler fiyat farklılıklarına neden olabilir. Alış şube değişikliği yapılmak istenmesi durumunda mevcut rezervasyonun iptal edilip yeni bir rezervasyon yapılması gerekmektedir.",
    },
    {
      p: "**Kiralama erken iade:** Kiralamanın başlamasının ardından aracın rezervasyon tarihleri aralığından önce iade edilmesi durumunda fiyat, aracın kullanılacağı gün sayısına göre tekrar hesaplanır. Anlaşmanın iptali ve aracın boşta kalmasından dolayı 3 günlük bedel düşülerek geri kalan tutar iade edilir.",
    },
    {
      p: "**Kiralama uzatma:** Daha uzun süre kiralama talebinde sistem tarafından fiyat tekrar hesaplandıktan sonra oluşacak ilave ücret, kiralama başlangıcında ibraz edilen ödeme yöntemi ile tahsil edilir.",
    },
    {
      p: "**No-Show uygulaması:** Rezervasyonda belirtilen teslim alma saatinde veya verdiğiniz uçuş numarasının kontrolü sonrası uçağınızın iniş saatinden sonra aracın teslim alınmaması durumunda, araç 1 saat bekletildikten sonra No-show durumuna geçer ve hiçbir gruptan araç garanti edilemez. No-show durumundaki rezervasyonunuz 2 saatin sonunda iptal olur.",
    },
    {
      p: "**İptal ve iade:** Rezervasyonunuzu teslim alma saatinize 24 saat kalana kadar ücretsiz olarak iptal edebilirsiniz. Gerekçe belirtmeksizin yapılan iptallerin tekrarı durumunda müşteri kaydınız sistemimizde olumsuz müşteri portföyüne alınabilir. **Operasyonel nedenler, tedarik durumları veya mücbir sebepler doğrultusunda Zak Rent a Car da son dakikaya kadar rezervasyonu iptal etme hakkını saklı tutar.**",
    },
    { h2: "Diğer Önemli Hususlar" },
    {
      ul: [
        "Kiralamaya ait tüm ücretler, kiracının şahsına ait finansal kurumlar aracılığı ile tahsil edilir. Sanal kart ve debit kart geçerli değildir.",
        "Herhangi bir hasar durumunda sigortanızın geçerli olabilmesi için acil yardım hattına ihbarda bulunmanız ve aracınızı kaza yerinden hareket ettirmeden Trafik Polisi ya da Trafik Jandarma ekiplerine haber vermeniz ve “Polis Raporu ile birlikte Alkol Raporu” almanız gerekmektedir. Maddi hasarlı trafik kazalarında taraflar anlaştığı takdirde “Maddi Hasarlı Kaza Tespit Tutanağı” da düzenlenebilir.",
        "Aracın çalınması durumunda polis aranarak “Hırsızlık Tespit Tutanağı” alınmalıdır. Alınan raporla birlikte aracın anahtarı tarafımıza teslim edilmelidir.",
        "Kaza, çalınma, arıza, lastik patlaması ve her türlü acil yardım ihtiyacında 7/24 {phone} numaralı hattımızı arayabilirsiniz.",
        "Yurtdışına çıkış: Hiçbir sigortamız Türkiye sınırları dışında geçerli değildir; araçlarımızın Türkiye sınırları dışına çıkarılması yasaktır.",
        "Araç kiralama rezervasyonunuz araç grubuna konfirme edilmiştir; herhangi bir marka ve/veya model garantisi verilmemektedir.",
        "Kiralayan; sağlam ve iyi durumda teslim aldığı araçta kullanım hatası ve/veya dikkatsizlik, tedbirsizlik vb. nedenlerle oluşan mekanik ve elektrik dahil tüm zarar ve ziyanları ödemeyi kabul eder. Bu zararlar kasko ve güvenceler kapsamı dışındadır.",
        "Kış lastiği opsiyonu ek ürün olarak sunulmakta ve ücrete tabi bir hizmettir; stoklarla sınırlıdır.",
        "Aylık kiralama esnasında adres teyidinizi gösterir fatura vb. bir belgenin ibrazı gerekmektedir.",
      ],
    },
  ],
  en: [
    { h2: "Driver" },
    {
      p: "A person who meets the driver age and licence-year conditions shown on the vehicle page during booking can be named as a driver. At handover the driver and any extra drivers are asked to show a licence and sign the rental contract. If someone not named in the contract drives the car, cover and insurance do not apply to damage that follows.",
    },
    { h2: "Rental period" },
    {
      p: "The shortest rental is 24 hours (1 day). For a monthly rental or longer, please call our call centre on {phone}.",
    },
    { p: "If you are delayed:" },
    {
      ul: [
        "If a delay is likely, tell our call centre.",
        "If the delay is more than 2 hours, or you did not give notice in time, the rental charge for the day in force is taken.",
      ],
    },
    { h2: "Fuel" },
    {
      p: "Cars are usually handed over and taken back with an empty tank, or taken back with the same level as at handover. This is done so guests are not exposed to a wrong calculation.",
    },
    { h2: "Handover" },
    { p: "**Collection:** The car is handed over at the place named on your reservation form." },
    {
      p: "**Airport:** Airport handovers use the airport car park and are done with the handover staff. Before the handover time, the place where the car is ready and the staff contact are sent to your email and phone. Your landing time is followed from the flight number you gave. The car is kept ready at the airport with baggage time in mind. Depending on how busy it is, the car is ready in the car park from the landing time on the reservation, and handover is done in the car park. The parking charge is paid by {short}.",
    },
    {
      p: "**Collection from an address and delivery to an address:** If you want the car from a set address and the distance to our nearest office is more than 10 km, an extra handover charge applies. Our call centre will contact you by email or phone to set that charge.",
    },
    {
      p: "**Bus station:** We have no office at bus terminals, so a handover charge may be calculated from the distance to the terminal.",
    },
    { h2: "Insurance and cover" },
    {
      p: "Insurance detail is stated in the rental agreement and on this website. Because cover can differ by place and car, the clauses on your reservation confirmation or in the rental agreement at the booking stage are the ones that apply.",
    },
    {
      ul: [
        "**Full cover:** The cars are fully insured against a crash, a collision and theft. For other cases, look at the mini-damage package options.",
        "**Mini-damage package:** Covers you where a police report cannot be drawn up, such as a torn tyre, broken glass or a broken headlamp. Whether the package is included, and its detail, is as stated at booking.",
        "**Personal accident insurance:** Cover for the driver and the people in the car, within the insurance limits.",
        "**Voluntary third-party liability:** Cover, on top of compulsory traffic liability, for harm to third parties within set limits.",
      ],
    },
    { h2: "Traffic fines" },
    {
      p: "Fines written to the plate, such as speed cameras, motorways and unpaid bridge crossings, are notified to us by the authority. If the fine is found to be yours at a given date and time, the document is emailed to you. You are asked to pay within the time on that document, or the amount is taken from your credit card. If the fine is not paid, your rental agreement, identity details and the fine notice are passed to the law offices we work with, and legal collection is started in your name.",
    },
    { h2: "Distance limits" },
    {
      p: "The allowance is 300 km a day, 2,200 km for 10 days and 3,800 km a month. The kilometres included for the number of days you chose are written on the reservation summary. Kilometres over that limit are charged at the unit price stated at handover. For more use, contact our call centre.",
    },
    { h2: "Payment and security" },
    {
      p: "The rental charge, together with extra products and services and the security amount, is taken in advance at the start of the rental from the renter’s own credit card or in cash. A price difference at the end of the rental is charged to or refunded on the credit card. The renter must be at our office in person. A credit card belonging to an extra driver or to someone else is not accepted.",
    },
    {
      p: "**Security amount:** The deposit is separate from the rental charge. It is 5,000 TL for 1–3 days, 10,000 TL for 4–10 days, and 20,000 TL for 11 days or more. The amount is taken at the start of the rental. If the car is taken back as it was handed to you, this amount is returned in full.",
    },
    {
      p: "**Security:** zakrentacar.com uses an SSL certificate so you can reserve more securely.",
    },
    { h2: "Reservation, contract and changes" },
    {
      p: "**Reservations on this website or through our call centre:** After the reservation is confirmed and before your arrival date you can change the car group and the reservation date, and add or remove an extra product. Some changes can change the price. If you want a different pickup office, the current reservation has to be cancelled and a new one made.",
    },
    {
      p: "**Early return:** If, after the rental has started, the car is returned before the reserved dates, the price is recalculated for the number of days the car will have been used. Because the agreement is cut short and the car sits unused, 3 days’ charge is deducted and the rest is refunded.",
    },
    {
      p: "**Extension:** If you ask to keep the car longer, the system recalculates the price and the extra charge is taken by the payment method shown at the start of the rental.",
    },
    {
      p: "**No-show:** If the car is not collected at the handover time on the reservation, or after the landing time once your flight number has been checked, the car is held for 1 hour and then becomes a no-show, and no car from any group is guaranteed. A no-show reservation is cancelled at the end of 2 hours.",
    },
    {
      p: "**Cancellation and refund:** You can cancel free of charge until 24 hours before your handover time. If cancellations without a reason are repeated, your customer record can be placed in the unfavourable portfolio. **For operational reasons, supply, or force majeure, Zak Rent a Car also reserves the right to cancel the reservation up to the last minute.**",
    },
    { h2: "Other points" },
    {
      ul: [
        "All rental charges are taken through financial institutions in the renter’s own name. A virtual card and a debit card are not accepted.",
        "For cover to apply after damage, you must report it to the emergency line, tell the traffic police or the gendarmerie before the car is moved, and obtain a police report together with an alcohol report. If the parties agree in a material-damage crash, a material-damage accident report can also be drawn up.",
        "If the car is stolen, call the police and obtain a theft report. The car key is handed to us together with that report.",
        "For a crash, theft, breakdown, flat tyre or any emergency help, call {phone} 24/7.",
        "Leaving the country: none of our insurance applies outside Turkey, and taking our cars outside Turkey is forbidden.",
        "Your reservation is confirmed for a car group. No make or model is guaranteed.",
        "The renter accepts payment of all loss, including mechanical and electrical, caused on a car received in sound and good condition by misuse and/or carelessness, lack of caution and similar reasons. These losses are outside cover.",
        "Winter tyres are an extra product, a paid service, and limited by stock.",
        "During a monthly rental, a bill or similar document that confirms your address must be shown.",
      ],
    },
  ],
  de: [
    { h2: "Fahrer" },
    {
      p: "Als Fahrer kann genannt werden, wer das auf der Fahrzeugseite bei der Buchung genannte Alter und die Führerscheinjahre erfüllt. Bei der Übergabe legen Fahrer und Zusatzfahrer den Führerschein vor und unterschreiben den Mietvertrag. Fährt eine Person, die nicht im Vertrag steht, gilt Schutz und Versicherung für den entstehenden Schaden nicht.",
    },
    { h2: "Mietdauer" },
    {
      p: "Die kürzeste Miete dauert 24 Stunden (1 Tag). Für eine Monatsmiete oder länger rufen Sie bitte unsere Zentrale unter {phone} an.",
    },
    { p: "Bei Verspätung:" },
    {
      ul: [
        "Bei einer möglichen Verspätung informieren Sie unsere Zentrale.",
        "Dauert die Verspätung mehr als 2 Stunden oder wurde sie nicht rechtzeitig gemeldet, wird der Mietpreis des geltenden Tages berechnet.",
      ],
    },
    { h2: "Kraftstoff" },
    {
      p: "Die Fahrzeuge werden in der Regel mit leerem Tank übergeben und zurückgenommen oder mit dem Stand der Übergabe zurückgenommen. Das schützt Gäste vor einer falschen Abrechnung.",
    },
    { h2: "Übergabe" },
    { p: "**Abholung:** Die Übergabe erfolgt an dem Ort, der auf Ihrem Reservierungsformular steht." },
    {
      p: "**Flughafen:** Am Flughafen wird der Parkplatz genutzt und die Übergabe mit dem Personal gemacht. Vor der Übergabezeit gehen Ort und Kontakt des Personals an Ihre E-Mail und Ihr Telefon. Die Landezeit wird über die angegebene Flugnummer verfolgt. Das Fahrzeug wartet am Flughafen mit Zeit für das Gepäck. Je nach Andrang steht es ab der Landezeit der Reservierung auf dem Parkplatz bereit, und die Übergabe findet dort statt. Die Parkgebühr zahlt {short}.",
    },
    {
      p: "**Abholung an einer Adresse und Lieferung an eine Adresse:** Liegt die Adresse mehr als 10 km vom nächsten Büro entfernt, gilt eine zusätzliche Übergabegebühr. Die Zentrale setzt die Gebühr mit Ihnen per E-Mail oder Telefon fest.",
    },
    {
      p: "**Busbahnhof:** An Busbahnhöfen haben wir kein Büro. Die Übergabegebühr kann nach der Entfernung berechnet werden.",
    },
    { h2: "Versicherung und Schutz" },
    {
      p: "Die Versicherungsdetails stehen im Mietvertrag und auf dieser Website. Weil der Schutz nach Ort und Fahrzeug abweichen kann, gelten die Punkte auf der Reservierungsbestätigung oder im Mietvertrag zum Zeitpunkt der Buchung.",
    },
    {
      ul: [
        "**Vollkasko:** Die Fahrzeuge sind gegen Unfall, Zusammenstoß und Diebstahl voll versichert. Für andere Fälle sehen Sie die Optionen des Kleinschadenpakets.",
        "**Kleinschadenpaket:** Schützt Sie, wo kein Polizeibericht möglich ist, etwa bei gerissenem Reifen, gebrochenem Glas oder einem kaputten Scheinwerfer. Ob das Paket enthalten ist und welche Details gelten, steht bei der Buchung.",
        "**Unfallversicherung für Personen:** Schutz für den Fahrer und die Personen im Fahrzeug innerhalb der Versicherungslimits.",
        "**Freiwillige Haftpflicht:** Zusätzlich zur Pflicht-Haftpflicht des Verkehrs deckt sie Schäden gegenüber Dritten in festgelegten Grenzen.",
      ],
    },
    { h2: "Verkehrsstrafen" },
    {
      p: "Strafen auf das Kennzeichen, etwa Radar, Autobahn und nicht bezahlte Brücken, meldet die Behörde an uns. Steht fest, dass die Strafe zu einem bestimmten Zeitpunkt Ihnen gehört, geht das Dokument per E-Mail an Sie. Sie sollen innerhalb der Frist auf dem Dokument zahlen, oder der Betrag wird von Ihrer Kreditkarte eingezogen. Bleibt die Strafe unbezahlt, gehen Mietvertrag, Identitätsdaten und der Strafbescheid an die Kanzleien, mit denen wir arbeiten, und die rechtliche Verfolgung wird auf Ihren Namen begonnen.",
    },
    { h2: "Kilometergrenzen" },
    {
      p: "Das Kontingent beträgt 300 km pro Tag, 2.200 km für 10 Tage und 3.800 km im Monat. Die enthaltenen Kilometer für Ihre Tageszahl stehen in der Reservierungsübersicht. Kilometer darüber werden zum bei der Übergabe genannten Satz berechnet. Für mehr Nutzung erreichen Sie unsere Zentrale.",
    },
    { h2: "Zahlung und Sicherheit" },
    {
      p: "Mietpreis, Zusatzprodukte und -leistungen sowie der Sicherheitsbetrag werden zu Mietbeginn im Voraus von der eigenen Kreditkarte des Mieters oder bar eingezogen. Eine Preisdifferenz am Ende wird der Kreditkarte belastet oder darauf erstattet. Der Mieter muss persönlich in unserem Büro sein. Eine Kreditkarte eines Zusatzfahrers oder einer anderen Person wird nicht angenommen.",
    },
    {
      p: "**Sicherheitsbetrag:** Die Kaution ist vom Mietpreis getrennt. Sie beträgt 1–3 Tage 5.000 TL, 4–10 Tage 10.000 TL und ab 11 Tagen 20.000 TL. Der Betrag wird zu Mietbeginn eingezogen. Wird das Fahrzeug so zurückgenommen, wie es Ihnen übergeben wurde, wird der Betrag vollständig erstattet.",
    },
    {
      p: "**Sicherheit:** zakrentacar.com nutzt ein SSL-Zertifikat, damit Sie sicherer reservieren können.",
    },
    { h2: "Reservierung, Vertrag und Änderung" },
    {
      p: "**Reservierungen auf dieser Website oder über unsere Zentrale:** Nach der Bestätigung und vor Ihrem Anreisedatum können Sie Fahrzeuggruppe und Reservierungsdatum ändern und ein Zusatzprodukt hinzufügen oder entfernen. Manche Änderungen ändern den Preis. Soll das Abholbüro wechseln, muss die bestehende Reservierung storniert und eine neue gemacht werden.",
    },
    {
      p: "**Frühe Rückgabe:** Wird das Fahrzeug nach Mietbeginn vor dem reservierten Zeitraum zurückgegeben, wird der Preis nach der Zahl der Nutzungstage neu berechnet. Weil die Vereinbarung endet und das Fahrzeug leer steht, werden 3 Tage abgezogen und der Rest erstattet.",
    },
    {
      p: "**Verlängerung:** Bei einer längeren Miete berechnet das System den Preis neu. Der Aufpreis wird mit der zu Mietbeginn genannten Zahlungsart eingezogen.",
    },
    {
      p: "**No-Show:** Wird das Fahrzeug nicht zur genannten Abholzeit oder nach der Landezeit übernommen, sobald Ihre Flugnummer geprüft wurde, wartet es 1 Stunde und gilt danach als No-Show. Dann ist kein Fahrzeug einer Gruppe garantiert. Die Reservierung im No-Show wird nach 2 Stunden storniert.",
    },
    {
      p: "**Stornierung und Erstattung:** Sie können bis 24 Stunden vor der Abholzeit kostenfrei stornieren. Wiederholen sich Stornierungen ohne Grund, kann Ihr Kundendatensatz in den ungünstigen Bestand genommen werden. **Aus betrieblichen Gründen, wegen der Verfügbarkeit oder höherer Gewalt behält sich Zak Rent a Car vor, die Reservierung bis zur letzten Minute zu stornieren.**",
    },
    { h2: "Weitere Punkte" },
    {
      ul: [
        "Alle Mietentgelte werden über Finanzinstitute auf den Namen des Mieters eingezogen. Eine virtuelle Karte und eine Debitkarte gelten nicht.",
        "Damit der Schutz nach einem Schaden gilt, melden Sie ihn der Notrufleitung, verständigen Polizei oder Gendarmerie, bevor das Fahrzeug bewegt wird, und holen einen Polizeibericht zusammen mit einem Alkoholbericht ein. Einigen sich die Parteien bei einem Sachschaden, kann auch ein Unfallbericht über den Sachschaden aufgenommen werden.",
        "Bei Diebstahl rufen Sie die Polizei und holen einen Diebstahlbericht ein. Der Schlüssel wird uns zusammen mit diesem Bericht übergeben.",
        "Bei Unfall, Diebstahl, Panne, platter Reifen und jeder Notlage erreichen Sie {phone} rund um die Uhr.",
        "Ausreise: Keine unserer Versicherungen gilt außerhalb der Türkei. Das Verbringen unserer Fahrzeuge über die Grenze ist verboten.",
        "Ihre Reservierung ist für eine Fahrzeuggruppe bestätigt. Marke und Modell sind nicht garantiert.",
        "Der Mieter übernimmt alle Schäden einschließlich Mechanik und Elektrik, die an einem in gutem Zustand übernommenen Fahrzeug durch Fehlbedienung und/oder Unachtsamkeit, mangelnde Vorsicht und Ähnliches entstehen. Diese Schäden liegen außerhalb des Schutzes.",
        "Winterreifen sind ein Zusatzprodukt, kostenpflichtig und vom Bestand begrenzt.",
        "Bei einer Monatsmiete ist eine Rechnung oder ein ähnliches Dokument vorzulegen, das Ihre Adresse bestätigt.",
      ],
    },
  ],
  ar: [
    { h2: "السائق" },
    {
      p: "يمكن تعيين سائق من تنطبق عليه سن السائق وسنوات الرخصة المذكورة في صفحة السيارة أثناء الحجز. عند التسليم يُطلب من السائق والسائقين الإضافيين إبراز الرخصة وتوقيع عقد الإيجار. إذا قاد السيارة من لم يُذكر في العقد، لا يسري الغطاء والتأمين على الضرر الذي ينشأ.",
    },
    { h2: "مدة الإيجار" },
    {
      p: "أقصر مدة إيجار 24 ساعة (يوم واحد). للإيجار الشهري أو الأطول يُرجى الاتصال بمركزنا على {phone}.",
    },
    { p: "عند التأخر:" },
    {
      ul: [
        "إذا كان التأخر محتملاً يجب إبلاغ مركز الاتصال.",
        "إذا تجاوز التأخر ساعتين أو لم يُبلَّغ في الوقت، تُحصَّل أجرة اليوم الساري.",
      ],
    },
    { h2: "الوقود" },
    {
      p: "تُسلَّم السيارات عادة بخزان فارغ وتُستعاد كذلك، أو تُستعاد بالمستوى الذي سُلّمت به. هذا يحمي الضيوف من حساب خاطئ.",
    },
    { h2: "تسليم السيارة" },
    { p: "**الاستلام:** يتم التسليم في المكان المذكور في نموذج الحجز." },
    {
      p: "**المطار:** في تسليم المطار يُستخدم موقف المطار ويتم التسليم مع الموظف. قبل موعد التسليم تُرسل إلى بريدكم وهاتفكم نقطة جاهزية السيارة وبيانات الموظف. يُتابَع وقت الهبوط حسب رقم الرحلة الذي قدّمتموه. تُنتظر السيارة في المطار مع وقت استلام الأمتعة. حسب الازدحام تكون السيارة جاهزة في الموقف من وقت الهبوط المذكور في الحجز، وتتم الإجراءات هناك. رسوم الموقف يدفعها {short}.",
    },
    {
      p: "**الاستلام من عنوان والتسليم إلى عنوان:** إذا أردتم السيارة من عنوان معين وكانت المسافة إلى أقرب مكتب أكثر من 10 كم، تُطبَّق رسوم تسليم إضافية. يتصل بكم مركز الاتصال بالبريد أو الهاتف لتحديد هذه الرسوم.",
    },
    {
      p: "**محطة الحافلات:** لا مكتب لنا في محطات الحافلات، لذلك يمكن حساب رسوم التسليم حسب المسافة إلى المحطة.",
    },
    { h2: "التأمين والضمانات" },
    {
      p: "تفاصيل التأمين مذكورة في عقد الإيجار وعلى الموقع. ولأن التطبيق قد يختلف حسب المكان والسيارة، تسري البنود المذكورة عند الحجز في تأكيد الحجز أو في عقد الإيجار.",
    },
    {
      ul: [
        "**تأمين شامل:** سياراتنا مؤمَّنة تأميناً كاملاً ضد الحادث والاصطدام والسرقة. للحالات الأخرى راجعوا خيارات باقة الأضرار الصغيرة.",
        "**باقة الأضرار الصغيرة:** تغطيكم حين لا يمكن تنظيم محضر شرطة، مثل تمزق الإطار أو كسر الزجاج أو كسر المصباح. هل الباقة مشمولة وتفاصيلها كما يُذكر عند الحجز.",
        "**تأمين الحوادث الشخصية:** تأمين يغطي السائق ومن في السيارة ضمن حدود التأمين.",
        "**المسؤولية المالية الاختيارية:** تأمين يغطّي، إضافة إلى المسؤولية الإلزامية للمرور، أضراراً تجاه الغير ضمن حدود محددة.",
      ],
    },
    { h2: "مخالفات المرور" },
    {
      p: "المخالفات المكتوبة على اللوحة، مثل الرادار والطرق والجسور غير المدفوعة، تبلّغنا بها الجهة المختصة. إذا تبيّن أن المخالفة لكم في تاريخ وساعة معينين، يُرسل المستند إلى بريدكم. يُطلب الدفع خلال المدة المذكورة في المستند أو يُحصَّل من بطاقة الائتمان. إذا لم يُدفع المبلغ، يُحال عقد الإيجار وبيانات الهوية وإشعار المخالفة إلى مكاتب المحاماة المتعاقد معها وتبدأ المتابعة القانونية باسمكم.",
    },
    { h2: "حدود الكيلومتر" },
    {
      p: "حد المسافة 300 كم في اليوم، و2.200 كم لعشرة أيام، و3.800 كم في الشهر. الكيلومترات المشمولة حسب عدد أيامكم تُكتب في ملخص الحجز. ما يتجاوز الحد يُحسب بالسعر المبلَّغ عند التسليم. لمسافة أكبر يمكن الاتصال بمركزنا.",
    },
    { h2: "الدفع والأمان" },
    {
      p: "أجرة السيارة مع المنتجات والخدمات الإضافية ومبلغ الضمان تُحصَّل مقدماً عند بدء الإيجار من بطاقة ائتمان المستأجر نفسه أو نقداً. فرق السعر في نهاية الإيجار يُحصَّل من بطاقة الائتمان أو يُردّ إليها. يجب أن يكون المستأجر حاضراً في المكتب بنفسه. لا تُقبل بطاقة ائتمان لسائق إضافي أو لشخص آخر.",
    },
    {
      p: "**مبلغ الضمان:** التأمين منفصل عن أجرة الإيجار. 1–3 أيام 5.000 ليرة، 4–10 أيام 10.000 ليرة، 11 يوماً فأكثر 20.000 ليرة. يُحصَّل المبلغ عند بدء الإيجار. إذا استُعيدت السيارة كما سُلّمت إليكم يُردّ المبلغ كاملاً.",
    },
    { p: "**الأمان:** يستخدم zakrentacar.com شهادة SSL ليكون الحجز أكثر أماناً." },
    { h2: "الحجز والعقد والتعديل" },
    {
      p: "**الحجوزات من الموقع أو عبر مركز الاتصال:** بعد تأكيد الحجز وقبل تاريخ الوصول يمكن تغيير فئة السيارة وتاريخ الحجز وإضافة منتج أو حذفه. بعض التعديلات قد تغيّر السعر. إذا أُريد تغيير مكتب الاستلام يجب إلغاء الحجز الحالي وإنشاء حجز جديد.",
    },
    {
      p: "**الإعادة المبكرة:** إذا بدأت الإجارة ثم أُعيدت السيارة قبل فترة الحجز، يُعاد حساب السعر بعدد أيام الاستخدام. بسبب إلغاء الاتفاق وبقاء السيارة بلا استخدام يُخصم بدل 3 أيام ويُردّ الباقي.",
    },
    {
      p: "**التمديد:** عند طلب مدة أطول يعيد النظام حساب السعر، ويُحصَّل الفرق بطريقة الدفع التي قُدّمت عند بدء الإيجار.",
    },
    {
      p: "**عدم الحضور:** إذا لم تُستلم السيارة في ساعة الاستلام المذكورة، أو بعد وقت هبوط رحلتكم بعد التحقق من رقم الرحلة، تُنتظر ساعة ثم تصبح عدم حضور، ولا تُضمن سيارة من أي فئة. حجز عدم الحضور يُلغى في نهاية ساعتين.",
    },
    {
      p: "**الإلغاء والرد:** يمكن إلغاء الحجز مجاناً حتى تبقى 24 ساعة على ساعة الاستلام. إذا تكرر الإلغاء بلا سبب يمكن وضع سجلّكم في محفظة العملاء غير المناسبة. **لأسباب تشغيلية أو التوريد أو القوة القاهرة تحتفظ Zak Rent a Car بحق إلغاء الحجز حتى اللحظة الأخيرة.**",
    },
    { h2: "أمور أخرى" },
    {
      ul: [
        "كل رسوم الإيجار تُحصَّل عبر مؤسسات مالية باسم المستأجر نفسه. البطاقة الافتراضية وبطاقة الخصم غير مقبولتين.",
        "ليسري التأمين بعد ضرر يجب الإبلاغ لخط الطوارئ وإخبار شرطة المرور أو الدرك قبل تحريك السيارة والحصول على محضر شرطة مع تقرير كحول. إذا اتفق الطرفان في حادث بأضرار مادية يمكن تنظيم محضر تحديد حادث بأضرار مادية.",
        "عند السرقة يُتصل بالشرطة ويُؤخذ محضر سرقة. يُسلَّم مفتاح السيارة إلينا مع هذا المحضر.",
        "عند حادث أو سرقة أو عطل أو إطار مثقوب أو أي طوارئ يمكن الاتصال على {phone} على مدار الساعة.",
        "الخروج من البلاد: لا يسري أي تأمين لنا خارج تركيا، ويُحظر إخراج سياراتنا خارج حدود تركيا.",
        "حجزكم مؤكَّد لفئة سيارة. لا ضمان لماركة أو طراز.",
        "يقبل المستأجر دفع كل الضرر، بما فيه الميكانيك والكهرباء، الناشئ في سيارة استلمها سليمة بسبب خطأ استخدام و/أو إهمال وقلة احتراز وما شابه. هذه الأضرار خارج الغطاء.",
        "إطار الشتاء منتج إضافي وخدمة بمقابل ومحدود بالمخزون.",
        "خلال الإيجار الشهري يجب إبراز فاتورة أو مستند مشابه يؤكد العنوان.",
      ],
    },
  ],
  ru: [
    { h2: "Водитель" },
    {
      p: "Водителем можно назвать того, кто подходит под возраст и стаж прав, указанные на странице машины при брони. При выдаче водитель и дополнительные водители показывают права и подписывают договор аренды. Если машину ведёт человек, которого нет в договоре, покрытие и страхование на возникший ущерб не действуют.",
    },
    { h2: "Срок аренды" },
    {
      p: "Кратчайшая аренда — 24 часа (1 день). Для месяца и дольше позвоните в центр: {phone}.",
    },
    { p: "Если вы задерживаетесь:" },
    {
      ul: [
        "О вероятной задержке сообщите в центр.",
        "Если задержка больше 2 часов или о ней не сказали вовремя, берут плату за аренду действующего дня.",
      ],
    },
    { h2: "Топливо" },
    {
      p: "Машины обычно выдают и принимают с пустым баком либо принимают с тем уровнем, с каким выдали. Так гостя не подводят под неверный расчёт.",
    },
    { h2: "Выдача машины" },
    { p: "**Получение:** Машину выдают в месте, указанном в форме брони." },
    {
      p: "**Аэропорт:** В аэропорту используют парковку и выдают машину вместе с сотрудником. До времени выдачи на почту и телефон приходят место, где машина готова, и контакт сотрудника. Время посадки следят по номеру рейса. Машину держат готовой в аэропорту с запасом на багаж. По загрузке она стоит на парковке с времени посадки из брони, и выдача идёт там. Плату за парковку вносит {short}.",
    },
    {
      p: "**Получение по адресу и доставка по адресу:** Если адрес дальше 10 км от ближайшего офиса, берут дополнительную плату за выдачу. Центр свяжется с вами по почте или телефону, чтобы назвать эту плату.",
    },
    {
      p: "**Автовокзал:** Офиса на автовокзалах нет, поэтому плату за выдачу могут посчитать по расстоянию до вокзала.",
    },
    { h2: "Страхование и покрытие" },
    {
      p: "Подробности страхования указаны в договоре аренды и на сайте. Поскольку покрытие может отличаться по месту и машине, действуют пункты подтверждения брони или договора на этапе брони.",
    },
    {
      ul: [
        "**Полное покрытие:** Машины полностью застрахованы от аварии, столкновения и кражи. Для других случаев смотрите пакет мелкого ущерба.",
        "**Пакет мелкого ущерба:** Покрывает случаи, где нельзя составить протокол полиции: порванная шина, разбитое стекло, разбитая фара. Входит ли пакет и его условия — как указано при брони.",
        "**Страхование от несчастного случая:** Покрывает водителя и людей в машине в пределах лимитов.",
        "**Добровольная ответственность:** Сверх обязательной ответственности по трафику покрывает вред третьим лицам в заданных пределах.",
      ],
    },
    { h2: "Дорожные штрафы" },
    {
      p: "Штрафы на номер, в том числе радар, шоссе и неоплаченный проезд по мосту, ведомство сообщает нам. Если в указанные дату и время штраф ваш, документ уходит вам на почту. Оплату просят в срок из документа либо сумму снимают с кредитной карты. Если штраф не оплачен, договор аренды, данные личности и извещение передают в юридические бюро, с которыми мы работаем, и взыскание начинают на ваше имя.",
    },
    { h2: "Лимит километров" },
    {
      p: "Лимит: 300 км в день, 2 200 км за 10 дней, 3 800 км в месяц. Километры по числу выбранных дней написаны в сводке брони. Сверх лимита считают по цене, названной при выдаче. Для большего пробега свяжитесь с центром.",
    },
    { h2: "Оплата и безопасность" },
    {
      p: "Плата за аренду вместе с дополнительными товарами и услугами и суммой обеспечения вносится авансом в начале аренды с кредитной карты самого арендатора или наличными. Разницу цены в конце снимают с кредитной карты или возвращают на неё. Арендатор должен быть в офисе лично. Кредитную карту дополнительного водителя или другого лица не принимают.",
    },
    {
      p: "**Сумма обеспечения:** Депозит отделён от платы за аренду. 1–3 дня 5 000 TL, 4–10 дней 10 000 TL, от 11 дней 20 000 TL. Сумму берут в начале аренды. Если машину приняли такой, какой выдали, сумму возвращают полностью.",
    },
    {
      p: "**Безопасность:** zakrentacar.com использует сертификат SSL, чтобы бронь была защищённее.",
    },
    { h2: "Бронь, договор и изменения" },
    {
      p: "**Брони с сайта или через центр:** После подтверждения и до даты приезда можно сменить группу машины и дату брони, добавить или убрать дополнительный продукт. Часть изменений меняет цену. Если нужно другое место выдачи, текущую бронь отменяют и делают новую.",
    },
    {
      p: "**Ранний возврат:** Если после начала аренды машину вернули раньше срока брони, цену пересчитывают по числу дней пользования. Из‑за прекращения договорённости и простоя машины вычитают плату за 3 дня, остальное возвращают.",
    },
    {
      p: "**Продление:** При просьбе о более длинной аренде система пересчитывает цену, и доплату берут способом, указанным в начале аренды.",
    },
    {
      p: "**Неявка:** Если машину не забрали во время выдачи из брони или после посадки, когда номер рейса проверен, её держат 1 час, затем это неявка, и машина ни одной группы не гарантируется. Бронь в статусе неявки отменяют по истечении 2 часов.",
    },
    {
      p: "**Отмена и возврат:** Бронь можно отменить бесплатно, пока до времени выдачи остаётся не меньше 24 часов. Если отмены без причины повторяются, запись клиента могут отнести к неблагоприятной. **По операционным причинам, из‑за наличия машин или форс-мажора Zak Rent a Car оставляет за собой право отменить бронь до последней минуты.**",
    },
    { h2: "Другие пункты" },
    {
      ul: [
        "Все платы по аренде берут через финансовые учреждения на имя самого арендатора. Виртуальная карта и дебетовая карта не действуют.",
        "Чтобы покрытие действовало после ущерба, сообщите на линию экстренной помощи, вызовите дорожную полицию или жандармерию, не двигая машину, и получите протокол полиции вместе со справкой об алкоголе. Если стороны договорились при ДТП с материальным ущербом, можно составить протокол такого ДТП.",
        "При краже вызывают полицию и берут протокол кражи. Ключ машины передают нам вместе с этим протоколом.",
        "При аварии, краже, поломке, спущенной шине и любой срочной помощи звоните на {phone} круглосуточно.",
        "Выезд за границу: ни одно наше страхование не действует вне Турции, вывозить наши машины за границу запрещено.",
        "Бронь подтверждена на группу машин. Марка и модель не гарантируются.",
        "Арендатор принимает оплату всего ущерба, включая механику и электрику, на машине, полученной в исправном виде, если ущерб возник из‑за ошибки пользования и/или невнимательности, недостаточной осторожности и подобного. Этот ущерб вне покрытия.",
        "Зимние шины — дополнительный продукт, платная услуга, ограниченная наличием.",
        "При месячной аренде нужно показать счёт или подобный документ, который подтверждает адрес.",
      ],
    },
  ],
};
