'use strict';
window.NAME_CARDS = {
  "card-duty": {
    "title": "クロ研の当番表",
    "text": "先週の当番はオカボー",
    "image": null,
    "flag": "dutyChecked",
    "detail": "その日の当番はオカボー。スケッチブックの出し入れとモチーフを管理する係だ。"
  },
  "card-layout": {
    "title": "モチーフの配置図",
    "text": "二人は同じ果物を描いていた",
    "image": null,
    "flag": "layoutChecked",
    "detail": "ナカコとオカボーは同じ果物を描いた。",
    "notes": [
      {
        "when": "okaboWordHeard",
        "text": "「創造の後には破壊がセット」とオカボーは話していた。"
      }
    ]
  },
  "card-okabo": {
    "title": "落書きだらけのスケッチブック",
    "text": "描き途中の絵は無事だった",
    "image": "assets/items/okabo-graffiti.png",
    "flag": "okaboChecked",
    "item": "オカボーのスケッチブック",
    "showLabel": "落書きだらけの\nスケッチブック",
    "detail": "完成作には落書きがある。今週の描き途中の絵には落書きがない。"
  },
  "card-nakako-sketch": {
    "title": "ナカコのスケッチブック",
    "text": "先週の一枚が破かれている",
    "image": "assets/items/nakako-torn.png",
    "flag": "sketchFound",
    "item": "ナカコのスケッチブック",
    "showLabel": "ナカコの\nスケッチブック",
    "detail": "先週のクロ研で描いた1ページが破かれている。"
  },
  "card-sample-note": {
    "title": "（仮）独楽を叩く子どもの絵",
    "text": "（仮）マコトのノートの書き写し",
    "image": null,
    "debugOnly": true
  },
  "card-sample-ref": {
    "title": "（仮）父が描いた娘の像",
    "text": "（仮）葛城さんの画集 図版12",
    "image": null,
    "debugOnly": true
  },
  "card-sample-clip": {
    "title": "（仮）花の髪留め",
    "text": "（仮）七枚すべてにある印",
    "image": null,
    "debugOnly": true
  },
  "card-okabo-closed": {
    "title": "オカボーのスケッチブック",
    "placeholder": "閉じた本",
    "text": "まだ中を見ていない",
    "image": null,
    "item": "オカボーのスケッチブック",
    "flag": "okaboBookFound",
    "acquireItem": "オカボーのスケッチブック",
    "replaceWhen": "okaboChecked",
    "replacedBy": "card-okabo",
    "showLabel": "オカボーの\nスケッチブック"
  }
};
for(const p of Object.values(window.PORTRAITS||{}))window.NAME_CARDS[p.card.id]={...p.card};
window.NAME_DECKS = {
  "sketch": {
    "title": "消えたスケッチのネーム",
    "panels": [
      {
        "id": "p1",
        "page": 1,
        "rect": [
          40,
          40,
          625,
          250
        ],
        "kind": "drawn",
        "image": "assets/items/nakako-torn.png",
        "caption": "ナカコの果物かごのスケッチが、何者かに破られた"
      },
      {
        "id": "p2",
        "page": 1,
        "rect": [
          360,
          308,
          305,
          300
        ],
        "kind": "slot",
        "question": "先週、準備室の\n当番だったのは？",
        "answer": "card-duty",
        "wrongNote": "当番表を見返せ。先週は誰だった？"
      },
      {
        "id": "p3",
        "page": 1,
        "rect": [
          40,
          308,
          302,
          300
        ],
        "kind": "slot",
        "question": "ナカコとオカボーが\n描いていたモチーフは？",
        "answer": "card-layout",
        "wrongNote": "準備室の机の配置図だ。二人は同じ物を描いてた"
      },
      {
        "id": "p4",
        "page": 1,
        "rect": [
          40,
          626,
          625,
          274
        ],
        "kind": "drawn",
        "image": "assets/items/okabo-closed.png",
        "caption": "オカボー「創造の後には破壊がセットなんだよ！」"
      },
      {
        "id": "p5",
        "page": 2,
        "rect": [
          40,
          40,
          625,
          274
        ],
        "kind": "slot",
        "question": "オカボーのスケッチブックは、\nどうなっていた？",
        "answer": "card-okabo",
        "wrongNote": "中身をよく思い出せ。描き途中の絵は無事だった"
      },
      {
        "id": "p6",
        "page": 2,
        "rect": [
          40,
          332,
          625,
          262
        ],
        "kind": "balloon",
        "text": "自分の絵と間違えて、つい",
        "suffix": "しちまった……",
        "choices": [
          "落書き",
          "仕返し",
          "修正"
        ],
        "answer": "落書き",
        "wrongNote": "あいつの癖を思い出せ"
      },
      {
        "id": "p7",
        "page": 2,
        "rect": [
          40,
          612,
          625,
          288
        ],
        "kind": "drawn",
        "image": "assets/backgrounds/classroom.png",
        "caption": "真相は――",
        "captionAfterInk": "真相：オカボーの勘違い。ナカコの絵を自分の絵だと思い込んだ"
      }
    ],
    "cards": [
      "card-duty",
      "card-layout",
      "card-okabo",
      "card-nakako-sketch",
      "card-4school"
    ],
    "lines": {
      "show": [
        [
          "ハルキ",
          "（仮）ネーム、描けた。見てくれる？",
          "通常"
        ],
        [
          "サイジ",
          "（仮）どれ、見せてみろ。",
          "思案"
        ]
      ],
      "wrong": [
        [
          "サイジ",
          "（仮）……直してこい。",
          "確信"
        ]
      ],
      "correct": [
        [
          "サイジ",
          "（仮）いいネームだ。ペン入れしていいぞ。",
          "確信"
        ]
      ],
      "readback": [
        [
          "サイジ",
          "（仮）頭から読み返してみろ。",
          "確信"
        ]
      ],
      "intro": [
        [
          "サイジ",
          "（仮）今回の事件に登場人物はそんなにいない。ハルキ、お前でももうわかるだろ？ ネームにしてみろ",
          "確信"
        ]
      ]
    },
    "doneFlag": "sketchNameDone"
  },
  "sample": {
    "title": "（仮）笑う少女のネーム",
    "panels": [
      {
        "id": "p1",
        "page": 1,
        "rect": [
          40,
          40,
          625,
          250
        ],
        "kind": "drawn",
        "image": "assets/name-sample/reference-003afbce486c.jpeg",
        "caption": "（仮）講堂のロビー。用務員が、絵の前で手を止める"
      },
      {
        "id": "p2",
        "page": 1,
        "rect": [
          360,
          308,
          305,
          300
        ],
        "kind": "slot",
        "question": "少女が大事そうに\n持っているのは？",
        "answer": "card-1father",
        "wrongNote": "髪留めは印だ。持ってる物じゃない"
      },
      {
        "id": "p3",
        "page": 1,
        "rect": [
          40,
          308,
          302,
          300
        ],
        "kind": "drawn",
        "image": "assets/name-sample/reference-7e3699e4069a.webp",
        "crop": "50% 18%/190%",
        "balloon": {
          "rect": [
            8,
            14,
            110,
            230
          ],
          "text": "持ち方が\n丁寧すぎる"
        }
      },
      {
        "id": "p4",
        "page": 1,
        "rect": [
          40,
          626,
          625,
          274
        ],
        "kind": "slot",
        "question": "マコトがノートに\n書き写していたのは？",
        "answer": "card-sample-note",
        "wrongNote": "マコトのノートを見返せ"
      },
      {
        "id": "p5",
        "page": 2,
        "rect": [
          40,
          40,
          625,
          274
        ],
        "kind": "drawn",
        "image": "assets/name-sample/reference-4dcc29933db5.jpeg",
        "balloon": {
          "rect": [
            440,
            12,
            170,
            250
          ],
          "text": "打つのは\n殺すためではない"
        }
      },
      {
        "id": "p6",
        "page": 2,
        "rect": [
          40,
          332,
          625,
          262
        ],
        "kind": "slot",
        "question": "この絵が\n似せてあるのは？",
        "answer": "card-sample-ref",
        "wrongNote": "鳥かごは四枚目の話だ"
      },
      {
        "id": "p7",
        "page": 2,
        "rect": [
          40,
          612,
          625,
          288
        ],
        "kind": "balloon",
        "text": "叩いていたのは",
        "suffix": "",
        "choices": [
          "父",
          "先生",
          "こずえ"
        ],
        "answer": "父",
        "wrongNote": "誰が描いた絵に似せたんだ？",
        "image": "assets/name-sample/reference-a87a2a1c2bab.jpeg"
      }
    ],
    "cards": [
      "card-1father",
      "card-sample-note",
      "card-sample-ref",
      "card-sample-clip",
      "card-4school"
    ],
    "lines": {
      "show": [
        [
          "ハルキ",
          "（仮）ネーム、描けた。見てくれる？",
          "通常"
        ],
        [
          "サイジ",
          "（仮）どれ、見せてみろ。",
          "思案"
        ]
      ],
      "wrong": [
        [
          "サイジ",
          "（仮）……直してこい。",
          "確信"
        ]
      ],
      "correct": [
        [
          "サイジ",
          "（仮）いいネームだ。ペン入れしていいぞ。",
          "確信"
        ]
      ],
      "readback": [
        [
          "サイジ",
          "（仮）頭から読み返してみろ。",
          "確信"
        ]
      ],
      "intro": [
        [
          "サイジ",
          "（仮）ハルキ、ネームにしてみろ。",
          "確信"
        ]
      ]
    },
    "doneFlag": "day1NameDone",
    "cardImages": {
      "card-1father": "assets/name-sample/reference-5a8c79018c75.jpeg",
      "card-sample-note": "assets/name-sample/reference-80c64ac61bea.jpeg",
      "card-sample-ref": "assets/name-sample/reference-7add8a466214.jpeg",
      "card-sample-clip": "assets/name-sample/reference-725ab906591d.jpeg",
      "card-4school": "assets/name-sample/reference-8a107bf07bd8.jpeg"
    }
  }
};
