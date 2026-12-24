// 仮台詞・未着の図版を、台本と図版だけで差し替えるためのデータ。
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
    "compare": {
      "ref": {
        "image": null,
        "caption": "（仮）岸田劉生《麗子微笑》1921年",
        "credit": "東京国立博物館所蔵　出典：ColBase"
      },
      "diffs": [
        {
          "id": "比1-1",
          "box": [
            0.41,
            0.61,
            0.62,
            0.74
          ],
          "refBox": null,
          "note": "独楽を持たせた",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）ミカンの代わりに、独楽だ。"
            }
          ]
        },
        {
          "id": "比1-4",
          "box": [
            0.51,
            0.79,
            0.57,
            0.99
          ],
          "refBox": null,
          "note": "叩く人がいない",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）紐が垂れている。叩く人は、どこだ。"
            }
          ]
        },
        {
          "id": "比1-2",
          "box": [
            0.2,
            0.38,
            0.8,
            0.62
          ],
          "refBox": null,
          "note": "ケープを足した",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）元の絵は着物だけだ。ケープを重ねている。"
            }
          ]
        }
      ],
      "sameLine": {
        "speaker": "ハルキ",
        "emotion": "通常",
        "text": "（仮）元の絵と同じみたいだ。"
      }
    },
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
      "diffs": [
        "比1-1",
        "比1-4",
        "比1-2"
      ]
    },
    "description": "拡大鏡で細部を調べ、画集と見比べよう。"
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
        "optional": true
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
          }
        ],
        "line": [
          0.3,
          0.8,
          0.56,
          0.97
        ],
        "width": 0.04,
        "special": "oblique"
      }
    ],
    "compare": {
      "ref": {
        "image": null,
        "caption": "（仮）元になった名画の図版",
        "credit": "（仮）所蔵・出典は作者確認待ち"
      },
      "diffs": [
        {
          "id": "比4-1",
          "box": [
            0.52,
            0.03,
            0.64,
            0.59
          ],
          "refBox": null,
          "note": "人を石膏にした",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）人ではなく、石膏の像になっている。"
            }
          ]
        },
        {
          "id": "比4-2",
          "box": [
            0.1,
            0.18,
            0.42,
            0.65
          ],
          "refBox": null,
          "note": "品々がない",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）元の絵にあった品々が、消えている。"
            }
          ]
        },
        {
          "id": "比4-3",
          "refBox": null,
          "note": "髑髏を鳥かごに",
          "lines": [
            {
              "speaker": "サイジ",
              "emotion": "確信",
              "text": "（仮）髑髏の代わりに、鳥かごがある。"
            }
          ],
          "line": [
            0.3,
            0.8,
            0.56,
            0.97
          ],
          "width": 0.05
        }
      ],
      "sameLine": {
        "speaker": "ハルキ",
        "emotion": "通常",
        "text": "（仮）元の絵と同じみたいだ。"
      }
    },
    "card": {
      "id": "card-4school",
      "title": "（仮）石膏の少女の鳥かご",
      "text": "（仮）髑髏の代わりの空の鳥かご",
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
      "diffs": [
        "比4-1",
        "比4-2",
        "比4-3"
      ]
    },
    "description": "拡大鏡で細部を調べ、画集と見比べよう。"
  }
};
