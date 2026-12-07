(function (global) {
  "use strict";

  const PALETTE = {
    ".": null,
    // Neutrals & Metals
    "K": "#130f1e", // Deep outline
    "W": "#f6f7ff", // Pure white
    "S": "#c7d2e8", // Silver / suit shade
    "G": "#7b879e", // Medium gray
    "D": "#454c61", // Dark gray (Schnauzer coat)
    // Blues / Cyans (Visor, Energy, Fairies, Comets)
    "C": "#4deeea", // Bright cyan
    "B": "#2292d6", // Space blue
    "N": "#173c73", // Navy
    // Golds / Yellows (Stars, Runes, Lion Mane, Trim)
    "Y": "#ffe259", // Bright star gold
    "O": "#f59c24", // Amber orange
    "T": "#b85d19", // Tawny / bronze
    // Reds / Magentas (Dragons, Fire, Fairies)
    "R": "#e83b4e", // Crimson
    "F": "#ff6b35", // Flame orange
    "P": "#ff70c6", // Fairy pink
    "M": "#9e38c7", // Mystic violet
    // Greens (Ancient Moss, Dragon Scales)
    "E": "#3be088", // Emerald glow
    "V": "#1d8c59", // Forest green
    "L": "#144d38", // Deep moss
    // Browns / Stone
    "U": "#8c5c3e", // Ancient wood/earth
    "Q": "#5c3c2e"  // Dark brown
  };

  function buildSprite(rows, scale = 1) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const color = PALETTE[ch];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
    }
    return canvas;
  }

  // Astronaut (14x18)
  const ASTRO_IDLE = [
    "....KKKKKK....",
    "...KWWWWWWK...",
    "..KWCCCCCCWK..",
    "..KWCWWWWCWK..",
    "..KWCCCCCCWK..",
    "...KWWWWWWK...",
    "..KKKYYYYKKK..",
    ".KSSKWWWWKSSK.",
    ".KSSKWWWWKSSK.",
    ".KDDKWYYWKDDK.",
    "..KKKWWWWKKK..",
    "....KWWWWK....",
    "....KSSKSSK...",
    "....KWWKWWK...",
    "....KBBKBBK...",
    "...KBBBKBBBK..",
    "...KKKK.KKKK..",
    ".............."
  ];

  const ASTRO_WALK1 = [
    "....KKKKKK....",
    "...KWWWWWWK...",
    "..KWCCCCCCWK..",
    "..KWCWWWWCWK..",
    "..KWCCCCCCWK..",
    "...KWWWWWWK...",
    "..KKKYYYYKKK..",
    ".KSSKWWWWKSSK.",
    ".KSSKWWWWKSSK.",
    ".KDDKWYYWKDDK.",
    "..KKKWWWWKKK..",
    "....KWWWWK....",
    "...KSSKKSSK...",
    "..KWWK..KWWK..",
    "..KBBK..KBBK..",
    ".KBBBK...KBBK.",
    ".KKKK....KKKK.",
    ".............."
  ];

  const ASTRO_WALK2 = [
    "....KKKKKK....",
    "...KWWWWWWK...",
    "..KWCCCCCCWK..",
    "..KWCWWWWCWK..",
    "..KWCCCCCCWK..",
    "...KWWWWWWK...",
    "..KKKYYYYKKK..",
    ".KSSKWWWWKSSK.",
    ".KSSKWWWWKSSK.",
    ".KDDKWYYWKDDK.",
    "..KKKWWWWKKK..",
    "....KWWWWK....",
    "....KSSKSSK...",
    "....KWWKWWK...",
    "...KBBKKBBK...",
    "...KKKKKBBBK..",
    "........KKKK..",
    ".............."
  ];

  const ASTRO_JUMP = [
    "....KKKKKK....",
    "...KWWWWWWK...",
    "..KWCCCCCCWK..",
    "..KWCWWWWCWK..",
    "..KWCCCCCCWK..",
    "...KWWWWWWK...",
    ".KKKYYYYYYKKK.",
    "KSSKWWWWWWKSSK",
    "KDDKWYYYYWKDDK",
    ".KKKWWWWWWKKK.",
    "....KWWWWK....",
    "...KSSKKSSK...",
    "..KBBK..KBBK..",
    "..KKKK..KKKK..",
    "..FF......FF..",
    "..Y........Y..",
    "..............",
    ".............."
  ];

  // Schnauzer Espacial (16x13) - Bigotes blancos, cejas características y casco espacial
  const DOG_IDLE = [
    ".....CCCCCC.....",
    "...CC......CC...",
    "..C..KK..KK..C..",
    ".C..KDDKKDDK..C.",
    ".C..KWWKKWWK..C.",
    ".C.KWDDDDDDWK.C.",
    "..C.KWWWWWWK.C..",
    "..KKKWWWWWWKCC..",
    ".KDDKDDDDDDK....",
    "KDKDDDDDDDDDK...",
    "...KDDK..KDDK...",
    "...KWWK..KWWK...",
    "...KKKK..KKKK..."
  ];

  const DOG_RUN1 = [
    ".....CCCCCC.....",
    "...CC......CC...",
    "..C..KK..KK..C..",
    ".C..KDDKKDDK..C.",
    ".C..KWWKKWWK..C.",
    ".C.KWDDDDDDWK.C.",
    "..C.KWWWWWWK.C..",
    "..KKKWWWWWWKCC..",
    "KDKDDDDDDDDDK...",
    "..KKDDDDDDDK....",
    "..KDDK....KDDK..",
    ".KWWK......KWWK.",
    ".KKKK......KKKK."
  ];

  const DOG_RUN2 = [
    ".....CCCCCC.....",
    "...CC......CC...",
    "..C..KK..KK..C..",
    ".C..KDDKKDDK..C.",
    ".C..KWWKKWWK..C.",
    ".C.KWDDDDDDWK.C.",
    "..C.KWWWWWWK.C..",
    "..KKKWWWWWWKCC..",
    ".KDDKDDDDDDK....",
    "KDKDDDDDDDDDK...",
    "....KDDKKDDK....",
    "....KWWKKWWK....",
    "....KKKKKKKK...."
  ];

  // Hada Mística (14x14)
  const FAIRY_1 = [
    ".CC........CC.",
    "CWWC..YY..CWWC",
    "CWCC.KYYK.CCWC",
    ".CC.KWWWWK.CC.",
    "....KPKKPK....",
    "..CCKPPPPKCC..",
    ".CWWKPPPPKWWC.",
    "..CC.KMMK.CC..",
    "....KMMMMK....",
    "...KMMKKMMK...",
    "....KK..KK....",
    ".....Y..Y.....",
    "..............",
    ".............."
  ];

  const FAIRY_2 = [
    "..............",
    "..CC..YY..CC..",
    ".CWWCKYYKCWWC.",
    ".CWWKWWWWKWWC.",
    "..CCKPKKPKCC..",
    "....KPPPPK....",
    "....KPPPPK....",
    ".....KMMK.....",
    "....KMMMMK....",
    "...KMMKKMMK...",
    "....KK..KK....",
    "....Y....Y....",
    "..............",
    ".............."
  ];

  // León Ancestral (18x15)
  const LION_1 = [
    "....KKKKKK........",
    "...KOOOOOOK.......",
    "..KOOYYYYOOK......",
    ".KOOWKKKKWOOK.....",
    ".KOOYYKKYYOOKKKKK.",
    ".KOOYYYYYYOOTTTTTK",
    "..KOOOOOOOOTTTTTTK",
    "...KKKKKKKTTTTTTTK",
    ".....KTTTTTKTTTTTK",
    "....KTTTTK..KTTTTK",
    "....KTTTK....KTTTK",
    "...KOOOK.....KOOOK",
    "...KKKKK.....KKKKK",
    "..................",
    ".................."
  ];

  const LION_2 = [
    "....KKKKKK........",
    "...KOOOOOOK.......",
    "..KOOYYYYOOK......",
    ".KOOWKKKKWOOK.....",
    ".KOOYYKKYYOOKKKKK.",
    ".KOOYYYYYYOOTTTTTK",
    "..KOOOOOOOOTTTTTTK",
    "...KKKKKKKTTTTTTTK",
    ".....KTTTTTKTTTTTK",
    ".....KTTTTKKTTTTK.",
    "......KTTTKKTTTK..",
    ".....KOOOK.KOOOK..",
    ".....KKKKK.KKKKK..",
    "..................",
    ".................."
  ];

  // Águila Astral (18x13)
  const EAGLE_1 = [
    "..KKKK......KKKK..",
    ".KCCCCK....KCCCCK.",
    "KTTCCCCK..KCCCCTTK",
    ".KTTTTTKYYKTTTTTK.",
    "..KTTTTKWWKTTTTK..",
    "...KTTTKKKKTTTK...",
    "....KTTTTTTTTK....",
    ".....KTTTTTTK.....",
    "......KYYKKYY.....",
    "......K..K........",
    "..................",
    "..................",
    ".................."
  ];

  const EAGLE_2 = [
    "..................",
    "......KKKKKK......",
    ".....KTTKKTTK.....",
    "....KTTKYYKTTK....",
    "...KTTTKWWKTTTK...",
    "..KTTTTKKKKTTTTK..",
    ".KCCCTTTTTTTTCCCK.",
    "KCCCK.KTTTTK.KCCCK",
    ".KKK...KYYK...KKK.",
    ".......K..K.......",
    "..................",
    "..................",
    ".................."
  ];

  // Dragón Ancestral (22x17)
  const DRAGON_1 = [
    "..........KKK....KKK..",
    ".........KRRRK..KRRRK.",
    "..YY.....KRRKKKKKRRRK.",
    ".KYYK...KRRRRRRRRRRRK.",
    ".KYYKKKKKRRWKKRKKWRRK.",
    "..KRRRRRRRRRRRRRRRRRK.",
    "..KRRRRKRRRRRRRRKKKK..",
    "...KKKK.KEEEEEEEK.....",
    ".......KEEEEEEEEEKK...",
    "......KEEEYYYYYEEEK...",
    "....KKEEEEYYYYYEEEEKK.",
    "..KRRKEEEEEEEEEEEERK..",
    ".KRRK..KEEEK..KEEEK...",
    ".......KRRK....KRRK...",
    ".......KKK......KKK...",
    "......................",
    "......................"
  ];

  const DRAGON_2 = [
    "......................",
    "......................",
    "..YY.................. ",
    ".KYYK.................",
    ".KYYKKKKKRRRRRRRRRRRK.",
    "..KRRRRRRWKKRKKWRRRRK.",
    "..KRRRRRRRRRRRRRRRRRK.",
    "...KKKK.KEEEEEEEKRRRKK",
    "......KKKEEEEEEEEEKRK.",
    "....KKRRKEEYYYYYEEEKK.",
    "...KRRK.KEEYYYYYEEEK..",
    "..KKK...KEEEEEEEEEK...",
    "........KEEEK..KEEEK..",
    "........KRRK....KRRK..",
    "........KKK......KKK..",
    "......................",
    "......................"
  ].map(r => r.slice(0, 22));

  // Estrella (12x12)
  const STAR_1 = [
    ".....KK.....",
    "....KYYK....",
    "....KYYK....",
    ".KKKKWWKKKK.",
    "KYYYYWWYYYYK",
    ".KYYWWWWYYK.",
    "..KYYYYYYK..",
    "..KYYKKYYK..",
    ".KYYK..KYYK.",
    ".KKK....KKK.",
    "............",
    "............"
  ];

  const STAR_2 = [
    ".....KK.....",
    "....KWWK....",
    "....KYYK....",
    ".KKKKYYKKKK.",
    "KYYYYWWYYYYK",
    ".KYYWWWWYYK.",
    "..KYYWWYYK..",
    "..KYYKKYYK..",
    ".KYYK..KYYK.",
    ".KKK....KKK.",
    "............",
    "............"
  ];

  // Meteoro (14x14)
  const METEOR = [
    "....KKKKKK....",
    "..KKDDDDDDKK..",
    ".KDDFFDDFFDDK.",
    "KDDFFFFDDFFDDK",
    "KDDFYYFFDDDDDK",
    "KDDDDFFDDDDFFK",
    "KDDFFDDDDFFDDK",
    "KDDDDDDDDDDDDK",
    ".KDDFFDDFFDDK.",
    ".KDDDDDDDDDDK.",
    "..KKDDDDDDKK..",
    "....KKKKKK....",
    "..............",
    ".............."
  ];

  // Cometa (14x14)
  const COMET = [
    "....CCCCCC....",
    "..CCWWWWWWCC..",
    ".CWWCCCCCCWWC.",
    "CWCCWWWWWWCCWC",
    "CWCWWMMMMWWCWC",
    "CWCWMMMMMMWCWC",
    "CWCWWMMMMWWCWC",
    "CWCCWWWWWWCCWC",
    ".CWWCCCCCCWWC.",
    "..CCWWWWWWCC..",
    "....CCCCCC....",
    "..............",
    "..............",
    ".............."
  ];

  // Rune "?" Block (16x16)
  const RUNE_BLOCK = [
    "KKKKKKKKKKKKKKKK",
    "KYYYYYYYYYYYYYYK",
    "KYOOOOOYYOOOOOYK",
    "KYOOKKKYYKKKOOYK",
    "KYOKKYYYYYYKKOYK",
    "KYOKYYKKKKYYKOYK",
    "KYOKYYK..KYYKOYK",
    "KYOOOO...KYYKOYK",
    "KYOOOO..KYYKOOYK",
    "KYOOOO.KYYKOOOYK",
    "KYOOOO.KKKKOOOYK",
    "KYOOOO.KYYKOOOYK",
    "KYOOOO.KKKKOOOYK",
    "KYOOOOOOOOOOOOYK",
    "KTTTTTTTTTTTTTTK",
    "KKKKKKKKKKKKKKKK"
  ];

  const RUNE_USED = [
    "KKKKKKKKKKKKKKKK",
    "KDDDDDDDDDDDDDDK",
    "KDGGGGGGGGGGGGDK",
    "KDGKKKKKKKKKKGDK",
    "KDGKDDDDDDDDKGDK",
    "KDGKDDDDDDDDKGDK",
    "KDGKDDCCCCDDKGDK",
    "KDGKDDCCCCDDKGDK",
    "KDGKDDDDDDDDKGDK",
    "KDGKDDDDDDDDKGDK",
    "KDGKKKKKKKKKKGDK",
    "KDGGGGGGGGGGGGDK",
    "KDGGGGGGGGGGGGDK",
    "KDDDDDDDDDDDDDDK",
    "KKKKKKKKKKKKKKKK",
    "KKKKKKKKKKKKKKKK"
  ];

  const Sprites = {};

  function initSprites() {
    if (Sprites._ready) return;
    Sprites.astroIdle = buildSprite(ASTRO_IDLE, 2);
    Sprites.astroWalk1 = buildSprite(ASTRO_WALK1, 2);
    Sprites.astroWalk2 = buildSprite(ASTRO_WALK2, 2);
    Sprites.astroJump = buildSprite(ASTRO_JUMP, 2);

    Sprites.dogIdle = buildSprite(DOG_IDLE, 2);
    Sprites.dogRun1 = buildSprite(DOG_RUN1, 2);
    Sprites.dogRun2 = buildSprite(DOG_RUN2, 2);

    Sprites.fairy1 = buildSprite(FAIRY_1, 2);
    Sprites.fairy2 = buildSprite(FAIRY_2, 2);

    Sprites.lion1 = buildSprite(LION_1, 2);
    Sprites.lion2 = buildSprite(LION_2, 2);

    Sprites.eagle1 = buildSprite(EAGLE_1, 2);
    Sprites.eagle2 = buildSprite(EAGLE_2, 2);

    Sprites.dragon1 = buildSprite(DRAGON_1, 2);
    Sprites.dragon2 = buildSprite(DRAGON_2, 2);

    Sprites.star1 = buildSprite(STAR_1, 2);
    Sprites.star2 = buildSprite(STAR_2, 2);

    Sprites.meteor = buildSprite(METEOR, 2);
    Sprites.comet = buildSprite(COMET, 2);

    Sprites.runeBlock = buildSprite(RUNE_BLOCK, 2);
    Sprites.runeUsed = buildSprite(RUNE_USED, 2);
    Sprites._ready = true;
  }

  function drawFlipped(ctx, img, x, y, flipX = false, scale = 1) {
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.save();
    if (flipX) {
      ctx.translate(Math.round(x + w), Math.round(y));
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, Math.round(x), Math.round(y), w, h);
    }
    ctx.restore();
  }

  global.AstroSprites = {
    init: initSprites,
    sprites: Sprites,
    drawFlipped
  };
})(window);
