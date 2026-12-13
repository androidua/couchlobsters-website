// All Couch Lobsters episodes — sourced from RSS feed
// Episodes listed newest first (add new episodes to the TOP of this array)
// Episode numbers match the itunes:episode tags in the RSS feed
// After editing, rebuild the pages: node .github/scripts/build_pages.js
//
// blurb (optional): the two or three funny sentences on the episode page. Without
// one, the page shows the podcast host's description from episode-notes.json.

// ── Upcoming Episodes ─────────────────────────────────────────────────────────
// Rendered as teaser cards in the "Next Episode" homepage section, in array
// order. Set to [] (empty array) to hide the section entirely.
//   films:        two "Title (year)" strings, shown as "A VS B"
//   artworks:     TMDB poster URLs (https://image.tmdb.org/t/p/w500/…) or null
//                 (media.themoviedb.org now 301-redirects there — use image.tmdb.org)
//   status:       "recorded"  → "✳ Recorded · Releasing Soon" badge
//                 "scheduled" → "Coming Soon" badge (+ expectedDate if set)
//   label:        optional card label; defaults to "Next Episode"
//   teaser:       optional one-line tagline shown below the films — or null
//   expectedDate: optional free-form string e.g. "July 2026" — or null
const UPCOMING_EPISODES = [
  {
    films: ["The Studio (2025)", "A Real Pain (2024)"],
    artworks: [
      "https://image.tmdb.org/t/p/w500/2c6ofLTa5CRfeQjVA1bWiYBdxQN.jpg",
      "https://image.tmdb.org/t/p/w500/67xRIXm5TxXRT4nV2V4AEJ9yq2d.jpg"
    ],
    status: "recorded",
    label: "Next Episode",
    teaser: null,
    expectedDate: null
  },
  {
    films: ["Roofman (2025)", "The Raid (2011)"],
    artworks: [
      "https://image.tmdb.org/t/p/w500/wXDFtcnYtevleGzCmAD2ReQnJ4l.jpg",
      "https://image.tmdb.org/t/p/w500/Abnm1Ws3JH0ReCfEhLMPwPcMcGO.jpg"
    ],
    status: "scheduled",
    label: "Up Next",
    teaser: null,
    expectedDate: null
  }
];
// ─────────────────────────────────────────────────────────────────────────────

