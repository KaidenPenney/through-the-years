/* =====================================================================
   memories.js  —  EVERYTHING YOU NEED TO EDIT LIVES IN THIS FILE.
   You never have to touch app.js or style.css.

   HOW TO ADD / CHANGE PHOTOS
   1. Copy a picture into the  photos/  folder next to index.html.
   2. Add a line to a scene's  photos:[ ... ]  list below (oldest -> newest).
      Each photo:  { src, who, date, caption, w, h }
        src      file name inside photos/            e.g. "2016-12_kaiden_1750.jpg"
        who      "mom" | "kaiden" | "together"        (decides the little label)
        date     "YYYY-MM"                            e.g. "2016-12"
        approx   true if you're not sure of the date  (shows "Around ...")
        caption  the handwritten note under the photo
        w, h     pixel size of the image (optional). If you know them, nothing
                 jumps around while loading and nothing gets cropped. If you
                 leave them out, a 4:5 frame is used (and `focus` picks which
                 part stays visible, e.g. focus:"50% 20%" keeps faces high).
   3. A missing/misspelled file shows a soft blush "add photo" Polaroid
      instead of a broken image, so you can build the story first.

   SCENE LAYOUTS (how the photos move as you scroll)
     "drift"      parallax: photos rise, cross-fade, and drift away
     "stack"      pinned: prints slide in one after another like a stack
     "track"      horizontal strip of Polaroids glides sideways
     "milestone"  ONE big photo, curtain reveal + gentle zoom (use 1 photo)
     "cluster"    2-3 photos fan out from the center, then tuck back (2-3 photos)

   Reorder, delete or add chapters / scenes freely. To add EARLIER years
   (baby & toddler photos!) add a new chapter at the very top of `chapters`.
   ===================================================================== */

