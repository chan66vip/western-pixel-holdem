const suits = { s: '♠', h: '♥', d: '♦', c: '♣' };
function randomIndex(limit) {
  const range = 2 ** 32;
  const cutoff = range - (range % limit);
  const value = new Uint32Array(1);
  do {
    crypto.getRandomValues(value);
  } while (value[0] >= cutoff);
  return value[0] % limit;
}
function shuffleDeck() {
  const cards = [];
  for (const suit of Object.keys(suits)) {
    for (const rank of '23456789TJQKA') cards.push(rank + suit);
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
