// heroin.digital v64.0 - Bonus Draw: VIP Casino Jackpot Neo-Tech Case-Opening, Crimson/Gold Jebait & 70-Quote Operator Archive
// Features:
//   - Integrated with Live VIP High-Roller Casino Salon Bankroll, Macau Bead-Road Scoreboard & Progressive Jackpot Multipliers (100x -> 10,000x)
//   - Drawn-out 8.15s 2-stage cinematic deceleration crawl (2.65s Turbo) across 78 tiles for maximum endgame suspense
//   - Crimson-Red / Molten-Gold "Jebait" Overdrive system (~42% of misses + 100% of real Gold hits)
//   - 70 non-repeating verified quotes & excerpts from Ron Chernow's "Titan" (John D. Rockefeller), Warren Buffett & Lulu Cheng Meservey

import { placeFreePlaySalonWager, settleSalonOutcome } from './casino-salon-pit.js?v=65';
import { spawnCasinoChipFountain } from './cyber-warp-cards.js?v=65';

const ARCHIVE_QUOTES = [
  // --- 32 Excerpts & Quotes from Ron Chernow's "Titan: The Life of John D. Rockefeller, Sr." ---
  {
    id: 'TITAN-01',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'CLEVELAND LEDGERS · 1855',
    quote: 'Success comes from keeping the ears open and the mouth closed.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-02',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'EARLY BOOKKEEPING · CH. 3',
    quote: 'A man of words and not of deeds is like a garden full of weeds.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-03',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'STRATEGIC FORMULA · CH. 7',
    quote: 'Daring in design, cautious in execution: it was a formula he made his own throughout his career.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-04',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'EXECUTIVE TALENT · STANDARD OIL',
    quote: 'The ability to deal with people is as purchasable a commodity as sugar or coffee, and I pay more for that ability than for any other under the sun.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-05',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'DOCTRINE OF FOCUS · CH. 10',
    quote: 'Do not many of us who fail to achieve big things fail because we lack concentration: the art of concentrating the mind on the thing to be done at the proper time and to the exclusion of everything else?',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-06',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'CAPITAL DISCIPLINE · CH. 4',
    quote: 'The impression was gaining ground with me that it was a good thing to let the money be my slave and not make myself a slave to money.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-07',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'FIRST JOB SEARCH · 1855',
    quote: 'I was working every day at my business - the business of looking for work. I put in my full time at this every day.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-08',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'SELF-MASTERY · P. 109',
    quote: 'I trained myself in the school of self-control and self-denial. It was hard on me, but I would rather be my own tyrant than have someone else tyrannize me.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-09',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'APPRENTICESHIP · CH. 3',
    quote: 'Oh how blessed the young men are who have to struggle for a foundation and a beginning in life. I shall never cease to be grateful for the three and a half years of apprenticeship and the difficulties to be overcome, all the way along.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-10',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'DEEDS OVER CREED · CH. 8',
    quote: 'A life, not a creed, would be its test; what a man does, not what he professes; what he is, not what he has.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-11',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'LEDGER AUSTERITY · CH. 2',
    quote: 'Willful waste makes woeful want.',
    context: 'Household maxim recorded in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-12',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'ATTENTION TO DETAIL · CH. 15',
    quote: "I don't care about the boy giving his money in that way. I want him to give it. But I also want him to learn the lesson of being careful of the little things.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-13',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'COMPOSURE UNDER FIRE · P. 87',
    quote: 'Even as a young man, Rockefeller was extremely composed in a crisis. In this respect, he was a natural leader: the more agitated others became, the calmer he grew.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-14',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'REFINERY BUYOUT · P. 86',
    quote: 'He slowly and secretly laid the groundwork, then moved with electrifying speed to throw his adversaries off balance.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-15',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'INDEPENDENCE · P. 88',
    quote: 'Having emerged as his own boss, he would never again feel his advancement blocked by shortsighted, mediocre men.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-16',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'FIRST-PRINCIPLES INDUSTRY · P. 100',
    quote: "As a self-made man in a new industry, Rockefeller wasn't stultified by precedent or tradition, which made it easier for him to innovate.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-17',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'RAILROAD NEGOTIATIONS · P. 137',
    quote: "One of Rockefeller's strengths in bargaining situations was that he figured out what he wanted and what the other party wanted and then crafted mutually advantageous terms.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-18',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'OPERATIONAL SILENCE · CH. 7',
    quote: 'Rockefeller equated silence with strength: weak men had loose tongues and blabbed to reporters, while prudent businessmen kept their own counsel.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-19',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'MENTAL CLARITY · P. 29',
    quote: "Rockefeller drew strength by simplifying reality and strongly believed that excessive reflection upon unpleasant but unalterable events only weakened one's resolve in the face of enemies.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-20',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'INDUSTRY CONSOLIDATION · CH. 9',
    quote: "As a matter of fact, we were all in a sinking ship, if existing cut-throat competition continued, and we were trying to build a lifeboat to carry us all to the shore. You don't have to threaten men to get them to leave a sinking ship in a lifeboat.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-21',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'EXECUTIVE COMMITTEE · P. 224',
    quote: 'As the organization grew, he continued to operate by consensus, taking no major initiative opposed by board members. Because all ideas had to meet the supreme test of unanimous approval among strong-minded men, Standard Oil made few major missteps.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-22',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'DELEGATION AT SCALE · P. 223',
    quote: 'Rockefeller was quick to delegate authority and presided lightly, genially, over his empire, exerting his will in unseen ways.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-23',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'BOARDROOM COHESION · P. 224',
    quote: "He liked to canvass everyone's opinion before expressing his own and then often crafted a compromise to maintain cohesion.",
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-24',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'INTERNAL COMPETITION · P. 229',
    quote: 'The point is vitally important, for monopolies, spared the rod of competition, can easily lapse into sluggish giants.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-25',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'UNDEVIATING EXECUTION · P. 230',
    quote: 'He believed there was a time to think and then a time to act. Once he had made up his mind, he was like a projectile that, once launched, could never be stopped, never recalled, never diverted.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-26',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'STRATEGIC RESERVE · P. 241',
    quote: 'He preferred to remain slightly detached and subtly enigmatic, never telegraphing his plans too far in advance.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-27',
    authorKey: 'titan',
    authorLabel: 'RON CHERNOW · TITAN',
    era: 'MATCHING INCENTIVES · P. 241',
    quote: 'In a delicate balancing act, Rockefeller gave enough to get projects under way, yet not so much as to obviate future fund-raising.',
    context: 'Ron Chernow, Titan: The Life of John D. Rockefeller, Sr.'
  },
  {
    id: 'TITAN-28',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'CALCULATED PATIENCE · CH. 16',
    quote: "I'll move just as soon as I get it figured out. You don't think I'm playing to get beaten, do you?",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-29',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'CREDIT & REPUTATION · CH. 4',
    quote: "The idea of a young man like you, just getting a start in life, owning an interest in a yacht! You're injuring your credit at the banks - your credit and mine.",
    context: 'John D. Rockefeller, Sr. to George Gardner, in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-30',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'STEWARDSHIP & GRACE · CH. 5',
    quote: "If those who 'gain all they can' and 'save all they can,' will likewise 'give all they can,' then the more they will grow in grace.",
    context: 'Wesleyan stewardship maxim cited in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-31',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'DUTY OF THRIFT · CH. 25',
    quote: "Be careful, boys, and then you'll always be able to help unfortunate people. That is your duty, and you must never forget it.",
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },
  {
    id: 'TITAN-32',
    authorKey: 'titan',
    authorLabel: 'JOHN D. ROCKEFELLER · TITAN',
    era: 'ROCKEFELLER INSTITUTE · CH. 24',
    quote: 'There is no limit to the development of medical work.',
    context: 'John D. Rockefeller, Sr., quoted in Ron Chernow, Titan'
  },

  // --- 24 Verified Quotes from Warren Buffett ---
  {
    id: 'BUFFETT-01',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SALOMON TESTIMONY · 1991',
    quote: 'Lose money for the firm, and I will be understanding; lose a shred of reputation for the firm, and I will be ruthless.',
    context: 'Warren Buffett, Congressional Testimony on Salomon Brothers (1991)'
  },
  {
    id: 'BUFFETT-02',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 2024',
    quote: 'The cardinal sin is delaying the correction of mistakes.',
    context: 'Warren Buffett, Letter to Berkshire Hathaway Shareholders'
  },
  {
    id: 'BUFFETT-03',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'REPUTATION ASYMMETRY',
    quote: "It takes 20 years to build a reputation and five minutes to ruin it. If you think about that, you'll do things differently.",
    context: 'Warren Buffett, Chairman of Berkshire Hathaway'
  },
  {
    id: 'BUFFETT-04',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 2008',
    quote: 'Price is what you pay. Value is what you get.',
    context: 'Warren Buffett, 2008 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-05',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'FIRST HIRING FILTER',
    quote: "In looking for people to hire, you look for three qualities: integrity, intelligence, and energy. And if they don't have the first, the other two will kill you.",
    context: 'Warren Buffett on executive hiring & character'
  },
  {
    id: 'BUFFETT-06',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'COMPOUNDING CLARITY',
    quote: 'I insist on a lot of time being spent, almost every day, to just sit and think. That is very uncommon in American business. I read and think. So I do more reading and thinking, and make less impulse decisions than most people in business.',
    context: 'Warren Buffett on daily operating rhythm'
  },
  {
    id: 'BUFFETT-07',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'CIRCLE OF COMPETENCE · 1996',
    quote: 'You only have to be able to evaluate companies within your circle of competence. The size of that circle is not very important; knowing its boundaries, however, is vital.',
    context: 'Warren Buffett, 1996 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-08',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 1986',
    quote: 'We simply attempt to be fearful when others are greedy and to be greedy only when others are fearful.',
    context: 'Warren Buffett, 1986 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-09',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 2009',
    quote: 'Opportunities come infrequently. When it rains gold, put out the bucket, not the thimble.',
    context: 'Warren Buffett, 2009 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-10',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'TEMPERAMENT OVER IQ',
    quote: "We don't have to be smarter than the rest. We have to be more disciplined than the rest.",
    context: 'Warren Buffett on temperament vs. raw intellect'
  },
  {
    id: 'BUFFETT-11',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'PROTECTING BANDWIDTH',
    quote: 'The difference between successful people and really successful people is that really successful people say no to almost everything.',
    context: 'Warren Buffett on focus & capital allocation'
  },
  {
    id: 'BUFFETT-12',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'TRUE DEFINITION OF RISK',
    quote: "Risk comes from not knowing what you're doing.",
    context: 'Warren Buffett, Chairman of Berkshire Hathaway'
  },
  {
    id: 'BUFFETT-13',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'FIRST LAW OF RECOVERY',
    quote: 'The most important thing to do if you find yourself in a hole is to stop digging.',
    context: 'Warren Buffett on cutting bad positions early'
  },
  {
    id: 'BUFFETT-14',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 1992',
    quote: 'Forecasts may tell you a great deal about the forecaster; they tell you nothing about the future.',
    context: 'Warren Buffett, 1992 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-15',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'HINDSIGHT BIAS',
    quote: 'In the business world, the rearview mirror is always clearer than the windshield.',
    context: 'Warren Buffett, Chairman of Berkshire Hathaway'
  },
  {
    id: 'BUFFETT-16',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'ASYMMETRIC DECISIONS',
    quote: "You only have to do a very few things right in your life so long as you don't do too many things wrong.",
    context: 'Warren Buffett on avoiding catastrophic unforced errors'
  },
  {
    id: 'BUFFETT-17',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'GRAVITATIONAL ASSOCIATES',
    quote: "It's better to hang out with people better than you. Pick out associates whose behavior is better than yours and you'll drift in that direction.",
    context: 'Warren Buffett on choosing partners & peers'
  },
  {
    id: 'BUFFETT-18',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'PARTNERSHIP STANDARD',
    quote: 'I learned to go into business only with people whom I like, trust, and admire.',
    context: 'Warren Buffett, Berkshire Hathaway Annual Meeting'
  },
  {
    id: 'BUFFETT-19',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 1987',
    quote: "If you've been playing poker for half an hour and you still don't know who the patsy is, you're the patsy.",
    context: 'Warren Buffett, 1987 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-20',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'THE SNOWBALL PRINCIPLE',
    quote: 'Life is like a snowball. The important thing is finding wet snow and a really long hill.',
    context: 'Warren Buffett on long-horizon compounding'
  },
  {
    id: 'BUFFETT-21',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'OWNING YOUR CALENDAR',
    quote: "You've gotta keep control of your time, and you can't unless you say no. You can't let people set your agenda in life.",
    context: 'Warren Buffett on personal autonomy'
  },
  {
    id: 'BUFFETT-22',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'INFLATION-PROOF ASSET',
    quote: 'The most important investment you can make is in yourself.',
    context: 'Warren Buffett on durable human skill'
  },
  {
    id: 'BUFFETT-23',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'SHAREHOLDER LETTER · 1996',
    quote: "If you aren't thinking about owning a stock for ten years, don't even think about owning it for ten minutes.",
    context: 'Warren Buffett, 1996 Berkshire Hathaway Shareholder Letter'
  },
  {
    id: 'BUFFETT-24',
    authorKey: 'buffett',
    authorLabel: 'WARREN BUFFETT',
    era: 'COST OF CANDOR',
    quote: "Honesty is a very expensive gift. Don't expect it from cheap people.",
    context: 'Warren Buffett on trust in counterparties'
  },

  // --- 14 Verified Quotes from Lulu Cheng Meservey (Rostra / Flack) ---
  {
    id: 'LULU-01',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'GO DIRECT · ROSTRA',
    quote: "Don't let your message get diluted by your comms team, and don't depend on PR agencies to bait the media's interest. You are the founder: own your company's narrative. In short, go direct.",
    context: 'Lulu Cheng Meservey, Founder of Rostra'
  },
  {
    id: 'LULU-02',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'FLACK · STANDING OUT',
    quote: 'In this world, the real has never been more precious, refreshing, special, and rare. We need real people, building real things that actually matter, through real discipline and effort, with real outcomes in the real world.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-03',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'NARRATIVE ALPHA',
    quote: 'Narrative alpha will come from doing real things.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-04',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'ZERO TOLERANCE FOR SLOP',
    quote: 'Putting in real effort to create beautiful durable things that exhibit taste and craftsmanship, with zero tolerance for slop.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-05',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'PROOF OVER VAGUEPOSTS',
    quote: 'Showing real evidence for real outcomes, not flashy claims or vagueposts.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-06',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'COMMS FOUNDATION #1',
    quote: 'A good comms plan, violently executed, is better than a perfect plan that languishes in Google Docs.',
    context: 'Lulu Cheng Meservey, Flack: Comms Foundation #1 (Strategy)'
  },
  {
    id: 'LULU-07',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'DANGER OF PLAYING IT SAFE',
    quote: "When you avoid risks, you don't make fewer mistakes: you make different mistakes.",
    context: 'Lulu Cheng Meservey, Flack: The Danger of Playing It Safe'
  },
  {
    id: 'LULU-08',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'COMPOUNDING NARRATIVES',
    quote: "Doing something once isn't enough. Real narratives take 6, 12, 18 months to build. They require sustained effort and consistency - and patience! There are no shortcuts, but it's worth it.",
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-09',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'DIGNITY OVER CLICKS',
    quote: 'I love the big viral moments as much as anyone, but virality is never worth sacrificing quality, dignity, or taste.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-10',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'TAKING BIG SWINGS',
    quote: 'To start taking big swings, all you really need is (1) internet access, (2) a working phone.',
    context: 'Lulu Cheng Meservey, Flack: The Danger of Playing It Safe'
  },
  {
    id: 'LULU-11',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'FOUNDER CONVICTION',
    quote: "A founder's passion, vision, and conviction can't be simulated by intermediaries.",
    context: 'Lulu Cheng Meservey, Go Direct: The Manifesto'
  },
  {
    id: 'LULU-12',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'AUTHENTIC FOUNDER VOICE',
    quote: "Finding strong writers is hard, so unless you luck out, you're better off doing the writing yourself. Even if it's mid, at least it'll be mid in your voice.",
    context: 'Lulu Cheng Meservey, Go Direct: The Manifesto'
  },
  {
    id: 'LULU-13',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'DURABLE ARTIFACTS',
    quote: 'Designing real world events and artifacts, leaving people with memories that far outlast the cheap impressions generated by brainrot content troughs.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  },
  {
    id: 'LULU-14',
    authorKey: 'lulu',
    authorLabel: 'LULU CHENG MESERVEY',
    era: 'REWARD VS. GATEKEEPERS',
    quote: 'The shift began with desperados and contrarians who were fed up with gatekeepers, but the early adopters showed that going direct had way more reward than risk, and it soon became the default.',
    context: 'Lulu Cheng Meservey, Flack: Standing Out'
  }
];

const AUTHOR_FILTERS = [
  { key: 'all', label: 'ALL ARCHIVES (70)' },
  { key: 'titan', label: 'ROCKEFELLER · TITAN (32)' },
  { key: 'buffett', label: 'WARREN BUFFETT (24)' },
  { key: 'lulu', label: 'LULU CHENG (14)' }
];

const AUTHOR_THEME = {
  titan:   { tier: 'TITAN LEDGER',      col: '#38BDF8', border: 'rgba(56, 189, 248, 0.56)', bg: 'rgba(8, 22, 42, 0.95)' },
  buffett: { tier: 'OMAHA COMPOUNDER',  col: '#34D399', border: 'rgba(52, 211, 153, 0.56)', bg: 'rgba(6, 28, 24, 0.95)' },
  lulu:    { tier: 'ROSTRA DIRECT',     col: '#C084FC', border: 'rgba(192, 132, 252, 0.58)', bg: 'rgba(24, 13, 44, 0.95)' }
};

// 5 Selectable Neo-Tech Chest Calibrations spanning 0.01% (Well-Worn) -> 1.00% (Factory New)
const NEOTECH_CASES = [
  {
    key: 'ww',
    code: 'MK-I',
    name: 'WELL-WORN RELIC',
    wearLabel: 'Well-Worn',
    oddsPct: 0.01,
    basisPts: 1, // out of 10,000
    ratioTxt: '1 in 10,000',
    floatMin: 0.3800,
    floatMax: 0.4500,
    accent: '#F59E0B',
    glow: 'rgba(245, 158, 11, 0.55)',
    hueDeg: -18,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Well-Worn)'
  },
  {
    key: 'ft',
    code: 'MK-II',
    name: 'FIELD-TESTED OPS',
    wearLabel: 'Field-Tested',
    oddsPct: 0.10,
    basisPts: 10,
    ratioTxt: '1 in 1,000',
    floatMin: 0.1500,
    floatMax: 0.3800,
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.55)',
    hueDeg: 0,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Field-Tested)'
  },
  {
    key: 'cs',
    code: 'MK-III',
    name: 'CS-SPEC BENCHMARK',
    wearLabel: 'Spec-Ops Grade',
    oddsPct: 0.26,
    basisPts: 26,
    ratioTxt: '1 in 385',
    floatMin: 0.0700,
    floatMax: 0.1500,
    accent: '#5EFCE8',
    glow: 'rgba(94, 252, 232, 0.58)',
    hueDeg: 14,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (CS-Spec)'
  },
  {
    key: 'mw',
    code: 'MK-IV',
    name: 'MINIMAL WEAR',
    wearLabel: 'Minimal Wear',
    oddsPct: 0.50,
    basisPts: 50,
    ratioTxt: '1 in 200',
    floatMin: 0.0150,
    floatMax: 0.0700,
    accent: '#A855F7',
    glow: 'rgba(168, 85, 247, 0.58)',
    hueDeg: 48,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Minimal Wear)'
  },
  {
    key: 'fn',
    code: 'MK-V',
    name: 'FACTORY NEW APEX',
    wearLabel: 'Factory New',
    oddsPct: 1.00,
    basisPts: 100,
    ratioTxt: '1 in 100',
    floatMin: 0.0000,
    floatMax: 0.0150,
    accent: '#FDE047',
    glow: 'rgba(253, 224, 71, 0.65)',
    hueDeg: -28,
    artifactTitle: '★ Sovereign Chrono-Gauntlet & Damascus Blade (Factory New)'
  }
];

