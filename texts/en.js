export default {
  language: 'en',
  locale: 'en_US',
  switchTo: 'RU',
  switchLabel: 'Русская версия',
  snow: 'Snow on the site',
  privacy: 'Privacy',
  privacyFile: 'PRIVACY.md',
  footer: 'Both programs are free and open source.',
  questions: 'Questions',

  home: {
    title: 'Mirix - watch together and clean your Mac',
    description: 'Mirix Together plays a movie for all of your friends at once. Mirix Cleaner removes caches and leftovers of apps from your Mac. Both are free and open source.',
    heading: 'Mirix. A watch party extension and a Mac cleaner',
    together: { line: 'Pause, seek and switch episodes for everyone.', button: 'Install', picture: 'The panel of Mirix Together over a video, three people are in the room' },
    cleaner: { line: 'Finds and removes caches and leftovers of apps.', button: 'Download', picture: 'The window of Mirix Cleaner' }
  },

  together: {
    title: 'Watch party extension for movies and anime, Mirix Together',
    description: 'Free extension for Chrome and Firefox. Pause, seeking and episodes are shared on Kinopoisk, AnimeGO, YummyAnime and other sites. No sign-up, just a code.',
    line: 'A browser extension. A movie or an episode plays at the same moment for everyone in the room.',
    chrome: 'Install for Chrome',
    firefox: 'Install for Firefox',
    note: 'Free, no sign-up, no ads. Edge, Opera and Yandex Browser install it from the Chrome store.',
    parts: [
      ['friends-couch', 'Everybody sees the same second', 'Everyone opens the movie on the site they already use. Pause, seeking and speed are shared, and on anime sites the episode and the dub are shared too.', 'A cat and a fox from different cities watch a movie on one couch'],
      ['friends-code', 'A code opens the room', 'One person creates a room and sends a six-character code to friends. No accounts, a name is enough.', 'A cat and a fox sit on cubes with the code of a room'],
      ['friends-wait', 'Everyone waits for each other', 'If somebody gets an ad or the video is loading, the others wait, and the movie goes on by itself.', 'A cat and a fox wait at an hourglass full of popcorn'],
      ['friends-crowd', 'Up to ten people', 'You see who is watching, who is on pause and who has a weak connection. One can use Chrome and another one Firefox.', 'Ten plush animals in one room']
    ],
    start: {
      heading: 'How to start',
      steps: [
        'Install the extension. Everyone who is going to watch needs it.',
        'Open a movie. On Kinopoisk press the round Mirix button on the page, on any other site press the extension icon next to the address bar and allow access.',
        'Create a room and send the code to your friends. They enter it in their browser, and the extension offers to open the same movie.'
      ]
    },
    sites: {
      heading: 'Where it works',
      columns: ['Site', 'What is shared'],
      rows: [
        ['Kinopoisk', 'Pause, seeking, speed and episode. Everyone chooses their own dub'],
        ['AnimeGO and YummyAnime', 'Pause, seeking, speed, episode, dub and player'],
        ['Other sites with an ordinary player', 'Pause, seeking and speed. The episode too, if its number is in the address or in a list next to the player']
      ],
      note: 'Everyone needs their own access to the video. If a movie requires a subscription, everybody in the room needs it.'
    },
    faq: [
      ['How do I watch anime together with a friend?', 'Both of you install the extension. Open an episode on AnimeGO, YummyAnime or another site, create a room and send the code. The episode, the dub, the pause and the second will be the same for both of you.'],
      ['How do I watch Kinopoisk together at a distance?', 'Open a movie at hd.kinopoisk.ru, press the round Mirix button, create a room and send the code. Your friend joins and watches the same movie in their own account.'],
      ['Can we watch from different countries?', 'Yes. Only short messages travel between you, not the video, and the extension takes the network delay into account. The video itself has to be available to both of you.'],
      ['Does the extension show movies itself?', 'No. It has no player and no catalog, it controls the player on the page that you opened. The quality and the sound stay as usual.'],
      ['How much is it?', 'Nothing. There are no ads, no accounts and no paid version.'],
      ['Is there a chat or a call?', 'No. Call each other in the messenger you already use, the extension only keeps the video in sync.'],
      ['Does it work on a phone?', 'We have not tested it. Chrome for phones does not support extensions.'],
      ['Is it an alternative to Rave and Teleparty?', 'If you watch Kinopoisk or anime in a desktop browser, yes. It is not made for Netflix and Disney+.'],
      ['What does the extension know about me?', 'While you are in a room, the server gets the code, your name, the page with the video and the second. Only the people in your room see it. The server writes nothing to a disk and forgets your name as soon as you leave.']
    ]
  },

  cleaner: {
    title: 'Free and open source Mac cleaner, Mirix Cleaner',
    description: 'Finds and removes caches, leftovers of apps, old builds and sessions of Claude Code, Codex and Cursor. Shows what fills the disk. macOS 14 or newer.',
    line: 'A Mac app. It shows what takes up space and removes what you do not need.',
    button: 'Download for macOS',
    note: 'Free and open source. macOS 14 or newer, Apple Silicon.',
    parts: [
      ['cleaner-apps', 'Removes apps completely', 'Settings, caches and other files go away together with the app. You see how much space each one takes.', 'The list of apps in Mirix Cleaner'],
      ['cleaner-analyze', 'Shows what fills the disk', 'The larger a folder is, the larger is its tile. You can move things to the Trash right from here.', 'The map of a disk in Mirix Cleaner'],
      ['cleaner-status', 'Keeps an eye on the Mac', 'Processor, memory, disk, network, battery and fans on one screen. A short version of it lives in the menu bar.', 'Sensors and processes in Mirix Cleaner']
    ],
    finds: {
      heading: 'What it finds',
      columns: ['Where', 'What you can remove'],
      rows: [
        ['Browsers', 'Caches of pages and code. Cookies, history and sign-ins stay'],
        ['Apps', 'Caches, logs, crash reports and data of apps that are no longer on the Mac'],
        ['Development', 'Caches of Xcode, Homebrew, npm, pnpm, pip, Go, Rust and builds of projects like node_modules and target'],
        ['AI agents', 'Caches and old sessions of Claude Code, Codex, Cursor, Gemini CLI, Copilot and eight more'],
        ['Installers', 'Disk images, pkg and iso files, firmware for iPhone and iPad'],
        ['Trash', 'What is already inside']
      ],
      note: 'You see the list first and choose what to remove. Nothing is deleted until you press the button.'
    },
    faq: [
      ['macOS does not let me open the app. What do I do?', 'The app is signed with our own certificate and not with a paid one from Apple, so macOS is careful. Drag it to Applications, open Terminal and run <code>xattr -cr "/Applications/Mirix Cleaner.app"</code>. You need it once.'],
      ['Why does it need Full Disk Access?', 'Without it macOS hides the Trash and some of the caches. You turn it on in System Settings once, updates keep it.'],
      ['Can it delete something important?', 'It deletes only what you have checked. Caches can go to the Trash instead of being erased, there is a switch in the settings of the app. An open browser is quit only after a question.'],
      ['How do I delete old sessions of Claude Code, Codex and Cursor?', 'Open Clean and click the moon. It lists sessions older than 7, 14, 30, 60 or 90 days with their names and sizes. Check the ones you do not need and remove them.'],
      ['Can I delete node_modules and DerivedData?', 'Yes, <code>npm install</code> and the next build in Xcode bring them back. The app lists such a folder only when the project can rebuild it.'],
      ['Does it work on my Mac?', 'You need Apple Silicon, that is M1 or newer, and macOS 14 or newer. It does not run on Intel Macs.'],
      ['How does it update?', 'It checks new releases on GitHub by itself and offers an update with one button.'],
      ['Does it send data about me?', 'No. It goes online for updates on GitHub, for your public IP address, which it shows on the status screen, and for the speed test when you start it.'],
      ['How is it different from paid cleaners?', 'There is no paid version and no subscription, all of the code is open. It knows the folders of thirteen AI agents and shows their sessions by name.']
    ]
  },

  missing: { title: 'Page not found', line: 'There is no such page.', button: 'Go to the main page' }
};