const EPISODES = [
  {
    num: 28,
    title: "Le Pacte des Loups (2001) VS Argo (2012)",
    date: "2026-09-12",
    duration: "1h 48m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/e8/86/e886eca9eb8ce193768d98ea57929c053eae4141.jpg",
    spotifyUrl: "https://open.spotify.com/episode/1DL1p3AY30wqym5DZuLex1",
    appleUrl: "https://podcasts.apple.com/au/podcast/le-pacte-des-loups-2001-vs-argo-2012/id1681472927?i=1000789187741",
    films: ["Le Pacte des Loups (2001)", "Argo (2012)"],
    blurb: "A French costume drama that remembers halfway through it wants to be a kung fu movie, up against the fake Hollywood sci-fi movie the CIA used to sneak six people out of Iran. Le Pacte des Loups (Brotherhood of the Wolf to the rest of us) and Argo are both based on true stories. One of them is much looser about it."
  },

  {
    num: 27,
    title: "Goodbye Lenin (2003) VS Highlander (1986)",
    date: "2026-06-07",
    duration: "1h 24m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/5e/21/5e21806a851e3157cb3e487d70fd797eb16e9fb0.jpg",
    spotifyUrl: "https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y",
    appleUrl: "https://podcasts.apple.com/au/podcast/goodbye-lenin-2003-vs-highlander-1986/id1681472927?i=1000771541437",
    films: ["Goodbye Lenin (2003)", "Highlander (1986)"],
    blurb: "A son rebuilds East Germany inside one flat so his mum never finds out the Berlin Wall came down. Meanwhile in Highlander, Sean Connery plays an Egyptian with a Spanish name and a Scottish accent, and nobody says a word. Two very committed lies, and there can be only one."
  },

  {
    num: 26,
    title: "The Big Lebowski (1998) VS Conclave (2024)",
    date: "2026-03-08",
    duration: "1h 47m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/ca/0f/ca0f7df1c26c36f2b2b366a62ee1226c03c7333e.jpg",
    spotifyUrl: "https://open.spotify.com/episode/64f0Kwdf4gXJiuls2Z8q2E",
    appleUrl: "https://podcasts.apple.com/au/podcast/the-big-lebowski-1998-vs-conclave-2024/id1681472927?i=1000753872205",
    films: ["The Big Lebowski (1998)", "Conclave (2024)"],
    blurb: "One man just wants his rug back. A building full of cardinals wants the top job and pretends otherwise. It's bathrobes against red robes and bowling against ballots, and only one of them really ties the room together."
  },

  {
    num: 25,
    title: "The Full Monty (1997) VS Charlie's Angels (2000)",
    date: "2025-12-13",
    duration: "1h 24m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/35/f5/35f53ebcb19b0a84a87ed208a8b2074f241204a8.jpg",
    spotifyUrl: "https://open.spotify.com/episode/2WVgmXOhDCg9DV2uNUDAWc",
    appleUrl: "https://podcasts.apple.com/au/podcast/the-full-monty-1997-vs-charlies-angels-2000/id1681472927?i=1000741132684",
    films: ["The Full Monty (1997)", "Charlie's Angels (2000)"],
    blurb: "Six skint blokes from Sheffield take their clothes off for money. Three secret agents beat people up in slow motion, with Destiny's Child on the soundtrack. Come for the empowerment, stay for the best playlist we've ever been given as homework."
  },
  {
    num: 24,
    title: "Oldboy (2003) VS The Last of the Mohicans (1992)",
    date: "2025-10-18",
    duration: "1h 41m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/2e/31/2e31887d2a1799df051fa497d2667c2baa41f6ed.jpg",
    spotifyUrl: "https://open.spotify.com/episode/3GWNGUSB1j9lRe0nfxWF8V",
    appleUrl: "https://podcasts.apple.com/au/podcast/oldboy-2003-vs-the-last-of-the-mohicans-1992/id1681472927?i=1000732430139",
    films: ["Oldboy (2003)", "The Last of the Mohicans (1992)"],
    blurb: "A man gets locked in a room for 15 years, then gets out and finds a hammer. Another man runs up a mountain to some of the best film music ever recorded. Daniel Day-Lewis learned to live off the land for his role, and Choi Min-sik ate a live octopus for his. We sat on a couch."
  },
  {
    num: 23,
    title: "True Romance (1993) VS The Da Vinci Code (2006)",
    date: "2025-08-17",
    duration: "1h 39m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/2b/f6/2bf68e237c44e00d7c328e4b293d08ae2a874ae2.jpg",
    spotifyUrl: "https://open.spotify.com/episode/2QdBpdsP0oGr0QvLRdC6pI",
    appleUrl: "https://podcasts.apple.com/au/podcast/true-romance-1993-vs-the-da-vinci-code-2006/id1681472927?i=1000722287516",
    films: ["True Romance (1993)", "The Da Vinci Code (2006)"],
    blurb: "Clarence gets his life advice from an imaginary Elvis. Robert Langdon gets his from a painting. One pair is on the run from the mob with a suitcase of cocaine, the other is on the run from a murderous monk with a head full of anagrams, and Tom Hanks's hair is the real mystery."
  },
  {
    num: 22,
    title: "War Dogs (2016) VS Kiss Kiss Bang Bang (2005)",
    date: "2025-06-28",
    duration: "1h 22m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/62/75/62754fca0d06e6c6cdafccfb268f154a25dfe62d.jpg",
    spotifyUrl: "https://open.spotify.com/episode/0va7MOrxG21OKQktzcPthT",
    appleUrl: "https://podcasts.apple.com/au/podcast/war-dogs-2016-vs-kiss-kiss-bang-bang-2005/id1681472927?i=1000714920645",
    films: ["War Dogs (2016)", "Kiss Kiss Bang Bang (2005)"],
    blurb: "Two guys in a Miami apartment win a Pentagon contract to arm the Afghan army, and that one really happened. A thief running from the cops hides in an acting audition and gets the part. If you followed the plot of Kiss Kiss Bang Bang on the first go, please explain it to us."
  },
  {
    num: 21,
    title: "Perfect Days (2023) VS 8 Mile (2002)",
    date: "2025-05-31",
    duration: "1h 55m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/c7/00/c7003f4ece1276b75d75a99dca83d2d37136e755.jpg",
    spotifyUrl: "https://open.spotify.com/episode/0JTpOmiSk5GmKmOwk5JH60",
    appleUrl: "https://podcasts.apple.com/au/podcast/perfect-days-2023-vs-8-mile-2002/id1681472927?i=1000710674087",
    films: ["Perfect Days (2023)", "8 Mile (2002)"],
    blurb: "A Tokyo toilet cleaner finds peace in cassettes, trees and canned coffee. A Detroit rapper starts his big night being sick in a bathroom. Two films about getting through the day with a great soundtrack, and two very different relationships with public toilets."
  },
  {
    num: 20,
    title: "Hell or High Water (2016) VS Pearl Harbor (2001)",
    date: "2025-03-29",
    duration: "2h 00m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/72/8f/728ff127f043988209f45d7e471c004c7d9e323c.jpg",
    spotifyUrl: "https://open.spotify.com/episode/14FP5HW5sYLZZscPVPsrTa",
    appleUrl: "https://podcasts.apple.com/au/podcast/hell-or-high-water-2016-vs-pearl-harbor-2001/id1681472927?i=1000701360846",
    films: ["Hell or High Water (2016)", "Pearl Harbor (2001)"],
    blurb: "Two brothers rob a bank so they can pay back the same bank. Two best friends fall for the same nurse while Michael Bay blows up everything around them. One is a quiet modern western about debt, and the other is three hours long with roughly all of the explosions."
  },
  {
    num: 19,
    title: "Death Note (2006) VS Hot Fuzz (2007)",
    date: "2025-02-08",
    duration: "2h 20m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/66/be/66bec17182176c83baf700c5ed4ac0a1d8969307.jpg",
    spotifyUrl: "https://open.spotify.com/episode/4v4dTGESqfsEnr2PFz91YW",
    appleUrl: "https://podcasts.apple.com/au/podcast/death-note-2006-vs-hot-fuzz-2007/id1681472927?i=1000690289838",
    films: ["Death Note (2006)", "Hot Fuzz (2007)"],
    blurb: "A schoolboy finds a notebook that kills anyone whose name he writes in it. A London supercop moves to a village where people keep having terrible accidents. Everyone involved insists it's for the greater good. (The greater good.)"
  },
  {
    num: 18,
    title: "28 Days Later (2002) VS Human Traffic (1999)",
    date: "2024-11-17",
    duration: "2h 10m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/1b/c3/1bc3f32500f885fdc5103a510707d09db0d9beed.jpg",
    spotifyUrl: "https://open.spotify.com/episode/2la1UnN1Ev19MlJGNEsqsN",
    appleUrl: "https://podcasts.apple.com/au/podcast/28-days-later-2002-vs-human-traffic-1999/id1681472927?i=1000677224595",
    films: ["28 Days Later (2002)", "Human Traffic (1999)"],
    blurb: "Cillian Murphy wakes up to an empty London and people sprinting at him. Five friends in Cardiff wake up on Monday feeling about the same. One film is about a rage virus, the other is about a weekend, and we're not sure which has the worse comedown."
  },
  {
    num: 17,
    title: "Hook (1991) VS Watchmen (2009)",
    date: "2024-09-29",
    duration: "1h 40m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/f9/7c/f97ca125119a08749775cad62a1e23de6b00c48a.jpg",
    spotifyUrl: "https://open.spotify.com/episode/50B02FxSqvYnR64048bXNZ",
    appleUrl: "https://podcasts.apple.com/au/podcast/hook-1991-vs-watchmen-2009/id1681472927?i=1000670839494",
    films: ["Hook (1991)", "Watchmen (2009)"],
    blurb: "Peter Pan grew up and became a lawyer. The superheroes grew up and became a problem. Robin Williams has to remember how to fly, Dr Manhattan has to remember to put some pants on, and watching both takes about five hours."
  },
  {
    num: 16,
    title: "Hunt for the Wilderpeople (2016) VS Four Rooms (1995)",
    date: "2024-09-06",
    duration: "1h 40m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/93/d5/93d5f96975c823acb08f8a59be3963d698c4e372.jpg",
    spotifyUrl: "https://open.spotify.com/episode/5ZVmPJeJ7AT4ysH4TjtuAN",
    appleUrl: "https://podcasts.apple.com/au/podcast/hunt-for-the-wilderpeople-2016-vs-four-rooms-1995/id1681472927?i=1000668113793",
    films: ["Hunt for the Wilderpeople (2016)", "Four Rooms (1995)"],
    blurb: "A kid and a very grumpy Sam Neill hide in the New Zealand bush while the whole country loses its mind looking for them. A bellhop called Ted gets one shift, four rooms and absolutely no help. Taika Waititi against Tarantino and friends: one is majestical, the other needs a lie down."
  },
  {
    num: 15,
    title: "Rush Hour (1998) VS The Last Samurai (2003)",
    date: "2024-07-20",
    duration: "1h 34m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/ee/e3/eee37af0290be419b715dbbccc848730eee03d86.jpg",
    spotifyUrl: "https://open.spotify.com/episode/0Dee7x6pYBFhFwwtsC4DXY",
    appleUrl: "https://podcasts.apple.com/au/podcast/rush-hour-1998-vs-the-last-samurai-2003/id1681472927?i=1000662024985",
    films: ["Rush Hour (1998)", "The Last Samurai (2003)"],
    blurb: "Jackie Chan and Chris Tucker can't understand the words coming out of each other's mouths. Tom Cruise moves in with the people he was hired to fight and gets really into swords. East meets West twice, and only one of them ends with bloopers."
  },
  {
    num: 14,
    title: "Pain & Gain (2013) VS HER (2013)",
    date: "2024-06-22",
    duration: "1h 52m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/21/e8/21e89229a683449735eff3a36ca0770896e47465.jpg",
    spotifyUrl: "https://open.spotify.com/episode/0pkN5Zq50plkBrmmcbGI3s",
    appleUrl: "https://podcasts.apple.com/au/podcast/pain-gain-2013-vs-her-2013/id1681472927?i=1000659440116",
    films: ["Pain & Gain (2013)", "HER (2013)"],
    blurb: "Three Miami bodybuilders plan a kidnapping using mostly their biceps. A lonely man in a nice shirt falls in love with his operating system. One of these is a true story, and the other is starting to look like one."
  },
  {
    num: 13,
    title: "Princess Mononoke (1997) VS Identity (2003)",
    date: "2024-05-25",
    duration: "1h 39m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/fd/6c/fd6cd3b5f5f8f9a30cb9c3d3369d553a5226dbf7.jpg",
    spotifyUrl: "https://open.spotify.com/episode/1nhUgMHIivs9e1mtZDLrnX",
    appleUrl: "https://podcasts.apple.com/au/podcast/princess-mononoke-1997-vs-identity-2003/id1681472927?i=1000656740775",
    films: ["Princess Mononoke (1997)", "Identity (2003)"],
    blurb: "Wolf gods, demon boars and a girl with a knife, against ten strangers, one motel and a lot of rain. When Miramax wanted to trim Princess Mononoke, the story goes that Studio Ghibli sent back a katana and a note saying \"no cuts\". Nobody sent the guests in Identity a sword, and they really could have used one."
  },
  {
    num: 12,
    title: "The Fast and the Furious (2001) VS Willy Wonka and the Chocolate Factory (1971)",
    date: "2024-04-07",
    duration: "1h 51m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/50/cf/50cf14514fb135017d8af60e45c33075ba6921de.jpg",
    spotifyUrl: "https://open.spotify.com/episode/1WRkeqYL7sBsBhmhT9xYlP",
    appleUrl: "https://podcasts.apple.com/au/podcast/the-fast-and-the-furious-2001-vs-willy/id1681472927?i=1000651676545",
    films: ["The Fast and the Furious (2001)", "Willy Wonka and the Chocolate Factory (1971)"],
    blurb: "Before the submarines and the trip to space, The Fast and the Furious was about stealing DVD players. Before anyone invented health and safety, Willy Wonka let five kids loose in a factory and most of them didn't finish the tour. Both are about the importance of family, but only one has nitrous."
  },
  {
    num: 11,
    title: "Layer Cake (2004) VS Fargo S05 (2023)",
    date: "2024-03-10",
    duration: "2h 00m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/a3/24/a3248a1ec4f5f3523de34f9399f8acb4b2fc2728.jpg",
    spotifyUrl: "https://open.spotify.com/episode/2saMvdq8LT9XQHP6zXNuPV",
    appleUrl: "https://podcasts.apple.com/au/podcast/layer-cake-2004-vs-fargo-s05-2023/id1681472927?i=1000648657475",
    films: ["Layer Cake (2004)", "Fargo S05 (2023)"],
    blurb: "Daniel Craig plays a drug dealer who just wants to retire, so of course he can't. Juno Temple plays a Minnesota housewife who just wants a quiet life, so of course she booby-traps the house. It's Bond before he was Bond against Home Alone with a much scarier sheriff."
  },
  {
    num: 10,
    title: "Bruce Almighty (2003) VS What We Do in the Shadows (2014)",
    date: "2024-01-22",
    duration: "1h 48m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/44/74/4474f6eccbfe12899483ea54cef5f36d63538cdd.jpg",
    spotifyUrl: "https://open.spotify.com/episode/4WntELJzwuGEl3Cj5Hl8xe",
    appleUrl: "https://podcasts.apple.com/au/podcast/bruce-almighty-2003-vs-what-we-do-in-the-shadows-2014/id1681472927?i=1000642481949",
    films: ["Bruce Almighty (2003)", "What We Do in the Shadows (2014)"],
    blurb: "Jim Carrey gets all of God's powers and uses them on his soup. Four vampires get eternal life and use it to argue about the dishes. Proof that it doesn't matter how powerful you are, somebody still has to look at the chore wheel."
  },
  {
    num: 9,
    title: "Goldeneye (1995) VS Dark Waters (2019)",
    date: "2023-12-31",
    duration: "1h 53m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/d5/ab/d5ab9f5176b84bdfc351366997b6af108ba08f18.jpg",
    spotifyUrl: "https://open.spotify.com/show/6KbzgmH3YRS2mc0cbjd82y",
    appleUrl: "https://podcasts.apple.com/au/podcast/goldeneye-1995-vs-dark-waters-2019/id1681472927?i=1000640157189",
    films: ["Goldeneye (1995)", "Dark Waters (2019)"],
    blurb: "James Bond drives a tank through St Petersburg. Mark Ruffalo reads boxes and boxes of paperwork, and somehow his is the scarier film, because it's about the chemical behind non-stick pans and it's true. Also, random debate at the end."
  },
  {
    num: 8,
    title: "Arrival (2016) VS Babylon (2022)",
    date: "2023-11-19",
    duration: "2h 10m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/73/0d/730d64ed7aa6b640ad255c3c55f6f9eb14a7abdd.jpg",
    spotifyUrl: "https://open.spotify.com/episode/58U2evIOGEshlaA3tAtDzS",
    appleUrl: "https://podcasts.apple.com/au/podcast/arrival-2016-vs-babylon-2022/id1681472927?i=1000635330753",
    films: ["Arrival (2016)", "Babylon (2022)"],
    blurb: "Amy Adams learns an alien language that looks like coffee stains. Hollywood learns to talk and takes it much worse. One film bends time, the other just uses up three hours of it, starting with an elephant."
  },
  {
    num: 7,
    title: "Ballers (2015) VS You Don't Mess With The Zohan (2008)",
    date: "2023-10-08",
    duration: "1h 34m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/a6/cc/a6cc440c4168845ec901e8ae5a7830007c075bfa.jpg",
    spotifyUrl: "https://open.spotify.com/episode/1dYOABJgpZs2VHcyvkcJSw",
    appleUrl: "https://podcasts.apple.com/au/podcast/ballers-2015-vs-you-dont-mess-with-the-zohan-2008/id1681472927?i=1000630591515",
    films: ["Ballers (2015)", "You Don't Mess With The Zohan (2008)"],
    blurb: "Dwayne Johnson looks after footballers and their money. Adam Sandler fakes his own death to become a hairdresser in New York and puts hummus on everything. We also debate whether Fast 2 or Fast 5 is the best Fast and Furious movie. Spoiler alert: it's Fast 5, unequivocally."
  },
  {
    num: 6,
    title: "Solar Opposites (2020) VS The Matrix (1999)",
    date: "2023-09-17",
    duration: "1h 44m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/c9/94/c994febdf27337807edb18aa07dfea3c618af460.jpg",
    spotifyUrl: "https://open.spotify.com/episode/7KRh7Epl5nfPtYEfdZY3EZ",
    appleUrl: "https://podcasts.apple.com/au/podcast/solar-opposites-2020-vs-the-matrix-1999/id1681472927?i=1000628152982",
    films: ["Solar Opposites (2020)", "The Matrix (1999)"],
    blurb: "A family of aliens crash-lands in the suburbs and can't agree if humans are any good. Keanu Reeves finds out none of it is real anyway. Talk about polar opposites, eh? One has a tiny civilisation living in a bedroom wall, and the other was filmed in Sydney, which we will never stop mentioning."
  },
  {
    num: 5,
    title: "Silo (2023) VS Midsommar (2019)",
    date: "2023-08-27",
    duration: "2h 02m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/52/ad/52ad5254a0351cf2d4d18e2178d449a6a969e168.jpg",
    spotifyUrl: "https://open.spotify.com/episode/3SMXeApcTwhEMueecEloSl",
    appleUrl: "https://podcasts.apple.com/au/podcast/silo-2023-vs-midsommar-2019/id1681472927?i=1000625846033",
    films: ["Silo (2023)", "Midsommar (2019)"],
    blurb: "In Silo, nobody is allowed outside. In Midsommar, everybody is outside, it never gets dark, and you'll wish they'd stayed in. Ten thousand people underground or one Swedish village with flower crowns: pick your nightmare. PS: Common, we love you."
  },
  {
    num: 4,
    title: "Bloodsport (1988) VS Barbarian (2022)",
    date: "2023-07-09",
    duration: "1h 55m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/78/0d/780d8f7a6424f3a7932c6521ffbedef6e20564ae.jpg",
    spotifyUrl: "https://open.spotify.com/episode/485FIieJ3u0rYv8WMxozbk",
    appleUrl: "https://podcasts.apple.com/au/podcast/bloodsport-1988-vs-barbarian-2022/id1681472927?i=1000620357732",
    films: ["Bloodsport (1988)", "Barbarian (2022)"],
    blurb: "Jean-Claude Van Damme does the splits and punches his way through a secret tournament in Hong Kong. Barbarian asks a simpler question: what's the worst thing that could be in the basement of your Airbnb? Please read the reviews before you book."
  },
  {
    num: 3,
    title: "Tucker and Dale vs Evil (2010) VS BEEF (2023)",
    date: "2023-06-11",
    duration: "1h 50m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/9f/ea/9fea160964a59c2b2f191a244c343fdb7cb708eb.jpg",
    spotifyUrl: "https://open.spotify.com/episode/5k2od1NUS9DHHrSceriyoa",
    appleUrl: "https://podcasts.apple.com/au/podcast/tucker-and-dale-vs-evil-2010-vs-beef-2023/id1681472927?i=1000616541432",
    films: ["Tucker and Dale vs Evil (2010)", "BEEF (2023)"],
    blurb: "Two lovely hillbillies just want to fix up their cabin, but college kids keep dying all over it. Two strangers have one bad moment in a car park, and nobody lets it go for ten episodes. Nearly everything here could have been solved with a calm chat."
  },
  {
    num: 2,
    title: "The Meg (2018) VS The Faculty (1998)",
    date: "2023-04-23",
    duration: "2h 07m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/eb/f7/ebf7a5b1513ae5b7101b2da0e638fc7b92e831c4.jpg",
    spotifyUrl: "https://open.spotify.com/episode/6JVgc3xWVHnggVp0ca00eI",
    appleUrl: "https://podcasts.apple.com/au/podcast/the-meg-2018-vs-the-faculty-1998/id1681472927?i=1000610275917",
    films: ["The Meg (2018)", "The Faculty (1998)"],
    blurb: "Jason Statham takes on a prehistoric shark, and a high school takes on its own teachers, who are aliens. Come for the movies, stay for the deep dive into why James Cameron's stunt in the Mariana Trench is overrated and why a bag of salt is a much more effective weapon. Just saying..."
  },
  {
    num: 1,
    title: "The Glory (2023) VS I Saw the Devil (2010)",
    date: "2023-04-09",
    duration: "1h 41m",
    artwork: "https://uploads.podcloud.fr/uploads/covers/32/45/32456380848aed5dffdf6dc9d5b64fe62f798b4b.jpg",
    spotifyUrl: "https://open.spotify.com/episode/0TkYmr6lfzK5SFZI6CXuTT",
    appleUrl: "https://podcasts.apple.com/au/podcast/the-glory-2023-vs-i-saw-the-devil-2010/id1681472927?i=1000608071034",
    films: ["The Glory (2023)", "I Saw the Devil (2010)"],
    blurb: "Our very first episode, with two Korean revenge stories, and only the Korean part was on purpose. The Glory spends nearly two decades planning hers. I Saw the Devil catches his man early, lets him go, and does it all over again. Beware: SPOILERS ahead, and maybe don't bully anyone."
  }
];
