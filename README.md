# ADV4

## サイジの「からかい」（2026-12-10 更新）

作者が描き直した、こちらを見て穏やかに笑う表情を採用しました。感情タグは「からかい」です。5枚とも元ファイルとバイト単位で一致し、ブラウザーで 1280×1440 の透過 PNG として読み込めることを確認しました。

| 元ファイル | ゲーム内のファイル |
| --- | --- |
| `saiji-tease-game_261210.png` | [通常のからかい顔](assets/characters/saiji_tease.png) |
| `saiji-tease-eyes-half_261210.png` | [瞬き・半目](assets/characters/blink/saiji-tease-eyes-1.png) |
| `saiji-tease-eyes-closed_261210.png` | [瞬き・閉じ目](assets/characters/blink/saiji-tease-eyes-2.png) |
| `saiji-tease-mouth-half_261210.png` | [口パク・半開き](assets/characters/talk/saiji-tease-mouth-1.png) |
| `saiji-tease-mouth-open_261210.png` | [口パク・開き](assets/characters/talk/saiji-tease-mouth-2.png) |

確認素材はすべて 1920×1080 です。撮影用の仮の台詞を使用しています。

- [会話画面](design/saiji-tease-20261210/saiji-tease-dialogue.png)
- [瞬きの録画（約5秒）](design/saiji-tease-20261210/saiji-tease-blink.webm)
- [口パクの録画（約4秒）](design/saiji-tease-20261210/saiji-tease-mouth.webm)

素材登録、立ち絵アニメーション、会話、短い横画面、推理への遷移を含む既存テスト11本が通過しました。

## ナカコの立ち絵（2026-11-30 更新）

ナカコが話すと右側のサイジと入れ替わり、サイジが話すと戻ります。ハルキの台詞と地の文では右側の人物を維持します。場所の移動、新しい日、会話終了後の探索、セーブデータの読み込みではサイジに戻ります。動きを抑える設定では入れ替えは即時です。右側の人物は `index.html` の `RIGHT_ACTORS` にまとめています。仮の台詞はテスト用で、シナリオには追加していません。

| 感情タグ | 表情 |
| --- | --- |
| 通常 | normal |
| 驚き | surprised |
| 思案・困惑 | thinking |
| 確信・納得・自信 | confident |
| 笑顔 | smile |
| 怒り | angry |
| 落ち込み・悲しみ | down |
| 呆れ | annoyed |
| 激怒 | rage |
| 泣きそう・涙 | teary |

表にないタグは通常。泣きそうの間は瞬きの代わりに約0.25秒ごとにうるうるを繰り返し、口パク中は口パクを優先します。動きを抑える設定ではうるうるしません。

画像は指定された元ファイルから無加工でコピーしています。笑顔・怒り・落ち込み・呆れ・思考は `_261130` 版です。思考の口2枚は統括の修正版を保持しています。指示書の「53枚」は内訳と一致せず、10表情×5枚＋うるうる2枚＋眉2枚の計54枚、既存70枚と合わせて124枚です。

怒りでは1.5〜3.5秒おきに眉を70msずつ動かし、瞬き・口パクを優先します。動きを抑える設定では停止します。呼吸周期は3.9秒です。

現行の立ち絵で画面写真10枚と録画3本を撮影しました。ブラウザテスト39本中39本、基本テスト6本中6本が合格。 詳細は [作業記録](design/nakako-20261121/README.md) と [再実行結果](design/nakako-20261121/test-results.txt) を参照してください。

確認用の画面写真（1920×1080）：[通常](design/nakako-20261121/normal.png)、[驚き](design/nakako-20261121/surprised.png)、[思案](design/nakako-20261121/thinking.png)、[確信](design/nakako-20261121/confident.png)、[笑顔](design/nakako-20261121/smile.png)、[怒り](design/nakako-20261121/angry.png)、[落ち込み](design/nakako-20261121/down.png)、[呆れ](design/nakako-20261121/annoyed.png)、[激怒](design/nakako-20261121/rage.png)、[泣きそう](design/nakako-20261121/teary.png)。

録画：[サイジ→ナカコ→サイジ](design/nakako-20261121/right-actor-switch.webm)、[泣きそうのうるうる](design/nakako-20261121/teary-wet.webm)、[怒りの眉](design/nakako-20261121/angry-brow.webm)。ブラウザ自動テストは `tests/nakako-261121.cjs`、素材の登録と寸法は `tests/assets.cjs` で確認できます。
