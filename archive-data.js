(function () {
// =========================================================
// 双时期共用数据源：唯一一份作品资料，供三页共用。
// 修改曲目、简介、标签、封面时只需编辑本文件。
// =========================================================

const zhangxuanWorks = [
  {
    id: "zx-01", chapter: "01", image: "第一张.jpg", backdropImage: "第一张-卡片背景.jpg", title: "My Life Will...", date: "2006", type: "album", typeText: "錄音室專輯", color: "#c8a68f", neteaseUrl: "https://music.163.com/#/album?id=32315",
    concept: "以木吉他與民謠為起點，把青春裡的反覆、倔強與柔軟寫成歌；〈寶貝〉以深夜與白晝兩個版本相互呼應。",
    story: "2006 年發行的首張個人專輯，讓張懸從 Live 酒館的創作歌手走進大眾視野。作品以原聲吉他、民謠與抒情搖滾為核心，〈寶貝〉、〈信任的樣子〉、〈無狀態〉等歌記錄二十多歲的觀察與自我對話，也奠定她日後創作中溫柔與銳利並存的底色。",
    tags: ["搖滾", "流行", "原聲", "抒情", "華語流行"],
    tracks: [
      { title: "Scream", duration: "3:14" },
      { title: "寶貝 (In the Night)", duration: "2:41" },
      { title: "迷惑", duration: "3:44" },
      { title: "So?!...", duration: "3:16" },
      { title: "Ain't My Man", duration: "3:48" },
      { title: "My Life Will", duration: "3:53" },
      { title: "Live酒館300秒", duration: "4:13" },
      { title: "信任的樣子", duration: "4:21" },
      { title: "無狀態", duration: "4:27" },
      { title: "Malaimo", duration: "0:42" },
      { title: "寶貝 (In a Day)", duration: "2:29" }
    ]
  },
  {
    id: "zx-02", chapter: "02", image: "第二张.jpg", title: "親愛的…我還不知道", date: "2007", type: "album", typeText: "錄音室專輯", color: "#aebdb4", neteaseUrl: "https://music.163.com/#/album?id=32314",
    concept: "在親密關係裡追問愛與自由，木吉他、鋼琴與完整樂團編制交錯，十一首歌直視欲望、依賴與告別。",
    story: "2007 年推出的第二張全創作專輯，延續民謠搖滾脈絡，卻加入更完整的樂團聲響與層次。從〈喜歡〉、〈親愛的〉到〈欲望把眼前的地板鋪滿〉，她以更直白的語言書寫關係中的拉扯，也保留〈兒歌〉、〈模樣〉的柔軟。專輯名稱像一句未完成的告白，映照成長過程中仍無法回答的命題。",
    tags: ["另類搖滾", "原聲", "抒情", "華語流行", "臺語流行"],
    tracks: [
      { title: "畢竟", duration: "5:32" },
      { title: "嫁禍進行式", duration: "4:11" },
      { title: "喜歡", duration: "4:40" },
      { title: "親愛的", duration: "4:15" },
      { title: "Gonna Stop", duration: "4:52" },
      { title: "兒歌", duration: "3:03" },
      { title: "模樣", duration: "5:16" },
      { title: "討人厭的字", duration: "6:06" },
      { title: "欲望把眼前的地板鋪滿", duration: "7:50" },
      { title: "Outro", duration: "3:08" },
      { title: "並不", duration: "5:50" }
    ]
  },
  {
    id: "zx-03", chapter: "03", image: "第三张.jpg", title: "城市", date: "2009", type: "album", typeText: "錄音室專輯", color: "#cfa4ab", neteaseUrl: "https://music.163.com/#/album?id=32312",
    concept: "從個人情感走向城市觀察，以獨立流行與民謠搖滾記錄流動的人群、街道與愛，十首歌拼貼出一座城市的晝夜。",
    story: "2009 年發行的第三張專輯，是張懸創作視野的重要轉折。她把鏡頭從內在情緒拉向所棲身的城市，在移動、消費、相聚與離散之間思索個體的位置；編曲融合樂團搖滾、原聲樂器與都會感的獨立流行，讓「城市」既是具體的生活現場，也是同代人共享的精神地景。",
    tags: ["獨立流行", "民謠搖滾", "原聲", "抒情", "華語流行"],
    tracks: [
      { title: "關於我愛你", duration: "4:55" },
      { title: "Beautiful Woman", duration: "4:29" },
      { title: "Selling", duration: "5:12" },
      { title: "南國的孩子", duration: "5:38" },
      { title: "島嶼雲煙", duration: "4:49" },
      { title: "就在", duration: "3:36" },
      { title: "Stay - 牡蠣之歌", duration: "5:04" },
      { title: "城市", duration: "4:46" },
      { title: "Love, New Year.", duration: "4:44" },
      { title: "巷口", duration: "4:34" }
    ]
  },
  {
    id: "zx-04", chapter: "04", image: "第四张.jpg", title: "神的遊戲", date: "2012", type: "album", typeText: "錄音室專輯", color: "#c6b5a3", neteaseUrl: "https://music.163.com/#/album?id=32311",
    concept: "以更開闊的樂團編制談命運、權力與自由；從〈玫瑰色的你〉到〈日子〉，十首歌在激昂與沉靜之間往返。",
    story: "2012 年推出的第四張專輯，也是「張懸」時期最後一張錄音室作品。她把視野從城市轉向命運、信念與人的選擇，在樂團搖滾、夢幻流行與抒情民謠之間擺盪；〈玫瑰色的你〉凝聚對理想主義者的敬意，〈如何〉、〈危險的，是〉與〈日子〉則把社會關懷沉澱為更內省的生命提問。",
    tags: ["另類搖滾", "夢幻流行", "原聲", "抒情", "人聲", "華語流行"],
    tracks: [
      { title: "玫瑰色的你", duration: "4:58" },
      { title: "瘋狂的陽光", duration: "3:55" },
      { title: "藍天白雲", duration: "6:00" },
      { title: "兩者", duration: "5:20" },
      { title: "如何", duration: "4:01" },
      { title: "危險的，是", duration: "3:42" },
      { title: "Triste", duration: "4:30" },
      { title: "我想你要走了", duration: "5:15" },
      { title: "艷火", duration: "4:42" },
      { title: "日子", duration: "6:34" }
    ]
  }
];

const anpuWorks = [
  {
    id: "ap-01", chapter: "01", image: "安溥时期第一张.jpg", title: "9522", date: "2022", type: "album", typeText: "錄音室專輯", color: "#e23b26", neteaseUrl: "https://music.163.com/#/album?id=153227407",
    concept: "一張把電子、搖滾與流行縫進同一幅拼貼的作品：十六首曲目在 Indie Pop、Acoustic、Downtempo 與 Ballad 之間往返，連 1999 年的〈train to heaven〉原始人聲版本也被收進同一份時間膠囊。",
    story: "安溥以「安溥* = anpu*」之名於 2022 年發行的專輯《9522》。全輯收錄十六首曲目，風格橫跨 Electronic、Rock 與 Pop，並細分為 Indie Pop、Acoustic、Downtempo、Breaks、Ballad 與 Mandopop；從〈idiot〉、〈李小龍〉到〈深夜，you were on my mind〉、〈沒有寄的信〉，最後以 1999 年的〈train to heaven〉原始人聲版本作收，讓不同時間點的聲音在同一張專輯裡對話。",
    tags: ["Electronic", "Rock", "Pop", "Indie Pop", "Acoustic", "Downtempo", "Breaks", "Ballad", "Mandopop"],
    tracks: [
      { title: "idiot", duration: "4:41" },
      { title: "silence of desire", duration: "3:26" },
      { title: "李小龍", duration: "3:34" },
      { title: "白吃白喝", duration: "3:27" },
      { title: "miss missed love", duration: "3:09" },
      { title: "說說罷了", duration: "3:42" },
      { title: "train to heaven", duration: "2:40" },
      { title: "深夜，you were on my mind", duration: "6:34" },
      { title: "這世界如此美好", duration: "3:33" },
      { title: "deserts ride", duration: "4:06" },
      { title: "女仞之詩", duration: "3:54" },
      { title: "不識相", duration: "3:10" },
      { title: "沒有寄的信", duration: "6:16" },
      { title: "最好的時光", duration: "3:58" },
      { title: "天高地闊", duration: "3:23" },
      { title: "train to heaven (original vocal track, 1999)", duration: "2:38" }
    ]
  }
];

window.archiveData = { zhangxuanWorks, anpuWorks };

})();