function cryptoRandUint32() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

function cryptoRandFloat() {
  return cryptoRandUint32() / 4294967296;
}

function cryptoRandInt(maxExclusive) {
  return Math.floor(cryptoRandFloat() * maxExclusive);
}

// ============================================================================
// Original Web Audio Neo-Tech Mechatronic & Jebait Tension Synthesizer
// ============================================================================
let _ntAudioCtx = null;
let _noiseBuf = null;

function getNeoTechAudio() {
  const muteBtn = document.getElementById('audioMuteBtn');
  if (muteBtn && muteBtn.classList.contains('is-muted')) return null;
  const volEl = document.getElementById('volumeSlider');
  const volPct = volEl ? Number(volEl.value || 65) : 65;
  if (volPct <= 1) return null;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!_ntAudioCtx) {
    _ntAudioCtx = new AC();
  }
  if (_ntAudioCtx.state === 'suspended') {
    _ntAudioCtx.resume().catch(() => {});
  }
  if (!_noiseBuf) {
    const sr = _ntAudioCtx.sampleRate;
    _noiseBuf = _ntAudioCtx.createBuffer(1, Math.floor(sr * 0.35), sr);
    const ch = _noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.09));
    }
  }
  const masterScale = Math.max(0.12, Math.min(1.0, volPct / 100));
  return { ctx: _ntAudioCtx, gainScale: masterScale };
}

