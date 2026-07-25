(function () {
  "use strict";

  const EMPTY = 0;
  const BLACK = 1;
  const WHITE = -1;
  const SIZE = 8;
  const DIRECTIONS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];
  const PLAYERS = ["パパ", "ママ", "えそら", "しーちゃん", "こうくん", "なぎくん"];

  const TEXT = {
    kana: {
      black: "くろ",
      white: "しろ",
      start: "ゲームをはじめる",
      family: "かぞくで オセロ",
      speechStart: "いっしょに あそぼう！",
      speechTurnBlack: "くろの ばんだよ！",
      speechTurnWhite: "しろの ばんだよ！",
      speechWin: (player) => `${player}の かち！ やったね！`,
      speechDraw: "ひきわけ！ いいしょうぶ！",
      chooseBlack: "くろは だれ？",
      chooseWhite: "しろは だれ？",
      turn: (player) => `${player}のばん`,
      ready: "おけるところをえらんでね",
      pass: (player) => `${player}はおけないのでパス`,
      end: "おしまい",
      undo: "1て もどす",
      restart: "さいしょから",
      again: "もういっかい",
      toggle: "漢字",
      win: (player) => `${player}の かち！`,
      draw: "ひきわけ！",
      result: (winner, black, white) => `${winner}　くろ ${black} - しろ ${white}`,
      cell: (row, col) => `${row + 1}ぎょう${col + 1}れつ`,
      move: (row, col) => `${row + 1}ぎょう${col + 1}れつにおく`,
    },
    kanji: {
      black: "黒",
      white: "白",
      start: "ゲームをはじめる",
      family: "家族でオセロ",
      speechStart: "一緒に遊ぼう！",
      speechTurnBlack: "黒の番だよ！",
      speechTurnWhite: "白の番だよ！",
      speechWin: (player) => `${player}の勝ち！ やったね！`,
      speechDraw: "引き分け！ いい勝負！",
      chooseBlack: "黒はだれ？",
      chooseWhite: "白はだれ？",
      turn: (player) => `${player}の番`,
      ready: "置けるところを選んでね",
      pass: (player) => `${player}は置けないのでパス`,
      end: "ゲーム終了",
      undo: "1手戻す",
      restart: "最初から",
      again: "もう一回",
      toggle: "ひらがな",
      win: (player) => `${player}の勝ち！`,
      draw: "引き分け！",
      result: (winner, black, white) => `${winner}　黒 ${black} - 白 ${white}`,
      cell: (row, col) => `${row + 1}行${col + 1}列`,
      move: (row, col) => `${row + 1}行${col + 1}列に置く`,
    },
  };

  const boardElement = document.getElementById("board");
  const turnCard = document.getElementById("turnCard");
  const turnStone = document.getElementById("turnStone");
  const turnText = document.getElementById("turnText");
  const turnKururin = document.getElementById("turnKururin");
  const turnSpeech = document.getElementById("turnSpeech");
  const blackLabel = document.getElementById("blackLabel");
  const whiteLabel = document.getElementById("whiteLabel");
  const blackScore = document.getElementById("blackScore");
  const whiteScore = document.getElementById("whiteScore");
  const blackCount = document.getElementById("blackCount");
  const whiteCount = document.getElementById("whiteCount");
  const message = document.getElementById("message");
  const languageButton = document.getElementById("languageButton");
  const undoButton = document.getElementById("undoButton");
  const restartButton = document.getElementById("restartButton");
  const playerScreen = document.getElementById("playerScreen");
  const familyLabel = document.getElementById("familyLabel");
  const playerKururin = document.getElementById("playerKururin");
  const playerSpeech = document.getElementById("playerSpeech");
  const playerPrompt = document.getElementById("playerPrompt");
  const playerGrid = document.getElementById("playerGrid");
  const startButton = document.getElementById("startButton");
  const dialog = document.getElementById("gameOverDialog");
  const resultTitle = document.getElementById("resultTitle");
  const resultKururin = document.getElementById("resultKururin");
  const resultKururinPair = document.getElementById("resultKururinPair");
  const resultSpeech = document.getElementById("resultSpeech");
  const resultText = document.getElementById("resultText");
  const dialogRestartButton = document.getElementById("dialogRestartButton");

  let board = createInitialBoard();
  let currentPlayer = BLACK;
  let history = [];
  let gameOver = false;
  let placedCell = "";
  let flippedCells = new Set();
  let passNoticePlayer = null;
  let textMode = "kana";
  let renderedPlayer = currentPlayer;
  let selectionStep = "start";
  let selectedPlayers = { black: "", white: "" };

  function createInitialBoard() {
    const next = Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY));
    next[3][3] = WHITE;
    next[3][4] = BLACK;
    next[4][3] = BLACK;
    next[4][4] = WHITE;
    return next;
  }

  function copyBoard(source) {
    return source.map((row) => row.slice());
  }

  function opponentOf(player) {
    return player === BLACK ? WHITE : BLACK;
  }

  function isInside(row, col) {
    return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
  }

  function getFlipsForMove(source, player, row, col) {
    if (!isInside(row, col) || source[row][col] !== EMPTY) {
      return [];
    }

    const opponent = opponentOf(player);
    const flips = [];

    for (const [dr, dc] of DIRECTIONS) {
      const line = [];
      let r = row + dr;
      let c = col + dc;

      while (isInside(r, c) && source[r][c] === opponent) {
        line.push([r, c]);
        r += dr;
        c += dc;
      }

      if (line.length > 0 && isInside(r, c) && source[r][c] === player) {
        flips.push(...line);
      }
    }

    return flips;
  }

  function getLegalMoves(source, player) {
    const moves = [];

    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const flips = getFlipsForMove(source, player, row, col);
        if (flips.length > 0) {
          moves.push({ row, col, flips });
        }
      }
    }

    return moves;
  }

  function countDiscs(source) {
    let black = 0;
    let white = 0;

    for (const row of source) {
      for (const cell of row) {
        if (cell === BLACK) black += 1;
        if (cell === WHITE) white += 1;
      }
    }

    return { black, white };
  }

  function text() {
    return TEXT[textMode];
  }

  function stoneName(player) {
    return player === BLACK ? text().black : text().white;
  }

  function playerName(player) {
    const selectedName = player === BLACK ? selectedPlayers.black : selectedPlayers.white;
    return selectedName || stoneName(player);
  }

  function scoreLabel(player) {
    const selectedName = playerName(player);
    return `${stoneName(player)} ${selectedName}`;
  }

  function colorClass(player) {
    return player === BLACK ? "black" : "white";
  }

  function setKururin(element, player, mood, shouldBounce) {
    element.classList.remove("black", "white", "happy", "puzzled", "celebrate", "kururin-bounce");
    element.classList.add(colorClass(player), mood);

    if (shouldBounce) {
      void element.offsetWidth;
      element.classList.add("kururin-bounce");
    }
  }

  function getResultInfo(counts) {
    if (counts.black > counts.white) {
      return {
        isDraw: false,
        player: BLACK,
        name: selectedPlayers.black || text().black,
        winner: text().win(selectedPlayers.black || text().black),
      };
    }

    if (counts.white > counts.black) {
      return {
        isDraw: false,
        player: WHITE,
        name: selectedPlayers.white || text().white,
        winner: text().win(selectedPlayers.white || text().white),
      };
    }

    return {
      isDraw: true,
      player: BLACK,
      name: "",
      winner: text().draw,
    };
  }

  function saveHistory() {
    history.push({
      board: copyBoard(board),
      currentPlayer,
      gameOver,
      passNoticePlayer,
    });
  }

  function resetBoardOnly() {
    board = createInitialBoard();
    currentPlayer = BLACK;
    history = [];
    gameOver = false;
    placedCell = "";
    flippedCells = new Set();
    passNoticePlayer = null;
    renderedPlayer = currentPlayer;
    hideResult();
  }

  function placeDisc(row, col) {
    if (gameOver || selectionStep !== "playing") return;

    const flips = getFlipsForMove(board, currentPlayer, row, col);
    if (flips.length === 0) return;

    saveHistory();
    board[row][col] = currentPlayer;
    for (const [r, c] of flips) {
      board[r][c] = currentPlayer;
    }

    placedCell = `${row}-${col}`;
    flippedCells = new Set(flips.map(([r, c]) => `${r}-${c}`));
    passNoticePlayer = null;
    currentPlayer = opponentOf(currentPlayer);
    advanceTurnIfNeeded();
    render();
  }

  function advanceTurnIfNeeded() {
    const moves = getLegalMoves(board, currentPlayer);
    if (moves.length > 0) return;

    const skipped = currentPlayer;
    const nextPlayer = opponentOf(currentPlayer);
    const nextMoves = getLegalMoves(board, nextPlayer);

    if (nextMoves.length === 0) {
      gameOver = true;
      return;
    }

    currentPlayer = nextPlayer;
    passNoticePlayer = skipped;
  }

  function undoMove() {
    const previous = history.pop();
    if (!previous || selectionStep !== "playing") return;

    board = copyBoard(previous.board);
    currentPlayer = previous.currentPlayer;
    gameOver = previous.gameOver;
    passNoticePlayer = previous.passNoticePlayer;
    placedCell = "";
    flippedCells = new Set();
    hideResult();
    render();
  }

  function restartGame() {
    selectedPlayers = { black: "", white: "" };
    selectionStep = "start";
    resetBoardOnly();
    render();
  }

  function beginPlayerSelection() {
    selectedPlayers = { black: "", white: "" };
    selectionStep = "black";
    resetBoardOnly();
    render();
  }

  function choosePlayer(name) {
    if (selectionStep === "black") {
      selectedPlayers.black = name;
      selectionStep = "white";
    } else if (selectionStep === "white" && name !== selectedPlayers.black) {
      selectedPlayers.white = name;
      selectionStep = "playing";
      resetBoardOnly();
    }
    render();
  }

  function toggleLanguage() {
    textMode = textMode === "kana" ? "kanji" : "kana";
    render();
  }

  function showResult(counts) {
    const result = getResultInfo(counts);

    resultTitle.textContent = text().end;
    resultText.textContent = text().result(result.winner, counts.black, counts.white);
    resultSpeech.textContent = result.isDraw ? text().speechDraw : text().speechWin(result.name);
    setKururin(resultKururin, result.player, "celebrate", true);
    resultKururinPair.classList.toggle("hidden", !result.isDraw);
    if (result.isDraw) {
      setKururin(resultKururin, BLACK, "celebrate", true);
      setKururin(resultKururinPair, WHITE, "celebrate", true);
    }
    dialog.classList.remove("hidden");
  }

  function hideResult() {
    dialog.classList.add("hidden");
  }

  function renderBoard(legalMoves) {
    const legalMap = new Map(legalMoves.map((move) => [`${move.row}-${move.col}`, move]));
    boardElement.innerHTML = "";

    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        const cell = document.createElement("button");
        const key = `${row}-${col}`;
        cell.type = "button";
        cell.className = "cell";
        cell.setAttribute("aria-label", text().cell(row, col));
        cell.disabled = gameOver || selectionStep !== "playing" || !legalMap.has(key);

        if (legalMap.has(key) && selectionStep === "playing") {
          cell.classList.add("legal");
          cell.setAttribute("aria-label", text().move(row, col));
          cell.addEventListener("click", () => placeDisc(row, col));
        }

        const value = board[row][col];
        if (value !== EMPTY) {
          const disc = document.createElement("span");
          disc.className = `disc ${value === BLACK ? "black" : "white"}`;
          if (key === placedCell) {
            disc.classList.add("placed");
          }
          if (flippedCells.has(key)) {
            disc.classList.add("flipped");
          }
          cell.appendChild(disc);
        }

        boardElement.appendChild(cell);
      }
    }
  }

  function renderPlayerScreen() {
    const isChoosing = selectionStep === "black" || selectionStep === "white";
    playerScreen.classList.toggle("hidden", selectionStep === "playing");
    playerGrid.classList.toggle("hidden", !isChoosing);
    startButton.classList.toggle("hidden", selectionStep !== "start");
    familyLabel.textContent = text().family;
    playerSpeech.textContent = text().speechStart;
    setKururin(playerKururin, selectionStep === "white" ? WHITE : BLACK, "happy", false);
    startButton.textContent = text().start;

    if (selectionStep === "start") {
      playerPrompt.textContent = text().start;
    } else {
      playerPrompt.textContent = selectionStep === "black" ? text().chooseBlack : text().chooseWhite;
    }

    playerGrid.innerHTML = "";
    for (const name of PLAYERS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "player-button";
      button.textContent = name;
      button.disabled = selectionStep === "white" && name === selectedPlayers.black;
      button.addEventListener("click", () => choosePlayer(name));
      playerGrid.appendChild(button);
    }
  }

  function render() {
    const legalMoves = gameOver || selectionStep !== "playing" ? [] : getLegalMoves(board, currentPlayer);
    const counts = countDiscs(board);
    const turnChanged = renderedPlayer !== currentPlayer;

    renderBoard(legalMoves);
    renderPlayerScreen();

    turnCard.classList.toggle("white-turn", currentPlayer === WHITE);
    turnCard.classList.toggle("black-turn", currentPlayer === BLACK);
    boardElement.classList.toggle("black-turn", currentPlayer === BLACK);
    boardElement.classList.toggle("white-turn", currentPlayer === WHITE);
    blackScore.classList.toggle("active-player", !gameOver && selectionStep === "playing" && currentPlayer === BLACK);
    blackScore.classList.toggle("waiting-player", !gameOver && selectionStep === "playing" && currentPlayer !== BLACK);
    whiteScore.classList.toggle("active-player", !gameOver && selectionStep === "playing" && currentPlayer === WHITE);
    whiteScore.classList.toggle("waiting-player", !gameOver && selectionStep === "playing" && currentPlayer !== WHITE);
    turnStone.textContent = stoneName(currentPlayer);
    turnText.textContent = gameOver ? text().end : text().turn(playerName(currentPlayer));
    blackLabel.textContent = scoreLabel(BLACK);
    whiteLabel.textContent = scoreLabel(WHITE);
    blackCount.textContent = String(counts.black);
    whiteCount.textContent = String(counts.white);
    languageButton.textContent = text().toggle;
    undoButton.textContent = text().undo;
    restartButton.textContent = text().restart;
    dialogRestartButton.textContent = text().again;
    undoButton.disabled = history.length === 0 || selectionStep !== "playing";

    if (selectionStep !== "playing") {
      message.textContent = text().start;
    } else if (gameOver) {
      message.textContent = text().end;
      showResult(counts);
    } else if (passNoticePlayer !== null) {
      message.textContent = text().pass(playerName(passNoticePlayer));
    } else {
      message.textContent = text().ready;
    }

    if (turnChanged && !gameOver && selectionStep === "playing") {
      const activeScore = currentPlayer === BLACK ? blackScore : whiteScore;
      turnCard.classList.remove("turn-pulse");
      activeScore.classList.remove("turn-pulse");
      void turnCard.offsetWidth;
      turnCard.classList.add("turn-pulse");
      activeScore.classList.add("turn-pulse");
    }

    turnSpeech.textContent = currentPlayer === BLACK ? text().speechTurnBlack : text().speechTurnWhite;
    setKururin(turnKururin, currentPlayer, passNoticePlayer !== null ? "puzzled" : "happy", turnChanged && selectionStep === "playing");

    renderedPlayer = currentPlayer;

    window.setTimeout(() => {
      placedCell = "";
      flippedCells = new Set();
    }, 380);
  }

  startButton.addEventListener("click", beginPlayerSelection);
  languageButton.addEventListener("click", toggleLanguage);
  undoButton.addEventListener("click", undoMove);
  restartButton.addEventListener("click", restartGame);
  dialogRestartButton.addEventListener("click", restartGame);

  window.OthelloRules = {
    EMPTY,
    BLACK,
    WHITE,
    SIZE,
    createInitialBoard,
    copyBoard,
    getFlipsForMove,
    getLegalMoves,
    countDiscs,
    opponentOf,
  };

  render();
})();
