const el = id => document.getElementById(id);
const engine = createEngine();
let busy = false;
let lastBoardCount = 0, lastHand = 0, lastFinished = false;
const handTypeNames = {
  'High Card': '高牌', 'Pair': '一对', 'Two Pair': '两对',
  'Three of a Kind': '三条', 'Straight': '顺子', 'Flush': '同花',
  'Full House': '葫芦', 'Four of a Kind': '四条',
  'Straight Flush': '同花顺', 'Royal Flush': '皇家同花顺'
};
function currentHandType(cards, board) {
  if (cards.length < 2) return '已淘汰';
  if (board.length < 3) return cards[0][0] === cards[1][0] ? '起手对子' : '起手高牌';
  const hand = Hand.solve([...cards, ...board]);
  return handTypeNames[hand.name] || hand.name;
}
function showAction(seat, action, target, state) {
  window.dispatchEvent(new CustomEvent('scene-action', { detail: { seat, action, target } }));
  const effects = el('actionEffects');
  const previous = effects.querySelector('[data-seat="' + seat + '"]');
  if (previous) previous.remove();
  const bubble = document.createElement('div');
  bubble.className = 'action-bubble';
  bubble.dataset.seat = seat;
  const call = state.current - state.bets[seat];
  playSfx(action === 'fold' ? 'fold' : action === 'raise' ? 'raise' : call ? 'call' : 'check');
  let text = action === 'fold' ? '弃牌' : action === 'raise' ?
    (state.current ? '加注到 ' : '下注 ') + target :
    call ? '跟注 ' + Math.min(call, state.stacks[seat]) : '过牌';
  if (action !== 'fold' && state.stacks[seat] > 0 &&
      ((action === 'raise' && target === state.bets[seat] + state.stacks[seat]) ||
       (action === 'call' && call >= state.stacks[seat]))) text = '全下';
  bubble.textContent = text;
  effects.append(bubble);
  setTimeout(() => bubble.remove(), 1050);
}
function actionSnapshot(state) {
  return { bets: [...state.bets], stacks: [...state.stacks], current: engine.currentBet() };
}
function renderResult(result, finished) {
  const panel = el('handResult');
  panel.hidden = !finished || !result;
  panel.replaceChildren();
  if (panel.hidden) return;
  const summary = document.createElement('strong');
  const net = result.net[0];
  summary.textContent = '本手结算 · 你的筹码 ' + (net > 0 ? '+' : '') + net;
  panel.append(summary);
  result.pots.forEach((pot, index) => {
    const row = document.createElement('div');
    const winners = pot.winners.map(winner => names[winner.seat] +
      (winner.hand ? '（' + (handTypeNames[winner.hand] || winner.hand) + '）' : '')).join('、');
    row.textContent = (index === 0 ? '主池' : '边池 ' + index) + ' ' + pot.amount + ' · ' + winners + ' 获胜';
    panel.append(row);
  });
  result.refunds.forEach((amount, seat) => {
    if (!amount) return;
    const row = document.createElement('div');
    row.textContent = names[seat] + ' 收回未被跟注的 ' + amount + ' 筹码';
    panel.append(row);
  });
}
function cardElement(card, kind = '') {
  const node = document.createElement('div');
  node.className = 'card ' + kind;
  if (card) {
    if ('hd'.includes(card[1])) node.classList.add('red');
    const top = document.createElement('span');
    const bottom = document.createElement('span');
    top.textContent = card[0] === 'T' ? '10' : card[0];
    bottom.textContent = suits[card[1]];
    node.append(top, bottom);
  }
  return node;
}
function render() {
  const { stacks, button, smallBlind, bigBlind, matchResult, result, hand, board, holes, street, bets, committed, folded,
    turn, minimum, finished, revealed, message } = engine.getState();
  if (hand !== lastHand) { lastBoardCount = 0; lastFinished = false; }
  if (board.length > lastBoardCount) playSfx('reveal');
  if (finished && !lastFinished && result && result.net[0] > 0) playSfx('win');
  lastBoardCount = board.length;
  lastHand = hand;
  lastFinished = finished;
  const blindLabel = seat => seat === smallBlind ? '小盲' : seat === bigBlind ? '大盲' : '';
  function blindBadge(seat) {
    const badge = document.createElement('span');
    badge.className = 'blind-badge' + (seat === bigBlind ? ' big-blind' : '');
    badge.textContent = blindLabel(seat);
    return badge;
  }
  const { toCall, currentBet, canRaise } = engine;
  const ownType = document.createElement('li');
  const ownName = document.createElement('b');
  ownName.textContent = '玩家';
  const ownLabel = document.createElement('span');
  ownLabel.textContent = currentHandType(holes[0], board);
  ownType.append(ownName, ownLabel);
  el('handTypes').replaceChildren(ownType);
  el('opponents').replaceChildren(...seats.slice(1).map(seat => {
    const area = document.createElement('div');
    area.className = 'opponent' + (folded[seat] ? ' folded' : '') + (!finished && turn === seat ? ' active' : '');
    if (!holes[seat].length || (finished && stacks[seat] === 0)) area.classList.add('eliminated');
    const title = document.createElement('b');
    title.textContent = names[seat] + (button === seat ? ' · D' : '');
    if (blindLabel(seat)) title.append(blindBadge(seat));
    const cards = document.createElement('div');
    cards.className = 'cards';
    cards.append(...holes[seat].map(card => cardElement(revealed && !folded[seat] ? card : null, revealed && !folded[seat] ? '' : 'back')));
    const info = document.createElement('small');
    info.textContent = !holes[seat].length || (finished && stacks[seat] === 0) ? '已淘汰' :
      folded[seat] ? '已弃牌' : '筹码 ' + stacks[seat] + (stacks[seat] === 0 ? ' · 全下' : '');
    area.append(title, cards, info);
    if (finished && revealed && !folded[seat] && holes[seat].length === 2) {
      const result = document.createElement('span');
      result.className = 'showdown-type';
      result.textContent = currentHandType(holes[seat], board);
      area.append(result);
    }
    return area;
  }));
  el('playerStack').textContent = '筹码 ' + stacks[0] + (button === 0 ? ' · D' : '');
  el('playerName').textContent = '玩家';
  if (blindLabel(0)) el('playerName').append(blindBadge(0));
  el('playerCards').replaceChildren(...holes[0].map(card => cardElement(card)));
  el('board').replaceChildren(...Array.from({ length: 5 }, (_, i) => cardElement(board[i], board[i] ? '' : 'empty')));
  el('street').textContent = '第 ' + hand + ' 手 · ' + streetNames[street];
  el('pot').textContent = finished && result ? '已结算 ' + result.total :
    '底池 ' + committed.reduce((sum, value) => sum + value, 0);
  renderResult(result, finished);
  const call = toCall(0);
  el('status').textContent = finished ? message : busy ? '牌友行动中…' : (call ? '轮到你，需补 ' + call : '轮到你行动');
  for (const id of ['fold', 'call', 'raise']) el(id).hidden = finished;
  el('next').hidden = !finished;
  el('next').textContent = matchResult ? '重新开局' : '下一手';
  el('call').textContent = call ? '跟注 ' + call : '过牌';
  const max = bets[0] + stacks[0];
  const min = Math.min(currentBet() + minimum, max);
  el('raise').disabled = !canRaise(0);
  for (const id of ['fold', 'call', 'raise', 'next', 'reset', 'lessAmount', 'moreAmount']) {
    el(id).disabled = busy || (['raise', 'lessAmount', 'moreAmount'].includes(id) && !canRaise(0));
  }
  el('raise').textContent = currentBet() ? '加注' : '下注';
  el('amountLabel').hidden = finished || !canRaise(0);
  el('amount').min = min;
  el('amount').max = max;
  el('amount').value = min;
  for (const preset of document.querySelectorAll('[data-preset]')) {
    preset.disabled = busy || !canRaise(0);
  }
  window.dispatchEvent(new CustomEvent('table-cards', { detail: { board: [...board], player: [...holes[0]] } }));
  window.dispatchEvent(new CustomEvent('scene-state', { detail: {
    bets: [...bets], folded: [...folded], present: holes.map((cards, seat) =>
      cards.length > 0 && !(finished && stacks[seat] === 0))
  } }));
}

