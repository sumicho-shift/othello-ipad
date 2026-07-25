# こどもオセロ

iPadのSafariで、1台の画面を使って2人で遊ぶシンプルなオセロです。
HTML、CSS、JavaScriptだけで作っているので、このフォルダ単体を独立したGitHubリポジトリとして公開できます。

一度読み込むと、ホーム画面に追加したアプリからオフラインでも遊べます。

## 公開URL

独立リポジトリ名を `othello-ipad` にした場合、公開URLは次になります。

```text
https://sumicho-shift.github.io/othello-ipad/
```

## ファイル構成

- `index.html`：ゲーム画面
- `style.css`：iPad横画面向けの見た目
- `game.js`：オセロのルールと画面操作
- `manifest.json`：ホーム画面アプリ用の設定
- `service-worker.js`：オフライン起動用の保存処理
- `icon-192.png`：PWA用アイコン
- `icon-512.png`：PWA用アイコン
- `apple-touch-icon.png`：iPadのホーム画面用アイコン
- `rules-test.js`：ルール判定の確認用
- `README.md`：この説明

## 遊び方

1. `index.html` をSafariで開きます。
2. 置ける場所の丸が出ているマスをタップします。
3. 黒と白が交互に進みます。
4. 置ける場所がないときは自動でパスします。
5. 両方とも置けなくなると勝敗が表示されます。

## GitHub Pagesで公開する方法

この `othello-ipad` フォルダの中身だけを、新しい独立リポジトリ `othello-ipad` のルートに入れて公開します。
`gallopking` リポジトリには入れません。

1. GitHubで新しいリポジトリ `othello-ipad` を作ります。
2. このフォルダの中身を、作ったリポジトリの一番上にアップロードします。
3. GitHubで `sumicho-shift/othello-ipad` のリポジトリを開きます。
4. `Settings` を開きます。
5. 左側の `Pages` を開きます。
6. `Build and deployment` の `Source` を `Deploy from a branch` にします。
7. `Branch` を `main`、フォルダを `/root` にして保存します。
8. 数分待つと、次のURLで公開されます。

```text
https://sumicho-shift.github.io/othello-ipad/
```

## iPadでホーム画面に追加する方法

1. iPadのSafariで、公開URLを開きます。
2. 画面上部、または右上の共有ボタンを押します。
3. メニューから `ホーム画面に追加` を選びます。
4. 名前が `こどもオセロ` になっていることを確認します。
5. `追加` を押します。
6. ホーム画面に追加されたアイコンから起動します。

ホーム画面のアイコンから起動すると、Safariのアドレスバーなしで表示されます。
初回だけインターネット接続が必要です。一度開いた後は、オフラインでも起動して遊べます。

## 更新したときの注意

ゲームを更新した後、iPad側に古い画面が残っている場合があります。
そのときはSafariで公開URLをもう一度開き、ページを再読み込みしてから、ホーム画面のアイコンを開き直してください。

このアプリでは、`service-worker.js` のキャッシュ名を変えることで、古いキャッシュが残り続けないようにしています。

## ルールテスト

パソコンで確認する場合は、このフォルダで次を実行します。

```text
node rules-test.js
```

縦・横・斜め・複数方向・角付近・パス・ゲーム終了・石数を確認します。
