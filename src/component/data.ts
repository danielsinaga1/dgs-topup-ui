// data.js
import cardML from "../assets/img/game-card/ml-card.png";
import cardFF from "../assets/img/game-card/ff-card.jpg";
import cardPUBG from "../assets/img/game-card/pubgm-card.png";
import cardValorant from "../assets/img/game-card/valorant-card.png";
import cardGrowtopia from "../assets/img/game-card/growtopia-card.png";
import cardHOK from "../assets/img/game-card/hok-card.jpg";
import cardGenshin from "../assets/img/game-card/genshin-card.jpg";
import cardFifa from "../assets/img/game-card/fcm-card.jpg";
import cardAOV from "../assets/img/game-card/aov-card.jpg";
import cardBloodstrike from "../assets/img/game-card/blookstrike-card.jpg";
import cardCOD from "../assets/img/game-card/codm-card.jpg";
import cardHonkai from "../assets/img/game-card/honkai-impact-card.jpg";
import cardLOL from "../assets/img/game-card/lol-card.jpg";
import cardMagicChess  from "../assets/img/game-card/mc-card.jpg";
import cardOnePunch from "../assets/img/game-card/one-punch-card.jpg";
import cardPB from "../assets/img/game-card/pb-card.jpg";

import bcava from "../assets/img/method-payment/bca-va.jpg";
import briva from "../assets/img/method-payment/bri-va.jpg";
import mandiriva from "../assets/img/method-payment/mandiri-va.jpg";
import bni from "../assets/img/method-payment/bni-va.jpg";
import permatava from "../assets/img/method-payment/permata-va.jpg";
import dana from "../assets/img/method-payment/dana.jpg";
import ovo from "../assets/img/method-payment/ovo.jpg";
import gopay from "../assets/img/method-payment/gopay.jpg";
import qris from "../assets/img/method-payment/qris.jpg";
import alfamart from "../assets/img/method-payment/alfamart.jpg";
import indomaret from "../assets/img/method-payment/indomaret.jpg";





export const gameData = [
    {
      id: 1,
      name: "Valorant",
      imgSrc: cardValorant,
      publisher: "Riot Games",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 }, 
      ],
    },
    {
      id: 2,
      name: "Mobile Legends",
      imgSrc: cardML,
    publisher: "Moonton",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 3,
      name: "Free Fire",
      imgSrc: cardFF,
      publisher: "Garena",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 4,
      name: "PUBG Mobile",
      imgSrc: cardPUBG,
      publisher: "PUBG Corporation",
      nominalOptions: [
        { id: "086", diamonds: '86 UC', price: 20000 },
        { id: "172", diamonds: '172 UC', price: 40000 },
        { id: "257", diamonds: '257 UC', price: 60000 },
      ],
    },
    {
      id: 5,
      name: "Growtopia",
      imgSrc: cardGrowtopia,
      publisher: "Ubisoft",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },

    {
      id: 6,
      name: "Honkai Impact 3rd",
      imgSrc: cardHonkai,
      publisher: "miHoYo",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
  
    {
      id: 7,
      name: "League of Legends",
      imgSrc: cardLOL,
      publisher: "Riot Games",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 8,
      name: "Magic Chess",
      imgSrc: cardMagicChess,
      publisher: "Moonton",
      
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 9,
      name: "Arena of Valor",
      imgSrc: cardAOV,
      publisher: "Garena",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },

    {
      id: 10,
      name: "Blood Strike",
      imgSrc: cardBloodstrike,
      publisher: "Garena",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 11,
      name: "Call of Duty Mobile",
      imgSrc: cardCOD,
      publisher: "Activision",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 12,
      name: "FIFA Mobile",
      imgSrc: cardFifa,
      publisher: "EA Sports",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 13,
      name: "Honor of Kings",
      imgSrc: cardHOK,
      publisher: "Tencent",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 14,
      name: "One Punch Man",
      imgSrc: cardOnePunch,
      publisher: "Bandai Namco",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 15,
      name: "Genshin Impact",
      imgSrc: cardGenshin,
      publisher: "miHoYo",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },
    {
      id: 16,
      name: "Point Blank",
      imgSrc: cardPB,
      publisher: "Zepetto",
      nominalOptions: [
        { id: "086", diamonds: 86, price: 20000 },
        { id: "172", diamonds: 172, price: 40000 },
        { id: "257", diamonds: 257, price: 60000 },
      ],
    },

  ];
  

