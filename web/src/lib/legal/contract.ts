import type { Locale } from "@/lib/i18n";
import type { LegalBlock } from "@/components/content/LegalPage";

export const CONTRACT: Record<Locale, LegalBlock[]> = {
  tr: [
    {
      p: "İşbu metin, {name} (“{short}” veya “Kiralayan”) ile aracı teslim alan gerçek veya tüzel kişi (“Kiracı”) arasında, rezervasyonun tamamlanması ve aracın tesliminde imzalanan kiralama kontratıyla birlikte uygulanır. Teslim formu ve iade formu bu sözleşmenin ekidir.",
    },
    { h2: "Taraflar" },
    {
      p: "Kiralayan: {name}. İletişim: {phone}, {email}. Teslim noktaları İstanbul Sabiha Gökçen Havalimanı (SAW), İstanbul Havalimanı (IST) ve Sabiha Gökçen karşısındaki merkez ofistir.",
    },
    {
      p: "Kiracı: rezervasyonu kendi adına yapan ve aracı teslim alırken kimlik ile ehliyetini ibraz eden kişidir. Aracı kullanacak her sürücü teslim formunda adıyla yer alır ve kontratı imzalar.",
    },
    { h2: "Konu" },
    {
      p: "Sözleşmenin konusu, rezervasyonda seçilen grupta bir aracın kararlaştırılan süre boyunca Kiracı’ya kullandırılması ve bunun karşılığında kira bedeli, depozito ve varsa ek hizmetlerin ödenmesidir. Marka ve model, müsaitliğe göre aynı grup içinden belirlenir.",
    },
    { h2: "Süre ve ücret" },
    {
      ul: [
        "En kısa kiralama 24 saattir. Artan saatler bir kiralama günü sayılır.",
        "Günlük ücret, gün sayısıyla çarpılır. Ek sürücü, genç sürücü paketi, HGS, çocuk koltuğu ve kış lastiği ayrıca ve günlük olarak eklenir.",
        "Yol hakkı günlük 300 km, 10 gün 2.200 km, aylık 3.800 km’dir. Aşan kilometre, teslimde bildirilen birim bedelle tahsil edilir.",
        "Ön ödeme yoktur. Kiralama bedeli araç tesliminde nakit veya banka kartıyla ödenir. Kredi kartı zorunlu değildir.",
        "Depozito teslimde alınır: 1–3 gün 5.000 TL, 4–10 gün 10.000 TL, 11 gün ve üzeri 20.000 TL. Araç sorunsuz ve borcu kalmadan iade edilirse depozito iade edilir. Hasar, yakıt, ceza veya kilometre aşımı bu tutardan mahsup edilebilir.",
      ],
    },
    { h2: "Aracın kullanımı" },
    {
      ul: [
        "Araç yalnızca Türkiye sınırları içinde ve karayolu trafik kurallarına uygun kullanılır.",
        "Sürücü en az 20 yaşında olmalı ve B sınıfı ehliyeti en az 2 yıldır taşımalıdır. Bu şartı karşılamayan sürücü için genç sürücü paketi gerekir. Teslim formunda adı olmayan kişi aracı kullanamaz; aksi halde kasko geçersiz olur.",
        "Araç yarış, çekme, kaçak veya ticari yolcu taşıma, alkol ya da uyuşturucu etkisinde kullanım ve aracın teknik yapısına uygun olmayan zeminde kullanılamaz.",
        "Kiracı, araçta izinsiz değişiklik yapamaz ve kullanım kılavuzuna uyar.",
        "Yakıt, otopark, HGS, otoyol ve köprü ücretleri ile trafik cezaları Kiracı’ya aittir. Kira bitse bile kira süresi içinde kesilen cezadan Kiracı sorumludur.",
        "Araç, teslim alındığı yakıt seviyesinde iade edilir. Eksik yakıt güncel pompa fiyatından tahsil edilir.",
      ],
    },
    { h2: "Sigorta ve hasar" },
    {
      p: "Standart kasko ve 7/24 yol yardım kira bedeline dahildir. Kaza, çalınma, lastik veya arıza halinde araç yerinden oynatılmadan {phone} aranır. Alkol raporu, polis tutanağı veya maddi hasarlı kaza tespit tutanağı olmadan kasko işlemez. Kullanım hatası, lastik ve jant, alt takım, debriyaj ve dikkatsizlikten doğan zararlar kasko dışındadır ve Kiracı’ya aittir.",
    },
    { h2: "Teslim, iptal ve iade" },
    {
      ul: [
        "SAW ve IST ofisleri 7/24 teslim yapar. Merkez ofis saatleri ofis sayfasında yazılıdır.",
        "Rezervasyon, teslim saatine 24 saat kalana kadar ücretsiz iptal edilebilir.",
        "Erken iadede ücret kullanılan gün sayısına göre yeniden hesaplanır. Süre uzatma çağrı merkezi onayıyla ve geçerli tarifeden yapılır.",
        "Kiracı aracı zamanında getirmezse veya haber vermeden gecikirse ek gün bedeli tahsil edilebilir. No-show’da araç yaklaşık 1 saat bekletilir; 2 saatte rezervasyon iptal olabilir.",
      ],
    },
    { h2: "Kişisel veriler" },
    {
      p: "Kimlik, ehliyet, iletişim ve rezervasyon bilgileri sözleşmenin kurulması ve ifası, teslim güvenliği ve yasal yükümlülükler için işlenir. Ayrıntı [KVKK Aydınlatma Metni](/kisisel-verilerin-korunmasi) ve [Kiralama Koşulları](/kiralama-kosullari) sayfalarındadır.",
    },
  ],
  en: [
    {
      p: "This text applies, together with the rental contract signed when the reservation is completed and the car is handed over, between {name} (“{short}” or “the Lessor”) and the natural or legal person who takes the car (“the Renter”). The handover form and the return form are annexes to this agreement.",
    },
    { h2: "Parties" },
    {
      p: "Lessor: {name}. Contact: {phone}, {email}. Handover points are Istanbul Sabiha Gökçen Airport (SAW), Istanbul Airport (IST) and the city office opposite Sabiha Gökçen.",
    },
    {
      p: "Renter: the person who makes the reservation in their own name and shows an identity document and driving licence when taking the car. Every driver who will use the car is named on the handover form and signs the contract.",
    },
    { h2: "Subject" },
    {
      p: "The subject of the agreement is the use, for the agreed period, of a car in the group chosen in the reservation, and payment of the rental charge, the deposit and any extra services. Make and model are chosen from the same group according to availability.",
    },
    { h2: "Period and price" },
    {
      ul: [
        "The shortest rental is 24 hours. Extra hours count as one rental day.",
        "The daily price is multiplied by the number of days. An extra driver, the young-driver package, HGS, a child seat and winter tyres are added separately, per day.",
        "The distance allowance is 300 km a day, 2,200 km for 10 days and 3,800 km a month. Kilometres over that allowance are charged at the unit price stated at handover.",
        "There is no prepayment. The rental charge is paid when the car is handed over, in cash or by debit card. A credit card is not required.",
        "The deposit is taken at handover: 5,000 TL for 1–3 days, 10,000 TL for 4–10 days, and 20,000 TL for 11 days or more. If the car is returned without a problem and without a remaining debt, the deposit is returned. Damage, fuel, fines or excess kilometres may be deducted from this amount.",
      ],
    },
    { h2: "Use of the car" },
    {
      ul: [
        "The car is used only inside Turkey and in line with road traffic rules.",
        "The driver must be at least 20 years old and have held a class B licence for at least 2 years. A driver who does not meet this needs the young-driver package. A person not named on the handover form may not drive the car; otherwise the cover is void.",
        "The car may not be used for racing, towing, smuggling or commercial passenger transport, under the influence of alcohol or drugs, or on ground that does not suit its build.",
        "The Renter may not modify the car without permission and follows the owner’s manual.",
        "Fuel, parking, HGS, motorway and bridge charges and traffic fines belong to the Renter. The Renter remains responsible for a fine issued during the rental even after the rental has ended.",
        "The car is returned with the same fuel level as at handover. Missing fuel is charged at the current pump price.",
      ],
    },
    { h2: "Insurance and damage" },
    {
      p: "Standard cover and 24/7 roadside assistance are included in the rental charge. In a crash, theft, tyre problem or breakdown, call {phone} before the car is moved. Cover does not apply without an alcohol report, a police report, or a material-damage accident report. Damage from misuse, tyres and wheels, the underside, the clutch, and carelessness is outside the cover and belongs to the Renter.",
    },
    { h2: "Handover, cancellation and return" },
    {
      ul: [
        "The SAW and IST offices hand cars over 24/7. City-office hours are on the offices page.",
        "A reservation can be cancelled free of charge until 24 hours before the handover time.",
        "On an early return the price is recalculated for the days used. An extension is made with call-centre approval, at the tariff then in force.",
        "If the Renter does not bring the car back on time, or is late without notice, an extra day’s charge may be taken. If the guest does not appear, the car is held for about 1 hour; at 2 hours the reservation may be cancelled.",
      ],
    },
    { h2: "Personal data" },
    {
      p: "Identity, licence, contact and reservation details are processed to form and perform the contract, for handover security and for legal duties. Detail is on the [personal data notice](/kisisel-verilerin-korunmasi) and the [rental terms](/kiralama-kosullari).",
    },
  ],
  de: [
    {
      p: "Dieser Text gilt zusammen mit dem Mietvertrag, der beim Abschluss der Reservierung und bei der Übergabe des Fahrzeugs unterzeichnet wird, zwischen {name} („{short}“ oder „Vermieter“) und der natürlichen oder juristischen Person, die das Fahrzeug übernimmt („Mieter“). Übergabeformular und Rückgabeformular sind Anlagen dieses Vertrags.",
    },
    { h2: "Parteien" },
    {
      p: "Vermieter: {name}. Kontakt: {phone}, {email}. Übergabestellen sind der Flughafen Istanbul Sabiha Gökçen (SAW), der Flughafen Istanbul (IST) und das Stadtbüro gegenüber von Sabiha Gökçen.",
    },
    {
      p: "Mieter: die Person, die die Reservierung auf eigenen Namen macht und bei der Übernahme ein Ausweisdokument und den Führerschein vorlegt. Jeder Fahrer, der das Fahrzeug nutzt, steht namentlich auf dem Übergabeformular und unterschreibt den Vertrag.",
    },
    { h2: "Gegenstand" },
    {
      p: "Gegenstand des Vertrags ist die Nutzung eines Fahrzeugs der in der Reservierung gewählten Gruppe für die vereinbarte Dauer sowie die Zahlung des Mietpreises, der Kaution und etwaiger Zusatzleistungen. Marke und Modell werden nach Verfügbarkeit aus derselben Gruppe bestimmt.",
    },
    { h2: "Dauer und Preis" },
    {
      ul: [
        "Die kürzeste Miete dauert 24 Stunden. Weitere Stunden zählen als ein Miettag.",
        "Der Tagespreis wird mit der Zahl der Tage multipliziert. Zusatzfahrer, das Jungfahrerpaket, HGS, Kindersitz und Winterreifen werden gesondert und pro Tag hinzugerechnet.",
        "Das Kilometerkontingent beträgt 300 km pro Tag, 2.200 km für 10 Tage und 3.800 km im Monat. Darüber hinausgehende Kilometer werden zum bei der Übergabe genannten Satz berechnet.",
        "Es gibt keine Vorauszahlung. Der Mietpreis wird bei der Übergabe bar oder mit Bankkarte gezahlt. Eine Kreditkarte ist nicht erforderlich.",
        "Die Kaution wird bei der Übergabe genommen: 1–3 Tage 5.000 TL, 4–10 Tage 10.000 TL, ab 11 Tagen 20.000 TL. Wird das Fahrzeug ohne Mangel und ohne offene Schuld zurückgegeben, wird die Kaution erstattet. Schaden, Kraftstoff, Strafen oder Mehrkilometer können davon abgezogen werden.",
      ],
    },
    { h2: "Nutzung des Fahrzeugs" },
    {
      ul: [
        "Das Fahrzeug wird nur innerhalb der Türkei und nach den Straßenverkehrsregeln genutzt.",
        "Der Fahrer muss mindestens 20 Jahre alt sein und den Führerschein der Klasse B seit mindestens 2 Jahren besitzen. Wer das nicht erfüllt, braucht das Jungfahrerpaket. Eine Person, die nicht auf dem Übergabeformular steht, darf das Fahrzeug nicht fahren; sonst ist der Schutz unwirksam.",
        "Das Fahrzeug darf nicht für Rennen, Abschleppen, Schmuggel oder gewerbliche Personenbeförderung, unter Alkohol- oder Drogeneinfluss und nicht auf einem Untergrund genutzt werden, der seiner Bauart nicht entspricht.",
        "Der Mieter darf das Fahrzeug nicht ohne Erlaubnis verändern und hält sich an die Betriebsanleitung.",
        "Kraftstoff, Parken, HGS, Autobahn- und Brückengebühren sowie Verkehrsstrafen trägt der Mieter. Für eine Strafe aus der Mietzeit bleibt der Mieter auch nach Mietende verantwortlich.",
        "Das Fahrzeug wird mit demselben Kraftstoffstand wie bei der Übernahme zurückgegeben. Fehlender Kraftstoff wird zum aktuellen Zapfsäulenpreis berechnet.",
      ],
    },
    { h2: "Versicherung und Schaden" },
    {
      p: "Standardschutz und Pannenhilfe rund um die Uhr sind im Mietpreis enthalten. Bei Unfall, Diebstahl, Reifenproblem oder Panne wird {phone} angerufen, bevor das Fahrzeug bewegt wird. Ohne Alkoholbericht, Polizeibericht oder Unfallbericht bei Sachschaden greift der Schutz nicht. Schäden aus Fehlbedienung, Reifen und Felgen, Unterboden, Kupplung und Unachtsamkeit liegen außerhalb des Schutzes und trägt der Mieter.",
    },
    { h2: "Übergabe, Stornierung und Rückgabe" },
    {
      ul: [
        "Die Büros SAW und IST übergeben rund um die Uhr. Die Zeiten des Stadtbüros stehen auf der Büroseite.",
        "Eine Reservierung kann bis 24 Stunden vor der Übergabezeit kostenfrei storniert werden.",
        "Bei früher Rückgabe wird der Preis nach den genutzten Tagen neu berechnet. Eine Verlängerung erfolgt mit Zustimmung der Zentrale und zum dann gültigen Tarif.",
        "Bringt der Mieter das Fahrzeug nicht rechtzeitig zurück oder verspätet er sich ohne Nachricht, kann ein weiterer Tag berechnet werden. Erscheint der Gast nicht, wird das Fahrzeug etwa 1 Stunde bereitgehalten; nach 2 Stunden kann die Reservierung entfallen.",
      ],
    },
    { h2: "Personenbezogene Daten" },
    {
      p: "Identität, Führerschein, Kontakt- und Reservierungsdaten werden für den Abschluss und die Erfüllung des Vertrags, die Sicherheit der Übergabe und gesetzliche Pflichten verarbeitet. Einzelheiten stehen in der [Datenschutzinformation](/kisisel-verilerin-korunmasi) und in den [Mietbedingungen](/kiralama-kosullari).",
    },
  ],
  ar: [
    {
      p: "يُطبَّق هذا النص، مع عقد الإيجار الموقَّع عند إتمام الحجز وتسليم السيارة، بين {name} («{short}» أو «المؤجّر») والشخص الطبيعي أو الاعتباري الذي يستلم السيارة («المستأجر»). نموذج التسليم ونموذج الإعادة ملحقان بهذا العقد.",
    },
    { h2: "الأطراف" },
    {
      p: "المؤجّر: {name}. الاتصال: {phone}، {email}. نقاط التسليم هي مطار إسطنبول صبيحة كوكجن (SAW) ومطار إسطنبول (IST) والمكتب المقابل لصبيحة كوكجن.",
    },
    {
      p: "المستأجر: من يحجز باسمه ويبرز الهوية ورخصة القيادة عند استلام السيارة. كل سائق سيستخدم السيارة يُذكر اسمه في نموذج التسليم ويوقّع العقد.",
    },
    { h2: "الموضوع" },
    {
      p: "موضوع العقد هو استخدام سيارة من الفئة المختارة في الحجز للمدة المتفق عليها، ودفع أجرة الإيجار والتأمين وأي خدمات إضافية. تُحدَّد الماركة والطراز من الفئة نفسها حسب التوفر.",
    },
    { h2: "المدة والأجرة" },
    {
      ul: [
        "أقصر إيجار 24 ساعة. الساعات الزائدة تُحسب يوم إيجار.",
        "تُضرب الأجرة اليومية في عدد الأيام. السائق الإضافي وباقة السائق الشاب وHGS ومقعد الطفل وإطار الشتاء تُضاف كل منها على حدة وباليوم.",
        "حد المسافة 300 كم في اليوم، و2.200 كم لعشرة أيام، و3.800 كم في الشهر. الكيلومترات الزائدة تُحصَّل بالسعر المبلَّغ عند التسليم.",
        "لا يوجد دفع مسبق. تُدفع أجرة الإيجار عند تسليم السيارة نقداً أو ببطاقة بنك. بطاقة الائتمان ليست إلزامية.",
        "يُؤخذ التأمين عند التسليم: 1–3 أيام 5.000 ليرة، 4–10 أيام 10.000 ليرة، 11 يوماً فأكثر 20.000 ليرة. إذا أُعيدت السيارة بلا مشكلة وبلا دين متبقٍ يُردّ التأمين. يمكن خصم الضرر أو الوقود أو المخالفة أو الكيلومتر الزائد من هذا المبلغ.",
      ],
    },
    { h2: "استخدام السيارة" },
    {
      ul: [
        "تُستخدم السيارة داخل تركيا فقط ووفقاً لقواعد المرور.",
        "يجب أن يكون السائق في العشرين على الأقل وأن يحمل رخصة فئة B منذ سنتين على الأقل. من لا يستوفي ذلك يحتاج باقة السائق الشاب. من لا يرد اسمه في نموذج التسليم لا يقود السيارة، وإلا يبطل الغطاء.",
        "لا تُستخدم السيارة للسباق أو الجر أو التهريب أو نقل الركاب التجاري، ولا تحت تأثير الكحول أو المخدر، ولا على أرض لا تناسب بناءها.",
        "لا يغيّر المستأجر السيارة بلا إذن ويلتزم بدليل الاستخدام.",
        "الوقود والمواقف وHGS ورسوم الطرق والجسور ومخالفات المرور على المستأجر. يبقى المستأجر مسؤولاً عن مخالفة صدرت خلال الإيجار حتى بعد انتهائه.",
        "تُعاد السيارة بمستوى الوقود الذي استُلمت به. الوقود الناقص يُحصَّل بسعر المضخة الجاري.",
      ],
    },
    { h2: "التأمين والضرر" },
    {
      p: "الغطاء العادي والمساعدة على الطريق على مدار الساعة داخل أجرة الإيجار. عند حادث أو سرقة أو إطار أو عطل يُتصل بـ {phone} قبل تحريك السيارة. لا يسري الغطاء بلا تقرير كحول أو محضر شرطة أو محضر حادث بأضرار مادية. ضرر سوء الاستخدام والإطار والجنط وأسفل السيارة والقابض والإهمال خارج الغطاء وعلى المستأجر.",
    },
    { h2: "التسليم والإلغاء والإعادة" },
    {
      ul: [
        "مكتبا SAW وIST يسلّمان على مدار الساعة. ساعات المكتب المركزي مكتوبة في صفحة المكاتب.",
        "يمكن إلغاء الحجز مجاناً حتى تبقى 24 ساعة على موعد التسليم.",
        "عند الإعادة المبكرة تُعاد حساب الأجرة بعدد الأيام المستخدمة. التمديد بموافقة مركز الاتصال وبالتعرفة السارية.",
        "إذا لم يُعد المستأجر السيارة في الوقت أو تأخر بلا خبر، يمكن تحصيل أجرة يوم إضافي. عند عدم الحضور تُنتظر السيارة نحو ساعة؛ وعند ساعتين يمكن إلغاء الحجز.",
      ],
    },
    { h2: "البيانات الشخصية" },
    {
      p: "تُعالَج بيانات الهوية والرخصة والاتصال والحجز لإبرام العقد وتنفيذه ولأمان التسليم والواجبات القانونية. التفاصيل في [بيان حماية البيانات](/kisisel-verilerin-korunmasi) و[شروط التأجير](/kiralama-kosullari).",
    },
  ],
  ru: [
    {
      p: "Этот текст действует вместе с договором аренды, который подписывают при завершении брони и выдаче машины, между {name} («{short}» или «Арендодатель») и физическим или юридическим лицом, которое принимает машину («Арендатор»). Форма выдачи и форма возврата — приложения к этому договору.",
    },
    { h2: "Стороны" },
    {
      p: "Арендодатель: {name}. Связь: {phone}, {email}. Пункты выдачи — аэропорт Стамбул Сабиха Гёкчен (SAW), аэропорт Стамбул (IST) и городской офис напротив Сабихи Гёкчен.",
    },
    {
      p: "Арендатор: тот, кто бронирует на своё имя и при получении машины показывает документ и водительские права. Каждый водитель, который будет за рулём, указан в форме выдачи и подписывает договор.",
    },
    { h2: "Предмет" },
    {
      p: "Предмет договора — пользование машиной выбранной в брони группы в согласованный срок и оплата аренды, депозита и дополнительных услуг, если они есть. Марка и модель выбираются из той же группы по наличию.",
    },
    { h2: "Срок и плата" },
    {
      ul: [
        "Кратчайшая аренда — 24 часа. Лишние часы считаются одним днём аренды.",
        "Суточная цена умножается на число дней. Дополнительный водитель, пакет молодого водителя, HGS, детское кресло и зимние шины добавляются отдельно и посуточно.",
        "Лимит пробега: 300 км в день, 2 200 км за 10 дней, 3 800 км в месяц. Километры сверх лимита берут по цене, названной при выдаче.",
        "Предоплаты нет. Плату за аренду вносят при выдаче машины наличными или банковской картой. Кредитная карта не обязательна.",
        "Депозит берут при выдаче: 1–3 дня 5 000 TL, 4–10 дней 10 000 TL, от 11 дней 20 000 TL. Если машину вернули без проблемы и без долга, депозит возвращают. Ущерб, топливо, штрафы или лишние километры можно удержать из этой суммы.",
      ],
    },
    { h2: "Пользование машиной" },
    {
      ul: [
        "Машиной пользуются только на территории Турции и по правилам дорожного движения.",
        "Водителю должно быть не меньше 20 лет, а права категории B — не меньше 2 лет. Кто не подходит под это, берёт пакет молодого водителя. Человек, которого нет в форме выдачи, машину не ведёт; иначе покрытие не действует.",
        "Машину нельзя использовать для гонок, буксировки, контрабанды или коммерческой перевозки пассажиров, в состоянии алкоголя или наркотиков и на покрытии, которое не подходит её конструкции.",
        "Арендатор не меняет машину без разрешения и следует руководству по эксплуатации.",
        "Топливо, парковка, HGS, плата за шоссе и мосты и дорожные штрафы — на арендаторе. За штраф, выписанный в срок аренды, арендатор отвечает и после её конца.",
        "Машину возвращают с тем же уровнем топлива, что при выдаче. Недостающее топливо берут по текущей цене колонки.",
      ],
    },
    { h2: "Страхование и ущерб" },
    {
      p: "Обычное покрытие и помощь на дороге круглосуточно входят в плату за аренду. При аварии, краже, проблеме с шиной или поломке звонят на {phone}, не двигая машину. Без справки об алкоголе, протокола полиции или протокола ДТП с материальным ущербом покрытие не работает. Ущерб от ошибки пользования, шины и диски, днище, сцепление и невнимательность вне покрытия и лежат на арендаторе.",
    },
    { h2: "Выдача, отмена и возврат" },
    {
      ul: [
        "Офисы SAW и IST выдают машины круглосуточно. Часы городского офиса написаны на странице офисов.",
        "Бронь можно отменить бесплатно, пока до времени выдачи остаётся не меньше 24 часов.",
        "При раннем возврате цену пересчитывают по использованным дням. Продление делают с согласия центра и по действующему тарифу.",
        "Если арендатор не привёз машину вовремя или опоздал без сообщения, могут взять плату за лишний день. Если гость не пришёл, машину держат около 1 часа; через 2 часа бронь могут отменить.",
      ],
    },
    { h2: "Персональные данные" },
    {
      p: "Данные личности, прав, связи и брони обрабатывают для заключения и исполнения договора, безопасности выдачи и законных обязанностей. Подробности на страницах [уведомления о персональных данных](/kisisel-verilerin-korunmasi) и [условий аренды](/kiralama-kosullari).",
    },
  ],
};
