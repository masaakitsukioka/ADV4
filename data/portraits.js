window.PORTRAIT_TECHNIQUE_UNLOCK = {
  "portrait": "portrait-4school",
  "known": "techniquesDay3",
  "seen": "techniquesSeen"
};
window.PORTRAIT_TECHNIQUES = {
  "anamorphosis": {
    "name": "歪み絵",
    "text": "決まった場所から見た時だけ、本当の形が現れる",
    "id": "anamorphosis",
    "figure": null,
    "known": "techniquesDay3"
  },
  "allegory": {
    "name": "物に意味を込める",
    "text": "描かれた物が、言葉の代わりをする",
    "id": "allegory",
    "figure": null,
    "known": "techniquesDay3"
  },
  "arch": {
    "name": "上が丸い画面",
    "text": "上を丸くした画面。昔の格式ある肖像の型",
    "id": "arch",
    "figure": null,
    "known": "techniquesDay3"
  }
};
window.PORTRAITS = {
  "portrait-1father": {
    "title": "その一「笑う少女」",
    "image": "assets/portraits/portrait-1father.webp",
    "full": "assets/portraits/portrait-1father-full.webp",
    "size": [
      1530,
      2048
    ],
    "hotspots": [
      {
        "id": "1-1",
        "label": "顔・笑み",
        "sfx": "じっ…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）笑い方が、年に合ってない。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.4,
          0.24,
          0.6,
          0.38
        ]
      },
      {
        "id": "1-2",
        "label": "花の髪留め",
        "sfx": "キラ",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）花の髪留めをよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.31,
          0.18,
          0.37,
          0.22
        ],
        "optional": true
      },
      {
        "id": "1-3",
        "label": "独楽を持つ両手",
        "sfx": "コト…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）独楽を持つ両手をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.3,
          0.72,
          0.7,
          0.84
        ]
      },
      {
        "id": "1-4",
        "label": "叩き独楽",
        "sfx": "コト…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）叩き独楽をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.41,
          0.61,
          0.62,
          0.74
        ]
      },
      {
        "id": "1-5",
        "label": "垂れた紐",
        "sfx": "だらり",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）垂れた紐をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "line": [
          0.53,
          0.62,
          0.55,
          0.99
        ],
        "width": 0.04
      }
    ],
    "card": {
      "id": "card-1father",
      "title": "（仮）笑う少女の独楽",
      "text": "（仮）叩かれて回る独楽",
      "image": null,
      "crop": [
        0.41,
        0.61,
        0.62,
        0.74
      ]
    },
    "doneFlag": "portrait1fatherRead",
    "required": {
      "hotspots": [
        "1-1",
        "1-3",
        "1-4",
        "1-5"
      ],
      "techniques": [
        "技1-1",
        "技1-2"
      ]
    },
    "description": "拡大鏡で細部を調べ、技法で読み解こう。",
    "techniques": [
      {
        "id": "技1-1",
        "technique": "allegory",
        "box": [
          0.41,
          0.61,
          0.62,
          0.99
        ],
        "reveal": "meaning",
        "note": "叩かれて回る物",
        "flag": "day3_p1_object",
        "lines": [
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）叩き独楽だ。叩かれて、回り続ける物。"
          }
        ]
      },
      {
        "id": "技1-2",
        "technique": "arch",
        "boxes": [
          [
            0,
            0,
            0.16,
            0.14
          ],
          [
            0.84,
            0,
            1,
            0.14
          ]
        ],
        "reveal": "arch",
        "note": "肖像の型を借りた",
        "flag": "day3_p1_frame",
        "lines": [
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）上が丸い。娘を描いた肖像の型だ。"
          }
        ]
      }
    ],
    "wrongLine": {
      "speaker": "ハルキ",
      "emotion": "通常",
      "text": "（仮）……ここじゃない気がする。"
    },
    "selectTechniqueLine": {
      "speaker": "ハルキ",
      "emotion": "通常",
      "text": "（仮）先に、使う技法を選ぼう。"
    }
  },
  "portrait-4school": {
    "title": "その四「石膏の少女」",
    "image": "assets/portraits/portrait-4school.webp",
    "full": "assets/portraits/portrait-4school-full.webp",
    "size": [
      2048,
      2048
    ],
    "oblique": [
      "assets/portraits/portrait-4school-oblique.webp",
      "assets/portraits/portrait-4school-oblique-zoom.webp"
    ],
    "hotspots": [
      {
        "id": "4-1",
        "label": "顔と髪",
        "sfx": "じっ…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）顔と髪をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          },
          {
            "speaker": "ハルキ",
            "emotion": "通常",
            "text": "（仮）……髪に、何か付いてる。"
          }
        ],
        "box": [
          0.54,
          0.03,
          0.63,
          0.14
        ]
      },
      {
        "id": "4-2",
        "after": "4-1",
        "label": "花飾り",
        "sfx": "キラ",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）花飾りをよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.6,
          0.035,
          0.635,
          0.075
        ],
        "optional": true,
        "flag": "day3_p4_flower"
      },
      {
        "id": "4-3",
        "label": "胸の手",
        "sfx": "じっ…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）胸の手をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.53,
          0.12,
          0.58,
          0.18
        ]
      },
      {
        "id": "4-5",
        "label": "台座",
        "sfx": "コト…",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）台座をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          }
        ],
        "box": [
          0.48,
          0.59,
          0.69,
          0.94
        ]
      },
      {
        "id": "4-6",
        "label": "足元の白い筋",
        "sfx": "だらり",
        "lines": [
          {
            "speaker": "ハルキ",
            "emotion": "思案",
            "text": "（仮）足元の白い筋をよく見てみよう。"
          },
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）描き手が残したものかもしれない。"
          },
          {
            "speaker": "ハルキ",
            "emotion": "通常",
            "text": "（仮）汚れ……？　正面からだと、形にならない。"
          }
        ],
        "line": [
          0.3,
          0.8,
          0.56,
          0.97
        ],
        "width": 0.04,
        "flag": "day3_p4_streak"
      }
    ],
    "card": {
      "id": "card-4school",
      "title": "（仮）石膏の少女の鳥かご",
      "text": "（仮）白い筋から現れた鳥かご",
      "image": null,
      "crop": [
        0.48,
        0.03,
        0.69,
        0.59
      ]
    },
    "doneFlag": "portrait4schoolRead",
    "required": {
      "hotspots": [
        "4-1",
        "4-3",
        "4-5",
        "4-6"
      ],
      "techniques": [
        "技4-1",
        "技4-2"
      ]
    },
    "description": "拡大鏡で細部を調べ、技法で読み解こう。",
    "techniques": [
      {
        "id": "技4-1",
        "technique": "anamorphosis",
        "line": [
          0.3,
          0.8,
          0.56,
          0.97
        ],
        "width": 0.05,
        "reveal": "oblique",
        "note": "鳥かごが現れる",
        "flag": "day3_p4_cage",
        "lines": [
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）左の壁際から見ろ。……鳥かごだ。"
          }
        ]
      },
      {
        "id": "技4-2",
        "technique": "allegory",
        "box": [
          0.48,
          0.03,
          0.69,
          0.94
        ],
        "reveal": "meaning",
        "note": "飾られる物",
        "flag": "day3_p4_object",
        "lines": [
          {
            "speaker": "サイジ",
            "emotion": "確信",
            "text": "（仮）人じゃない。台に載せて、飾られる物として描いてる。"
          }
        ]
      }
    ],
    "wrongLine": {
      "speaker": "ハルキ",
      "emotion": "通常",
      "text": "（仮）……ここじゃない気がする。"
    },
    "selectTechniqueLine": {
      "speaker": "ハルキ",
      "emotion": "通常",
      "text": "（仮）先に、使う技法を選ぼう。"
    }
  }
};
