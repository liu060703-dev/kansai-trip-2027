// 景點照片，來源為 Wikimedia Commons；src 是網址的照片直接連到圖庫
const spotPhotos = {
  "kix": {
    "src": "assets/img/kix.jpg",
    "thumb": "assets/img/kix-s.jpg",
    "alt": "關西國際機場",
    "author": "Wikimedia Commons 使用者",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kansai_International_Airport_Terminal.JPG"
  },
  "haruka": {
    "src": "assets/img/haruka.jpg",
    "thumb": "assets/img/haruka-s.jpg",
    "alt": "JR HARUKA 特急列車",
    "author": "Sui-setz",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:JR_West_281_Haruka.jpg"
  },
  "kyotostation": {
    "src": "assets/img/kyotostation.jpg",
    "thumb": "assets/img/kyotostation-s.jpg",
    "alt": "京都車站大樓",
    "author": "加茂川の民",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:%E4%BA%AC%E9%83%BD%E9%A7%85%E3%83%93%E3%83%AB.jpg"
  },
  "fushimi": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Fushimi_Inari_Senbon_Torii.jpg/960px-Fushimi_Inari_Senbon_Torii.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/38/Fushimi_Inari_Senbon_Torii.jpg/330px-Fushimi_Inari_Senbon_Torii.jpg",
    "alt": "伏見稻荷大社千本鳥居",
    "author": "Yanajin33",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Fushimi_Inari_Senbon_Torii.jpg"
  },
  "kyototower": {
    "src": "assets/img/kyototower.jpg",
    "thumb": "assets/img/kyototower-s.jpg",
    "alt": "京都塔夜景",
    "author": "T128-2",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kyoto_Tower_at_night_20191006.jpg"
  },
  "kiyomizu": {
    "src": "assets/img/kiyomizu.jpg",
    "thumb": "assets/img/kiyomizu-s.jpg",
    "alt": "清水寺本堂與清水舞台",
    "author": "kazuh from Tokyo, Japan",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kiyomizu-dera.jpg"
  },
  "ninenzaka": {
    "src": "assets/img/ninenzaka.jpg",
    "thumb": "assets/img/ninenzaka-s.jpg",
    "alt": "八坂之塔與石板老街",
    "author": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg"
  },
  "nishiki": {
    "src": "assets/img/nishiki.jpg",
    "thumb": "assets/img/nishiki-s.jpg",
    "alt": "錦市場拱廊",
    "author": "Joli Rumi",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:A_view_of_Nishiki_Market,_Kyoto,_Japan.jpg"
  },
  "yasaka": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/White_paper_lanterns_hanging_in_Buden_Yasaka_Shrine_in_Kyoto_Japan.jpg/960px-White_paper_lanterns_hanging_in_Buden_Yasaka_Shrine_in_Kyoto_Japan.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/White_paper_lanterns_hanging_in_Buden_Yasaka_Shrine_in_Kyoto_Japan.jpg/330px-White_paper_lanterns_hanging_in_Buden_Yasaka_Shrine_in_Kyoto_Japan.jpg",
    "alt": "八坂神社舞殿燈籠",
    "author": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:White_paper_lanterns_hanging_in_Buden_Yasaka_Shrine_in_Kyoto_Japan.jpg"
  },
  "pontocho": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Pontocho_Alley,_Kyoto_(53589184823).jpg/960px-Pontocho_Alley,_Kyoto_(53589184823).jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/Pontocho_Alley,_Kyoto_(53589184823).jpg/330px-Pontocho_Alley,_Kyoto_(53589184823).jpg",
    "alt": "先斗町窄巷",
    "author": "Sergiy Galyonkin from Raleigh, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Pontocho_Alley,_Kyoto_(53589184823).jpg"
  },
  "bamboo": {
    "src": "assets/img/bamboo.jpg",
    "thumb": "assets/img/bamboo-s.jpg",
    "alt": "嵐山竹林小徑",
    "author": "Naokijp",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:2021_Sagano_Bamboo_forest_in_Arashiyama,_Kyoto,_Japan.jpg"
  },
  "togetsukyo": {
    "src": "assets/img/togetsukyo.jpg",
    "thumb": "assets/img/togetsukyo-s.jpg",
    "alt": "嵐山渡月橋",
    "author": "Tomomarusan",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Arashiyama_Togetsukyo-bridge.jpg"
  },
  "kinkakuji": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Kinkaku-ji_(Golden_Pavillon).jpg/960px-Kinkaku-ji_(Golden_Pavillon).jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Kinkaku-ji_(Golden_Pavillon).jpg/330px-Kinkaku-ji_(Golden_Pavillon).jpg",
    "alt": "金閣寺倒映鏡湖池",
    "author": "Dmitrij Rodionov (DR)",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kinkaku-ji_(Golden_Pavillon).jpg"
  },
  "kawaramachi": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Shinkyogoku_by_Flowizm_in_Kyoto.jpg/960px-Shinkyogoku_by_Flowizm_in_Kyoto.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Shinkyogoku_by_Flowizm_in_Kyoto.jpg/330px-Shinkyogoku_by_Flowizm_in_Kyoto.jpg",
    "alt": "新京極商店街",
    "author": "Flowizm from Nakagyo, Kyoto",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Shinkyogoku_by_Flowizm_in_Kyoto.jpg"
  },
  "gyukatsu": {
    "src": "assets/img/gyukatsu.jpg",
    "thumb": "assets/img/gyukatsu-s.jpg",
    "alt": "炸牛排",
    "author": "Pocsywe",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Beef_at_Gyukatsu_Ichinisan_in_Akihabara.jpg"
  },
  "kintetsu": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Kintetsu_Nara_station_20140902.jpg/960px-Kintetsu_Nara_station_20140902.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Kintetsu_Nara_station_20140902.jpg/330px-Kintetsu_Nara_station_20140902.jpg",
    "alt": "近鐵奈良站",
    "author": "Degueulasse",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kintetsu_Nara_station_20140902.jpg"
  },
  "todaiji": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Todai-ji.jpg/960px-Todai-ji.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Todai-ji.jpg/330px-Todai-ji.jpg",
    "alt": "東大寺大佛殿",
    "author": "Felix Filnkössl",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Todai-ji.jpg"
  },
  "kasuga": {
    "src": "assets/img/kasuga.jpg",
    "thumb": "assets/img/kasuga-s.jpg",
    "alt": "春日大社燈籠",
    "author": "Wicki",
    "license": "Public domain",
    "licenseUrl": "",
    "page": "https://commons.wikimedia.org/wiki/File:Lanterns_at_Kasuga_Taisha.JPG"
  },
  "namba": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Nankai_namba_station03s3872.jpg/960px-Nankai_namba_station03s3872.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Nankai_namba_station03s3872.jpg/330px-Nankai_namba_station03s3872.jpg",
    "alt": "難波車站大樓",
    "author": "663highland",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Nankai_namba_station03s3872.jpg"
  },
  "dotonbori": {
    "src": "assets/img/dotonbori.jpg",
    "thumb": "assets/img/dotonbori-s.jpg",
    "alt": "道頓堀夜景",
    "author": "Martin Falbisoner",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dotonbori,_Osaka,_at_night,_November_2016.jpg"
  },
  "usjgate": {
    "src": "assets/img/usjgate.jpg",
    "thumb": "assets/img/usjgate-s.jpg",
    "alt": "日本環球影城入口",
    "author": "Sakai Yayoi",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:USJ_Entrance_2026.jpg"
  },
  "nintendo": {
    "src": "assets/img/nintendo.jpg",
    "thumb": "assets/img/nintendo-s.jpg",
    "alt": "超級任天堂世界",
    "author": "Sergiy Galyonkin from Raleigh, USA",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Super_Nintendo_World_in_Universal_Studios_Japan_(53851790346).jpg"
  },
  "hogwarts": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hogwarts_School_of_Witchcraft_and_Wizardry_in_Universal_Studios_Japan.jpg/960px-Hogwarts_School_of_Witchcraft_and_Wizardry_in_Universal_Studios_Japan.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Hogwarts_School_of_Witchcraft_and_Wizardry_in_Universal_Studios_Japan.jpg/330px-Hogwarts_School_of_Witchcraft_and_Wizardry_in_Universal_Studios_Japan.jpg",
    "alt": "日本環球影城的霍格華茲城堡",
    "author": "Tokumeigakarinoaoshima",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Hogwarts_School_of_Witchcraft_and_Wizardry_in_Universal_Studios_Japan.jpg"
  },
  "usjnight": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Hollywood_at_Universal_Studios_Japan.jpg/960px-Hollywood_at_Universal_Studios_Japan.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Hollywood_at_Universal_Studios_Japan.jpg/330px-Hollywood_at_Universal_Studios_Japan.jpg",
    "alt": "環球影城好萊塢區",
    "author": "Christophe95",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Hollywood_at_Universal_Studios_Japan.jpg"
  },
  "citywalk": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Universal_CityWalk_Osaka.JPG/960px-Universal_CityWalk_Osaka.JPG",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Universal_CityWalk_Osaka.JPG/330px-Universal_CityWalk_Osaka.JPG",
    "alt": "Universal CityWalk 大阪",
    "author": "Terence Ong",
    "license": "CC BY 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
    "page": "https://commons.wikimedia.org/wiki/File:Universal_CityWalk_Osaka.JPG"
  },
  "osakacastle": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Osaka_Castle_-_Japan.jpg/960px-Osaka_Castle_-_Japan.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Osaka_Castle_-_Japan.jpg/330px-Osaka_Castle_-_Japan.jpg",
    "alt": "大阪城天守閣",
    "author": "Manish Prabhune",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Osaka_Castle_-_Japan.jpg"
  },
  "umeda": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Umeda_Hankyu_Department_Store.JPG/960px-Umeda_Hankyu_Department_Store.JPG",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Umeda_Hankyu_Department_Store.JPG/330px-Umeda_Hankyu_Department_Store.JPG",
    "alt": "梅田阪急百貨",
    "author": "KishujiRapid",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Umeda_Hankyu_Department_Store.JPG"
  },
  "umedasky": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Umeda_Sky_Building,_Osaka,_November_2016_-01.jpg/960px-Umeda_Sky_Building,_Osaka,_November_2016_-01.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Umeda_Sky_Building,_Osaka,_November_2016_-01.jpg/330px-Umeda_Sky_Building,_Osaka,_November_2016_-01.jpg",
    "alt": "梅田藍天大廈",
    "author": "Martin Falbisoner",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Umeda_Sky_Building,_Osaka,_November_2016_-01.jpg"
  },
  "yakiniku": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/090906_yakiniku.jpg/960px-090906_yakiniku.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/090906_yakiniku.jpg/330px-090906_yakiniku.jpg",
    "alt": "日式燒肉",
    "author": "mypicture",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "page": "https://commons.wikimedia.org/wiki/File:090906_yakiniku.jpg"
  },
  "nambayasaka": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Namba-Yasaka-Shrine-lions_head_theater.jpg/960px-Namba-Yasaka-Shrine-lions_head_theater.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Namba-Yasaka-Shrine-lions_head_theater.jpg/330px-Namba-Yasaka-Shrine-lions_head_theater.jpg",
    "alt": "難波八坂神社獅子殿",
    "author": "Immanuelle",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Namba-Yasaka-Shrine-lions_head_theater.jpg"
  },
  "tsutenkaku": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Shinsekai_and_Tsutenkaku_Tower.jpg/960px-Shinsekai_and_Tsutenkaku_Tower.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Shinsekai_and_Tsutenkaku_Tower.jpg/330px-Shinsekai_and_Tsutenkaku_Tower.jpg",
    "alt": "通天閣與新世界",
    "author": "Sakai Yayoi",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "page": "https://commons.wikimedia.org/wiki/File:Shinsekai_and_Tsutenkaku_Tower.jpg"
  },
  "doguyasuji": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Sennichimae-doguya-suji_in_201408.JPG/960px-Sennichimae-doguya-suji_in_201408.JPG",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Sennichimae-doguya-suji_in_201408.JPG/330px-Sennichimae-doguya-suji_in_201408.JPG",
    "alt": "千日前道具屋筋商店街",
    "author": "Mc681",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sennichimae-doguya-suji_in_201408.JPG"
  },
  "rapit": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Rapi-t_%CE%B2_61_at_Nankai_Namba_Station_2008-04-16.jpg/960px-Rapi-t_%CE%B2_61_at_Nankai_Namba_Station_2008-04-16.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Rapi-t_%CE%B2_61_at_Nankai_Namba_Station_2008-04-16.jpg/330px-Rapi-t_%CE%B2_61_at_Nankai_Namba_Station_2008-04-16.jpg",
    "alt": "南海電鐵特急 Rapi:t",
    "author": "Hideyuki KAMON",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Rapi-t_%CE%B2_61_at_Nankai_Namba_Station_2008-04-16.jpg"
  },
  "kixdepart": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Kansai_Airport_Terminal_1_Departure_2025.JPG/960px-Kansai_Airport_Terminal_1_Departure_2025.JPG",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Kansai_Airport_Terminal_1_Departure_2025.JPG/330px-Kansai_Airport_Terminal_1_Departure_2025.JPG",
    "alt": "關西機場第一航廈出境大廳",
    "author": "Fotointheworld",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kansai_Airport_Terminal_1_Departure_2025.JPG"
  },
  "khh": {
    "src": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Kaohsiung_Airport_Terminal.jpg/960px-Kaohsiung_Airport_Terminal.jpg",
    "thumb": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Kaohsiung_Airport_Terminal.jpg/330px-Kaohsiung_Airport_Terminal.jpg",
    "alt": "高雄國際機場航廈",
    "author": "Alec @ Taiwan",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "page": "https://commons.wikimedia.org/wiki/File:Kaohsiung_Airport_Terminal.jpg"
  }
};
