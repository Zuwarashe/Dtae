/**
 * ============================================================
 *  MYSTERY DATE — Central Configuration
 * ============================================================
 *  Every piece of content lives here: the final reveal, meals,
 *  quiz questions, candy settings, barn items, achievements.
 *  Edit this ONE file to customise the whole experience.
 * ============================================================
 */

export const CONFIG = {

  /* ---------------------------------------------------------
   * THE BIG REVEAL — customise your surprise here
   * ------------------------------------------------------- */
  reveal: {
    restaurant: 'HAPPY FOLKS',
    restaurantEmoji: '📍',
    logoImage: 'images/happy-folks-logo.png',
    dateLine: 'Thursday, 9 July 2026',
    dateText: 'Thursday, 9 July 2026',
    timeText: '⏰ Time coming soon…',
    dateNumbers: { month: 7, day: 9, year: 26 },
    finalMessage: "Schivon — can't wait to see you.",
    playerName: 'Schivon',
  },

  /* ---------------------------------------------------------
   * GAME 1 — CANDY MATCH
   * Each meal is secretly mapped to one candy colour.
   * The first colour collected to `collectTarget` wins its meal.
   * ------------------------------------------------------- */
  candy: {
    boardSize: 8,
    collectTarget: 22,   // candies of ONE colour needed to win
    types: [
      { id: 'sushi',   emoji: '🍣', color: '#FF6B9D', meal: { name: 'Sushi', emoji: '🍣' } },
      { id: 'pizza',   emoji: '🍕', color: '#FF8C42', meal: { name: 'Pizza', emoji: '🍕' } },
      { id: 'burger',  emoji: '🍔', color: '#E8B84B', meal: { name: 'Burgers', emoji: '🍔' } },
      { id: 'combo',   emoji: '🍱', color: '#7C6CF0', meal: { name: 'Combos', emoji: '🍱' } },
      { id: 'chicken', emoji: '🍗', color: '#FFD166', meal: { name: 'Chicken', emoji: '🍗' } },
      { id: 'salad',   emoji: '🥗', color: '#54D98C', meal: { name: 'Pasta & Salads', emoji: '🥗' } },
    ],
    comboWords: ['Sweet!', 'Tasty!', 'Delicious!', 'Divine!', 'LEGENDARY!'],
  },

  /* ---------------------------------------------------------
   * GAME 2 — SUDOKU
   * ------------------------------------------------------- */
  sudoku: {
    givens: 42,
    maxHints: 3,
    clueDigits: [9, 7, 2, 6],
  /* Colored date blocks — each clue digit lights its block when placed correctly */
    dateBlocks: [
      { digit: 9, part: 'day',   color: '#F59E0B', label: 'Day' },
      { digit: 7, part: 'month', color: '#EC4899', label: 'Month' },
      { digit: 2, part: 'year',  color: '#38BDF8', label: 'Year', suffix: true },
      { digit: 6, part: 'year',  color: '#A78BFA', label: 'Year', suffix: true },
    ],
    clueColors: { 9: '#F59E0B', 7: '#EC4899', 2: '#38BDF8', 6: '#A78BFA' },
  },

  /* ---------------------------------------------------------
   * GAME 4a — HANGMAN (optional finale)
   * ------------------------------------------------------- */
  hangman: {
    word: 'FOLKS',
    displayWord: 'HAPPY FOLKS',
    maxWrong: 6,
    hints: [
      null,
      null,
      '💡 It\'s part of the restaurant name',
      '💡 Five letters — starts with F',
      '💡 You\'re literally going there for dinner!',
      '💡 F _ _ _ _',
    ],
  },

  /* ---------------------------------------------------------
   * GAME 3 — BEYONCÉ CHALLENGE
   * Correct answers earn the letters of the secret word.
   * ------------------------------------------------------- */
  quiz: {
    secretWord: 'HAPPY FOLKS',
    questions: [
      {
        q: 'Beyoncé\'s debut solo single featured Jay-Z and had everyone "looking so crazy right now". What was it?',
        options: ['Baby Boy', 'Crazy in Love', 'Naughty Girl', 'Me, Myself and I'],
        answer: 1,
        fact: '"Crazy in Love" (2003) opened her debut album Dangerously in Love and won 2 Grammys.',
        clip: 'audio/clips/crazy-in-love.mp3',
        clipStart: 45,
        clipDuration: 16,
        clipLabel: '🎵 Crazy in Love',
      },
      {
        q: 'Decode the emoji: 💃💃💃 💍🙌 — which anthem is this?',
        options: ['Irreplaceable', 'Diva', 'Single Ladies (Put a Ring on It)', 'Get Me Bodied'],
        answer: 2,
        fact: 'The "Single Ladies" one-take dance video became one of the most imitated videos ever.',
        clip: 'audio/clips/single-ladies.mp3',
        clipStart: 30,
        clipDuration: 14,
        clipLabel: '🎵 Single Ladies',
      },
      {
        q: '"Remember those walls I built? Well baby, they\'re tumbling down..." — which album is "Halo" from?',
        options: ['4', 'I Am... Sasha Fierce', 'B\'Day', 'Lemonade'],
        answer: 1,
        fact: '"Halo" (2008) is one of her biggest ballads — I Am... Sasha Fierce was a double album with two personalities.',
        clip: 'audio/clips/halo.mp3',
        clipStart: 55,
        clipDuration: 16,
        clipLabel: '🎵 Halo',
      },
      {
        q: 'Beyoncé served up a whole visual album with cameos, poetry and a baseball bat named "Hot Sauce". Which one?',
        options: ['Lemonade', 'Renaissance', 'Beyoncé', 'B\'Day'],
        answer: 0,
        fact: 'Lemonade (2016) premiered as a film on HBO. "Formation" was its lead single.',
        clip: 'audio/clips/formation.mp3',
        clipStart: 40,
        clipDuration: 14,
        clipLabel: '🎵 Formation',
      },
      {
        q: 'Before going solo, Beyoncé led which iconic group?',
        options: ['TLC', 'En Vogue', 'Destiny\'s Child', '3LW'],
        answer: 2,
        fact: 'Destiny\'s Child sold over 60 million records — "Say My Name", "Survivor", "Bootylicious"... icons.',
        clip: 'audio/clips/say-my-name.mp3',
        clipStart: 35,
        clipDuration: 14,
        clipLabel: '🎵 Say My Name',
      },
      {
        q: 'What is the name of Beyoncé\'s fearless on-stage alter ego?',
        options: ['Queen Bey', 'Sasha Fierce', 'Yoncé', 'Mrs. Carter'],
        answer: 1,
        fact: 'She created Sasha Fierce to unleash her wild stage persona — then retired her in 2010, saying they had merged.',
        clip: 'audio/clips/sweet-dreams.mp3',
        clipStart: 42,
        clipDuration: 12,
        clipLabel: '🎵 Sweet Dreams',
      },
      {
        q: '"Who run the world?" Finish the lyric — and name the answer.',
        options: ['Money', 'Girls', 'Love', 'Us'],
        answer: 1,
        fact: '"Run the World (Girls)" is from the album 4 (2011), named after her favourite number.',
        clip: 'audio/clips/run-the-world.mp3',
        clipStart: 48,
        clipDuration: 14,
        clipLabel: '🎵 Run the World (Girls)',
      },
      {
        q: 'In December 2013 Beyoncé broke the internet by doing WHAT?',
        options: [
          'Performing at the Super Bowl',
          'Dropping a surprise album with zero promotion',
          'Announcing a world tour on TikTok',
          'Duetting with Adele',
        ],
        answer: 1,
        fact: 'The self-titled visual album BEYONCÉ appeared overnight with 17 videos. The surprise-drop era began.',
        clip: 'audio/clips/xo.mp3',
        clipStart: 38,
        clipDuration: 14,
        clipLabel: '🎵 XO',
      },
      {
        q: 'Which city does Queen Bey proudly call her hometown?',
        options: ['Atlanta', 'New Orleans', 'Houston', 'Dallas'],
        answer: 2,
        fact: 'Houston, Texas — "H-Town vicious". She shouts it out across her whole catalogue.',
        clip: 'audio/clips/no-angel.mp3',
        clipStart: 50,
        clipDuration: 12,
        clipLabel: '🎵 No Angel',
      },
      {
        q: 'Renaissance (2022) opened a new era. Which track was its house-music lead single?',
        options: ['CUFF IT', 'ALIEN SUPERSTAR', 'BREAK MY SOUL', 'VIRGO\'S GROOVE'],
        answer: 2,
        fact: '"BREAK MY SOUL" hit #1 and sampled Robin S\'s "Show Me Love". Release a wiggle... you earned it.',
        clip: 'audio/clips/break-my-soul.mp3',
        clipStart: 44,
        clipDuration: 14,
        clipLabel: '🎵 BREAK MY SOUL',
      },
      {
        q: 'With Cowboy Carter (2024), Beyoncé became the first Black woman in history to...',
        options: [
          'Win an Oscar for music',
          'Top the Billboard Hot Country Songs chart',
          'Headline Glastonbury',
          'Sell out a stadium tour',
        ],
        answer: 1,
        fact: '"TEXAS HOLD \'EM" made chart history — and Cowboy Carter later won Album of the Year at the Grammys.',
        clip: 'audio/clips/texas-hold-em.mp3',
        clipStart: 36,
        clipDuration: 14,
        clipLabel: '🎵 TEXAS HOLD \'EM',
      },
      {
        q: 'Final one: Beyoncé holds the all-time record for the most WHAT won by any artist, ever?',
        options: ['Oscars', 'VMAs', 'Grammy Awards', 'Emmys'],
        answer: 2,
        fact: 'The most Grammy Awards of any artist in history. Bow down. 👑',
        clip: 'audio/clips/love-on-top.mp3',
        clipStart: 52,
        clipDuration: 16,
        clipLabel: '🎵 Love on Top',
      },
    ],
  },

  /* ---------------------------------------------------------
   * GAME 4 — HORSE BARN MAKEOVER
   * Each category offers options; decorating all categories wins.
   * ------------------------------------------------------- */
  barn: {
    horseName: 'Biscuit',
    categories: [
      {
        id: 'walls', name: 'Walls', icon: '🎨',
        options: [
          { id: 'rose',   name: 'Rose Pink',   value: 'linear-gradient(180deg,#FFD9E3,#FFC0D2)' },
          { id: 'sky',    name: 'Sky Blue',    value: 'linear-gradient(180deg,#CDEBFF,#AEDCFF)' },
          { id: 'mint',   name: 'Fresh Mint',  value: 'linear-gradient(180deg,#D6F7E4,#B7EFD0)' },
          { id: 'butter', name: 'Buttercream', value: 'linear-gradient(180deg,#FFF3D1,#FFE9AE)' },
        ],
      },
      {
        id: 'floor', name: 'Floor', icon: '🪵',
        options: [
          { id: 'oak',    name: 'Warm Oak',     value: 'repeating-linear-gradient(90deg,#D8A05E 0 46px,#C8904E 46px 50px)' },
          { id: 'white',  name: 'White Wash',   value: 'repeating-linear-gradient(90deg,#F2E9DF 0 46px,#E4D8CA 46px 50px)' },
          { id: 'cherry', name: 'Cherry Wood',  value: 'repeating-linear-gradient(90deg,#B96A4B 0 46px,#A85A3C 46px 50px)' },
        ],
      },
      {
        id: 'furniture', name: 'Furniture', icon: '🛋️',
        options: [
          { id: 'sofa',   name: 'Cosy Sofa',    emoji: '🛋️' },
          { id: 'chair',  name: 'Rocking Chair', emoji: '🪑' },
          { id: 'bed',    name: 'Hay Bed',      emoji: '🛏️' },
        ],
      },
      {
        id: 'rug', name: 'Rug', icon: '🧶',
        options: [
          { id: 'round',  name: 'Rosy Round',   emoji: '🔴', style: 'radial-gradient(ellipse,#FF8FAF 60%,#FF6E96 61%)' },
          { id: 'violet', name: 'Violet Dream', emoji: '🟣', style: 'radial-gradient(ellipse,#C4B5FD 60%,#A78BFA 61%)' },
          { id: 'sunny',  name: 'Sunny Day',    emoji: '🟡', style: 'radial-gradient(ellipse,#FDE68A 60%,#FBBF24 61%)' },
        ],
      },
      {
        id: 'plants', name: 'Plants', icon: '🪴',
        options: [
          { id: 'pot',    name: 'Potted Plant', emoji: '🪴' },
          { id: 'flower', name: 'Blossom',      emoji: '🌸' },
          { id: 'cactus', name: 'Tiny Cactus',  emoji: '🌵' },
          { id: 'sun',    name: 'Sunflower',    emoji: '🌻' },
        ],
      },
      {
        id: 'painting', name: 'Painting', icon: '🖼️',
        options: [
          { id: 'sunset', name: 'Sunset Art',   emoji: '🌅' },
          { id: 'horse',  name: 'Horse Portrait', emoji: '🐴' },
          { id: 'heart',  name: 'Love Art',     emoji: '💖' },
        ],
      },
      {
        id: 'decor', name: 'Decorations', icon: '🎀',
        options: [
          { id: 'ribbon', name: 'Ribbons',      emoji: '🎀' },
          { id: 'balloon', name: 'Balloons',    emoji: '🎈' },
          { id: 'trophy', name: 'Trophy Shelf', emoji: '🏆' },
        ],
      },
      {
        id: 'lights', name: 'Lights', icon: '💡',
        options: [
          { id: 'fairy',  name: 'Fairy Lights', emoji: '✨' },
          { id: 'lantern', name: 'Lanterns',    emoji: '🏮' },
          { id: 'chandelier', name: 'Chandelier', emoji: '💎' },
        ],
      },
    ],
    horseMoods: [ // message shown as decorating progresses (index = items placed)
      'Hmm... it\'s a bit empty in here 🥺',
      'Ooh! That\'s a lovely start! 🐴',
      'It\'s really coming together!',
      'Neigh-mazing taste! 😍',
      'I LOVE what you\'ve done!',
      'This is the barn of my dreams!',
      'Wow wow wow!! 🤩',
      'Almost perfect... one more touch!',
      'IT\'S PERFECT! Time to hang my sign! 🎉',
    ],
  },

  /* ---------------------------------------------------------
   * STORY BRIDGES — romantic transitions between games
   * ------------------------------------------------------- */
  bridges: {
    candy: {
      kicker: 'Clue #1 unlocked',
      subtext: 'Your mystery meal is waiting…',
      nextLabel: 'Find the secret date →',
    },
    sudoku: {
      kicker: 'Clue #2 unlocked',
      subtext: 'Mark your calendar — the date is set.',
      nextLabel: 'Discover the restaurant →',
    },
    quiz: {
      kicker: 'Clue #3 unlocked',
      subtext: 'You know your Beyoncé — now you know where we\'re going.',
      nextLabel: 'Play the grand finale →',
    },
    finale: {
      kicker: 'You did it!',
      subtext: 'Every clue is yours — the full surprise awaits.',
      nextLabel: 'See it all again 💝',
    },
    barn: {
      kicker: 'Final clue complete',
      subtext: 'Biscuit hung the sign. Every mystery is solved.',
      nextLabel: 'See the grand reveal ✨',
    },
    hangman: {
      kicker: 'Final clue complete',
      subtext: 'You spelled it out — the sign is revealed!',
      nextLabel: 'See the grand reveal ✨',
    },
  },

  /* ---------------------------------------------------------
   * GAMES LIST — order = unlock order
   * ------------------------------------------------------- */
  games: [
    { id: 'candy',  title: 'Candy Match',       emoji: '🍬', tagline: 'Match candies to reveal the meal', clue: 'The Mystery Meal' },
    { id: 'sudoku', title: 'Number Garden',     emoji: '🔢', tagline: 'Solve the grid to uncover the date', clue: 'The Secret Date' },
    { id: 'quiz',   title: 'Beyoncé Challenge', emoji: '👑', tagline: 'Prove your Bey knowledge',           clue: 'The Restaurant' },
    { id: 'finale', title: 'Grand Finale',      emoji: '💝', tagline: 'Rub away the hearts & reveal the sign', clue: 'The Final Sign' },
  ],

  /* ---------------------------------------------------------
   * ACHIEVEMENTS
   * ------------------------------------------------------- */
  achievements: [
    { id: 'first-steps',   name: 'The Adventure Begins', emoji: '🗺️', desc: 'Started solving the mystery' },
    { id: 'sweet-tooth',   name: 'Sweet Tooth',          emoji: '🍬', desc: 'Completed Candy Match' },
    { id: 'combo-master',  name: 'Combo Master',         emoji: '⚡', desc: 'Hit a 4x cascade combo' },
    { id: 'puzzle-brain',  name: 'Puzzle Brain',         emoji: '🧠', desc: 'Completed the Sudoku' },
    { id: 'flawless-mind', name: 'Flawless Mind',        emoji: '💎', desc: 'Solved Sudoku with no mistakes' },
    { id: 'queen-bey',     name: 'Certified Beyhive',    emoji: '👑', desc: 'Completed the Beyoncé Challenge' },
    { id: 'perfect-diva',  name: 'Perfect Diva',         emoji: '🐝', desc: 'Answered every quiz question right first try' },
    { id: 'grand-finale',  name: 'Mystery Solved',       emoji: '💝', desc: 'Revealed the final sign' },
    { id: 'true-love',     name: 'True Love',            emoji: '💘', desc: 'Saw the full date surprise' },
    { id: 'secret-heart',  name: 'Secret Admirer',       emoji: '💌', desc: 'Found a hidden easter egg' },
    { id: 'night-owl',     name: 'Night Owl',            emoji: '🌙', desc: 'Tried dark mode' },
  ],

  /* ---------------------------------------------------------
   * AUDIO — drop real files into /audio to replace synth sounds.
   * If a file exists it is used; otherwise a built-in synthesized
   * sound plays. Music: add audio/music.mp3 to replace the
   * generated ambient loop.
   * ------------------------------------------------------- */
  audio: {
    musicVolume: 0.32,
    clipVolume: 0.55,
    sfxVolume: 0.5,
    /* Background music — pick one from the bar at the top */
    musicTracks: [
      {
        id: 'halo',
        label: 'Halo',
        emoji: '💫',
        file: 'audio/clips/halo.mp3',
        start: 0,
      },
      {
        id: 'love',
        label: 'Love on Top',
        emoji: '💗',
        file: 'audio/clips/love-on-top.mp3',
        start: 0,
      },
      {
        id: 'crazy',
        label: 'Crazy in Love',
        emoji: '✨',
        file: 'audio/clips/crazy-in-love.mp3',
        start: 0,
      },
    ],
    sfxFiles: {},
  },

  /* Storage key — bump the version to force a fresh save */
  storageKey: 'mystery-date-save-v3',

  /* ---------------------------------------------------------
   * PREVIEW / DEV — flip these off before sharing the gift
   * unlockAllGames: play any game from the menu without progressing
   * showSkipButtons: "Skip ⏭" in each game jumps to its reveal
   * ------------------------------------------------------- */
  features: {
    unlockAllGames: false,
    showSkipButtons: false,
  },
};