// 1. Magnetic Clasp Pre-Charge & Dual Titanium Bolt Retraction
function playNeoTechEngageSound() {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.005;

    [0, 0.064].forEach((off, idx) => {
      const st = t0 + off;
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modG = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      car.type = 'triangle';
      car.frequency.setValueAtTime(idx === 0 ? 1920 : 2580, st);
      car.frequency.exponentialRampToValueAtTime(420, st + 0.044);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(4850, st);
      modG.gain.setValueAtTime(1600, st);
      modG.gain.exponentialRampToValueAtTime(10, st + 0.036);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400 + idx * 650, st);
      bp.Q.value = 3.2;

      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.11 * gainScale, st + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.054);

      mod.connect(modG);
      modG.connect(car.frequency);
      car.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      mod.start(st);
      car.start(st);
      mod.stop(st + 0.058);
      car.stop(st + 0.058);
    });

    const sweep = ctx.createOscillator();
    const sg = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(210, t0 + 0.04);
    sweep.frequency.exponentialRampToValueAtTime(1540, t0 + 0.28);
    sg.gain.setValueAtTime(0.0001, t0 + 0.04);
    sg.gain.linearRampToValueAtTime(0.055 * gainScale, t0 + 0.12);
    sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.30);
    sweep.connect(sg);
    sg.connect(ctx.destination);
    sweep.start(t0 + 0.04);
    sweep.stop(t0 + 0.31);

    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(135, t0);
    sub.frequency.exponentialRampToValueAtTime(44, t0 + 0.12);
    subG.gain.setValueAtTime(0.13 * gainScale, t0);
    subG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.13);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(t0);
    sub.stop(t0 + 0.14);
  } catch (_) {}
}

