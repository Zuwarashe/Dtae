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
    dateText: 'Thursday, 9 July 2026',
    dateNumbers: { month: 7, day: 9, year: 26 }, // shown as 9 / 7 / 26
    finalMessage: "I can't wait to share this surprise with you ❤️",
    playerName: '', // optional — e.g. 'Tatenda' → used in greetings when set
  },

  /* ---------------------------------------------------------
   * GAME 1 — CANDY MATCH
   * Each meal is secretly mapped to one candy colour.
   * The first colour collected to `collectTarget` wins its meal.
   * ------------------------------------------------------- */
  candy: {
    boardSize: 8,
    collectTarget: 35,   // candies of ONE colour needed to win
    types: [
      { id: 'berry',  emoji: '🍓', color: '#FF5C7A', meal: { name: 'Sizzling Steak & Fries', emoji: '🥩' } },
      { id: 'lemon',  emoji: '🍋', color: '#FFC24B', meal: { name: 'Crispy Fried Chicken Feast', emoji: '🍗' } },
      { id: 'apple',  emoji: '🍏', color: '#54D98C', meal: { name: 'Fresh Garden Pasta', emoji: '🍝' } },
      { id: 'grape',  emoji: '🍇', color: '#A78BFA', meal: { name: 'Gourmet Burger Stack', emoji: '🍔' } },
      { id: 'peach',  emoji: '🍑', color: '#FF9A62', meal: { name: 'Creamy Butter Chicken & Naan', emoji: '🍛' } },
    ],
    comboWords: ['Sweet!', 'Tasty!', 'Delicious!', 'Divine!', 'LEGENDARY!'],
  },

  /* ---------------------------------------------------------
   * GAME 2 — SUDOKU
   * ------------------------------------------------------- */
  sudoku: {
    givens: 42,          // clues kept on the board (higher = easier)
    maxHints: 3,
    clueDigits: [9, 7, 2, 6], // hidden cells that reveal the date 9/7/26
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
        video: 'https://www.youtube.com/watch?v=ViwtNLUqkMY',
        videoLabel: 'Watch "Crazy in Love"',
      },
      {
        q: 'Decode the emoji: 💃💃💃 💍🙌 — which anthem is this?',
        options: ['Irreplaceable', 'Diva', 'Single Ladies (Put a Ring on It)', 'Get Me Bodied'],
        answer: 2,
        fact: 'The "Single Ladies" one-take dance video became one of the most imitated videos ever.',
        video: 'https://www.youtube.com/watch?v=4m1EFMoRFvY',
        videoLabel: 'Watch "Single Ladies"',
      },
      {
        q: '"Remember those walls I built? Well baby, they\'re tumbling down..." — which album is "Halo" from?',
        options: ['4', 'I Am... Sasha Fierce', 'B\'Day', 'Lemonade'],
        answer: 1,
        fact: '"Halo" (2008) is one of her biggest ballads — I Am... Sasha Fierce was a double album with two personalities.',
        video: 'https://www.youtube.com/watch?v=bnVUHWCynig',
        videoLabel: 'Watch "Halo"',
      },
      {
        q: 'Beyoncé served up a whole visual album with cameos, poetry and a baseball bat named "Hot Sauce". Which one?',
        options: ['Lemonade', 'Renaissance', 'Beyoncé', 'B\'Day'],
        answer: 0,
        fact: 'Lemonade (2016) premiered as a film on HBO. "Formation" was its lead single.',
        video: 'https://www.youtube.com/watch?v=WDZJPJV__bQ',
        videoLabel: 'Watch "Formation"',
      },
      {
        q: 'Before going solo, Beyoncé led which iconic group?',
        options: ['TLC', 'En Vogue', 'Destiny\'s Child', '3LW'],
        answer: 2,
        fact: 'Destiny\'s Child sold over 60 million records — "Say My Name", "Survivor", "Bootylicious"... icons.',
        video: 'https://www.youtube.com/results?search_query=destinys+child+say+my+name+official+video',
        videoLabel: 'Watch "Say My Name"',
      },
      {
        q: 'What is the name of Beyoncé\'s fearless on-stage alter ego?',
        options: ['Queen Bey', 'Sasha Fierce', 'Yoncé', 'Mrs. Carter'],
        answer: 1,
        fact: 'She created Sasha Fierce to unleash her wild stage persona — then retired her in 2010, saying they had merged.',
        video: 'https://www.youtube.com/results?search_query=beyonce+sasha+fierce+interview',
        videoLabel: 'Learn about Sasha Fierce',
      },
      {
        q: '"Who run the world?" Finish the lyric — and name the answer.',
        options: ['Money', 'Girls', 'Love', 'Us'],
        answer: 1,
        fact: '"Run the World (Girls)" is from the album 4 (2011), named after her favourite number.',
        video: 'https://www.youtube.com/watch?v=VBmMU_iwe6U',
        videoLabel: 'Watch "Run the World (Girls)"',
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
        video: 'https://www.youtube.com/results?search_query=beyonce+xo+official+video',
        videoLabel: 'Watch "XO"',
      },
      {
        q: 'Which city does Queen Bey proudly call her hometown?',
        options: ['Atlanta', 'New Orleans', 'Houston', 'Dallas'],
        answer: 2,
        fact: 'Houston, Texas — "H-Town vicious". She shouts it out across her whole catalogue.',
        video: 'https://www.youtube.com/results?search_query=beyonce+no+angel+official+video',
        videoLabel: 'Watch "No Angel" (her Houston love letter)',
      },
      {
        q: 'Renaissance (2022) opened a new era. Which track was its house-music lead single?',
        options: ['CUFF IT', 'ALIEN SUPERSTAR', 'BREAK MY SOUL', 'VIRGO\'S GROOVE'],
        answer: 2,
        fact: '"BREAK MY SOUL" hit #1 and sampled Robin S\'s "Show Me Love". Release a wiggle... you earned it.',
        video: 'https://www.youtube.com/results?search_query=beyonce+break+my+soul+official',
        videoLabel: 'Listen to "BREAK MY SOUL"',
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
        video: 'https://www.youtube.com/results?search_query=beyonce+texas+hold+em+official',
        videoLabel: 'Listen to "TEXAS HOLD \'EM"',
      },
      {
        q: 'Final one: Beyoncé holds the all-time record for the most WHAT won by any artist, ever?',
        options: ['Oscars', 'VMAs', 'Grammy Awards', 'Emmys'],
        answer: 2,
        fact: 'The most Grammy Awards of any artist in history. Bow down. 👑',
        video: 'https://www.youtube.com/results?search_query=beyonce+love+on+top+official+video',
        videoLabel: 'Celebrate with "Love on Top"',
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
   * GAMES LIST — order = unlock order
   * ------------------------------------------------------- */
  games: [
    { id: 'candy',  title: 'Candy Match',       emoji: '🍬', tagline: 'Match candies to reveal the meal', clue: 'The Mystery Meal' },
    { id: 'sudoku', title: 'Number Garden',     emoji: '🔢', tagline: 'Solve the grid to uncover the date', clue: 'The Secret Date' },
    { id: 'quiz',   title: 'Beyoncé Challenge', emoji: '👑', tagline: 'Prove your Bey knowledge',           clue: 'The Restaurant' },
    { id: 'barn',   title: 'Barn Makeover',     emoji: '🐴', tagline: 'Help Biscuit decorate the barn',     clue: 'The Final Sign' },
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
    { id: 'dream-barn',    name: 'Interior Designer',    emoji: '🏡', desc: 'Gave Biscuit a dream barn' },
    { id: 'true-love',     name: 'Mystery Solved',       emoji: '💘', desc: 'Uncovered the whole surprise' },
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
    musicFile: 'audio/music.mp3',
    sfxFiles: {
      // name: 'audio/name.mp3'  — uncomment / add files to override synth
      // tap: 'audio/tap.mp3',
      // match: 'audio/match.mp3',
      // win: 'audio/win.mp3',
    },
    musicVolume: 0.35,
    sfxVolume: 0.5,
  },

  /* Storage key — bump the version to force a fresh save */
  storageKey: 'mystery-date-save-v1',

  /* ---------------------------------------------------------
   * PREVIEW / DEV — flip these off before sharing the gift
   * unlockAllGames: play any game from the menu without progressing
   * showSkipButtons: "Skip ⏭" in each game jumps to its reveal
   * ------------------------------------------------------- */
  features: {
    unlockAllGames: true,
    showSkipButtons: true,
  },
};