async function advance() {
  busy = true;
  render();
  let state = engine.getState();
  while (!state.finished && state.turn !== 0) {
    await new Promise(resolve => setTimeout(resolve, 600));
    const decision = chooseBotAction(engine.viewFor(state.turn));
    const before = actionSnapshot(state);
    let action = decision.action;
    if (!engine.act(state.turn, action, decision.target)) {
      action = 'call';
      engine.act(state.turn, action);
    }
    showAction(state.turn, action, decision.target, before);
    state = engine.getState();
    render();
  }
  busy = false;
  render();
}
function playerAction(action, target) {
  const state = engine.getState();
  if (busy || state.finished || state.turn !== 0) return;
  const before = actionSnapshot(state);
  if (engine.act(0, action, target)) {
    showAction(0, action, target, before);
    advance();
  }
}
el('fold').onclick = () => playerAction('fold');
el('call').onclick = () => playerAction('call');
el('raise').onclick = () => {
  if (el('amount').reportValidity()) playerAction('raise', Number(el('amount').value));
};
function adjustAmount(delta) {
  const input = el('amount');
  const min = Number(input.min), max = Number(input.max);
  input.value = Math.max(min, Math.min(max, (Number(input.value) || min) + delta));
}
el('lessAmount').onclick = () => adjustAmount(-1);
el('moreAmount').onclick = () => adjustAmount(1);
for (const preset of document.querySelectorAll('[data-preset]')) {
  preset.onclick = () => {
    const state = engine.getState(), input = el('amount');
    const pot = state.committed.reduce((sum, value) => sum + value, 0);
    const current = engine.currentBet();
    const target = preset.dataset.preset === 'min' ? Number(input.min) :
      current + Math.round(pot * (preset.dataset.preset === 'half' ? .5 : 1));
    input.value = Math.max(Number(input.min), Math.min(Number(input.max), target));
    playSfx('check');
  };
}
el('next').onclick = () => {
  if (!busy) {
    playSfx('shuffle');
    if (engine.getState().matchResult) engine.reset();
    else engine.startHand();
    advance();
  }
};
el('reset').onclick = () => {
  if (!busy) { playSfx('shuffle'); el('actionEffects').replaceChildren(); engine.reset(); advance(); }
};
engine.reset();
advance();