export const paymentMethods = [
  {
    id: 'ewallet',
    title: 'E-WALLET',
    methods: [
        { id: 1, name: 'QRIS', img: qris},
        { id: 2, name: 'GO-PAY', img: gopay },
        { id: 3, name: 'OVO', img: ovo },
        { id: 4, name: 'ShopeePay', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/e1aa4c998130254b6854ee8fbcf95ce8.' },
        { id: 5, name: 'DANA', img: dana },
      // ... metode lainnya
    ],
  },

  {
    id: 'virtual-account',
    title: 'Virtual Account',
    methods: [
        { id: 1, name: 'BCA VIRTUAL ACCOUNT', img: bcava  },
        { id: 2, name: 'BRI VIRTUAL ACCOUNT', img: briva },
        { id: 3, name: 'MANDIRI VIRTUAL ACCOUNT', img: mandiriva },
        { id: 4, name: 'BNI VIRTUAL ACCOUNT', img: bni },
        { id: 5, name: 'PERMATA VIRTUAL ACCOUNT', img: permatava },
        { id: 5, name: 'DANAMON VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png' },
      // ... metode lainnya
    ],
  },

  {
    id: 'convenience-store',
    title: 'Convenience Store',
    methods: [
        { id: 1, name: 'ALFAMART', img: alfamart },
        { id: 2, name: 'INDOMARET', img: indomaret},
        
      // ... metode lainnya
    ],
  },
  // ... Payment methods lainnya
];


export const simplifiedPaymentMethods = [
  { id: "qris", name: "QRIS(DANA,OVO,SHOPEEPAY, GOPAY)", icon: "fas fa-wallet" },
  { id: "virtual-account", name: "Virtual Account", icon: "fas fa-credit-card" },
  { id: "store", name: "Convenience Store", icon: "fas fa-store" },
];


export const logoCarousels = [
  {
    id: 'ewallet',
    title: 'E-WALLET',
    methods: [
        { id: 1, name: 'QRIS', img: qris },
        { id: 2, name: 'GO-PAY', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/62305776872e452f8f3447ccfcea5c90.png' },
        { id: 3, name: 'OVO', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/332500adf61e23bdd545295b0ca8a5f9.png' },
        { id: 5, name: 'DANA', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png' },
      // ... metode lainnya
    ],
  },

  {
    id: 'virtual-account',
    title: 'Virtual Account',
    methods: [
        { id: 1, name: 'BCA VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/ab4d3b3c1c7064fe503f20c930ed14a9.png' },
        { id: 2, name: 'BRI VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/62305776872e452f8f3447ccfcea5c90.png' },
        { id: 3, name: 'MANDIRI VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/332500adf61e23bdd545295b0ca8a5f9.png' },
        { id: 4, name: 'BNI VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/e1aa4c998130254b6854ee8fbcf95ce8.' },
        { id: 5, name: 'PERMATA VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/2018663403d3b4ad78b520f5dfd97596.png' },
        { id: 5, name: 'DANAMON VIRTUAL ACCOUNT', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png' },
      // ... metode lainnya
    ],
  },

  {
    id: 'modern-store',
    title: 'Modern Store',
    methods: [
        { id: 1, name: 'ALFAMART', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/30b361569ce44d82e67d71aedbcc71f5.png' },
        { id: 2, name: 'INDOMARET', img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/26785b3e158d5f02f6d2b8d36ca0905e.png' },
        
      // ... metode lainnya
    ],
  },
  // ... Payment methods lainnya
];


  // Sample payment logos data

// Payment logos data for the carousel with latest highlighted
export const paymentLogos = [
  { 
    id: 1, 
    name: 'DANA', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/3aad4c1c3744d75fcf8af981ed7f11de.png'
  },
  { 
    id: 2, 
    name: 'QRIS', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/44ad59539d914915f034fd588c3cdb01.png' 
  },
  { 
    id: 3, 
    name: 'GO-PAY', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/62305776872e452f8f3447ccfcea5c90.png' 
  },
  { 
    id: 4, 
    name: 'BRI VIRTUAL ACCOUNT', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/21a56d9c15d3c6a44845751b953ea713.png' 
  },
  { 
    id: 5, 
    name: 'BNI VIRTUAL ACCOUNT', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/ee96757e066b76a8ce9feb3c04d02650.png',
    isLatest: true  // Marking this as the latest/featured option
  },
  { 
    id: 6, 
    name: 'OVO', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/332500adf61e23bdd545295b0ca8a5f9.png' 
  },

  { 
    id: 7, 
    name: 'Indomaret', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/26785b3e158d5f02f6d2b8d36ca0905e.png' 
  },

  { 
    id: 8, 
    name: 'Alpha Mart', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/30b361569ce44d82e67d71aedbcc71f5.png' 
  },

  { 
    id: 9, 
    name: 'BCA VIRTUAL ACCOUNT', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/ab4d3b3c1c7064fe503f20c930ed14a9.png' 
  },

  { 
    id: 10, 
    name: 'Permata VIRTUAL ACCOUNT', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/2018663403d3b4ad78b520f5dfd97596.png' 
  },

  
  { 
    id: 11, 
    name: 'BCA', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/dd920d3298dccf45cc501062be95fcdf.png' 
  },

  { 
    id: 12, 
    name: 'Link Aja', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/37e72e4b317cada590191a2ad30adf2d.png' 
  },

  { 
    id: 13, 
    name: 'Bank Sinarmas', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/58b97fbaf277c095aa26d7068d203ced.png' 
  },
  
  { 
    id: 13, 
    name: 'BCA Mobile Banking', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/c34eea027f1c29d8cbcb3b2f803ca9b6.png' 
  },

  { 
    id: 13, 
    name: 'Permata Mobile Banking', 
    img: 'https://digivospaces.b-cdn.net/UniPlay/Statics/6c706becf2e205f7680ca98194f6b495.png' 
  },
];

export const gamecard = [
  {
    id: 1,
    gameTitle: "Valorant",
    gameLogo: cardValorant,
    publisher : "Riot Games",

   
  },

  {
    id: 2,
    gameTitle: "Mobile Legends",
    gameLogo: cardML,
    publisher : "Moonton",
  },
 
  {
    id: 3,
    gameTitle: "Free Fire",
    gameLogo: cardFF,
    publisher : "Garena",
  },

  {
    id: 4,
    gameTitle: "PUBG Mobile",
    gameLogo: cardPUBG,
    publisher : "PUBG Corporation",
  },

  {
    id: 5,
    gameTitle: "Growtopia",
    gameLogo: cardGrowtopia,
    publisher : "Growtopia",
  },
  {
    id:6,
    gameTitle: "Magic Chess",
    gameLogo: cardMagicChess,
    publisher : "Moonton",
  },
];