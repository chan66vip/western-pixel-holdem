function chooseBotAction(view) {
  const { cards, board, call, current, minimum, canRaise, bet, pot, stacks, seat } = view;
  let strength;
  if (board.length) {
    const rank = Hand.solve([...cards, ...board]).rank;
    strength = Math.min(0.95, 0.20 + rank * 0.105);
  } else {
    const ranks = cards.map(card => '23456789TJQKA'.indexOf(card[0]) + 2);
    strength = Math.max(...ranks) / 20 + (ranks[0] === ranks[1] ? 0.27 : 0)
      + (cards[0][1] === cards[1][1] ? 0.08 : 0);
  }
  const price = call / Math.max(1, pot + call);
  if (call && strength + Math.random() * 0.22 < price + 0.17) return { action: 'fold' };
  if (canRaise && strength > 0.55 && Math.random() < 0.25) {
    const target = Math.min(bet + stacks[seat], current + Math.max(minimum, Math.round(pot * 0.5)));
    return { action: 'raise', target };
  }
  return { action: 'call' };
}