window.MEMORIES = {

  photoDir: "photos/",

  // Little label printed on each photo. Written from Mom's point of view.
  labels: { mom: "You", kaiden: "Me", together: "Us" },

  // ---------- Opening screen ----------
  hero: {
    title: "Through the Years",
    subtitle: "For Mom, with all my love",
    cue: "Scroll down our memory lane",
    // 4 photos that drift around the title (file names from photos/)
    photos: [
      { src: "2018-04_together_1120.jpg", w: 1009, h: 1061 },
      { src: "2022-07_together_0277.jpg", w: 1280, h: 1600 },
      { src: "2019-04_together_0772.jpg", w: 1440, h: 1440 },
      { src: "2025-06_together_0027.jpg", w: 1200, h: 1600 }
    ]
  },

  // ---------- The story ----------
  chapters: [

    {
      title: "The Beginning",
      years: "2016 – 2017",
      note: "Every story starts somewhere. These are the first pages of ours.",
      scenes: [
        { layout: "drift", photos: [
          { src: "2016-03_mom_1852.jpg",    who: "mom",    date: "2016-03", w: 848,  h: 848,  caption: "Where it starts: you, looking right at me." },
          { src: "2016-12_kaiden_1750.jpg", who: "kaiden", date: "2016-12", w: 942,  h: 750,  caption: "Christmas magic with Kendall, elf and all." },
          { src: "2017-04_mom_1648.jpg",    who: "mom",    date: "2017-04", w: 714,  h: 714,  caption: "That smile. Every single time." },
          { src: "2017-08_kaiden_1441.jpg", who: "kaiden", date: "2017-08", w: 1080, h: 1213, caption: "Backpack on, ready for the first day." }
        ]}
      ]
    },

    {
      title: "Growing Up Side by Side",
      years: "2018",
      note: "Ice cream days, car rides, and a very big first day of sixth grade.",
      scenes: [
        { layout: "stack", photos: [
          { src: "2018-04_kaiden_1141.jpg",   who: "kaiden",   date: "2018-04", w: 1080, h: 1080, caption: "Free cone day. Best day." },
          { src: "2018-04_together_1120.jpg", who: "together", date: "2018-04", w: 1009, h: 1061, caption: "A selfie, just us two." },
          { src: "2018-06_mom_1060.jpg",      who: "mom",      date: "2018-06", w: 848,  h: 848,  caption: "Behind the wheel, taking me wherever I needed to go." },
          { src: "2018-09_kaiden_0982.jpg",   who: "kaiden",   date: "2018-09", w: 1080, h: 1350, caption: "Sixth grade, first day." }
        ]}
      ]
    },

    {
      title: "Little Moments, Big Memories",
      years: "2019 – 2021",
      note: "The ordinary days turned out to be my favorites.",
      scenes: [
        { layout: "track", photos: [
          { src: "2019-04_together_0772.jpg",       who: "together", date: "2019-04", w: 1440, h: 1440, caption: "Easter, cheek to cheek." },
          { src: "2019-09_mom_0655.jpg",            who: "mom",      date: "2019-09", w: 1440, h: 1440, caption: "Carpool selfie, with Kendall photobombing in the back." },
          { src: "2019-11-approx_kaiden_0622.jpg",  who: "kaiden",   date: "2019-11", approx: true, w: 1440, h: 1440, caption: "Just a big grin." },
          { src: "2020-07_kaiden_0478.jpg",         who: "kaiden",   date: "2020-07", w: 1440, h: 1600, caption: "Me and Paislee, the very best puppy." },
          { src: "2020-09_mom_0457.jpg",            who: "mom",      date: "2020-09", w: 1280, h: 1600, caption: "First day of kindergarten, and you make it look easy." },
          { src: "2020-10_mom_0442.jpg",            who: "mom",      date: "2020-10", w: 1281, h: 1600, caption: "\u201CSorry I'm late, I saw a dog.\u201D Same, Mom. Same." },
          { src: "2021-03_mom_0400.jpg",            who: "mom",      date: "2021-03", w: 1440, h: 1440, caption: "Fresh air and soft eyes." },
          { src: "2021-12_kaiden_0343.jpg",         who: "kaiden",   date: "2021-12", w: 1242, h: 1552, caption: "Grinch tie on, getting ready for my very first high school band concert." }
        ]}
      ]
    },

    {
      title: "Every Season Together",
      years: "2022 – 2023",
      note: "Golden light in Maui, marching band, bow ties, and you cheering the loudest.",
      scenes: [
        { layout: "milestone", photos: [
          { src: "2022-07_together_0277.jpg", who: "together", date: "2022-07", w: 1280, h: 1600, caption: "Golden hour in Maui, Hawaii. My favorite light, and my favorite person." }
        ]},
        { layout: "cluster", photos: [
          { src: "2022-07_mom_0280.jpg",      who: "mom",    date: "2022-07", w: 1280, h: 1600, caption: "Summer, and a cherry on top." },
          { src: "2022-09_kaiden_0253.jpg",   who: "kaiden", date: "2022-09", w: 1536, h: 1474, caption: "Marching band season." },
          { src: "2022-09_kaiden_0262.jpg",   who: "kaiden", date: "2022-09", w: 1280, h: 1600, caption: "Calm, cozy, and growing up fast." }
        ]},
        { layout: "cluster", photos: [
          { src: "2023-02_mom_0178.jpg",      who: "mom",    date: "2023-02", w: 848,  h: 1060, caption: "Just you being you." },
          { src: "2023-03_kaiden_0172.jpg",   who: "kaiden", date: "2023-03", w: 1280, h: 1600, caption: "Bow tie and all." },
          { src: "2023-10_kaiden_0100.jpg",   who: "kaiden", date: "2023-10", w: 1440, h: 1440, caption: "A Goofy shirt? Obviously." }
        ]}
      ]
    },

    {
      title: "Who You Made Me",
      years: "2024 – 2025",
      note: "Everything good in me, I learned from watching you.",
      scenes: [
        { layout: "drift", photos: [
          { src: "2024-03_kaiden_0079.jpg", who: "kaiden", date: "2024-03", w: 1440, h: 1440, caption: "Suited up and looking sharp." },
          { src: "2024-09_kaiden_0055.jpg", who: "kaiden", date: "2024-09", w: 1280, h: 1600, caption: "Back in the band uniform." },
          { src: "2024-11_mom_0040.jpg",    who: "mom",    date: "2024-11", w: 1307, h: 1600, caption: "Festive faces with Kendall, big smiles." }
        ]},
        { layout: "milestone", photos: [
          { src: "2025-06_together_0027.jpg", who: "together", date: "2025-06", w: 1200, h: 1600, caption: "Graduation day. You were there for all of it." }
        ]},
        { layout: "cluster", photos: [
          { src: "2025-06_kaiden_0029.jpg",             who: "kaiden",   date: "2025-06", w: 1440, h: 1440, caption: "Cap, gown, and shades." },
          { src: "2025-08_kaiden_0021.jpg",             who: "kaiden",   date: "2025-08", w: 1200, h: 1600, caption: "First day of college. Peace out, high school." },
          { src: "2025-09-approx_together_0018.jpg",    who: "together", date: "2025-09", approx: true, w: 1200, h: 1600, caption: "When you came to visit me at college." }
        ]}
      ]
    },

    {
      title: "Right Now & Always",
      years: "2026",
      note: "A new chapter for both of us, and you're still my favorite part.",
      scenes: [
        { layout: "stack", fadeEnd: true, photos: [
          { src: "2026-08_mom_0003.jpg",    who: "mom",    date: "2026-08", w: 1200, h: 1600, caption: "Your classroom, ready for another year of little hearts." },
          { src: "2026-08_kaiden_0005.jpg", who: "kaiden", date: "2026-08", w: 1452, h: 1600, caption: "First day of sophomore year, now living in the Sigma Nu house. And the troublemaking begins." },
          { src: "2026-10_kaiden_0000.jpg", who: "kaiden", date: "2026-10", w: 1200, h: 1600, caption: "Fall walks with Paislee and Ember." }
        ]}
      ]
    }
  ],

  // ---------- Closing letter ----------
  letter: {
    greeting: "Dear Mom,",
    body: [
      "I made this to say something I don't say nearly enough: thank you.",
      "Thank you for every first day and every picture you took. Thank you for driving five hours to take me to the hospital when I had salmonella, no questions asked, because that's just who you are.",
      "Whenever college gets stressful, you always tell me to just do my best. It sounds so simple, but it works every single time.",
      "You have literally been my number one supporter my whole life, all the way up to me landing the Boeing internship. I could not have done any of it without you.",
      "I love you, and I'm grateful for you every single day.",
      "Merry Christmas."
    ],
    signature: "Love always, Kaiden",
    replay: "Replay from the beginning"
  }
};
