'use strict'
// Small paper illustrations share the same 80-unit drawing grid.
const hexArt = (() => {
  const ink = '#282845',
    cream = '#fff8dd',
    red = '#ff6943',
    ochre = '#ffbc20',
    green = '#30aa7b',
    blue = '#3764e9',
    peach = '#f4ad7b',
    pink = '#e47c86',
    sky = '#88c7de'
  const p = (color, d) => '<path fill="' + color + '" d="' + d + '"/>',
    c = (color, x, y, r) => '<circle fill="' + color + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>',
    o = (color, x, y, a, b, deg = 0) =>
      '<ellipse fill="' +
      color +
      '" cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      a +
      '" ry="' +
      b +
      '" transform="rotate(' +
      deg +
      ' ' +
      x +
      ' ' +
      y +
      ')"/>',
    l = (color, w, d) =>
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="' +
      color +
      '" stroke-width="' +
      w +
      '" d="' +
      d +
      '"/>',
    turn = (content, a) => '<g transform="rotate(' + a + ' 40 40)">' + content + '</g>',
    eyes = (x, y, g = 22, r = 2.1, col = ink) => c(col, x - g / 2, y, r) + c(col, x + g / 2, y, r),
    star = (x, y, r = 1, col = ochre) =>
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      r +
      ')">' +
      p(col, 'M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z') +
      '</g>',
    leaf = (x, y, a, col = green) =>
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ') rotate(' +
      a +
      ')">' +
      p(col, 'M0 0Q-18-16 0-37Q18-16 0 0Z') +
      '</g>',
    cover =
      p(ochre, 'M4 30Q24 26 40 36Q55 26 76 30L76 66Q55 62 40 71Q24 62 4 66Z') +
      p(cream, 'M9 23Q25 20 40 31L40 66Q24 56 9 60Z') +
      p('#f3dcb0', 'M71 23Q55 20 40 31V66Q56 56 71 60Z') +
      p(red, 'M55 24L55 45L59 40L63 42V23Z') +
      l('#bc9461', 2, 'M16 33Q24 32 33 37M16 40Q24 39 33 44M16 47Q24 46 33 51'),
    fox =
      p(ink, 'M10 10L32 23Q40 21 48 23L70 10L67 39L76 49L40 70L4 49L13 39Z') +
      p(red, 'M14 16L33 28H47L66 16L62 41L70 48L40 67L10 48L18 41Z') +
      p(cream, 'M5 49Q30 41 40 62Q50 41 75 49L40 70Z') +
      eyes(40, 43, 24, 2.7) +
      o(ink, 40, 63, 5, 4),
    car =
      p(red, 'M5 24H46V56H5Z') +
      p(green, 'M46 34H61L73 47V57H46Z') +
      p(cream, 'M51 38H59L66 46H51Z') +
      p(ochre, 'M4 54H76V59H4Z') +
      eyes(39, 59, 39, 9) +
      eyes(39, 59, 39, 3.5, cream) +
      l(cream, 3, 'M12 32H33M12 38H25'),
    seed =
      l(green, 4, 'M39 67Q44 40 32 24') +
      leaf(39, 47, -54) +
      leaf(41, 57, 52, '#3d8550') +
      leaf(39, 37, 36, green) +
      l('#e8f1ac', 1.8, 'M34 43L22 34M47 52L60 42') +
      c(ochre, 18, 13, 7),
    notes =
      p(ink, 'M26 15L64 7V55H59V23L31 29V62H26Z') +
      o(red, 20, 62, 12, 8, -18) +
      o(green, 53, 54, 12, 8, -20) +
      l(ink, 3, 'M10 28Q15 22 19 24M7 36L17 32'),
    bird =
      p(ink, 'M32 47 16 69H7L23 43') +
      l(ink, 3, 'M42 56V67H47M51 53V65H56') +
      o(blue, 40, 42, 26, 18, -19) +
      c(blue, 54, 27, 15) +
      p(ochre, 'M67 24L78 29L67 32Z') +
      p(cream, 'M43 39Q47 25 23 23L7 23Q19 49 43 39Z') +
      c(cream, 58, 24, 5) +
      c(ink, 59, 24, 2.8),
    moon =
      p('#2c4867', 'M56 8A32 32 0 1 0 71 55A30 30 0 0 1 56 8') +
      star(55, 33, 1, ochre) +
      star(70, 14, 0.55, cream) +
      c(cream, 39, 15, 2),
    heart =
      p(red, 'M40 68C32 60 5 43 6 26Q9 1 30 13Q36 15 40 22C49 3 73 7 74 26Q74 42 40 68Z') +
      l('#faac8d', 4, 'M16 28Q16 21 23 20'),
    paw =
      o(ink, 40, 51, 23, 17) +
      c(ink, 40, 40, 14) +
      o(ink, 13, 33, 7, 10, -24) +
      o(ink, 30, 19, 7, 11, -12) +
      o(ink, 50, 19, 7, 11, 12) +
      o(ink, 67, 33, 7, 10, 24),
    sun =
      Array.from({ length: 8 }, (_, i) => turn(l('#cd602f', 4, 'M40 5V12'), 45 * i)).join('') +
      c(ochre, 40, 40, 21) +
      eyes(40, 37, 15, 2) +
      l(ink, 2.5, 'M34 46Q40 52 46 46'),
    cloud = p(cream, 'M17 48A13 13 0 1 1 20 22A19 19 0 0 1 55 25A12 12 0 1 1 62 48Z'),
    snow =
      Array.from({ length: 6 }, (_, i) =>
        turn(l('#315879', 4, 'M40 40V7M29 14L40 25L51 14'), 60 * i),
      ).join('') + c(cream, 40, 40, 5),
    apple =
      o(red, 29, 44, 20, 25, -15) +
      o(red, 51, 44, 20, 25, 15) +
      l(ink, 4, 'M40 27Q41 16 34 9') +
      p(green, 'M40 21Q45 0 64 8Q57 24 40 21Z') +
      l(cream, 4, 'M20 40Q20 33 25 31'),
    fish =
      p(blue, 'M25 39L4 23V57Z') +
      o(green, 44, 40, 30, 21) +
      p(ochre, 'M41 33Q37 12 19 19L27 33ZM44 48Q37 63 20 58L32 47Z') +
      c(cream, 60, 36, 6) +
      c(ink, 61, 36, 3) +
      l(cream, 2, 'M53 24Q41 42 53 55'),
    parts =
      p(red, 'M7 60L28 20L49 60Z') +
      c(blue, 54, 27, 16) +
      p(ochre, 'M41 39H70V68H41Z') +
      p(cream, 'M48 46H63V61H48Z'),
    hand =
      p(
        cream,
        'M23 60L6 39C1 31 9 25 15 31L24 40V15C24 7 33 7 33 15V32H35V9C35 1 44 1 44 9V32H46V13C46 5 55 5 55 13V35H57V23C57 15 66 15 66 23V46Q65 62 55 68V74H29Z',
      ) +
      l(red, 2.5, 'M22 39Q32 37 38 49') +
      p(red, 'M47 62C25 49 41 38 47 46C55 37 68 49 47 62Z'),
    people =
      c(ink, 28, 26, 17) +
      c(peach, 30, 29, 13) +
      p(ink, 'M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z') +
      eyes(31, 30, 11, 1.6) +
      p(green, 'M6 67Q7 42 30 42Q53 42 54 67Z') +
      p(ochre, 'M36 67Q36 49 54 49Q71 49 73 67Z') +
      c('#a95337', 55, 36, 13) +
      c('#ffcd9f', 54, 39, 12) +
      eyes(54, 39, 10, 1.5) +
      p('#a95337', 'M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z') +
      l(red, 1.8, 'M51 44Q54 47 57 44'),
    castle =
      p(green, 'M10 68V27H16V33H22V27H28V46H52V27H58V33H64V27H70V68Z') +
      p(cream, 'M28 68V26H52V68Z') +
      p(red, 'M22 26L40 5L58 26Z') +
      p(ink, 'M34 68V55A6 6 0 0 1 46 55V68ZM37 40V34A3 3 0 0 1 43 34V40Z'),
    kitty =
      p(ink, 'M14 34L14 10L31 23Q39 21 49 23L66 10V34C86 83-6 83 14 34Z') +
      eyes(40, 41, 23, 4, cream) +
      o(pink, 40, 50, 4, 3) +
      l(cream, 2, 'M30 55Q36 60 40 52Q44 60 50 55M5 46L21 48M4 56L20 53M60 48L75 46M61 53L76 56'),
    rabbit =
      o(cream, 28, 26, 8, 23, -13) +
      o(cream, 52, 26, 8, 23, 13) +
      o(pink, 28, 26, 3.5, 16, -13) +
      o(pink, 52, 26, 3.5, 16, 13) +
      o(cream, 40, 51, 26, 21) +
      eyes(40, 48, 21, 2.7) +
      o(ink, 40, 57, 3.5, 2.4) +
      l(ink, 1.9, 'M34 61Q38 64 40 58Q43 64 46 61'),
    dog =
      o(cream, 40, 39, 26, 29) +
      o('#81482f', 14, 31, 9, 20, 21) +
      o('#81482f', 66, 31, 9, 20, -21) +
      o('#d98746', 52, 32, 10, 12, -20) +
      eyes(40, 36, 22, 2.8) +
      o(ink, 40, 49, 6, 4) +
      o(red, 40, 62, 5, 9) +
      l(ink, 2.5, 'M29 54Q35 62 40 52Q45 62 51 54'),
    elephant =
      eyes(40, 34, 40, 18, blue) +
      eyes(40, 34, 40, 12, '#9dbbc6') +
      o('#56799a', 40, 35, 20, 24) +
      eyes(40, 37, 22, 2.8) +
      l('#56799a', 11, 'M40 48V60Q41 72 57 65L60 61') +
      l(cream, 2, 'M36 51L40 52M36 57L41 58'),
    butterfly =
      o(red, 22, 30, 14, 22, -40) +
      o(red, 58, 30, 14, 22, 40) +
      eyes(40, 55, 30, 13, green) +
      eyes(40, 55, 33, 6, ochre) +
      eyes(40, 25, 43, 7, cream) +
      l(ink, 2.5, 'M30 9L40 29L50 9') +
      o(ink, 40, 44, 5, 22),
    shoe =
      p(green, 'M9 13H46L43 42Q52 47 61 47Q74 47 74 63L67 67H10L14 20Z') +
      p(red, 'M8 12H48V22H8Z') +
      p(ink, 'M9 62H74Q74 70 62 70H9Z') +
      l(cream, 3, 'M36 42L44 35M44 48L50 41'),
    horn =
      p(ochre, 'M9 48Q28 37 49 12L73 52Q41 47 18 62Z') +
      l(ink, 5, 'M9 46L18 63M47 11L72 52') +
      l(green, 4, 'M23 60Q31 75 45 57M61 14L66 8M68 24L76 21'),
    tree =
      p('#86452f', 'M35 72L37 32H44L48 72Z') +
      c(green, 25, 39, 17) +
      c('#307950', 53, 36, 19) +
      c('#378755', 38, 22, 18) +
      l(ochre, 2.6, 'M40 61V27M40 51L54 37M40 43L26 34'),
    sunRain =
      turn(sun, 5).replace(/^/, '<g transform="translate(19 0) scale(.7)">') +
      '</g>' +
      cloud +
      l(blue, 4, 'M24 56L18 65M43 56L36 67M62 56L56 65'),
    pillow =
      p(blue, 'M10 20Q39 15 70 20V63H10Z') +
      p(
        cream,
        'M10 16Q12 12 17 18Q40 24 63 18Q76 9 69 26Q63 39 69 55Q74 68 63 62Q43 55 17 62Q5 67 10 54Q17 36 10 24Z',
      ) +
      l(ink, 3, 'M22 37Q28 44 33 37M47 37Q52 44 58 37'),
    eye =
      p(cream, 'M5 40Q39-7 75 40Q39 87 5 40') +
      c(blue, 40, 40, 17) +
      c(ink, 40, 40, 9) +
      c(cream, 44, 35, 3.5),
    hat = p(red, 'M19 53L24 13L56 13L61 53Z') + p(ink, 'M20 41H60V53H20Z') + o(ochre, 40, 55, 36, 8),
    home =
      p(cream, 'M16 34L40 13L64 34V67H16Z') +
      p(red, 'M4 37L40 6L76 37L66 40L40 18L14 40Z') +
      p(green, 'M24 67V44H38V67ZM46 42H57V54H46Z'),
    txt = (s, col = ink, z = 44) =>
      '<text x="40" y="55" text-anchor="middle" fill="' +
      col +
      '" font-family="Lora,Georgia,serif" font-size="' +
      z +
      '" font-weight="bold">' +
      s +
      '</text>',
    face =
      c(ochre, 40, 40, 30) +
      eyes(40, 34, 22, 3) +
      l(ink, 3.5, 'M28 47Q40 63 52 47') +
      eyes(40, 44, 39, 4, '#e97b59'),
    march =
      c(ink, 50, 11, 8) +
      l(ink, 8, 'M44 24L34 44L16 36M34 44L48 52L43 71M44 24L28 20L16 25M44 24L54 36L68 27') +
      l(red, 13, 'M43 25L34 43'),
    bulb =
      c(ochre, 40, 31, 23) +
      p(ochre, 'M25 43L32 58H48L55 43Z') +
      l(ink, 5, 'M32 62H48M35 70H45') +
      l(cream, 3, 'M34 48L30 29L40 38L50 29L46 48'),
    ball =
      c(cream, 40, 40, 31) +
      p(red, 'M10 39Q38 30 45 10Q19 4 10 39M12 52Q39 37 69 46Q71 67 43 71Z') +
      p(blue, 'M49 10Q29 25 45 46Q61 40 67 25Z'),
    box =
      p(red, 'M8 26L40 10L72 26V58L40 74L8 58Z') +
      p(ochre, 'M8 26L40 10L72 26L40 42Z') +
      p(green, 'M40 42L72 26V58L40 74Z'),
    dots = eyes(40, 30, 29, 17, red) + c(blue, 40, 52, 17) + c(ochre, 55, 30, 17),
    sound = l(ink, 5, 'M9 34V47M21 22V57M33 10V70M45 28V51M57 17V63M69 32V47'),
    turtle =
      o(green, 39, 42, 26, 19) +
      c(green, 67, 36, 10) +
      c(cream, 70, 33, 3) +
      eyes(39, 59, 33, 6, ink) +
      l(ochre, 3, 'M19 42H58M40 25V54'),
    owl =
      p(ink, 'M14 34L13 8L28 19H52L67 8L65 34C74 87 6 87 14 34Z') +
      eyes(40, 33, 22, 12, cream) +
      eyes(40, 33, 22, 5) +
      p(ochre, 'M34 44H46L40 52Z') +
      l(cream, 2.4, 'M26 52L30 57L34 52M46 52L50 57L54 52'),
    bunny = rabbit,
    branch = Object.create(null)
  const art = {
    bluecaterpillar:
      l(ink, 2.8, 'M52 20L47 11M61 20L66 10M20 53L17 61M36 55L38 63M52 51L57 59') +
      c(blue, 15, 43, 9) + c(sky, 26, 47, 11) + c(blue, 39, 47, 12) +
      c(sky, 51, 40, 12) + c(blue, 57, 26, 14) + eyes(58, 24, 11, 2.4, cream) +
      l(cream, 2, 'M55 30Q58 32 61 30'),
    larva:
      p(green,'M6 39 Q31 71 71 32 Q67 72 31 65 Q13 63 6 39') +
      l(ink,2.5,'M13 33L10 23M20 32L22 23') +
      c(ochre, 17, 39, 9) + c(ink, 14, 38, 2) +
      c('#679244',29,41,9)+c('#497b36',39,36,9)+c('#679244',49,35,8)+c('#497b36',59,38,7),
    book: cover,
    fox,
    car,
    seed,
    notes,
    bird,
    moon,
    heart,
    paw,
    sun,
    cloud,
    snow,
    apple,
    fish,
    parts,
    hand,
    people,
    castle,
    cat: kitty,
    rabbit,
    dog,
    elephant,
    butterfly,
    shoe,
    horn,
    tree,
    sunRain,
    pillow,
    eye,
    hat,
    home,
    face,
    march,
    bulb,
    ball,
    box,
    dots,
    sound,
    turtle,
    owl,
    star: star(40, 40, 3),
  }
  Object.assign(art, {
    bear: '<circle fill="#77452d" cx="18.5" cy="20" r="11"/><circle fill="#77452d" cx="61.5" cy="20" r="11"/><ellipse fill="#955839" cx="40" cy="41" rx="31" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="28.5" cy="37" r="3"/><circle fill="#203b38" cx="51.5" cy="37" r="3"/><ellipse fill="#fff8dd" cx="40" cy="51" rx="13" ry="11" transform="rotate(0 40 51)"/><ellipse fill="#203b38" cx="40" cy="46" rx="6" ry="4" transform="rotate(0 40 46)"/>',
    zebra:
      '<path fill="#fff8dd" d="M23 28L12 8Q25 4 33 20L49 19Q61 4 70 9L56 28L58 53Q56 70 39 70Q22 70 21 54Z"/><path fill="#203b38" d="M31 21L28 10L49 6L51 21L41 49Z M21 41L33 49L21 47Z M58 41L47 49L58 47Z"/><circle fill="#203b38" cx="28.5" cy="35" r="3"/><circle fill="#203b38" cx="51.5" cy="35" r="3"/><ellipse fill="#203b38" cx="40" cy="61" rx="18" ry="11" transform="rotate(0 40 61)"/><circle fill="#fff8dd" cx="32" cy="58" r="2"/><circle fill="#fff8dd" cx="48" cy="58" r="2"/>',
    giraffe:
      '<path fill="#f5ac31" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#f5ac31" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="5" d="M30 29V10M50 29V10"/><circle fill="#92502e" cx="30" cy="9" r="5"/><circle fill="#92502e" cx="50" cy="9" r="5"/><ellipse fill="#f5ac31" cx="40" cy="41" rx="25" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="29.5" cy="34" r="3"/><circle fill="#203b38" cx="50.5" cy="34" r="3"/><ellipse fill="#e1c99a" cx="40" cy="57" rx="22" ry="13" transform="rotate(0 40 57)"/><circle fill="#203b38" cx="31.5" cy="55" r="2.5"/><circle fill="#203b38" cx="48.5" cy="55" r="2.5"/><circle fill="#92502e" cx="21" cy="43" r="5"/><circle fill="#92502e" cx="59" cy="43" r="5"/><circle fill="#92502e" cx="38" cy="22" r="6"/>',
    whale:
      '<path fill="#4667a2" d="M3 43Q4 21 26 23C49 24 50 54 66 39Q54 35 55 24Q66 25 68 33Q68 25 78 22Q78 35 71 39Q68 66 31 66Q3 66 3 43Z"/><path fill="#fff8dd" d="M4 51Q22 64 50 58Q46 66 25 66Q9 64 4 51"/><circle fill="#203b38" cx="17" cy="40" r="3.3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#88c7de" stroke-width="4" d="M26 15Q24 6 18 6M30 15Q34 6 40 9"/>',
    lion: '<g transform="rotate(0 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(36 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(72 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(108 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(144 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(180 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(216 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(252 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(288 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><g transform="rotate(324 40 40)"><ellipse fill="#9c4431" cx="40" cy="18" rx="12" ry="15" transform="rotate(0 40 18)"/></g><circle fill="#f5ac31" cx="22.5" cy="25" r="7"/><circle fill="#f5ac31" cx="57.5" cy="25" r="7"/><ellipse fill="#f5ac31" cx="40" cy="43" rx="22" ry="23" transform="rotate(0 40 43)"/><circle fill="#203b38" cx="30.5" cy="38" r="2.7"/><circle fill="#203b38" cx="49.5" cy="38" r="2.7"/><circle fill="#fff8dd" cx="34" cy="51" r="8"/><circle fill="#fff8dd" cx="46" cy="51" r="8"/><path fill="#203b38" d="M34 44H46L40 50Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M35 54Q39 56 40 50Q41 56 45 54"/>',
    monkey:
      '<circle fill="#92502e" cx="13" cy="39" r="11"/><circle fill="#92502e" cx="67" cy="39" r="11"/><circle fill="#f4ad7b" cx="13" cy="39" r="7"/><circle fill="#f4ad7b" cx="67" cy="39" r="7"/><circle fill="#92502e" cx="40" cy="37" r="27"/><circle fill="#f4ad7b" cx="32" cy="35" r="13"/><circle fill="#f4ad7b" cx="48" cy="35" r="13"/><ellipse fill="#f4ad7b" cx="40" cy="50" rx="18" ry="15" transform="rotate(0 40 50)"/><circle fill="#203b38" cx="31" cy="35" r="3"/><circle fill="#203b38" cx="49" cy="35" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.6" d="M30 51Q40 62 50 51"/>',
    cow: '<path fill="#203b38" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#203b38" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><path fill="#203b38" d="M26 27Q4 27 8 5Q13 16 26 14"/><g transform="translate(80 0) scale(-1 1)"><path fill="#203b38" d="M26 27Q4 27 8 5Q13 16 26 14"/></g><ellipse fill="#fff8dd" cx="40" cy="41" rx="25" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="29.5" cy="34" r="3"/><circle fill="#203b38" cx="50.5" cy="34" r="3"/><ellipse fill="#e47c86" cx="40" cy="57" rx="22" ry="13" transform="rotate(0 40 57)"/><circle fill="#203b38" cx="31.5" cy="55" r="2.5"/><circle fill="#203b38" cx="48.5" cy="55" r="2.5"/><path fill="#203b38" d="M15 39Q15 15 33 14Q38 28 24 28L21 40Z"/>',
    crocodile:
      '<path fill="#236557" d="M5 22L19 13L27 21L34 14L43 25H75V40L32 42L66 55L62 65L5 44Z"/><path fill="#fff8dd" d="M35 40L40 48L45 40L50 48L55 40L60 48L65 40Z"/><circle fill="#fff8dd" cx="22" cy="27" r="7"/><circle fill="#203b38" cx="23" cy="26" r="4"/>',
    snake:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="14" d="M10 60Q36 71 45 55C53 39 13 47 20 30Q24 19 48 23"/><ellipse fill="#659539" cx="54" cy="22" rx="15" ry="12" transform="rotate(0 54 22)"/><circle fill="#203b38" cx="57" cy="18" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="2.3" d="M65 26L73 29L78 26M73 29L74 35"/>',
    duck: '<ellipse fill="#f5ac31" cx="40" cy="48" rx="30" ry="19" transform="rotate(0 40 48)"/><circle fill="#f5ac31" cx="52" cy="26" r="16"/><path fill="#ce4b35" d="M64 24H77L76 31H64Z"/><circle fill="#203b38" cx="55" cy="21" r="3"/><ellipse fill="#fff8dd" cx="35" cy="47" rx="17" ry="9" transform="rotate(12 35 47)"/>',
    hen: '<path fill="#203b38" d="M32 47 16 69H7L23 43"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M42 56V67H47M51 53V65H56"/><ellipse fill="#4667a2" cx="40" cy="42" rx="26" ry="18" transform="rotate(-19 40 42)"/><circle fill="#4667a2" cx="54" cy="27" r="15"/><path fill="#f5ac31" d="M67 24L78 29L67 32Z"/><path fill="#fff8dd" d="M43 39Q47 25 23 23L7 23Q19 49 43 39Z"/><circle fill="#fff8dd" cx="58" cy="24" r="5"/><circle fill="#203b38" cx="59" cy="24" r="2.8"/>',
    penguin:
      '<ellipse fill="#203b38" cx="40" cy="40" rx="25" ry="34" transform="rotate(0 40 40)"/><ellipse fill="#fff8dd" cx="40" cy="49" rx="18" ry="22" transform="rotate(0 40 49)"/><circle fill="#fff8dd" cx="31" cy="23" r="3"/><circle fill="#fff8dd" cx="49" cy="23" r="3"/><path fill="#f5ac31" d="M32 32H48L40 39Z"/><circle fill="#f5ac31" cx="27" cy="70" r="5"/><circle fill="#f5ac31" cx="53" cy="70" r="5"/>',
    mouse:
      '<circle fill="#715b57" cx="21" cy="24" r="15"/><circle fill="#715b57" cx="59" cy="24" r="15"/><circle fill="#e47c86" cx="21" cy="24" r="9"/><circle fill="#e47c86" cx="59" cy="24" r="9"/><ellipse fill="#8d7872" cx="40" cy="42" rx="24" ry="23" transform="rotate(0 40 42)"/><circle fill="#203b38" cx="31" cy="39" r="2.7"/><circle fill="#203b38" cx="49" cy="39" r="2.7"/><ellipse fill="#203b38" cx="40" cy="53" rx="5" ry="4" transform="rotate(0 40 53)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M30 51L6 47M30 55L9 60M50 51L74 47M50 55L71 60"/>',
    deer: '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="4" d="M30 30Q13 24 17 6M18 16L7 11M21 22L28 12"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="4" d="M30 30Q13 24 17 6M18 16L7 11M21 22L28 12"/></g><path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><ellipse fill="#d7965a" cx="40" cy="46" rx="21" ry="24" transform="rotate(0 40 46)"/><circle fill="#203b38" cx="30" cy="41" r="3"/><circle fill="#203b38" cx="50" cy="41" r="3"/><ellipse fill="#fff8dd" cx="40" cy="59" rx="12" ry="9" transform="rotate(0 40 59)"/><ellipse fill="#203b38" cx="40" cy="54" rx="6" ry="4" transform="rotate(0 40 54)"/>',
    pig: '<path fill="#bb574d" d="M14 38L7 10L33 19Z"/><g transform="translate(80 0) scale(-1 1)"><path fill="#bb574d" d="M14 38L7 10L33 19Z"/></g><circle fill="#e47c86" cx="40" cy="41" r="29"/><circle fill="#203b38" cx="28.5" cy="36" r="3"/><circle fill="#203b38" cx="51.5" cy="36" r="3"/><ellipse fill="#ffb6ab" cx="40" cy="53" rx="15" ry="11" transform="rotate(0 40 53)"/><circle fill="#203b38" cx="34.5" cy="53" r="3"/><circle fill="#203b38" cx="45.5" cy="53" r="3"/>',
    horse:
      '<path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><ellipse fill="#d7965a" cx="40" cy="41" rx="25" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="29.5" cy="34" r="3"/><circle fill="#203b38" cx="50.5" cy="34" r="3"/><ellipse fill="#e1c99a" cx="40" cy="57" rx="22" ry="13" transform="rotate(0 40 57)"/><circle fill="#203b38" cx="31.5" cy="55" r="2.5"/><circle fill="#203b38" cx="48.5" cy="55" r="2.5"/><path fill="#92502e" d="M20 29Q20 5 53 9L46 24L40 18L33 29L32 22Z"/>',
    frog: '<circle fill="#659539" cx="22" cy="26" r="14"/><circle fill="#659539" cx="58" cy="26" r="14"/><ellipse fill="#659539" cx="40" cy="43" rx="32" ry="22" transform="rotate(0 40 43)"/><circle fill="#fff8dd" cx="22" cy="24" r="9"/><circle fill="#fff8dd" cx="58" cy="24" r="9"/><circle fill="#203b38" cx="22" cy="25" r="4"/><circle fill="#203b38" cx="58" cy="25" r="4"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M20 44Q40 68 60 44"/>',
    bee: '<circle fill="#88c7de" cx="29" cy="24" r="15"/><circle fill="#88c7de" cx="51" cy="24" r="15"/><path fill="#203b38" d="M14 37L2 44L14 48Z"/><ellipse fill="#f5ac31" cx="37" cy="45" rx="27" ry="17" transform="rotate(0 37 45)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="6" d="M25 34V56M38 31V59"/><circle fill="#203b38" cx="58" cy="42" r="13"/><circle fill="#fff8dd" cx="63" cy="39" r="3"/>',
    lamb: '<g transform="rotate(0 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(36 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(72 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(108 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(144 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(180 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(216 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(252 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(288 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(324 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><circle fill="#e1c99a" cx="40" cy="40" r="24"/><path fill="#92502e" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#92502e" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><ellipse fill="#92502e" cx="40" cy="43" rx="19" ry="23" transform="rotate(0 40 43)"/><circle fill="#fff8dd" cx="31.5" cy="38" r="3"/><circle fill="#fff8dd" cx="48.5" cy="38" r="3"/><path fill="#203b38" d="M35 50H45L40 56Z"/>',
    turtle:
      '<ellipse fill="#236557" cx="39" cy="42" rx="26" ry="19" transform="rotate(0 39 42)"/><circle fill="#236557" cx="67" cy="36" r="10"/><circle fill="#fff8dd" cx="70" cy="33" r="3"/><circle fill="#203b38" cx="22.5" cy="59" r="6"/><circle fill="#203b38" cx="55.5" cy="59" r="6"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="3" d="M19 42H58M40 25V54"/>',
    goat: '<path fill="#92502e" d="M26 52L40 76L54 52Z"/><path fill="#203b38" d="M26 27Q4 27 8 5Q13 16 26 14"/><g transform="translate(80 0) scale(-1 1)"><path fill="#203b38" d="M26 27Q4 27 8 5Q13 16 26 14"/></g><path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#d7965a" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><ellipse fill="#e1c99a" cx="40" cy="41" rx="25" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="29.5" cy="34" r="3"/><circle fill="#203b38" cx="50.5" cy="34" r="3"/><ellipse fill="#d7965a" cx="40" cy="57" rx="22" ry="13" transform="rotate(0 40 57)"/><circle fill="#203b38" cx="31.5" cy="55" r="2.5"/><circle fill="#203b38" cx="48.5" cy="55" r="2.5"/>',
    squirrel:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="16" d="M35 63C3 61 3 5 24 16Q34 21 22 30"/><ellipse fill="#d7965a" cx="43" cy="50" rx="15" ry="20" transform="rotate(0 43 50)"/><circle fill="#d7965a" cx="54" cy="32" r="16"/><path fill="#92502e" d="M40 24L43 9L52 19Z"/><circle fill="#203b38" cx="60" cy="29" r="3"/><circle fill="#203b38" cx="70" cy="36" r="3"/>',
    alligator:
      '<path fill="#236557" d="M5 22L19 13L27 21L34 14L43 25H75V40L32 42L66 55L62 65L5 44Z"/><path fill="#fff8dd" d="M35 40L40 48L45 40L50 48L55 40L60 48L65 40Z"/><circle fill="#fff8dd" cx="22" cy="27" r="7"/><circle fill="#203b38" cx="23" cy="26" r="4"/>',
    kangaroo:
      '<ellipse fill="#92502e" cx="26" cy="22" rx="7" ry="20" transform="rotate(-18 26 22)"/><g transform="translate(80 0) scale(-1 1)"><ellipse fill="#92502e" cx="26" cy="22" rx="7" ry="20" transform="rotate(-18 26 22)"/></g><ellipse fill="#d7965a" cx="40" cy="41" rx="25" ry="28" transform="rotate(0 40 41)"/><circle fill="#203b38" cx="29.5" cy="34" r="3"/><circle fill="#203b38" cx="50.5" cy="34" r="3"/><ellipse fill="#e1c99a" cx="40" cy="57" rx="22" ry="13" transform="rotate(0 40 57)"/><circle fill="#203b38" cx="31.5" cy="55" r="2.5"/><circle fill="#203b38" cx="48.5" cy="55" r="2.5"/>',
    camel:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M22 43V67M51 40V67"/><path fill="#d7965a" d="M5 48Q12 17 22 26Q35-4 46 31Q58 59 56 15H65Q67 53 55 53H10Z"/><ellipse fill="#92502e" cx="65" cy="16" rx="11" ry="6" transform="rotate(0 65 16)"/><circle fill="#203b38" cx="63" cy="14" r="2"/>',
    worm: '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#e47c86" stroke-width="12" d="M9 52Q24 12 40 43T69 33"/><circle fill="#203b38" cx="71" cy="30" r="2.5"/>',
    spider:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/></g><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M29 35L8 22M28 47L6 54"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M29 35L8 22M28 47L6 54"/></g><ellipse fill="#203b38" cx="40" cy="40" rx="19" ry="23" transform="rotate(0 40 40)"/><circle fill="#fff8dd" cx="33" cy="33" r="3"/><circle fill="#fff8dd" cx="47" cy="33" r="3"/>',
    ant: '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/></g><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M31 23L22 8M49 23L58 8"/><circle fill="#203b38" cx="40" cy="22" r="12"/><circle fill="#203b38" cx="40" cy="39" r="9"/><ellipse fill="#203b38" cx="40" cy="58" rx="12" ry="15" transform="rotate(0 40 58)"/>',
    shark:
      '<path fill="#647e90" d="M23 29Q44 26 36 6Q53 10 51 30"/><path fill="#4667a2" d="M25 39L4 23V57Z"/><ellipse fill="#647e90" cx="44" cy="40" rx="30" ry="21" transform="rotate(0 44 40)"/><path fill="#f5ac31" d="M41 33Q37 12 19 19L27 33ZM44 48Q37 63 20 58L32 47Z"/><circle fill="#fff8dd" cx="60" cy="36" r="6"/><circle fill="#203b38" cx="61" cy="36" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M53 24Q41 42 53 55"/>',
    snail:
      '<path fill="#659539" d="M5 65Q17 50 53 51L56 38Q64 22 72 37V65Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="3" d="M61 35L57 23M68 35L73 23"/><circle fill="#203b38" cx="57" cy="22" r="3"/><circle fill="#203b38" cx="73" cy="22" r="3"/><g transform="translate(2 6) scale(0.88)"><ellipse fill="#ec7225" cx="35" cy="39" rx="27" ry="26" transform="rotate(0 35 39)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3.5" d="M49 60Q16 65 16 38C17 14 51 14 51 36C51 55 26 54 26 39Q27 27 39 34Q45 40 36 43"/></g>',
    nest: '<ellipse fill="#fff8dd" cx="27" cy="32" rx="9" ry="14" transform="rotate(-10 27 32)"/><ellipse fill="#88c7de" cx="42" cy="28" rx="9" ry="14" transform="rotate(0 42 28)"/><ellipse fill="#fff8dd" cx="55" cy="31" rx="9" ry="14" transform="rotate(14 55 31)"/><path fill="#925c35" d="M5 36H75Q70 67 40 67Q10 67 5 36"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="3" d="M15 44L59 53M29 60L63 43M40 44H54"/>',
    egg: '<path fill="#fff8dd" d="M40 7C15 7 2 73 40 73C78 73 65 7 40 7Z"/>',
    caterpillar:
      '<circle fill="#ce4b35" cx="16" cy="39" r="12"/><circle fill="#203b38" cx="13" cy="37" r="2.5"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.6" d="M14 28L9 18M20 27L21 16M27 52L25 62M45 51V61M62 55L65 63"/><circle fill="#236557" cx="27" cy="46" r="11"/><circle fill="#5b9247" cx="40" cy="40" r="13"/><circle fill="#236557" cx="52" cy="43" r="12"/><circle fill="#477c36" cx="65" cy="48" r="9"/>',
    ladybug:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M29 30L13 26L8 16M27 40H5M30 50L14 55L9 66"/></g><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M31 23L22 8M49 23L58 8"/><circle fill="#203b38" cx="40" cy="25" r="13"/><ellipse fill="#ce4b35" cx="40" cy="46" rx="21" ry="24" transform="rotate(0 40 46)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M40 25V69"/><circle fill="#203b38" cx="29" cy="39" r="4"/><circle fill="#203b38" cx="31" cy="55" r="4"/><g transform="translate(80 0) scale(-1 1)"><circle fill="#203b38" cx="29" cy="39" r="4"/><circle fill="#203b38" cx="31" cy="55" r="4"/></g>',
    cricket:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="5" d="M13 58L26 23L43 55H22M60 43V62H70M58 37L55 12"/><ellipse fill="#236557" cx="38" cy="43" rx="28" ry="9" transform="rotate(-16 38 43)"/><circle fill="#659539" cx="62" cy="32" r="11"/><circle fill="#203b38" cx="66" cy="29" r="3"/>',
    butterfly:
      '<ellipse fill="#ce4b35" cx="22" cy="30" rx="14" ry="22" transform="rotate(-40 22 30)"/><ellipse fill="#ce4b35" cx="58" cy="30" rx="14" ry="22" transform="rotate(40 58 30)"/><circle fill="#236557" cx="25" cy="55" r="13"/><circle fill="#236557" cx="55" cy="55" r="13"/><circle fill="#f5ac31" cx="23.5" cy="55" r="6"/><circle fill="#f5ac31" cx="56.5" cy="55" r="6"/><circle fill="#fff8dd" cx="18.5" cy="25" r="7"/><circle fill="#fff8dd" cx="61.5" cy="25" r="7"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M30 9L40 29L50 9"/><ellipse fill="#203b38" cx="40" cy="44" rx="5" ry="22" transform="rotate(0 40 44)"/>',
    wings:
      '<path fill="#203b38" d="M32 47 16 69H7L23 43"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M42 56V67H47M51 53V65H56"/><ellipse fill="#4667a2" cx="40" cy="42" rx="26" ry="18" transform="rotate(-19 40 42)"/><circle fill="#4667a2" cx="54" cy="27" r="15"/><path fill="#f5ac31" d="M67 24L78 29L67 32Z"/><path fill="#fff8dd" d="M43 39Q47 25 23 23L7 23Q19 49 43 39Z"/><circle fill="#fff8dd" cx="58" cy="24" r="5"/><circle fill="#203b38" cx="59" cy="24" r="2.8"/>',
    cocoon:
      '<g transform="translate(46 71) rotate(-13)"><path fill="#236557" d="M0 0Q-18-16 0-37Q18-16 0 0Z"/></g><ellipse fill="#f5ac31" cx="36" cy="38" rx="12" ry="22" transform="rotate(0 36 38)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="3" d="M27 32L46 37M26 40L44 45M35 17V6"/>',
    light:
      '<g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(45 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(90 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(135 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(225 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(270 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(315 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><circle fill="#f5ac31" cx="40" cy="40" r="21"/><circle fill="#203b38" cx="32.5" cy="37" r="2"/><circle fill="#203b38" cx="47.5" cy="37" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M34 46Q40 52 46 46"/>',
    sun: '<g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(45 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(90 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(135 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(225 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(270 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(315 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><circle fill="#f5ac31" cx="40" cy="40" r="21"/><circle fill="#203b38" cx="32.5" cy="37" r="2"/><circle fill="#203b38" cx="47.5" cy="37" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M34 46Q40 52 46 46"/>',
    shadow:
      '<ellipse fill="#647e90" cx="43" cy="62" rx="32" ry="9" transform="rotate(0 43 62)"/><circle fill="#f5ac31" cx="31" cy="33" r="23"/>',
    water:
      '<path fill="#4667a2" d="M40 4Q65 32 65 46A25 25 0 0 1 15 46Q15 32 40 4"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M26 42Q23 54 33 59"/>',
    sea: '<path fill="#4667a2" d="M25 39L4 23V57Z"/><ellipse fill="#236557" cx="44" cy="40" rx="30" ry="21" transform="rotate(0 44 40)"/><path fill="#f5ac31" d="M41 33Q37 12 19 19L27 33ZM44 48Q37 63 20 58L32 47Z"/><circle fill="#fff8dd" cx="60" cy="36" r="6"/><circle fill="#203b38" cx="61" cy="36" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M53 24Q41 42 53 55"/>',
    rain: '<g transform="translate(19 0) scale(.7)"><g transform="rotate(5 40 40)"><g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(45 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(90 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(135 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(225 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(270 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(315 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><circle fill="#f5ac31" cx="40" cy="40" r="21"/><circle fill="#203b38" cx="32.5" cy="37" r="2"/><circle fill="#203b38" cx="47.5" cy="37" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M34 46Q40 52 46 46"/></g></g><path fill="#fff8dd" d="M17 48A13 13 0 1 1 20 22A19 19 0 0 1 55 25A12 12 0 1 1 62 48Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#4667a2" stroke-width="4" d="M24 56L18 65M43 56L36 67M62 56L56 65"/>',
    wind: '<g transform="translate(19 0) scale(.7)"><g transform="rotate(5 40 40)"><g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(45 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(90 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(135 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(225 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(270 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(315 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><circle fill="#f5ac31" cx="40" cy="40" r="21"/><circle fill="#203b38" cx="32.5" cy="37" r="2"/><circle fill="#203b38" cx="47.5" cy="37" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M34 46Q40 52 46 46"/></g></g><path fill="#fff8dd" d="M17 48A13 13 0 1 1 20 22A19 19 0 0 1 55 25A12 12 0 1 1 62 48Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#4667a2" stroke-width="4" d="M24 56L18 65M43 56L36 67M62 56L56 65"/>',
    star: '<g transform="translate(40 40) scale(3)"><path fill="#f5ac31" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g>',
    sky: '<path fill="#2c4867" d="M56 8A32 32 0 1 0 71 55A30 30 0 0 1 56 8"/><g transform="translate(55 33) scale(1)"><path fill="#f5ac31" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><g transform="translate(70 14) scale(0.55)"><path fill="#fff8dd" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><circle fill="#fff8dd" cx="39" cy="15" r="2"/>',
    leaf: '<path fill="#86452f" d="M35 72L37 32H44L48 72Z"/><circle fill="#236557" cx="25" cy="39" r="17"/><circle fill="#307950" cx="53" cy="36" r="19"/><circle fill="#378755" cx="38" cy="22" r="18"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="2.6" d="M40 61V27M40 51L54 37M40 43L26 34"/>',
    fruit:
      '<ellipse fill="#ce4b35" cx="29" cy="44" rx="20" ry="25" transform="rotate(-15 29 44)"/><ellipse fill="#ce4b35" cx="51" cy="44" rx="20" ry="25" transform="rotate(15 51 44)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 27Q41 16 34 9"/><path fill="#236557" d="M40 21Q45 0 64 8Q57 24 40 21Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M20 40Q20 33 25 31"/>',
    pear: '<path fill="#659539" d="M24 27C26 5 54 5 56 27Q85 71 40 71Q-5 71 24 27Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="4" d="M40 15L47 5"/>',
    banana:
      '<path fill="#f5ac31" d="M10 16Q20 69 69 30Q39 92 9 32Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="5" d="M10 23L9 12"/>',
    cheese:
      '<path fill="#f5ac31" d="M6 41L50 13L73 34V60H6Z"/><path fill="#ec7225" d="M6 41H73V60H6Z"/><circle fill="#92502e" cx="45" cy="30" r="5"/><circle fill="#92502e" cx="24.5" cy="51" r="5"/><circle fill="#92502e" cx="59.5" cy="51" r="5"/>',
    bread:
      '<path fill="#d7965a" d="M16 68V43C-8 20 23 5 40 12C63 4 85 24 64 43V68Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M22 28L30 20M36 28L44 20M50 28L58 20"/>',
    strawberry:
      '<path fill="#ce4b35" d="M40 72C23 70-7 14 40 22C84 12 58 70 40 72Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="4" d="M38 27L27 11M40 27V6M42 27L55 12"/><circle fill="#fff8dd" cx="29.5" cy="37" r="2"/><circle fill="#fff8dd" cx="50.5" cy="37" r="2"/><circle fill="#fff8dd" cx="35" cy="50" r="2"/><circle fill="#fff8dd" cx="45" cy="50" r="2"/>',
    carrot:
      '<path fill="#e97429" d="M10 70C10 65 25 15 43 20Q66 23 60 40Q54 54 10 70Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#b54925" stroke-width="3" d="M27 34L35 42M34 55L40 60"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="7" d="M51 25L61 9M55 29L72 23M46 23L43 8"/>',
    cupcake:
      '<path fill="#ec7225" d="M18 38H62L55 69H25Z"/><circle fill="#e47c86" cx="40" cy="27" r="18"/><circle fill="#e47c86" cx="25" cy="35" r="11"/><circle fill="#e47c86" cx="55" cy="35" r="11"/><circle fill="#ce4b35" cx="40" cy="10" r="6"/>',
    honey:
      '<path fill="#f5ac31" d="M18 22H62L67 33V70H13V33Z"/><path fill="#203b38" d="M16 12H64V25H16Z"/><path fill="#fff8dd" d="M16 40H64V59H16Z"/>',
    spoon:
      '<ellipse fill="#647e90" cx="29" cy="27" rx="14" ry="21" transform="rotate(-33 29 27)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#647e90" stroke-width="8" d="M37 40L64 70"/>',
    jacket:
      '<path fill="#4667a2" d="M5 27L23 12L32 10Q40 25 48 10L59 12L76 28L64 41L58 37V70H22V37L16 41Z"/>',
    mitten:
      '<path fill="#ce4b35" d="M19 57V24C20-2 56 1 56 24V38L64 30C73 23 80 36 70 44L55 61Z"/><path fill="#fff8dd" d="M15 57L59 57V70H15Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M25 33H49M37 21V45M29 25L45 41M29 41L45 25"/>',
    door: '<path fill="#92502e" d="M16 71V9H64V71Z"/><path fill="#d7965a" d="M22 71V15H58V71Z"/><circle fill="#203b38" cx="50" cy="44" r="4"/>',
    truck:
      '<path fill="#ce4b35" d="M5 24H46V56H5Z"/><path fill="#236557" d="M46 34H61L73 47V57H46Z"/><path fill="#fff8dd" d="M51 38H59L66 46H51Z"/><path fill="#f5ac31" d="M4 54H76V59H4Z"/><circle fill="#203b38" cx="19.5" cy="59" r="9"/><circle fill="#203b38" cx="58.5" cy="59" r="9"/><circle fill="#fff8dd" cx="19.5" cy="59" r="3.5"/><circle fill="#fff8dd" cx="58.5" cy="59" r="3.5"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M12 32H33M12 38H25"/>',
    airplane:
      '<g transform="rotate(42 40 40)"><path fill="#fff8dd" d="M35 8Q40-1 45 8L48 29L75 44L75 50L47 44L46 62L58 69V74L40 71L22 74V69L34 62L33 44L5 50V44L32 29Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M36 17H44"/></g>',
    boat: '<path fill="#236557" d="M4 52H76L62 68H20Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M38 11V55"/><path fill="#fff8dd" d="M33 13V46H5Z"/><path fill="#ce4b35" d="M43 13V46H71Z"/>',
    train:
      '<path fill="#203b38" d="M6 21H22V40H43V10H70V61H6Z"/><path fill="#ce4b35" d="M6 38H48V56H6Z"/><path fill="#fff8dd" d="M49 17H63V32H49Z"/><circle fill="#203b38" cx="20" cy="61" r="10"/><circle fill="#203b38" cx="60" cy="61" r="10"/><circle fill="#fff8dd" cx="20" cy="61" r="4"/><circle fill="#fff8dd" cx="60" cy="61" r="4"/>',
    bus: '<path fill="#f5ac31" d="M4 16H76V59H4Z"/><path fill="#4667a2" d="M8 21H25V38H8ZM30 21H47V38H30ZM52 21H70V38H52Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M5 47H75"/><circle fill="#203b38" cx="19" cy="59" r="10"/><circle fill="#203b38" cx="61" cy="59" r="10"/><circle fill="#fff8dd" cx="19" cy="59" r="4"/><circle fill="#fff8dd" cx="61" cy="59" r="4"/>',
    bicycle:
      '<circle fill="#203b38" cx="17" cy="53" r="15"/><circle fill="#203b38" cx="63" cy="53" r="15"/><circle fill="#fff8dd" cx="17" cy="53" r="10"/><circle fill="#fff8dd" cx="63" cy="53" r="10"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="4" d="M17 53L30 29L40 53L54 28H29M54 28L63 53M55 30L52 20H63M21 23H33"/>',
    road: '<path fill="#ce4b35" d="M5 24H46V56H5Z"/><path fill="#236557" d="M46 34H61L73 47V57H46Z"/><path fill="#fff8dd" d="M51 38H59L66 46H51Z"/><path fill="#f5ac31" d="M4 54H76V59H4Z"/><circle fill="#203b38" cx="19.5" cy="59" r="9"/><circle fill="#203b38" cx="58.5" cy="59" r="9"/><circle fill="#fff8dd" cx="19.5" cy="59" r="3.5"/><circle fill="#fff8dd" cx="58.5" cy="59" r="3.5"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M12 32H33M12 38H25"/>',
    ladder:
      '<g transform="rotate(16 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#714728" stroke-width="6" d="M24 6V74M56 6V74M24 16H56M24 32H56M24 48H56M24 64H56"/></g>',
    bridge:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#4667a2" stroke-width="5" d="M7 59Q14 51 23 59T40 59T57 59T73 59"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="6" d="M7 49Q40-6 73 49M7 24H73M17 24V34M62 24V34"/>',
    building:
      '<path fill="#4667a2" d="M8 67V30H31V10H52V43H72V67Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="5" d="M16 39H22M16 50H22M38 22H45M38 34H45M38 46H45M57 54H64"/>',
    gate: '<path fill="#92502e" d="M16 71V9H64V71Z"/><path fill="#d7965a" d="M22 71V15H58V71Z"/><circle fill="#203b38" cx="50" cy="44" r="4"/>',
    barn: '<path fill="#ce4b35" d="M16 34L40 13L64 34V67H16Z"/><path fill="#ce4b35" d="M4 37L40 6L76 37L66 40L40 18L14 40Z"/><path fill="#fff8dd" d="M24 67V44H38V67ZM46 42H57V54H46Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M6 38L40 7L74 38"/>',
    city: '<path fill="#4667a2" d="M8 67V30H31V10H52V43H72V67Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="5" d="M16 39H22M16 50H22M38 22H45M38 34H45M38 46H45M57 54H64"/>',
    farm: '<path fill="#fff8dd" d="M16 34L40 13L64 34V67H16Z"/><path fill="#ce4b35" d="M4 37L40 6L76 37L66 40L40 18L14 40Z"/><path fill="#236557" d="M24 67V44H38V67ZM46 42H57V54H46Z"/>',
    school:
      '<g transform="translate(0 4) scale(0.85)"><path fill="#fff8dd" d="M16 34L40 13L64 34V67H16Z"/><path fill="#ce4b35" d="M4 37L40 6L76 37L66 40L40 18L14 40Z"/><path fill="#236557" d="M24 67V44H38V67ZM46 42H57V54H46Z"/></g><g transform="translate(40 39) scale(0.5)"><path fill="#f5ac31" d="M4 30Q24 26 40 36Q55 26 76 30L76 66Q55 62 40 71Q24 62 4 66Z"/><path fill="#fff8dd" d="M9 23Q25 20 40 31L40 66Q24 56 9 60Z"/><path fill="#f3dcb0" d="M71 23Q55 20 40 31V66Q56 56 71 60Z"/><path fill="#ce4b35" d="M55 24L55 45L59 40L63 42V23Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#bc9461" stroke-width="2" d="M16 33Q24 32 33 37M16 40Q24 39 33 44M16 47Q24 46 33 51"/></g>',
    mountain:
      '<path fill="#236557" d="M6 60L42 8L77 60Z"/><path fill="#fff8dd" d="M42 8L57 30L43 25L34 34L29 27Z"/>',
    woods:
      '<path fill="#86452f" d="M35 72L37 32H44L48 72Z"/><circle fill="#236557" cx="25" cy="39" r="17"/><circle fill="#307950" cx="53" cy="36" r="19"/><circle fill="#378755" cx="38" cy="22" r="18"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="2.6" d="M40 61V27M40 51L54 37M40 43L26 34"/>',
    village:
      '<path fill="#fff8dd" d="M16 34L40 13L64 34V67H16Z"/><path fill="#ce4b35" d="M4 37L40 6L76 37L66 40L40 18L14 40Z"/><path fill="#236557" d="M24 67V44H38V67ZM46 42H57V54H46Z"/>',
    key: '<circle cx="24" cy="23" r="14" fill="none" stroke="#f5ac31" stroke-width="8"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="9" d="M33 34L64 65M50 51L60 41M60 60L69 51"/>',
    trumpet:
      '<path fill="#f5ac31" d="M9 48Q28 37 49 12L73 52Q41 47 18 62Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="5" d="M9 46L18 63M47 11L72 52"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="4" d="M23 60Q31 75 45 57M61 14L66 8M68 24L76 21"/>',
    guitar:
      '<path fill="#203b38" d="M26 15L64 7V55H59V23L31 29V62H26Z"/><ellipse fill="#ce4b35" cx="20" cy="62" rx="12" ry="8" transform="rotate(-18 20 62)"/><ellipse fill="#236557" cx="53" cy="54" rx="12" ry="8" transform="rotate(-20 53 54)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M10 28Q15 22 19 24M7 36L17 32"/>',
    drum: '<path fill="#ce4b35" d="M9 28H71V63Q40 75 9 63Z"/><ellipse fill="#f5ac31" cx="40" cy="28" rx="31" ry="9" transform="rotate(0 40 28)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M12 36L24 60L40 38L54 60L68 36"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#92502e" stroke-width="5" d="M16 8L34 26M64 6L47 25"/>',
    clock:
      '<circle fill="#236557" cx="40" cy="40" r="33"/><circle fill="#fff8dd" cx="40" cy="40" r="28"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 19V40L57 47"/><circle fill="#ce4b35" cx="40" cy="40" r="4"/>',
    time: '<circle fill="#236557" cx="40" cy="40" r="33"/><circle fill="#fff8dd" cx="40" cy="40" r="28"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 19V40L57 47"/><circle fill="#ce4b35" cx="40" cy="40" r="4"/>',
    bell: '<path fill="#f5ac31" d="M9 58L18 46V35Q18 15 40 15Q62 15 62 35V46L71 58Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M34 66Q40 73 46 66M40 14V8M11 58H69"/>',
    day: '<g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(45 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(90 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(135 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(225 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(270 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><g transform="rotate(315 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#cd602f" stroke-width="4" d="M40 5V12"/></g><circle fill="#f5ac31" cx="40" cy="40" r="21"/><circle fill="#203b38" cx="32.5" cy="37" r="2"/><circle fill="#203b38" cx="47.5" cy="37" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M34 46Q40 52 46 46"/>',
    night:
      '<path fill="#2c4867" d="M56 8A32 32 0 1 0 71 55A30 30 0 0 1 56 8"/><g transform="translate(55 33) scale(1)"><path fill="#f5ac31" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><g transform="translate(70 14) scale(0.55)"><path fill="#fff8dd" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><circle fill="#fff8dd" cx="39" cy="15" r="2"/>',
    cold: '<g transform="rotate(0 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><g transform="rotate(60 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><g transform="rotate(120 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><g transform="rotate(180 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><g transform="rotate(240 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><g transform="rotate(300 40 40)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#315879" stroke-width="4" d="M40 40V7M29 14L40 25L51 14"/></g><circle fill="#fff8dd" cx="40" cy="40" r="5"/>',
    song: '<path fill="#203b38" d="M26 15L64 7V55H59V23L31 29V62H26Z"/><ellipse fill="#ce4b35" cx="20" cy="62" rx="12" ry="8" transform="rotate(-18 20 62)"/><ellipse fill="#236557" cx="53" cy="54" rx="12" ry="8" transform="rotate(-20 53 54)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M10 28Q15 22 19 24M7 36L17 32"/>',
    voice:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="5" d="M9 34V47M21 22V57M33 10V70M45 28V51M57 17V63M69 32V47"/>',
    mouth:
      '<path fill="#ce4b35" d="M7 31Q27 20 40 27Q54 21 73 31Q67 58 40 58Q15 58 7 31Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M13 34Q40 41 67 34"/>',
    teeth:
      '<path fill="#fff8dd" d="M40 15C3-5 10 38 17 50Q29 91 35 55Q40 32 45 55Q52 91 63 50C78 17 65 4 40 15Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#88c7de" stroke-width="4" d="M28 23L42 26"/>',
    nose: '<path fill="#f4ad7b" d="M32 13L13 50Q8 65 25 65H56Q72 64 64 51L49 13Z"/><circle fill="#92502e" cx="27" cy="56" r="4"/><circle fill="#92502e" cx="53" cy="56" r="4"/>',
    hand: '<path fill="#fff8dd" d="M23 60L6 39C1 31 9 25 15 31L24 40V15C24 7 33 7 33 15V32H35V9C35 1 44 1 44 9V32H46V13C46 5 55 5 55 13V35H57V23C57 15 66 15 66 23V46Q65 62 55 68V74H29Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="2.5" d="M22 39Q32 37 38 49"/><path fill="#ce4b35" d="M47 62C25 49 41 38 47 46C55 37 68 49 47 62Z"/>',
    tongue:
      '<path fill="#ce4b35" d="M7 31Q27 20 40 27Q54 21 73 31Q67 58 40 58Q15 58 7 31Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M13 34Q40 41 67 34"/><ellipse fill="#e47c86" cx="40" cy="53" rx="12" ry="16" transform="rotate(0 40 53)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="2" d="M40 47V55"/>',
    baby: '<circle fill="#f5ac31" cx="40" cy="40" r="30"/><circle fill="#203b38" cx="29" cy="34" r="3"/><circle fill="#203b38" cx="51" cy="34" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M28 47Q40 63 52 47"/><circle fill="#e97b59" cx="20.5" cy="44" r="4"/><circle fill="#e97b59" cx="59.5" cy="44" r="4"/>',
    teacher:
      '<path fill="#f5ac31" d="M4 30Q24 26 40 36Q55 26 76 30L76 66Q55 62 40 71Q24 62 4 66Z"/><path fill="#fff8dd" d="M9 23Q25 20 40 31L40 66Q24 56 9 60Z"/><path fill="#f3dcb0" d="M71 23Q55 20 40 31V66Q56 56 71 60Z"/><path fill="#ce4b35" d="M55 24L55 45L59 40L63 42V23Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#bc9461" stroke-width="2" d="M16 33Q24 32 33 37M16 40Q24 39 33 44M16 47Q24 46 33 51"/>',
    mother:
      '<circle fill="#203b38" cx="28" cy="26" r="17"/><circle fill="#f4ad7b" cx="30" cy="29" r="13"/><path fill="#203b38" d="M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z"/><circle fill="#203b38" cx="25.5" cy="30" r="1.6"/><circle fill="#203b38" cx="36.5" cy="30" r="1.6"/><path fill="#236557" d="M6 67Q7 42 30 42Q53 42 54 67Z"/><path fill="#f5ac31" d="M36 67Q36 49 54 49Q71 49 73 67Z"/><circle fill="#a95337" cx="55" cy="36" r="13"/><circle fill="#ffcd9f" cx="54" cy="39" r="12"/><circle fill="#203b38" cx="49" cy="39" r="1.5"/><circle fill="#203b38" cx="59" cy="39" r="1.5"/><path fill="#a95337" d="M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="1.8" d="M51 44Q54 47 57 44"/>',
    father:
      '<circle fill="#203b38" cx="28" cy="26" r="17"/><circle fill="#f4ad7b" cx="30" cy="29" r="13"/><path fill="#203b38" d="M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z"/><circle fill="#203b38" cx="25.5" cy="30" r="1.6"/><circle fill="#203b38" cx="36.5" cy="30" r="1.6"/><path fill="#236557" d="M6 67Q7 42 30 42Q53 42 54 67Z"/><path fill="#f5ac31" d="M36 67Q36 49 54 49Q71 49 73 67Z"/><circle fill="#a95337" cx="55" cy="36" r="13"/><circle fill="#ffcd9f" cx="54" cy="39" r="12"/><circle fill="#203b38" cx="49" cy="39" r="1.5"/><circle fill="#203b38" cx="59" cy="39" r="1.5"/><path fill="#a95337" d="M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="1.8" d="M51 44Q54 47 57 44"/>',
    child:
      '<circle fill="#203b38" cx="28" cy="26" r="17"/><circle fill="#f4ad7b" cx="30" cy="29" r="13"/><path fill="#203b38" d="M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z"/><circle fill="#203b38" cx="25.5" cy="30" r="1.6"/><circle fill="#203b38" cx="36.5" cy="30" r="1.6"/><path fill="#236557" d="M6 67Q7 42 30 42Q53 42 54 67Z"/><path fill="#f5ac31" d="M36 67Q36 49 54 49Q71 49 73 67Z"/><circle fill="#a95337" cx="55" cy="36" r="13"/><circle fill="#ffcd9f" cx="54" cy="39" r="12"/><circle fill="#203b38" cx="49" cy="39" r="1.5"/><circle fill="#203b38" cx="59" cy="39" r="1.5"/><path fill="#a95337" d="M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="1.8" d="M51 44Q54 47 57 44"/>',
    heart:
      '<path fill="#ce4b35" d="M40 68C32 60 5 43 6 26Q9 1 30 13Q36 15 40 22C49 3 73 7 74 26Q74 42 40 68Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#faac8d" stroke-width="4" d="M16 28Q16 21 23 20"/>',
    smile:
      '<circle fill="#f5ac31" cx="40" cy="40" r="30"/><circle fill="#203b38" cx="29" cy="34" r="3"/><circle fill="#203b38" cx="51" cy="34" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M28 47Q40 63 52 47"/><circle fill="#e97b59" cx="20.5" cy="44" r="4"/><circle fill="#e97b59" cx="59.5" cy="44" r="4"/>',
    surprise:
      '<circle fill="#f5ac31" cx="40" cy="40" r="30"/><circle fill="#203b38" cx="29" cy="34" r="3"/><circle fill="#203b38" cx="51" cy="34" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3.5" d="M28 47Q40 63 52 47"/><circle fill="#e97b59" cx="20.5" cy="44" r="4"/><circle fill="#e97b59" cx="59.5" cy="44" r="4"/>',
    hug: '<path fill="#ce4b35" d="M40 68C32 60 5 43 6 26Q9 1 30 13Q36 15 40 22C49 3 73 7 74 26Q74 42 40 68Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#faac8d" stroke-width="4" d="M16 28Q16 21 23 20"/>',
    sleep:
      '<path fill="#4667a2" d="M10 20Q39 15 70 20V63H10Z"/><path fill="#fff8dd" d="M10 16Q12 12 17 18Q40 24 63 18Q76 9 69 26Q63 39 69 55Q74 68 63 62Q43 55 17 62Q5 67 10 54Q17 36 10 24Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M22 37Q28 44 33 37M47 37Q52 44 58 37"/>',
    walk: '<path fill="#236557" d="M9 13H46L43 42Q52 47 61 47Q74 47 74 63L67 67H10L14 20Z"/><path fill="#ce4b35" d="M8 12H48V22H8Z"/><path fill="#203b38" d="M9 62H74Q74 70 62 70H9Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M36 42L44 35M44 48L50 41"/>',
    run: '<circle fill="#203b38" cx="50" cy="11" r="8"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="8" d="M44 24L34 44L16 36M34 44L48 52L43 71M44 24L28 20L16 25M44 24L54 36L68 27"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="13" d="M43 25L34 43"/>',
    jump: '<circle fill="#203b38" cx="50" cy="11" r="8"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="8" d="M44 24L34 44L16 36M34 44L48 52L43 71M44 24L28 20L16 25M44 24L54 36L68 27"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="13" d="M43 25L34 43"/>',
    dance:
      '<path fill="#203b38" d="M26 15L64 7V55H59V23L31 29V62H26Z"/><ellipse fill="#ce4b35" cx="20" cy="62" rx="12" ry="8" transform="rotate(-18 20 62)"/><ellipse fill="#236557" cx="53" cy="54" rx="12" ry="8" transform="rotate(-20 53 54)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M10 28Q15 22 19 24M7 36L17 32"/>',
    climb:
      '<path fill="#86452f" d="M35 72L37 32H44L48 72Z"/><circle fill="#236557" cx="25" cy="39" r="17"/><circle fill="#307950" cx="53" cy="36" r="19"/><circle fill="#378755" cx="38" cy="22" r="18"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#f5ac31" stroke-width="2.6" d="M40 61V27M40 51L54 37M40 43L26 34"/>',
    bath: '<circle fill="#88c7de" cx="27" cy="23" r="9"/><circle fill="#88c7de" cx="44" cy="16" r="6"/><circle fill="#88c7de" cx="53" cy="30" r="9"/><path fill="#4667a2" d="M5 37H75L67 60Q40 69 13 60Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="5" d="M6 37H74M22 62L18 69M58 62L62 69"/>',
    breakfast:
      '<ellipse fill="#ce4b35" cx="29" cy="44" rx="20" ry="25" transform="rotate(-15 29 44)"/><ellipse fill="#ce4b35" cx="51" cy="44" rx="20" ry="25" transform="rotate(15 51 44)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 27Q41 16 34 9"/><path fill="#236557" d="M40 21Q45 0 64 8Q57 24 40 21Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M20 40Q20 33 25 31"/>',
    moon: '<path fill="#2c4867" d="M56 8A32 32 0 1 0 71 55A30 30 0 0 1 56 8"/><g transform="translate(55 33) scale(1)"><path fill="#f5ac31" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><g transform="translate(70 14) scale(0.55)"><path fill="#fff8dd" d="M0-10 3-3 10-2 5 3 6 10 0 6-7 10-5 3-10-2-3-3Z"/></g><circle fill="#fff8dd" cx="39" cy="15" r="2"/>',
    music:
      '<path fill="#203b38" d="M26 15L64 7V55H59V23L31 29V62H26Z"/><ellipse fill="#ce4b35" cx="20" cy="62" rx="12" ry="8" transform="rotate(-18 20 62)"/><ellipse fill="#236557" cx="53" cy="54" rx="12" ry="8" transform="rotate(-20 53 54)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M10 28Q15 22 19 24M7 36L17 32"/>',
    letter:
      '<text x="40" y="55" text-anchor="middle" fill="#203b38" font-family="Lora,Georgia,serif" font-size="42" font-weight="bold">Aa</text>',
    alphabet:
      '<text x="40" y="55" text-anchor="middle" fill="#203b38" font-family="Lora,Georgia,serif" font-size="42" font-weight="bold">Aa</text>',
    number:
      '<text x="40" y="55" text-anchor="middle" fill="#203b38" font-family="Lora,Georgia,serif" font-size="34" font-weight="bold">123</text>',
    counting:
      '<text x="40" y="55" text-anchor="middle" fill="#203b38" font-family="Lora,Georgia,serif" font-size="34" font-weight="bold">123</text>',
    shape:
      '<path fill="#ce4b35" d="M7 60L28 20L49 60Z"/><circle fill="#4667a2" cx="54" cy="27" r="16"/><path fill="#f5ac31" d="M41 39H70V68H41Z"/><path fill="#fff8dd" d="M48 46H63V61H48Z"/>',
    words:
      '<path fill="#203b38" d="M26 15L64 7V55H59V23L31 29V62H26Z"/><ellipse fill="#ce4b35" cx="20" cy="62" rx="12" ry="8" transform="rotate(-18 20 62)"/><ellipse fill="#236557" cx="53" cy="54" rx="12" ry="8" transform="rotate(-20 53 54)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M10 28Q15 22 19 24M7 36L17 32"/>',
    artist:
      '<ellipse fill="#d7965a" cx="40" cy="40" rx="34" ry="25" transform="rotate(-21 40 40)"/><circle fill="#fff8dd" cx="58" cy="39" r="7"/><circle fill="#4667a2" cx="22" cy="40" r="6"/><circle fill="#ce4b35" cx="36" cy="29" r="6"/><circle fill="#236557" cx="41" cy="51" r="6"/>',
    book: '<path fill="#f5ac31" d="M4 30Q24 26 40 36Q55 26 76 30L76 66Q55 62 40 71Q24 62 4 66Z"/><path fill="#fff8dd" d="M9 23Q25 20 40 31L40 66Q24 56 9 60Z"/><path fill="#f3dcb0" d="M71 23Q55 20 40 31V66Q56 56 71 60Z"/><path fill="#ce4b35" d="M55 24L55 45L59 40L63 42V23Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#bc9461" stroke-width="2" d="M16 33Q24 32 33 37M16 40Q24 39 33 44M16 47Q24 46 33 51"/>',
    painting:
      '<circle fill="#ce4b35" cx="25.5" cy="30" r="17"/><circle fill="#ce4b35" cx="54.5" cy="30" r="17"/><circle fill="#4667a2" cx="40" cy="52" r="17"/><circle fill="#f5ac31" cx="55" cy="30" r="17"/>',
    color:
      '<circle fill="#ce4b35" cx="25.5" cy="30" r="17"/><circle fill="#ce4b35" cx="54.5" cy="30" r="17"/><circle fill="#4667a2" cx="40" cy="52" r="17"/><circle fill="#f5ac31" cx="55" cy="30" r="17"/>',
    family:
      '<circle fill="#203b38" cx="28" cy="26" r="17"/><circle fill="#f4ad7b" cx="30" cy="29" r="13"/><path fill="#203b38" d="M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z"/><circle fill="#203b38" cx="25.5" cy="30" r="1.6"/><circle fill="#203b38" cx="36.5" cy="30" r="1.6"/><path fill="#236557" d="M6 67Q7 42 30 42Q53 42 54 67Z"/><path fill="#f5ac31" d="M36 67Q36 49 54 49Q71 49 73 67Z"/><circle fill="#a95337" cx="55" cy="36" r="13"/><circle fill="#ffcd9f" cx="54" cy="39" r="12"/><circle fill="#203b38" cx="49" cy="39" r="1.5"/><circle fill="#203b38" cx="59" cy="39" r="1.5"/><path fill="#a95337" d="M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="1.8" d="M51 44Q54 47 57 44"/>',
    together:
      '<circle fill="#203b38" cx="28" cy="26" r="17"/><circle fill="#f4ad7b" cx="30" cy="29" r="13"/><path fill="#203b38" d="M15 29Q15 10 33 12Q46 15 44 24Q34 24 28 19Q26 26 15 29Z"/><circle fill="#203b38" cx="25.5" cy="30" r="1.6"/><circle fill="#203b38" cx="36.5" cy="30" r="1.6"/><path fill="#236557" d="M6 67Q7 42 30 42Q53 42 54 67Z"/><path fill="#f5ac31" d="M36 67Q36 49 54 49Q71 49 73 67Z"/><circle fill="#a95337" cx="55" cy="36" r="13"/><circle fill="#ffcd9f" cx="54" cy="39" r="12"/><circle fill="#203b38" cx="49" cy="39" r="1.5"/><circle fill="#203b38" cx="59" cy="39" r="1.5"/><path fill="#a95337" d="M41 36Q47 34 53 30Q59 35 67 35Q61 15 47 26Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#ce4b35" stroke-width="1.8" d="M51 44Q54 47 57 44"/>',
    food: '<ellipse fill="#ce4b35" cx="29" cy="44" rx="20" ry="25" transform="rotate(-15 29 44)"/><ellipse fill="#ce4b35" cx="51" cy="44" rx="20" ry="25" transform="rotate(15 51 44)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 27Q41 16 34 9"/><path fill="#236557" d="M40 21Q45 0 64 8Q57 24 40 21Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M20 40Q20 33 25 31"/>',
    chair:
      '<path fill="#92502e" d="M12 9H24V40H64V50H12Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="6" d="M17 49V68M58 49V68"/>',
    fish: '<path fill="#4667a2" d="M25 39L4 23V57Z"/><ellipse fill="#236557" cx="44" cy="40" rx="30" ry="21" transform="rotate(0 44 40)"/><path fill="#f5ac31" d="M41 33Q37 12 19 19L27 33ZM44 48Q37 63 20 58L32 47Z"/><circle fill="#fff8dd" cx="60" cy="36" r="6"/><circle fill="#203b38" cx="61" cy="36" r="3"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M53 24Q41 42 53 55"/>',
    rabbit:
      '<ellipse fill="#fff8dd" cx="28" cy="26" rx="8" ry="23" transform="rotate(-13 28 26)"/><ellipse fill="#fff8dd" cx="52" cy="26" rx="8" ry="23" transform="rotate(13 52 26)"/><ellipse fill="#e47c86" cx="28" cy="26" rx="3.5" ry="16" transform="rotate(-13 28 26)"/><ellipse fill="#e47c86" cx="52" cy="26" rx="3.5" ry="16" transform="rotate(13 52 26)"/><ellipse fill="#fff8dd" cx="40" cy="51" rx="26" ry="21" transform="rotate(0 40 51)"/><circle fill="#203b38" cx="29.5" cy="48" r="2.7"/><circle fill="#203b38" cx="50.5" cy="48" r="2.7"/><ellipse fill="#203b38" cx="40" cy="57" rx="3.5" ry="2.4" transform="rotate(0 40 57)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="1.9" d="M34 61Q38 64 40 58Q43 64 46 61"/>',
    dinosaur:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="6" d="M20 47V63M46 47V63"/><path fill="#236557" d="M4 46L17 30L22 35L30 23L39 30L49 10L60 27L70 28V46H46Q28 60 4 46Z"/><circle fill="#fff8dd" cx="54" cy="25" r="4"/><circle fill="#203b38" cx="54" cy="25" r="2"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M57 37H70"/>',
    owl: '<path fill="#203b38" d="M14 34L13 8L28 19H52L67 8L65 34C74 87 6 87 14 34Z"/><circle fill="#fff8dd" cx="29" cy="33" r="12"/><circle fill="#fff8dd" cx="51" cy="33" r="12"/><circle fill="#203b38" cx="29" cy="33" r="5"/><circle fill="#203b38" cx="51" cy="33" r="5"/><path fill="#f5ac31" d="M34 44H46L40 52Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2.4" d="M26 52L30 57L34 52M46 52L50 57L54 52"/>',
    tiger:
      '<circle fill="#203b38" cx="19" cy="23" r="11"/><circle fill="#203b38" cx="61" cy="23" r="11"/><circle fill="#fff8dd" cx="19" cy="23" r="7"/><circle fill="#fff8dd" cx="61" cy="23" r="7"/><ellipse fill="#df7224" cx="40" cy="42" rx="29" ry="28" transform="rotate(0 40 42)"/><path fill="#203b38" d="M34 14L40 33L46 14M17 24L30 32L23 19M63 24L50 32L57 19M11 36L22 41L11 44M69 36L58 41L69 44M13 48L24 51L16 57M67 48L56 51L64 57"/><circle fill="#203b38" cx="29.5" cy="40" r="3"/><circle fill="#203b38" cx="50.5" cy="40" r="3"/><circle fill="#fff8dd" cx="33" cy="54" r="9"/><circle fill="#fff8dd" cx="47" cy="54" r="9"/><path fill="#203b38" d="M32 47H48L40 54Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M34 56Q39 60 40 53Q41 60 46 56"/>',
    sheep:
      '<g transform="rotate(0 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(36 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(72 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(108 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(144 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(180 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(216 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(252 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(288 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><g transform="rotate(324 40 40)"><circle fill="#e1c99a" cx="40" cy="18" r="11"/></g><circle fill="#e1c99a" cx="40" cy="40" r="24"/><path fill="#92502e" d="M32 26Q21 3 5 12Q8 32 32 26"/><g transform="translate(80 0) scale(-1 1)"><path fill="#92502e" d="M32 26Q21 3 5 12Q8 32 32 26"/></g><ellipse fill="#92502e" cx="40" cy="43" rx="19" ry="23" transform="rotate(0 40 43)"/><circle fill="#fff8dd" cx="31.5" cy="38" r="3"/><circle fill="#fff8dd" cx="48.5" cy="38" r="3"/><path fill="#203b38" d="M35 50H45L40 56Z"/>',
    seal: '<ellipse fill="#647e90" cx="40" cy="42" rx="30" ry="28" transform="rotate(0 40 42)"/><circle fill="#203b38" cx="28" cy="36" r="3"/><circle fill="#203b38" cx="52" cy="36" r="3"/><circle fill="#e1c99a" cx="33" cy="52" r="10"/><circle fill="#e1c99a" cx="47" cy="52" r="10"/><ellipse fill="#203b38" cx="40" cy="45" rx="6" ry="4" transform="rotate(0 40 45)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M28 50L5 45M28 54L7 60"/><g transform="translate(80 0) scale(-1 1)"><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2" d="M28 50L5 45M28 54L7 60"/></g>',
    tail: '<path fill="#92502e" d="M15 67Q41 56 33 35C19 1 66 3 67 25Q68 39 54 40Q41 34 52 24Q42 22 47 39Q53 74 15 67Z"/>',
    bird: '<path fill="#203b38" d="M32 47 16 69H7L23 43"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="3" d="M42 56V67H47M51 53V65H56"/><ellipse fill="#4667a2" cx="40" cy="42" rx="26" ry="18" transform="rotate(-19 40 42)"/><circle fill="#4667a2" cx="54" cy="27" r="15"/><path fill="#f5ac31" d="M67 24L78 29L67 32Z"/><path fill="#fff8dd" d="M43 39Q47 25 23 23L7 23Q19 49 43 39Z"/><circle fill="#fff8dd" cx="58" cy="24" r="5"/><circle fill="#203b38" cx="59" cy="24" r="2.8"/>',
    dog: '<ellipse fill="#fff8dd" cx="40" cy="39" rx="26" ry="29" transform="rotate(0 40 39)"/><ellipse fill="#81482f" cx="14" cy="31" rx="9" ry="20" transform="rotate(21 14 31)"/><ellipse fill="#81482f" cx="66" cy="31" rx="9" ry="20" transform="rotate(-21 66 31)"/><ellipse fill="#d98746" cx="52" cy="32" rx="10" ry="12" transform="rotate(-20 52 32)"/><circle fill="#203b38" cx="29" cy="36" r="2.8"/><circle fill="#203b38" cx="51" cy="36" r="2.8"/><ellipse fill="#203b38" cx="40" cy="49" rx="6" ry="4" transform="rotate(0 40 49)"/><ellipse fill="#ce4b35" cx="40" cy="62" rx="5" ry="9" transform="rotate(0 40 62)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="2.5" d="M29 54Q35 62 40 52Q45 62 51 54"/>',
    cat: '<path fill="#203b38" d="M14 34L14 10L31 23Q39 21 49 23L66 10V34C86 83-6 83 14 34Z"/><circle fill="#fff8dd" cx="28.5" cy="41" r="4"/><circle fill="#fff8dd" cx="51.5" cy="41" r="4"/><ellipse fill="#e47c86" cx="40" cy="50" rx="4" ry="3" transform="rotate(0 40 50)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M30 55Q36 60 40 52Q44 60 50 55M5 46L21 48M4 56L20 53M60 48L75 46M61 53L76 56"/>',
    elephant:
      '<circle fill="#4667a2" cx="20" cy="34" r="18"/><circle fill="#4667a2" cx="60" cy="34" r="18"/><circle fill="#9dbbc6" cx="20" cy="34" r="12"/><circle fill="#9dbbc6" cx="60" cy="34" r="12"/><ellipse fill="#56799a" cx="40" cy="35" rx="20" ry="24" transform="rotate(0 40 35)"/><circle fill="#203b38" cx="29" cy="37" r="2.8"/><circle fill="#203b38" cx="51" cy="37" r="2.8"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#56799a" stroke-width="11" d="M40 48V60Q41 72 57 65L60 61"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M36 51L40 52M36 57L41 58"/>',
    shoes:
      '<path fill="#236557" d="M9 13H46L43 42Q52 47 61 47Q74 47 74 63L67 67H10L14 20Z"/><path fill="#ce4b35" d="M8 12H48V22H8Z"/><path fill="#203b38" d="M9 62H74Q74 70 62 70H9Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="3" d="M36 42L44 35M44 48L50 41"/>',
    home: '<path fill="#fff8dd" d="M16 34L40 13L64 34V67H16Z"/><path fill="#ce4b35" d="M4 37L40 6L76 37L66 40L40 18L14 40Z"/><path fill="#236557" d="M24 67V44H38V67ZM46 42H57V54H46Z"/>',
    bat: '<path fill="#203b38" d="M40 39L22 14Q2 19 3 45Q15 36 21 53Q33 49 40 64Z"/><g transform="translate(80 0) scale(-1 1)"><path fill="#203b38" d="M40 39L22 14Q2 19 3 45Q15 36 21 53Q33 49 40 64Z"/></g><g transform="translate(22 8) scale(0.45)"><path fill="#203b38" d="M14 34L14 10L31 23Q39 21 49 23L66 10V34C86 83-6 83 14 34Z"/><circle fill="#fff8dd" cx="28.5" cy="41" r="4"/><circle fill="#fff8dd" cx="51.5" cy="41" r="4"/><ellipse fill="#e47c86" cx="40" cy="50" rx="4" ry="3" transform="rotate(0 40 50)"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="2" d="M30 55Q36 60 40 52Q44 60 50 55M5 46L21 48M4 56L20 53M60 48L75 46M61 53L76 56"/></g>',
    grass:
      '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#236557" stroke-width="4" d="M39 67Q44 40 32 24"/><g transform="translate(39 47) rotate(-54)"><path fill="#236557" d="M0 0Q-18-16 0-37Q18-16 0 0Z"/></g><g transform="translate(41 57) rotate(52)"><path fill="#3d8550" d="M0 0Q-18-16 0-37Q18-16 0 0Z"/></g><g transform="translate(39 37) rotate(36)"><path fill="#236557" d="M0 0Q-18-16 0-37Q18-16 0 0Z"/></g><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#e8f1ac" stroke-width="1.8" d="M34 43L22 34M47 52L60 42"/><circle fill="#f5ac31" cx="18" cy="13" r="7"/>',
    kite: '<path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#203b38" stroke-width="4" d="M40 44Q58 52 37 62L54 73"/><path fill="#f5ac31" d="M40 5L64 25L40 55L17 25Z"/><path fill="#ce4b35" d="M40 5V55L17 25Z"/>',
    circle:
      '<circle fill="#fff8dd" cx="40" cy="40" r="31"/><path fill="#ce4b35" d="M10 39Q38 30 45 10Q19 4 10 39M12 52Q39 37 69 46Q71 67 43 71Z"/><path fill="#4667a2" d="M49 10Q29 25 45 46Q61 40 67 25Z"/>',
    candle:
      '<g transform="translate(25 0) scale(0.38)"><path fill="#ec7225" d="M41 3Q40 24 59 31L63 21C82 53 60 73 40 73C4 73 6 38 19 26L23 36Z"/><path fill="#f5ac31" d="M40 36Q66 65 40 70Q19 66 40 36Z"/></g><path fill="#ce4b35" d="M29 27H51V72H29Z"/><path stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#fff8dd" stroke-width="4" d="M32 44L49 36M32 60L49 52"/>',
  })
  const hints = {
    learning: 'bulb',
    activities: 'ball',
    outdoors: 'tree',
    outdoor: 'tree',
    visual: 'dots',
    transportation: 'car',
    counting: 'parts',
    number: 'parts',
    season: 'seed',
    calendar: 'clock',
    autumn: 'leaf',
    measurement: 'parts',
    measuring: 'parts',
    imagination: 'star',
    routine: 'clock',
    language: 'book',
    city: 'home',
    growth: 'seed',
    job: 'hand',
    experience: 'eye',
    character: 'castle',
    place: 'home',
    relationship: 'heart',
    community: 'people',
    tradition: 'candle',
    mammal: 'paw',
    animal: 'fox',
    traveler: 'car',
    habitat: 'tree',
    zoo: 'elephant',
    creature: 'dragon',
    landscape: 'tree',
    sibling: 'people',
    sister: 'people',
    keeper: 'people',
    person: 'people',
    fist: 'hand',
    insect: 'butterfly',
    life: 'seed',
    habit: 'clock',
    daily: 'clock',
    wordplay: 'alphabet',
    color: 'dots',
    fiddle: 'guitar',
    magnifier: 'eye',
    sight: 'eye',
    sense: 'eye',
    wedding: 'heart',
    emotion: 'face',
    menorah: 'candle',
    ring: 'heart',
    poem: 'book',
    layer: 'box',
    path: 'road',
    warning: 'bulb',
    thundercloud: 'sunRain',
    palette: 'dots',
    reading: 'book',
    animals: 'fox',
    vehicle: 'car',
    travel: 'car',
    flower: 'seed',
    nature: 'seed',
    plant: 'seed',
    music: 'notes',
    rhyme: 'notes',
    song: 'notes',
    duck: 'bird',
    night: 'moon',
    love: 'heart',
    kindness: 'heart',
    friendship: 'heart',
    pet: 'paw',
    food: 'apple',
    sea: 'fish',
    water: 'fish',
    ocean: 'fish',
    math: 'parts',
    shape: 'parts',
    body: 'hand',
    family: 'people',
    king: 'castle',
    kitten: 'cat',
    bunny: 'rabbit',
    walking: 'shoe',
    forest: 'tree',
    rain: 'sunRain',
    weather: 'sunRain',
    bed: 'pillow',
    sleep: 'pillow',
    house: 'home',
    feelings: 'face',
    movement: 'march',
    idea: 'bulb',
    play: 'ball',
    object: 'box',
    art: 'dots',
    rhythm: 'sound',
  }
  function blossom(label) {
    let n = 47
    for (const ch of label) n = (Math.imul(n, 31) + ch.codePointAt(0)) >>> 0
    const colors = [red, blue, green, ochre, ink],
      petals = (n % 5) + 4
    return (
      Array.from({ length: petals }, (_, i) =>
        turn(o(colors[(n + (i % 2)) % 5], 40, 22, 7 + (n % 5), 14), (360 * i) / petals),
      ).join('') +
      c(cream, 40, 40, 13) +
      c(colors[(n + 2) % 5], 40, 40, 8)
    )
  }
  return (label, mini = false) => {
    const keys = String(label)
      .toLowerCase()
      .split(/[^a-z]+/)
      .flatMap((x) => [x, x.replace(/s$/, '')])
    const drawKey = keys
      .map((x) => (Object.hasOwn(art, x) ? x : Object.hasOwn(hints, x) ? hints[x] : null))
      .find((k) => k && art[k])
    if (label === '@')
      return '<img class="' + (mini ? 'miniArt' : 'hexArt') + '" src="/angel/Heart.svg" alt="">'
    const draw = art[drawKey] || blossom(String(label))
    return (
      '<svg class="' +
      (mini ? 'miniArt' : 'hexArt') +
      '" viewBox="0 0 80 80" aria-hidden="true">' +
      draw +
      '</svg>'
    )
  }
})()
// Young Serif advances in em, used before the font finishes loading.
const advances = {
  ' ': 0.25,
  '&': 0.813,
  '(': 0.454,
  ')': 0.454,
  '-': 0.511,
  '.': 0.313,
  A: 0.786,
  B: 0.719,
  C: 0.749,
  D: 0.79,
  E: 0.755,
  F: 0.694,
  G: 0.772,
  H: 0.898,
  I: 0.407,
  J: 0.525,
  K: 0.798,
  L: 0.699,
  M: 1.036,
  N: 0.891,
  O: 0.822,
  P: 0.7,
  Q: 0.822,
  R: 0.798,
  S: 0.723,
  T: 0.788,
  U: 0.808,
  V: 0.784,
  W: 1.207,
  Y: 0.794,
  Z: 0.745,
  a: 0.619,
  b: 0.609,
  c: 0.514,
  d: 0.619,
  e: 0.515,
  f: 0.402,
  g: 0.522,
  h: 0.681,
  i: 0.347,
  j: 0.303,
  k: 0.631,
  l: 0.347,
  m: 1.036,
  n: 0.681,
  o: 0.574,
  p: 0.631,
  q: 0.625,
  r: 0.53,
  s: 0.542,
  t: 0.41,
  u: 0.659,
  v: 0.6,
  w: 0.932,
  x: 0.603,
  y: 0.578,
  z: 0.544,
  '’': 0.316,
}

