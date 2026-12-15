/* =====================================================================
   SOQ - Нэрж Гэр Ахуй — ЭНД БҮТЭЭГДЭХҮҮНЭЭ ЗАСНА  (edit your products here)
   ---------------------------------------------------------------------
   price:        тоо (₮)  эсвэл  null  → "Үнэ тохиролцоно"
   priceFrom:    true  → "25,000₮-с" (эхлэх үнэ)
   negotiable:   true  → үнийн хажууд "тохиролцоно" тэмдэг
   customizable: true  → "ӨӨРЧЛӨХ БОЛОМЖТОЙ" шошго, false → "СТАНДАРТ"
   code:         бүтээгдэхүүний код (H = Гэр ахуй, T = Тоглоом, C = Захиалгат)
   status:       "available" | "soon"
   options:      захиалагч сонгох боломжтой өөрчлөлтүүд (customizable үед)
   ⚠ Үнэ бүгд ЖИШЭЭ — өөрийн үнээр солино уу.
   ===================================================================== */

window.NERJ = {
  config: {
    brand: "SOQ",
    brandSub: "Нэрж Гэр Ахуй",
    siteName: "SOQ - Нэрж Гэр Ахуй",
    brandLatin: "soq-nerj",
    tagline: "Төмөр хуудсаар хийсэн, таны хэмжээгээр.",
    phone: "72203136",
    phoneDisplay: "7220 3136",
    facebook: "",          // жишээ: "https://facebook.com/nerj.mn"
    messenger: "",         // жишээ: "nerj.mn"  → m.me/nerj.mn
    currency: "₮",
  },

  categories: [
    { id: "home",   name: "Гэр ахуй",          en: "Household", note: "Өдөр тутмын төмөр эдлэл. Хэмжээ, боолт, хэлбэрийг таны хүссэнээр өөрчилнө." },
    { id: "toys",   name: "Хүүхдийн тоглоом",  en: "Kids toys",  note: "Төмөр пазл, хутганы хэлбэртэй фиджет тоглоом. Тун удахгүй." },
    { id: "custom", name: "Захиалгат",         en: "Custom",     note: "Таны санаа → бидний зураг → лазер огтлолт. Үнэ тохиролцоно." }
  ],

  products: [
    /* ---------------- ГЭР АХУЙ ---------------- */
    {
      code: "H01",
      id: "soap-sink",
      cat: "home",
      name: "Угаалтуурын савангийн тавиур",
      sub: "Sink soap holder",
      price: 40000, priceFrom: true, negotiable: false,
      customizable: true,
      isNew: true,
      status: "available",
      img: "img/products/H01-soap-sink.webp",
      cut: "img/products/H01-soap-sink-cut.webp",
      gallery: ["img/products/H01-soap-sink-2.webp", "img/gallery/soap-sink-ledge.webp"],
      desc: "Угаалтуурын ирмэг дээр шууд суудаг, ус нь сувгаар урсаж гоожно. Өрөмдөх, наах шаардлагагүй.",
      specs: { "Материал": "Зэвэрдэггүй ган 1 мм", "Өнгөлгөө": "Зэс (брашлсан)", "Хэмжээ": "≈ 18 × 9 см" },
      options: [
        { label: "Савангийн тоо", values: ["1 саван", "2 саван", "Саван + хөвөн"] },
        { label: "Ирмэгийн өндөр", values: ["Таны угаалтуураар"] },
        { label: "Өнгө", values: ["Зэс", "Хар мат", "Мөнгөлөг"] }
      ]
    },
    {
      code: "H02",
      id: "soap-wall",
      cat: "home",
      name: "Хананы савангийн тавиур",
      sub: "Wall soap dish",
      price: 30000, priceFrom: true, negotiable: false,
      customizable: true,
      status: "available",
      img: "img/products/H02-soap-wall.webp",
      cut: "img/products/H02-soap-wall-cut.webp",
      gallery: ["img/gallery/soap-wall-bathroom.webp"],
      desc: "Ханан дээр нэг боолтоор бэхэлнэ. Ус тогтохгүй ангархай ёроолтой.",
      specs: { "Материал": "Зэвэрдэггүй ган 1.2 мм", "Өнгөлгөө": "Зэс", "Бэхэлгээ": "1 боолт" },
      options: [
        { label: "Тавиурын хэмжээ", values: ["1 саван (жижиг)", "2 саван (том)", "Шампунь багтах"] },
        { label: "Боолтны хэмжээ", values: ["M4", "M5", "M6"] },
        { label: "Боолтны байршил", values: ["Төвд", "Зүүн", "Баруун", "2 боолт"] },
        { label: "Өнгө", values: ["Зэс", "Хар мат", "Мөнгөлөг"] }
      ]
    },
    {
      code: "H03",
      id: "wall-shelf",
      cat: "home",
      name: "Алчуурын хөндлөвчтэй хананы тавиур",
      sub: "Wall shelf with towel bar · rose gold hairline",
      price: null, negotiable: true,          // ← үнээ энд бичнэ: price: 85000, priceFrom: true, negotiable: false
      customizable: true,
      isNew: true,
      status: "available",
      img: "img/products/H03-shelf.webp",
      cut: "img/products/H03-shelf-cut.webp",
      gallery: ["img/products/H03-shelf-2.webp", "img/products/H03-shelf-3.webp"],
      desc: "Шампунь, савангаа тавих тавиур, доор нь алчуурын хөндлөвч, хажуудаа хөвөн өлгөх 3 дэгээ. Дээд хавтан дээр нь цаас тавьж болно. 4 боолтоор бэхэлнэ.",
      specs: { "Материал": "Зэвэрдэггүй ган", "Өнгөлгөө": "Rose gold, hairline (нарийн зураастай)", "Бэхэлгээ": "4 боолт" },
      options: [
        { label: "Урт", values: ["Стандарт", "Таны хэмжээгээр"] },
        { label: "Дэгээ", values: ["3 дэгээ", "Дэгээгүй", "Хоёр талд"] },
        { label: "Өнгө", values: ["Rose gold", "Хар мат", "Мөнгөлөг"] }
      ]
    },

    /* ---------------- ХҮҮХДИЙН ТОГЛООМ (удахгүй) ---------------- */
    {
      code: "T01",
      id: "toy-puzzle",
      cat: "toys",
      name: "Төмөр 3D пазл",
      sub: "Sheet metal puzzle",
      price: null, customizable: false, status: "soon",
      art: "puzzle",
      desc: "Хуудас төмрөөр угсардаг 3D пазл: амьтан, машин, гэр. Наахгүй, зөвхөн хавчуургаар.",
      specs: {}, options: []
    },
    {
      code: "T02",
      id: "toy-knife",
      cat: "toys",
      name: "Хутга фиджет",
      sub: "Knife fidget toy",
      price: null, customizable: false, status: "soon",
      art: "knife",
      desc: "CS / Valorant хэв маягийн эргэдэг фиджет тоглоом. Ирмэг нь мохоо, аюулгүй.",
      specs: {}, options: []
    },
    {
      code: "T03",
      id: "toy-ger",
      cat: "toys",
      name: "Гэр пазл",
      sub: "Ger puzzle",
      price: null, customizable: false, status: "soon",
      art: "ger",
      desc: "Монгол гэрийг хана, унь, тооноор нь угсарна.",
      specs: {}, options: []
    },

    /* ---------------- ЗАХИАЛГАТ ---------------- */
    {
      code: "C01",
      id: "custom-bankhar",
      cat: "custom",
      name: "Банхар хананы пано",
      sub: "Bankhar wall panel",
      price: null, negotiable: true, customizable: true,
      status: "available",
      img: "img/products/C01-bankhar.webp",
      cut: "img/products/C01-bankhar-cut.webp",
      gallery: [],
      desc: "Таны нохойн зургаар лазераар огтолсон хананы пано. Хэмжээ, хүрээ, өнгийг сонгоно.",
      specs: { "Материал": "Ган / зэвэрдэггүй ган", "Хэмжээ": "Захиалгаар" },
      options: [
        { label: "Хэмжээ", values: ["40 × 60 см", "60 × 90 см", "Өөр"] },
        { label: "Өнгө", values: ["Мөнгөлөг", "Хар мат", "Зэс"] }
      ]
    },
    {
      code: "C02",
      id: "custom-horse",
      cat: "custom",
      name: "Морь хананы пано",
      sub: "Horse wall panel",
      price: null, negotiable: true, customizable: true,
      status: "available",
      img: "img/products/C02-horse.webp",
      cut: "img/products/C02-horse-cut.webp",
      gallery: [],
      desc: "Давхиж буй морины дүрстэй хананы пано. Цайрдсан ган, ар талдаа өнгөт хавтантай. Дүрс, хэмжээ, ар талын өнгийг өөрчилнө.",
      specs: { "Материал": "Цайрдсан ган", "Ар тал": "Өнгөт хавтан" },
      options: [
        { label: "Хэмжээ", values: ["30 × 40 см", "50 × 70 см", "Өөр"] },
        { label: "Ар талын өнгө", values: ["Ногоон", "Хар", "Улаан", "Өөрийн"] },
        { label: "Дүрс", values: ["Морь", "Өөрийн зураг"] }
      ]
    },
    {
      code: "C03",
      id: "custom-paw",
      cat: "custom",
      name: "\"Анхаар! Нохойтой\" самбар",
      sub: "Dog warning sign",
      price: null, negotiable: true, customizable: true,
      status: "available",
      img: "img/products/C03-paw.webp",
      cut: "img/products/C03-paw-cut.webp",
      gallery: [],
      desc: "Хашаа, хаалганд зориулсан анхааруулах самбар. Нохойн үүлдэр, бичгийг өөрчилнө.",
      specs: { "Материал": "Зэвэрдэггүй ган", "Хэсэг": "2 (дүрс + бичиг)" },
      options: [
        { label: "Нохой", values: ["Банхар", "Овчарка", "Өөрийн зураг"] },
        { label: "Бичиг", values: ["Анхаар! Нохойтой!", "Өөрийн текст"] }
      ]
    }
  ]
};
