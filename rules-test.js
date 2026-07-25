const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const code = fs.readFileSync(`${__dirname}/game.js`, "utf8");
const noopElement = () => ({
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {},
  appendChild() {},
  setAttribute() {},
  innerHTML: "",
  textContent: "",
  disabled: false,
});

const context = {
  console,
  window: {
    setTimeout,
  },
  document: {
    getElementById: noopElement,
    createElement: noopElement,
  },
};

vm.runInNewContext(code, context);

const {
  EMPTY,
  BLACK,
  WHITE,
  SIZE,
  createInitialBoard,
  getFlipsForMove,
  getLegalMoves,
  countDiscs,
} = context.window.OthelloRules;

function emptyBoard() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(EMPTY));
}

function cells(flips) {
  return Array.from(flips, ([r, c]) => `${r},${c}`).sort();
}

{
  const board = createInitialBoard();
  assert.deepStrictEqual(cells(getFlipsForMove(board, BLACK, 2, 3)), ["3,3"], "初期配置の縦反転");
  assert.deepStrictEqual(cells(getFlipsForMove(board, BLACK, 3, 2)), ["3,3"], "初期配置の横反転");
  assert.deepStrictEqual(
    Array.from(getLegalMoves(board, BLACK), (m) => `${m.row},${m.col}`).sort(),
    ["2,3", "3,2", "4,5", "5,4"],
    "初期配置の合法手"
  );
}

{
  const board = emptyBoard();
  board[0][0] = BLACK;
  board[1][1] = WHITE;
  board[2][2] = WHITE;
  assert.deepStrictEqual(cells(getFlipsForMove(board, BLACK, 3, 3)), ["1,1", "2,2"], "斜め反転");
}

{
  const board = emptyBoard();
  board[3][1] = BLACK;
  board[3][2] = WHITE;
  board[3][3] = WHITE;
  board[1][4] = BLACK;
  board[2][4] = WHITE;
  board[4][4] = WHITE;
  board[5][4] = BLACK;
  board[1][2] = BLACK;
  board[2][3] = WHITE;
  board[4][5] = WHITE;
  board[5][6] = BLACK;
  assert.deepStrictEqual(
    cells(getFlipsForMove(board, BLACK, 3, 4)),
    ["2,3", "2,4", "3,2", "3,3", "4,4", "4,5"],
    "複数方向の同時反転"
  );
}

{
  const board = emptyBoard();
  board[0][0] = EMPTY;
  board[0][1] = WHITE;
  board[0][2] = BLACK;
  board[1][0] = WHITE;
  board[2][0] = BLACK;
  board[1][1] = WHITE;
  board[2][2] = BLACK;
  assert.deepStrictEqual(cells(getFlipsForMove(board, BLACK, 0, 0)), ["0,1", "1,0", "1,1"], "角付近の反転");
}

{
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(BLACK));
  board[7][7] = EMPTY;
  assert.strictEqual(getLegalMoves(board, WHITE).length, 0, "白が置けないパス局面");
  assert.strictEqual(getLegalMoves(board, BLACK).length, 0, "黒も置けない終了局面");
}

{
  const board = createInitialBoard();
  const counts = countDiscs(board);
  assert.deepStrictEqual({ black: counts.black, white: counts.white }, { black: 2, white: 2 }, "石数カウント");
}

console.log("ルールテストOK: 縦・横・斜め・複数方向・角付近・パス・終了・石数を確認しました。");