// 2. High-Precision Ceramic-Magnetic Micro-Detent Tick as Each Slot Crosses the Laser Reticle
function playNeoTechDetentTick(speedNorm, specialTier) {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.001;
    const vel = Math.max(0, Math.min(1, speedNorm));

    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modG = ctx.createGain();
    const bp = ctx.createBiquadFilter();
    const env = ctx.createGain();

    const basePitch = 2580 + vel * 1200;
    car.type = 'sine';
    car.frequency.setValueAtTime(basePitch, t0);
    car.frequency.exponentialRampToValueAtTime(940 + vel * 320, t0 + 0.021);

    mod.type = 'triangle';
    mod.frequency.setValueAtTime(basePitch * 2.73, t0);
    modG.gain.setValueAtTime(1950, t0);
    modG.gain.exponentialRampToValueAtTime(8, t0 + 0.013);

    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3050 + vel * 950, t0);
    bp.Q.value = 4.8;

    // Final slow-crawl ticks hit slightly harder and deeper for suspense
    const slowAccent = (1 - vel) * 0.042;
    const amp = (0.068 + slowAccent) * gainScale;
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.0015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.026);

    mod.connect(modG);
    modG.connect(car.frequency);
    car.connect(bp);
    bp.connect(env);
    env.connect(ctx.destination);
    mod.start(t0);
    car.start(t0);
    mod.stop(t0 + 0.028);
    car.stop(t0 + 0.028);

    const body = ctx.createOscillator();
    const bodyG = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(205 + vel * 45, t0);
    body.frequency.exponentialRampToValueAtTime(64, t0 + 0.020);
    bodyG.gain.setValueAtTime((0.055 + slowAccent * 0.5) * gainScale, t0);
    bodyG.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.023);
    body.connect(bodyG);
    bodyG.connect(ctx.destination);
    body.start(t0);
    body.stop(t0 + 0.025);

    if (specialTier === 'gold' || specialTier === 'crimson') {
      const glint = ctx.createOscillator();
      const gg = ctx.createGain();
      glint.type = 'sine';
      glint.frequency.setValueAtTime(specialTier === 'gold' ? 3951.07 : 3135.96, t0);
      gg.gain.setValueAtTime(0.0001, t0);
      gg.gain.linearRampToValueAtTime(0.054 * gainScale, t0 + 0.003);
      gg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      glint.connect(gg);
      gg.connect(ctx.destination);
      glint.start(t0);
      glint.stop(t0 + 0.12);
    }
  } catch (_) {}
}

// 3. Crimson/Gold Jebait Anomaly Riser & False-Hope Heartbeat Surge!
function playNeoTechJebaitSurge(durSec = 1.45) {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.005;

    // Ascending shimmer tension carrier (gives huge false hope that Gold is locking in!)
    const riser = ctx.createOscillator();
    const riser2 = ctx.createOscillator();
    const rg = ctx.createGain();
    riser.type = 'sine';
    riser2.type = 'triangle';
    riser.frequency.setValueAtTime(440, t0);
    riser.frequency.exponentialRampToValueAtTime(1760, t0 + durSec);
    riser2.frequency.setValueAtTime(659.25, t0);
    riser2.frequency.exponentialRampToValueAtTime(2637.02, t0 + durSec);

    rg.gain.setValueAtTime(0.0001, t0);
    rg.gain.linearRampToValueAtTime(0.062 * gainScale, t0 + durSec * 0.72);
    rg.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec + 0.08);

    riser.connect(rg);
    riser2.connect(rg);
    rg.connect(ctx.destination);
    riser.start(t0);
    riser2.start(t0);
    riser.stop(t0 + durSec + 0.1);
    riser2.stop(t0 + durSec + 0.1);

    // Double sub-bass radar heartbeat thumps
    [0.0, 0.36, 0.76].forEach((beatOff, idx) => {
      if (beatOff >= durSec) return;
      const st = t0 + beatOff;
      const hb = ctx.createOscillator();
      const hg = ctx.createGain();
      hb.type = 'sine';
      hb.frequency.setValueAtTime(98 + idx * 10, st);
      hb.frequency.exponentialRampToValueAtTime(38, st + 0.16);
      hg.gain.setValueAtTime((0.11 + idx * 0.02) * gainScale, st);
      hg.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
      hb.connect(hg);
      hg.connect(ctx.destination);
      hb.start(st);
      hb.stop(st + 0.19);
    });
  } catch (_) {}
}

// 4. Jebait Slip / Deflate Sound when the laser creeps 8px off the Gold tile!
function playNeoTechJebaitSlip() {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.002;
    const drop = ctx.createOscillator();
    const dg = ctx.createGain();
    drop.type = 'triangle';
    drop.frequency.setValueAtTime(880, t0);
    drop.frequency.exponentialRampToValueAtTime(196, t0 + 0.24);
    dg.gain.setValueAtTime(0.065 * gainScale, t0);
    dg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
    drop.connect(dg);
    dg.connect(ctx.destination);
    drop.start(t0);
    drop.stop(t0 + 0.27);
  } catch (_) {}
}

// 5. Final Hydraulic Chest Unlatch & Payoff Reveal Sound
function playNeoTechUnlatchReveal(isGoldWin, wasJebaited) {
  try {
    const au = getNeoTechAudio();
    if (!au) return;
    const { ctx, gainScale } = au;
    const t0 = ctx.currentTime + 0.005;

    if (wasJebaited && !isGoldWin) {
      playNeoTechJebaitSlip();
    }

    [0, 0.048, 0.098].forEach((off, idx) => {
      const st = t0 + off;
      const pin = ctx.createOscillator();
      const pg = ctx.createGain();
      pin.type = 'triangle';
      pin.frequency.setValueAtTime(2200 - idx * 360, st);
      pin.frequency.exponentialRampToValueAtTime(520, st + 0.036);
      pg.gain.setValueAtTime(0.085 * gainScale, st);
      pg.gain.exponentialRampToValueAtTime(0.0001, st + 0.042);
      pin.connect(pg);
      pg.connect(ctx.destination);
      pin.start(st);
      pin.stop(st + 0.045);
    });

    if (_noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = _noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(3800, t0 + 0.08);
      hp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t0 + 0.08);
      ng.gain.linearRampToValueAtTime(0.06 * gainScale, t0 + 0.10);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(ctx.destination);
      src.start(t0 + 0.08);
    }

    if (isGoldWin) {
      const sub = ctx.createOscillator();
      const sg = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, t0 + 0.08);
      sub.frequency.exponentialRampToValueAtTime(36, t0 + 0.65);
      sg.gain.setValueAtTime(0.18 * gainScale, t0 + 0.08);
      sg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.70);
      sub.connect(sg);
      sg.connect(ctx.destination);
      sub.start(t0 + 0.08);
      sub.stop(t0 + 0.72);

      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1760.0];
      notes.forEach((hz, i) => {
        const st = t0 + 0.10 + i * 0.055;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(hz, st);
        og.gain.setValueAtTime(0.0001, st);
        og.gain.linearRampToValueAtTime(0.085 * gainScale, st + 0.015);
        og.gain.exponentialRampToValueAtTime(0.0001, st + 1.05);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 1.08);
      });
    } else {
      [739.99, 1108.73].forEach((hz, i) => {
        const st = t0 + 0.14 + i * 0.055;
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        og.gain.setValueAtTime(0.0001, st);
        og.gain.linearRampToValueAtTime(0.052 * gainScale, st + 0.01);
        og.gain.exponentialRampToValueAtTime(0.0001, st + 0.44);
        osc.connect(og);
        og.connect(ctx.destination);
        osc.start(st);
        osc.stop(st + 0.46);
      });
    }
  } catch (_) {}
}

