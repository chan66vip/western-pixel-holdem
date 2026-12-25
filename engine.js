const names = ['你', '', '', ''];
// Western given names and surnames, rendered in Chinese for the table UI.
const givenNames = [
  '亨利', '威廉', '詹姆斯', '乔治', '托马斯', '查尔斯', '埃德华', '塞缪尔',
  '本杰明', '约瑟夫', '罗伯特', '弗雷德', '亚瑟', '路易斯', '沃尔特', '奥利弗',
  '玛丽', '艾米丽', '艾达', '罗斯', '艾丽丝', '克拉拉', '埃莉诺', '维奥莱特',
  '露西', '梅布尔', '艾格妮丝', '海伦', '玛格丽特', '夏洛特'
];
const surnames = [
  '沃克', '里德', '摩根', '贝克', '卡特', '哈里斯', '班尼特', '库珀',
  '格雷', '哈珀', '米勒', '威尔逊', '克拉克', '戴维斯', '福特', '帕克',
  '罗伯茨', '布鲁克斯', '霍尔', '布莱克', '伍德', '霍兰德', '格兰特', '布朗'
];
function randomizeTableNames() {
  const used = new Set();
  for (let seat = 1; seat < names.length; seat++) {
    let name;
    do {
      name = givenNames[randomIndex(givenNames.length)] + '·' +
        surnames[randomIndex(surnames.length)];
    } while (used.has(name));
    used.add(name);
    names[seat] = name;
  }
}
const streetNames = ['翻牌前', '翻牌', '转牌', '河牌'];
const seats = [0, 1, 2, 3];

