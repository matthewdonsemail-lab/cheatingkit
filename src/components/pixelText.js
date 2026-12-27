// Letters 5 dots wide and 7 high, for the pictures drawn in blocks. Each is five columns, the top dot first.
const COLUMNS = {
  a: '2054545478', b: '7f48444438', c: '3844444420', d: '384444487f', e: '3854545418', f: '087e090102', g: '0c5252523e', h: '7f08040478', i: '00447d4000',
  j: '2040443d00', k: '7f10284400', l: '00417f4000', m: '7c04180478', n: '7c08040478', o: '3844444438', p: '7c14141408', q: '081414187c', r: '7c08040408',
  s: '4854545420', t: '043f444020', u: '3c4040207c', v: '1c2040201c', w: '3c4030403c', x: '4428102844', y: '0c5050503c', z: '4464544c44',
  0: '3e5149453e', 1: '00427f4000', 2: '4261514946', 3: '2141454b31', 4: '1814127f10', 5: '2745454539', 6: '3c4a494930', 7: '0171090503', 8: '3649494936', 9: '064949291e',
  ',': '0050300000', $: '242a7f2a12', '?': '0201510906', '@': '3e415d555e', '.': '0060600000', '/': '2010080402', '=': '1414141414', '-': '0808080808', '*': '14083e0814', '"': '0007000700',
}
export const LETTER = 6 // one letter and the space after it

// Calls dot(x, y) for every dot of the text.
export function textDots(text, dot) {
  for (let n = 0; n < text.length; n++) {
    const letter = COLUMNS[text[n]]
    if (!letter) continue
    for (let x = 0; x < 5; x++) {
      const column = parseInt(letter.slice(x * 2, x * 2 + 2), 16)
      for (let y = 0; y < 7; y++) if ((column >> y) & 1) dot(n * LETTER + x, y)
    }
  }
}