// ============================================================================
// State & Non-Repeating Shuffle Bags for All 70 Operator Quotes
// ============================================================================
let _selectedCaseIdx = 2; // Default MK-III 0.26% CS-Spec Benchmark
let _authorFilter = 'all';
let _turboMode = false;
let _isSpinning = false;
let _spinRaf = 0;
let _totalUnboxed = 0;
let _goldUnboxed = 0;
const _quoteBagsByFilter = { all: [], titan: [], buffett: [], lulu: [] };
const _collectedIds = new Set();
const _recentDrops = [];

function pullNextOperatorQuote() {
  const key = AUTHOR_FILTERS.some(f => f.key === _authorFilter) ? _authorFilter : 'all';
  let bag = _quoteBagsByFilter[key];
  if (!bag || bag.length === 0) {
    const matchingIndices = [];
    ARCHIVE_QUOTES.forEach((q, idx) => {
      if (key === 'all' || q.authorKey === key) matchingIndices.push(idx);
    });
    for (let i = matchingIndices.length - 1; i > 0; i--) {
      const j = cryptoRandInt(i + 1);
      const tmp = matchingIndices[i];
      matchingIndices[i] = matchingIndices[j];
      matchingIndices[j] = tmp;
    }
    _quoteBagsByFilter[key] = matchingIndices;
    bag = matchingIndices;
  }
  const qIdx = bag.pop();
  const item = ARCHIVE_QUOTES[qIdx] || ARCHIVE_QUOTES[0];
  _collectedIds.add(item.id);
  return item;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function buildReelTileMarkup(tile) {
  if (tile.special === 'gold') {
    return `<div class="nt-reel-tile nt-tile-gold">
      <div class="nt-tile-top mono"><span>★ SPECIAL</span><span>${tile.caseSpec.oddsPct.toFixed(2)}%</span></div>
      <div class="nt-tile-art-wrap">
        <img src="assets/neotech-gold-special.webp" alt="" decoding="async" draggable="false" />
      </div>
      <div class="nt-tile-bot">
        <div class="nt-tile-title">SOVEREIGN GOLD</div>
        <div class="nt-tile-sub mono">${escapeHtml(tile.caseSpec.wearLabel).toUpperCase()}</div>
      </div>
    </div>`;
  }
  if (tile.special === 'crimson') {
    return `<div class="nt-reel-tile nt-tile-crimson">
      <div class="nt-tile-top mono"><span>◆ COVERT</span><span>RED ANOMALY</span></div>
      <div class="nt-tile-art-wrap crimson-art">
        <img src="assets/neotech-gold-special.webp" alt="" decoding="async" draggable="false" />
      </div>
      <div class="nt-tile-bot">
        <div class="nt-tile-title">CRIMSON PROTOTYPE</div>
        <div class="nt-tile-sub mono">CLASSIFIED RELIC</div>
      </div>
    </div>`;
  }
  const ed = tile.edition;
  return `<div class="nt-reel-tile" style="--nt-ed-col:${ed.col};--nt-ed-bdr:${ed.border};--nt-ed-bg:${ed.bg};">
    <div class="nt-tile-top mono"><span>${escapeHtml(tile.quoteId)}</span><span>ARCHIVE</span></div>
    <div class="nt-tile-chip-svg" aria-hidden="true">
      <svg viewBox="0 0 80 56">
        <rect x="10" y="8" width="60" height="40" rx="5" fill="none" stroke="${ed.col}" stroke-width="1.3" stroke-opacity="0.75"/>
        <path d="M18 20 H62 M18 28 H54 M18 36 H44" stroke="${ed.col}" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.85"/>
        <circle cx="58" cy="35" r="4.5" fill="none" stroke="#F8C471" stroke-width="1.3"/>
      </svg>
    </div>
    <div class="nt-tile-bot">
      <div class="nt-tile-title">${escapeHtml(ed.tier)}</div>
      <div class="nt-tile-sub mono">${escapeHtml(tile.authorShort || 'OPERATOR ARCHIVE')}</div>
    </div>
  </div>`;
}

function renderAuthorFilterRow() {
  const row = document.getElementById('ntAuthorFilterRow');
  if (!row) return;
  row.innerHTML = AUTHOR_FILTERS.map(f => {
    const active = f.key === _authorFilter;
    return `<button type="button" class="nt-author-pill mono ${active ? 'active' : ''}" data-author="${f.key}">${f.label}</button>`;
  }).join('');

  row.querySelectorAll('.nt-author-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      if (_isSpinning) return;
      _authorFilter = btn.getAttribute('data-author') || 'all';
      playNeoTechDetentTick(0.85, null);
      renderAuthorFilterRow();
    });
  });
}

function renderCaseSelectorRow() {
  const wrap = document.getElementById('ntCaseTierRow');
  if (!wrap) return;
  wrap.innerHTML = NEOTECH_CASES.map((c, idx) => {
    const active = idx === _selectedCaseIdx;
    return `<button type="button" class="nt-case-tier-btn ${active ? 'active' : ''}" data-case-idx="${idx}" style="--nt-c-acc:${c.accent};--nt-c-glow:${c.glow};">
      <span class="nt-ct-top mono"><span>${c.code}</span><span class="nt-ct-odds">${c.oddsPct.toFixed(2)}% GOLD</span></span>
      <span class="nt-ct-name">${c.name}</span>
      <span class="nt-ct-sub mono">${c.wearLabel} · ${c.ratioTxt}</span>
    </button>`;
  }).join('');

  wrap.querySelectorAll('.nt-case-tier-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (_isSpinning) return;
      _selectedCaseIdx = Number(btn.getAttribute('data-case-idx')) || 0;
      playNeoTechDetentTick(0.85, null);
      syncBonusCaseTelemetry();
      renderCaseSelectorRow();
    });
  });
}

function syncBonusCaseTelemetry() {
  const c = NEOTECH_CASES[_selectedCaseIdx] || NEOTECH_CASES[2];
  const stage = document.getElementById('ntBonusStageWrap');
  if (stage) {
    stage.style.setProperty('--nt-active-acc', c.accent);
    stage.style.setProperty('--nt-active-glow', c.glow);
    stage.style.setProperty('--nt-chest-hue', `${c.hueDeg}deg`);
  }
  const badge = document.getElementById('ntActiveCaseBadge');
  if (badge) {
    badge.textContent = `${c.code} · ${c.name} // ${c.oddsPct.toFixed(2)}% GOLD (${c.ratioTxt}) · FLOAT ${c.floatMin.toFixed(2)}-${c.floatMax.toFixed(2)}`;
  }
  const stats = document.getElementById('ntArchiveProgressPill');
  if (stats) {
    stats.textContent = `ARCHIVES: ${_collectedIds.size} / ${ARCHIVE_QUOTES.length} · UNBOXED: ${_totalUnboxed}${_goldUnboxed > 0 ? ` · ★ GOLD: ${_goldUnboxed}` : ''}`;
  }
  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  if (unboxBtn && !_isSpinning) {
    unboxBtn.textContent = `⚡ UNBOX ${c.code} VAULT (${c.oddsPct.toFixed(2)}% GOLD)`;
  }
}