function createEngine() {
let stacks, button, hand, deck, board, holes, street, bets, committed;
let folded, pending, acted, turn, minimum, finished, revealed, message, history;
let smallBlind, bigBlind, matchResult, result, startingStacks;
function log(text) { history.push(text); }
function reset() {
  randomizeTableNames();
  stacks = [100, 100, 100, 100];
  button = 3;
  hand = 0;
  matchResult = null;
  bigBlind = null;
  startHand();
}
function nextSeat(seat, predicate) {
  for (let offset = 1; offset <= 4; offset++) {
    const candidate = (seat + offset) % 4;
    if (predicate(candidate)) return candidate;
  }
  return null;
}
function canAct(seat) { return !folded[seat] && stacks[seat] > 0; }
function fundedSeats() { return seats.filter(seat => stacks[seat] > 0); }
function liveSeats() { return seats.filter(seat => !folded[seat]); }
function pay(seat, amount) {
  const paid = Math.min(amount, stacks[seat]);
  stacks[seat] -= paid;
  bets[seat] += paid;
  committed[seat] += paid;
}
function startHand() {
  if (matchResult) return;
  const funded = fundedSeats();
  if (funded.length < 2) return;
  if (funded.length === 2) {
    bigBlind = bigBlind === null ? funded[1] : nextSeat(bigBlind, seat => stacks[seat] > 0);
    smallBlind = funded.find(seat => seat !== bigBlind);
    button = smallBlind;
  } else {
    button = nextSeat(button, seat => stacks[seat] > 0);
    smallBlind = nextSeat(button, seat => stacks[seat] > 0);
    bigBlind = nextSeat(smallBlind, seat => stacks[seat] > 0);
  }
  hand++;
  result = null;
  startingStacks = [...stacks];
  deck = shuffleDeck();
  holes = seats.map(() => []);
  for (let round = 0; round < 2; round++) {
    for (let offset = 1; offset <= seats.length; offset++) {
      const seat = (button + offset) % seats.length;
      if (funded.includes(seat)) holes[seat].push(deck.pop());
    }
  }
  board = [];
  street = 0;
  bets = [0, 0, 0, 0];
  committed = [0, 0, 0, 0];
  folded = seats.map(seat => !funded.includes(seat));
  minimum = 2;
  finished = false;
  revealed = false;
  history = [];
  pay(smallBlind, 1);
  pay(bigBlind, 2);
  log('庄家 ' + names[button] + '，小盲 ' + names[smallBlind] + '，大盲 ' + names[bigBlind] + '。');
  pending = new Set(seats.filter(canAct));
  acted = new Map();
  if (!pending.size || (pending.size === 1 && toCall([...pending][0]) === 0)) {
    runOut();
    return;
  }
  turn = nextSeat(bigBlind, canAct);

}
function currentBet() {
  const posted = Math.max(...bets);
  const able = seats.filter(canAct);
  // A short big blind still sets the preflop bring-in while betting is possible.
  return street === 0 && able.length > 1 ? Math.max(2, posted) : posted;
}
function toCall(seat) { return Math.min(stacks[seat], currentBet() - bets[seat]); }
function canRaise(seat) {
  const reopened = !acted.has(seat) || currentBet() - acted.get(seat) >= minimum;
  return !finished && seat === turn && canAct(seat) && reopened && stacks[seat] + bets[seat] > currentBet()
    && seats.some(other => other !== seat && canAct(other));
}
function act(seat, action, target) {
  if (finished || seat !== turn || !canAct(seat) || !['raise', 'fold', 'call'].includes(action)) return false;
  const name = names[seat];
  if (action === 'raise') {
    const previous = currentBet();
    const maximum = bets[seat] + stacks[seat];
    if (!canRaise(seat) || !Number.isInteger(target) || target <= previous ||
        target > maximum || (target < previous + minimum && target !== maximum)) return false;
    pay(seat, target - bets[seat]);
    if (target - previous >= minimum) {
      minimum = target - previous;
      acted.clear();
    }
    for (const other of seats) {
      if (other !== seat && canAct(other) && bets[other] < target) pending.add(other);
    }
    log(name + '加注到 ' + target + '。');
  } else if (action === 'fold') {
    folded[seat] = true;
    log(name + '弃牌。');
  } else {
    const call = toCall(seat);
    pay(seat, call);
    log(name + (call ? '跟注 ' + call : '过牌') + '。');
  }
  pending.delete(seat);
  acted.set(seat, currentBet());
  if (liveSeats().length === 1) {
    settle([liveSeats()[0]], false);
    return true;
  }
  pending = new Set([...pending].filter(canAct));
  if (pending.size === 0 || (pending.size === 1 && seats.filter(canAct).length === 1 &&
      toCall([...pending][0]) === 0)) {
    closeStreet();
  } else {
    turn = nextSeat(seat, candidate => pending.has(candidate));
  }
  return true;
}
function closeStreet() {
  if (street === 3) { showdown(); return; }
  street++;
  deck.pop();
  for (let i = 0; i < (street === 1 ? 3 : 1); i++) board.push(deck.pop());
  bets = [0, 0, 0, 0];
  minimum = 2;
  log(streetNames[street] + '发牌。');
  const able = seats.filter(canAct);
  if (able.length <= 1) { runOut(); return; }
  pending = new Set(able);
  acted = new Map();
  turn = nextSeat(button, canAct);
}
function runOut() {
  while (board.length < 5) {
    deck.pop();
    const count = board.length === 0 ? 3 : 1;
    for (let i = 0; i < count; i++) board.push(deck.pop());
  }
  street = 3;
  showdown();
}
function showdown() {
  const active = liveSeats();
  const hands = active.map(seat => Hand.solve([...holes[seat], ...board]));
  const winners = Hand.winners(hands).map(winner => active[hands.indexOf(winner)]);
  settle(winners, true, hands);
}
function settle(winners, show, hands) {
  const total = committed.reduce((sum, value) => sum + value, 0);
  const payouts = [0, 0, 0, 0];
  const awards = [0, 0, 0, 0];
  const refunds = [0, 0, 0, 0];
  const pots = [];
  const levels = [...new Set(committed.filter(Boolean))].sort((a, b) => a - b);
  let previous = 0;
  for (const level of levels) {
    const contributors = seats.filter(seat => committed[seat] >= level);
    const amount = (level - previous) * contributors.length;
    previous = level;
    const eligible = contributors.filter(seat => !folded[seat]);
    if (contributors.length === 1) {
      payouts[contributors[0]] += amount;
      refunds[contributors[0]] += amount;
      continue;
    }
    let winnersForPot = eligible;
    if (show && eligible.length > 1) {
      const candidates = eligible.map(seat => Hand.solve([...holes[seat], ...board]));
      winnersForPot = Hand.winners(candidates).map(winner => eligible[candidates.indexOf(winner)]);
    }
    if (!winnersForPot.length) winnersForPot = winners;
    const ordered = [...winnersForPot].sort((a, b) => ((a - button + 3) % 4) - ((b - button + 3) % 4));
    pots.push({ amount, winners: ordered.map(seat => ({ seat,
      hand: show ? Hand.solve([...holes[seat], ...board]).name : null })) });
    ordered.forEach((seat, index) => {
      const share = Math.floor(amount / ordered.length) + (index < amount % ordered.length ? 1 : 0);
      payouts[seat] += share;
      awards[seat] += share;
    });
  }
  payouts.forEach((amount, seat) => {
    stacks[seat] += amount;
    if (amount) log(names[seat] + '获得 ' + amount + ' 筹码。');
  });
  finished = true;
  revealed = show;
  result = { total, pots, awards, refunds, net: stacks.map((stack, seat) => stack - startingStacks[seat]) };
  message = names.filter((_, seat) => awards[seat] > 0).join('、') + ' 赢得底池，本手投入共 ' + total;
  const remaining = fundedSeats();
  if (remaining.length === 1 && remaining[0] === 0) {
    matchResult = 'won';
    message = '你赢得了整场比赛！';
  } else if (stacks[0] === 0) {
    matchResult = 'lost';
    message = '你的筹码已耗尽，本场比赛结束。';
  }
}

return {
  reset,
  startHand,
  act,
  canRaise,
  toCall,
  currentBet,
  getState() {
    return { stacks, button, smallBlind, bigBlind, matchResult, result,
      hand, board, holes, street, bets, committed, folded,
      turn, minimum, finished, revealed, message, history };
  },
  viewFor(seat) {
    return { seat, cards: [...holes[seat]], board: [...board], stacks: [...stacks],
      call: toCall(seat), current: currentBet(), minimum,
      canRaise: canRaise(seat), bet: bets[seat], pot: committed.reduce((a, b) => a + b, 0) };
  }
};
}