// Fit to the lower slopes of the hexagon without omitting its picture.
// Discretionary breaks affect display only, never the button name or URL.
const syllables = {
  Onomatopoeia: 'Onomato-poeia',
  Accumulation: 'Accumu-lation',
  foreshadowing: 'fore-shadowing',
  Personification: 'Personifi-cation',
  Anthropomorphism: 'Anthropo-morphism',
  Hippopotamus: 'Hippo-potamus',
  Hummingbird: 'Humming-bird',
  Transformation: 'Transfor-mation',
  Metamorphosis: 'Meta-morphosis',
}
function tileLabel(title) {
  const width = (row) => Array.from(row).reduce((sum, ch) => sum + (advances[ch] || 0.6) - 0.025, 0)
  const raw = title
    .split(' ')
    .map((w) => syllables[w] || w)
    .join(' ')
  const cuts = Array.from(raw.matchAll(/[ -]/g), (m) => m.index + 1)
  let best
  function fit(lines) {
    const n = lines.length
    const limits = [[73], [80, 63], [79, 77, 58]][n - 1]
    const scale = Math.min([14.8, 13.4, 11.9][n - 1], ...lines.map((s, i) => limits[i] / width(s)))
    const score = scale - 0.48 * n - (lines.some((l) => l[0] === '&' || l.toLowerCase() === 'the') ? 1 : 0)
    if (!best || score > best.score)
      best = {
        label: lines.join('\n'),
        scale: +scale.toFixed(2),
        size: ['single', 'double', 'triple'][n - 1],
        score,
      }
  }
  fit([title])
  const clean = (a, b) => raw.slice(a, b).trim()
  for (const i of cuts) {
    fit([clean(0, i), clean(i)])
    for (const j of cuts) if (j > i) fit([clean(0, i), clean(i, j), clean(j)])
  }
  return best
}