function renderRecentHistoryStrip() {
  const strip = document.getElementById('ntRecentDropsStrip');
  if (!strip) return;
  if (!_recentDrops.length) {
    strip.innerHTML = `<span class="mono text-[9.5px]" style="color:rgba(148,163,184,0.82);">RECENT UNBOXINGS: Open a Neo-Tech Vault to collect 70 non-repeating excerpts from Rockefeller's Titan, Warren Buffett & Lulu Cheng Meservey (or pull a 0.01% - 1.00% Sovereign Gold Special Item).</span>`;
    return;
  }
  strip.innerHTML = _recentDrops.slice(0, 8).map((d, idx) => {
    if (d.isGold) {
      return `<button type="button" class="nt-hist-chip is-gold mono" data-hist-idx="${idx}">★ GOLD · ${d.wearLabel} (${d.floatStr})</button>`;
    }
    return `<button type="button" class="nt-hist-chip mono" data-hist-idx="${idx}" style="border-color:${d.col};">${d.id} · ${d.authorLabel.split('·')[0].trim()}</button>`;
  }).join('');

  strip.querySelectorAll('.nt-hist-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const item = _recentDrops[Number(chip.getAttribute('data-hist-idx')) || 0];
      if (item) showOutcomeCard(item, false);
    });
  });
}

function showOutcomeCard(outcome, animatePop = true) {
  const card = document.getElementById('ntOutcomeCard');
  if (!card) return;
  card.classList.remove('hidden', 'pop-in', 'is-gold-win');
  if (animatePop) {
    void card.offsetWidth;
    card.classList.add('pop-in');
  }

  if (outcome.isGold) {
    card.classList.add('is-gold-win');
    card.innerHTML = `
      <div class="nt-out-gold-layout">
        <div class="nt-out-gold-img-wrap">
          <img src="assets/neotech-gold-special.webp" alt="Sovereign Gold Special Item" decoding="async" />
        </div>
        <div class="nt-out-gold-body">
          <div class="nt-out-eyebrow mono" style="color:#FDE047;">★★★★★ EXCEEDINGLY RARE SPECIAL ITEM UNBOXED (${outcome.oddsPct.toFixed(2)}% ODDS · ${outcome.ratioTxt})</div>
          <h3 class="nt-out-gold-title">${escapeHtml(outcome.artifactTitle)}</h3>
          <div class="nt-float-grid mono">
            <div class="nt-float-cell"><span>WEAR RATING</span><strong>${escapeHtml(outcome.wearLabel.toUpperCase())}</strong></div>
            <div class="nt-float-cell"><span>IEEE WEAR FLOAT</span><strong>${outcome.floatStr}</strong></div>
            <div class="nt-float-cell"><span>PATTERN SEED</span><strong>#${outcome.patternSeed}</strong></div>
            <div class="nt-float-cell"><span>VAULT SERIES</span><strong>${outcome.caseCode}</strong></div>
          </div>
          <div class="nt-float-bar-wrap">
            <div class="nt-float-bar-gradient"></div>
            <div class="nt-float-bar-marker" style="left:${Math.min(99, Math.max(1, outcome.floatVal * 100)).toFixed(2)}%;"></div>
          </div>
          <div class="nt-out-actions">
            <button type="button" class="deal-action-primary mono nt-unbox-again-btn">⚡ UNBOX ANOTHER VAULT ↻</button>
          </div>
        </div>
      </div>`;
  } else {
    const jebaitNote = outcome.jebaitTag
      ? `<span class="nt-jebait-aftermath-pill mono">${escapeHtml(outcome.jebaitTag)}</span>`
      : '';
    card.innerHTML = `
      <div class="nt-out-quote-layout" style="--nt-q-col:${outcome.col};">
        <div class="nt-out-quote-top mono">
          <div class="flex items-center flex-wrap gap-2">
            <span class="nt-out-q-badge" style="color:${outcome.col};border-color:${outcome.border};">📂 ${escapeHtml(outcome.id)} // ${escapeHtml(outcome.authorLabel)}</span>
            ${jebaitNote}
          </div>
          <span class="nt-out-q-count">ARCHIVE ${_collectedIds.size} OF ${ARCHIVE_QUOTES.length} UNLOCKED</span>
        </div>
        <blockquote class="nt-titan-blockquote">“${escapeHtml(outcome.quote)}”</blockquote>
        <div class="nt-out-quote-foot">
          <span class="nt-out-cite mono">${escapeHtml(outcome.era)} · ${escapeHtml(outcome.context.toUpperCase())}</span>
          <button type="button" class="deal-action-primary mono nt-unbox-again-btn">⚡ UNBOX NEXT CHEST ↻</button>
        </div>
      </div>`;
  }

  const againBtn = card.querySelector('.nt-unbox-again-btn');
  if (againBtn) {
    againBtn.addEventListener('click', () => triggerNeoTechUnbox());
  }
}

// 2-stage high-drama cinematic deceleration curve:
// Fast early launch + extended 2.4-second agonizing millimeter-by-millimeter endgame crawl!
function cinematicUnboxEase(t) {
  const fastLaunch = 1 - Math.pow(1 - t, 6.1);
  const longCrawl = 1 - Math.pow(1 - t, 2.35);
  return 0.84 * fastLaunch + 0.16 * longCrawl;
}

function setJebaitAlertState(stageEl, viewportEl, chestEl, bannerEl, mode, text) {
  const clsList = ['nt-jebait-gold', 'nt-jebait-crimson'];
  [stageEl, viewportEl, chestEl].forEach(el => {
    if (!el) return;
    el.classList.remove(...clsList);
    if (mode === 'gold') el.classList.add('nt-jebait-gold');
    else if (mode === 'crimson') el.classList.add('nt-jebait-crimson');
  });
  if (bannerEl) {
    if (!mode) {
      bannerEl.classList.remove('visible', 'is-crimson', 'is-gold');
    } else {
      bannerEl.textContent = text;
      bannerEl.classList.remove('is-crimson', 'is-gold');
      bannerEl.classList.add('visible', mode === 'crimson' ? 'is-crimson' : 'is-gold');
    }
  }
}

