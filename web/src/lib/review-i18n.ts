import type { Locale } from "@/lib/i18n";

type Copy = { location: string; body: string };

const REVIEWS: Record<string, Record<Locale, Copy>> = {
  "1d94a5f5-e87b-46e4-ba8d-850404271098": {
    tr: {
      location: "Sabiha Gökçen",
      body: "Almanya'dan her sene geldiğimde bu firma dışına şaşmam Ömer beye ilgi ve alakası için çok teşekkürler",
    },
    en: {
      location: "Sabiha Gökçen",
      body: "Every year when I come from Germany, I don't look anywhere but this company. Many thanks to Mr. Ömer for his attention and care.",
    },
    de: {
      location: "Sabiha Gökçen",
      body: "Jedes Jahr, wenn ich aus Deutschland komme, schaue ich an keiner anderen Firma vorbei. Vielen Dank an Herrn Ömer für seine Aufmerksamkeit und Fürsorge.",
    },
    ar: {
      location: "صبيحة كوكجن",
      body: "كل سنة حين أجيء من ألمانيا لا أذهب إلى غير هذه الشركة. جزيل الشكر للسيد عمر على اهتمامه ورعايته.",
    },
    ru: {
      location: "Сабиха Гёкчен",
      body: "Каждый год, когда я приезжаю из Германии, я не обращаюсь ни в какую другую фирму. Большое спасибо господину Омеру за внимание и заботу.",
    },
  },
  "a7e31bd2-97b2-4d12-8474-8f9bdccf22c8": {
    tr: {
      location: "İstanbul Havalimanı",
      body: "IST'e sabaha karşı indim, çıkışta beni karşılayan görevli aracı birlikte gezip hasar kontrolünü yaptı, ben de her şeyi rahatça görebildim. Çocuk koltuğunu önceden istemiştim, araçta hazırdı ve takılmasına da yardım etti. İlk kiralamam olduğu için indirim uygulandı, ödemeyi de teslimde yaptım.",
    },
    en: {
      location: "Istanbul Airport",
      body: "I landed at IST early in the morning. The staff member who met me at the exit walked around the car with me and did the damage check, so I could see everything clearly. I had asked for a child seat in advance; it was ready in the car and they helped fit it. Because it was my first rental, the discount was applied, and I paid at handover.",
    },
    de: {
      location: "Flughafen Istanbul",
      body: "Ich bin frühmorgens am IST gelandet. Die Person, die mich am Ausgang empfangen hat, ist mit mir um das Auto gegangen und hat die Schadenskontrolle gemacht, sodass ich alles in Ruhe sehen konnte. Den Kindersitz hatte ich vorher bestellt; er war im Auto bereit und beim Einbau wurde mir geholfen. Weil es meine erste Miete war, wurde der Rabatt angewendet, und ich habe bei der Übergabe bezahlt.",
    },
    ar: {
      location: "مطار إسطنبول",
      body: "هبطت في مطار إسطنبول قبيل الفجر. الموظف الذي استقبلني عند المخرج تفقد السيارة معي وأجرى فحص الأضرار، فاستطعت رؤية كل شيء براحة. كنت قد طلبت مقعد أطفال مسبقاً، وكان جاهزاً في السيارة وساعد في تركيبه. وبما أنها أول عملية تأجير لي طُبّق الخصم، ودفعت عند التسليم.",
    },
    ru: {
      location: "аэропорт Стамбула",
      body: "Я прилетела в аэропорт Стамбула рано утром. Сотрудник, который встретил меня у выхода, обошёл машину вместе со мной и провёл осмотр повреждений, так что я всё спокойно увидела. Детское кресло я заказала заранее: оно уже было в машине, и его помогли установить. Так как это была моя первая аренда, скидку применили, а оплату я внесла при выдаче.",
    },
  },
  "4f98e71a-4b43-48cc-9c11-a3200e1c851b": {
    tr: {
      location: "Sabiha Gökçen",
      body: "Gece geç saatte indim, SAW'daki ofiste görevli beni bekliyordu ve teslim işlemi birkaç dakikada bitti. Kredi kartım yanımda değildi ama sorun olmadı, ödemeyi araç tesliminde yaptım. Havalimanı teslimi için ayrıca ücret istenmemesi de hoşuma gitti.",
    },
    en: {
      location: "Sabiha Gökçen",
      body: "I landed late at night. The staff member was waiting for me at the SAW office and the handover took a few minutes. I did not have my credit card with me, but that was not a problem; I paid when the car was handed over. I also liked that there was no extra charge for airport handover.",
    },
    de: {
      location: "Sabiha Gökçen",
      body: "Ich bin spät in der Nacht gelandet. Im Büro am SAW hat ein Mitarbeiter auf mich gewartet, und die Übergabe war in wenigen Minuten erledigt. Meine Kreditkarte hatte ich nicht dabei, aber das war kein Problem; ich habe bei der Übergabe des Autos bezahlt. Mir hat auch gefallen, dass für die Übergabe am Flughafen kein extra Betrag verlangt wurde.",
    },
    ar: {
      location: "صبيحة كوكجن",
      body: "هبطت في وقت متأخر من الليل. كان الموظف ينتظرني في مكتب SAW وانتهى التسليم خلال دقائق. لم تكن بطاقة الائتمان معي، لكن ذلك لم يكن مشكلة، ودفعت عند تسليم السيارة. أعجبني أيضاً أنه لم يُطلب مبلغ إضافي مقابل التسليم في المطار.",
    },
    ru: {
      location: "Сабиха Гёкчен",
      body: "Я прилетел поздно ночью. Сотрудник ждал меня в офисе SAW, и выдача заняла несколько минут. Кредитной карты с собой не было, но это не стало проблемой: я оплатил при выдаче машины. Понравилось и то, что за выдачу в аэропорту не взяли отдельную плату.",
    },
  },
};

function byBody(body: string): Record<Locale, Copy> | undefined {
  return Object.values(REVIEWS).find((item) => item.tr.body === body);
}

export function localizedSavedReview(
  review: { id: string; location: string; body: string },
  locale: Locale,
): { location: string; body: string } {
  const copy = REVIEWS[review.id]?.[locale] ?? byBody(review.body)?.[locale];
  if (!copy) return { location: review.location, body: review.body };
  return { location: copy.location, body: copy.body };
}