export function triggerNeoTechUnbox() {
  if (_isSpinning) return;
  const stageWrap = document.getElementById('ntBonusStageWrap');
  const reelViewport = document.getElementById('ntReelViewport');
  const reelTrack = document.getElementById('ntReelTrack');
  const chestHero = document.getElementById('ntChestHeroBox');
  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  const outcomeCard = document.getElementById('ntOutcomeCard');
  const jebaitBanner = document.getElementById('ntJebaitAlertBanner');
  if (!reelViewport || !reelTrack) return;

  _isSpinning = true;
  if (_spinRaf) cancelAnimationFrame(_spinRaf);
  setJebaitAlertState(stageWrap, reelViewport, chestHero, jebaitBanner, null, '');

  const activeCase = NEOTECH_CASES[_selectedCaseIdx] || NEOTECH_CASES[2];
  const spinWager = placeFreePlaySalonWager(false);
  if (unboxBtn) {
    unboxBtn.disabled = true;
    unboxBtn.textContent = `UNSEALING ${activeCase.code} // MAGNETIC LOCKS DISENGAGED...`;
  }
  if (outcomeCard) outcomeCard.classList.add('hidden');
  if (chestHero) {
    chestHero.classList.remove('unsealing');
    void chestHero.offsetWidth;
    chestHero.classList.add('unsealing');
  }

  playNeoTechEngageSound();

  // True cryptographic 10,000-basis-point roll (1 bp = 0.01%, 100 bp = 1.00%)
  const rollBp = cryptoRandInt(10000);
  const isGoldWin = rollBp < activeCase.basisPts;

  // Decide whether this non-winning spin triggers a dramatic Crimson/Gold Jebait (~42% chance)!
  const triggerJebait = !isGoldWin && (cryptoRandFloat() < 0.42);
  // Pick Jebait pattern:
  //   'overshoot_gold': ★ GOLD sits at WIN_INDEX - 1; laser lingers on Gold for ~1.3s then creeps 9px past!
  //   'overshoot_crimson': ◆ CRIMSON COVERT sits at WIN_INDEX - 1; flashes crimson-red alarm then slips past!
  //   'shortfall_gold': ★ GOLD sits at WIN_INDEX + 1; laser crawls right up to 9px shy of Gold border and stops!
  let jebaitKind = null;
  if (triggerJebait) {
    const r = cryptoRandFloat();
    jebaitKind = r < 0.44 ? 'overshoot_gold' : (r < 0.74 ? 'overshoot_crimson' : 'shortfall_gold');
  }

  const WIN_INDEX = 67;
  const TOTAL_TILES = 78;
  const TILE_W = 148;
  const TILE_GAP = 10;
  const STEP_PX = TILE_W + TILE_GAP;

  const chosenQuote = isGoldWin ? null : pullNextOperatorQuote();
  const authorKeys = ['titan', 'buffett', 'lulu'];
  const authorShorts = { titan: 'ROCKEFELLER', buffett: 'W. BUFFETT', lulu: 'LULU CHENG' };

  const tiles = [];
  for (let i = 0; i < TOTAL_TILES; i++) {
    if (i === WIN_INDEX) {
      if (isGoldWin) {
        tiles.push({ special: 'gold', caseSpec: activeCase });
      } else {
        const ak = chosenQuote.authorKey;
        tiles.push({
          special: null,
          edition: AUTHOR_THEME[ak] || AUTHOR_THEME.titan,
          quoteId: chosenQuote.id,
          authorShort: authorShorts[ak]
        });
      }
    } else if (jebaitKind === 'overshoot_gold' && i === WIN_INDEX - 1) {
      tiles.push({ special: 'gold', caseSpec: activeCase });
    } else if (jebaitKind === 'overshoot_crimson' && i === WIN_INDEX - 1) {
      tiles.push({ special: 'crimson', caseSpec: activeCase });
    } else if (jebaitKind === 'shortfall_gold' && i === WIN_INDEX + 1) {
      tiles.push({ special: 'gold', caseSpec: activeCase });
    } else {
      // Mid-reel visual decoys (Gold & Crimson Covert) passing by at high/medium speed
      const allowDecoy = Math.abs(i - WIN_INDEX) >= 3 && i > 6;
      const rollDecoy = cryptoRandInt(24);
      if (allowDecoy && rollDecoy === 0) {
        tiles.push({ special: 'gold', caseSpec: activeCase });
      } else if (allowDecoy && rollDecoy === 1) {
        tiles.push({ special: 'crimson', caseSpec: activeCase });
      } else {
        const ak = _authorFilter === 'all'
          ? authorKeys[(i + cryptoRandInt(3)) % 3]
          : _authorFilter;
        const samplePool = ARCHIVE_QUOTES.filter(q => q.authorKey === ak);
        const sampleQ = samplePool[(i * 7 + cryptoRandInt(5)) % samplePool.length] || ARCHIVE_QUOTES[0];
        tiles.push({
          special: null,
          edition: AUTHOR_THEME[ak] || AUTHOR_THEME.titan,
          quoteId: sampleQ.id,
          authorShort: authorShorts[ak]
        });
      }
    }
  }

  // Calibrate sub-tile landing position to maximize Jebait near-border agony!
  let subSlotJitter;
  let jebaitTag = '';
  if (jebaitKind === 'overshoot_gold') {
    // Land just 7px to 17px past the left border of WIN_INDEX (meaning it spent over a second inside GOLD at WIN_INDEX-1!)
    subSlotJitter = -(TILE_W * 0.5) + (7 + cryptoRandFloat() * 10);
    jebaitTag = '⚠️ JEBAITED // SLIPPED +9PX PAST ★ SOVEREIGN GOLD';
  } else if (jebaitKind === 'overshoot_crimson') {
    subSlotJitter = -(TILE_W * 0.5) + (7 + cryptoRandFloat() * 11);
    jebaitTag = '⚠️ JEBAITED // SLIPPED +10PX PAST ◆ CRIMSON PROTOTYPE';
  } else if (jebaitKind === 'shortfall_gold') {
    // Stop just 7px to 16px short of the right border right next to ★ GOLD at WIN_INDEX+1!
    subSlotJitter = (TILE_W * 0.5) - (7 + cryptoRandFloat() * 9);
    jebaitTag = '⚠️ JEBAITED // STOPPED 8PX SHORT OF ★ SOVEREIGN GOLD';
  } else {
    subSlotJitter = (cryptoRandFloat() - 0.5) * (TILE_W * 0.68);
  }

  let finalOutcome;
  if (isGoldWin) {
    const rawFloat = activeCase.floatMin + cryptoRandFloat() * (activeCase.floatMax - activeCase.floatMin);
    const patternSeed = String(1 + cryptoRandInt(999)).padStart(3, '0');
    finalOutcome = {
      isGold: true,
      oddsPct: activeCase.oddsPct,
      ratioTxt: activeCase.ratioTxt,
      wearLabel: activeCase.wearLabel,
      floatVal: rawFloat,
      floatStr: rawFloat.toFixed(6),
      patternSeed,
      caseCode: activeCase.code,
      artifactTitle: activeCase.artifactTitle
    };
  } else {
    const winEd = AUTHOR_THEME[chosenQuote.authorKey] || AUTHOR_THEME.titan;
    finalOutcome = {
      isGold: false,
      id: chosenQuote.id,
      authorLabel: chosenQuote.authorLabel,
      era: chosenQuote.era,
      quote: chosenQuote.quote,
      context: chosenQuote.context,
      col: winEd.col,
      border: winEd.border,
      jebaitTag
    };
  }

  reelTrack.innerHTML = tiles.map(buildReelTileMarkup).join('');
  reelViewport.classList.add('active-spin');

  const vpWidth = Math.max(300, reelViewport.clientWidth || 720);
  const targetCenterPx = WIN_INDEX * STEP_PX + TILE_W * 0.5 + subSlotJitter;
  const startCenterPx = 2 * STEP_PX + TILE_W * 0.5;
  const totalTravelPx = targetCenterPx - startCenterPx;

  // Drawn-out 8.15-second dramatic spin (2.65s in Turbo mode)
  const durationMs = _turboMode ? 2650 : 8150;
  const startTs = performance.now();
  let lastCrossedSlot = Math.floor(startCenterPx / STEP_PX);
  let jebaitFired = false;

  const stepFrame = (now) => {
    const elapsed = now - startTs;
    const t = Math.min(1, Math.max(0, elapsed / durationMs));
    const ease = cinematicUnboxEase(t);
    const curCenterPx = startCenterPx + totalTravelPx * ease;
    const translateX = (vpWidth * 0.5) - curCenterPx;

    reelTrack.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

    const curSlot = Math.floor((curCenterPx + TILE_GAP * 0.5) / STEP_PX);
    if (curSlot > lastCrossedSlot) {
      const speedNorm = Math.max(0, 1 - t);
      const crossedTile = tiles[Math.min(tiles.length - 1, curSlot)];
      playNeoTechDetentTick(speedNorm, crossedTile ? crossedTile.special : null);
      lastCrossedSlot = curSlot;
    }

    // Trigger Crimson/Gold Overdrive Flash on BOTH real Gold hits AND Jebait spins during final crawl!
    if (!jebaitFired && (isGoldWin || triggerJebait) && curSlot >= WIN_INDEX - 2) {
      jebaitFired = true;
      const flashStyle = jebaitKind === 'overshoot_crimson' ? 'crimson' : 'gold';
      const alertText = flashStyle === 'crimson'
        ? '⚠️ CRIMSON ANOMALY SIGNATURE DETECTED // LOCKING CARRIER...'
        : '⚠️ SOVEREIGN GOLD SIGNATURE DETECTED // HOLD FOR LOCK...';
      setJebaitAlertState(stageWrap, reelViewport, chestHero, jebaitBanner, flashStyle, alertText);
      playNeoTechJebaitSurge(_turboMode ? 0.65 : 1.55);
      if (unboxBtn) {
        unboxBtn.textContent = flashStyle === 'crimson'
          ? '⚠️ RED ANOMALY CARRIER SPIKE...'
          : '★ GOLD CARRIER SIGNAL DETECTED...';
      }
    }

    if (t < 1) {
      _spinRaf = requestAnimationFrame(stepFrame);
    } else {
      _isSpinning = false;
      _spinRaf = 0;
      _totalUnboxed += 1;
      if (isGoldWin) _goldUnboxed += 1;
      _recentDrops.unshift(finalOutcome);
      if (_recentDrops.length > 16) _recentDrops.pop();

      if (isGoldWin) {
        setJebaitAlertState(stageWrap, reelViewport, chestHero, jebaitBanner, 'gold', '★★★★★ SOVEREIGN GOLD LOCKED!');
      } else {
        setJebaitAlertState(stageWrap, reelViewport, chestHero, jebaitBanner, null, '');
      }

      const tileEls = reelTrack.children;
      if (tileEls[WIN_INDEX]) {
        tileEls[WIN_INDEX].classList.add('winning-stop');
      }

      playNeoTechUnlatchReveal(isGoldWin, triggerJebait);
      const jackpotMult = Math.round(100 / Math.max(0.01, activeCase.oddsPct));
      if (isGoldWin) {
        spawnCasinoChipFountain(undefined, undefined, 42);
        if (typeof window.__fireArenaWinSparks === 'function') {
          const rc = reelViewport.getBoundingClientRect();
          window.__fireArenaWinSparks(rc.left + rc.width * 0.5, rc.top + rc.height * 0.5, 86);
        }
      }
      settleSalonOutcome({
        wager: spinWager,
        won: isGoldWin,
        multiplier: isGoldWin ? jackpotMult : 0,
        beadLabel: isGoldWin ? `★ ${activeCase.code} GOLD` : (triggerJebait ? `⚠️ ${finalOutcome.id}` : `📦 ${finalOutcome.id}`),
        beadKind: isGoldWin ? 'gold' : (triggerJebait ? 'jebait' : 'quote'),
        dealerCall: isGoldWin
          ? `JACKPOT!! Table 01 unboxed ${activeCase.artifactTitle} (${jackpotMult}× Salon Jackpot)!`
          : (triggerJebait
              ? `PIT BOSS: Close call! Laser slipped past rarity border into ${finalOutcome.id} (${finalOutcome.authorLabel}).`
              : `DEALER: Unlocked ${finalOutcome.id} (${finalOutcome.authorLabel}).`),
        isOfficialTicket: false
      });

      if (unboxBtn) {
        unboxBtn.disabled = false;
      }
      syncBonusCaseTelemetry();
      renderRecentHistoryStrip();
      showOutcomeCard(finalOutcome, true);
    }
  };

  _spinRaf = requestAnimationFrame(stepFrame);
}

export function switchCardArenaSubMode(mode) {
  const isBonus = mode === 'bonus';
  const cardView = document.getElementById('cdClassicCardView');
  const bonusView = document.getElementById('ntBonusStageWrap');
  const btnCards = document.getElementById('modeSwitchCardsBtn');
  const btnBonus = document.getElementById('modeSwitchBonusBtn');

  if (cardView) cardView.classList.toggle('hidden', isBonus);
  if (bonusView) bonusView.classList.toggle('hidden', !isBonus);
  if (btnCards) btnCards.classList.toggle('active', !isBonus);
  if (btnBonus) btnBonus.classList.toggle('active', isBonus);

  if (isBonus) {
    initNeoTechBonusCase();
    syncBonusCaseTelemetry();
  }
}

export function initNeoTechBonusCase() {
  const stage = document.getElementById('ntBonusStageWrap');
  if (!stage || stage.__ntWired) return;
  stage.__ntWired = true;

  renderCaseSelectorRow();
  renderAuthorFilterRow();
  syncBonusCaseTelemetry();
  renderRecentHistoryStrip();

  // Populate initial standby conveyor preview
  const reelTrack = document.getElementById('ntReelTrack');
  if (reelTrack && !reelTrack.children.length) {
    const activeCase = NEOTECH_CASES[_selectedCaseIdx];
    const previewKeys = ['titan', 'buffett', 'lulu'];
    const shorts = { titan: 'ROCKEFELLER', buffett: 'W. BUFFETT', lulu: 'LULU CHENG' };
    const previewTiles = [];
    for (let i = 0; i < 16; i++) {
      if (i === 4) {
        previewTiles.push({ special: 'gold', caseSpec: activeCase });
      } else if (i === 7) {
        previewTiles.push({ special: 'crimson', caseSpec: activeCase });
      } else {
        const ak = previewKeys[i % 3];
        const sample = ARCHIVE_QUOTES.find(q => q.authorKey === ak) || ARCHIVE_QUOTES[0];
        previewTiles.push({
          special: null,
          edition: AUTHOR_THEME[ak],
          quoteId: sample.id,
          authorShort: shorts[ak]
        });
      }
    }
    reelTrack.innerHTML = previewTiles.map(buildReelTileMarkup).join('');
  }

  const unboxBtn = document.getElementById('ntUnboxMainBtn');
  if (unboxBtn) unboxBtn.addEventListener('click', () => triggerNeoTechUnbox());

  const chestHero = document.getElementById('ntChestHeroBox');
  if (chestHero) {
    chestHero.addEventListener('click', () => triggerNeoTechUnbox());
  }

  const turboBtn = document.getElementById('ntTurboToggleBtn');
  if (turboBtn) {
    turboBtn.addEventListener('click', () => {
      _turboMode = !_turboMode;
      turboBtn.classList.toggle('active', _turboMode);
      turboBtn.textContent = _turboMode ? '⚡ TURBO 2.6s: ON' : '⚡ TURBO 2.6s: OFF';
      playNeoTechDetentTick(0.9, null);
    });
  }

  const btnCards = document.getElementById('modeSwitchCardsBtn');
  const btnBonus = document.getElementById('modeSwitchBonusBtn');
  const openBonusQuick = document.getElementById('openBonusCaseQuickBtn');
  if (btnCards) btnCards.addEventListener('click', () => switchCardArenaSubMode('cards'));
  if (btnBonus) btnBonus.addEventListener('click', () => switchCardArenaSubMode('bonus'));
  if (openBonusQuick) {
    openBonusQuick.addEventListener('click', () => {
      switchCardArenaSubMode('bonus');
    });
  }
}
