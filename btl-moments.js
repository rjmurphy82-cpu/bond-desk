// Teachable moments for the Class Backtest Run. Shared by the teacher board and the student screens.
// Dated moments fire when the playback reaches that month. Any number shown with them (how far the
// S&P 500 is off its high, its last 12 months) is computed from the real data on screen, not typed here.
export const EVENTS = {
  "2013-12": { t: "2013: a huge year", d: "The S&P 500 jumped more than 30% in one year. Steady, boring, up.", ask: "Did your rules keep up? If you trailed this year, would you have stuck with your theory, or switched to whatever was winning?", kind: "boom" },
  "2016-01": { t: "The 2015 to 2016 slump", d: "Oil prices crashed and China's economy slowed. Stocks slid for months.", ask: "Did anyone's rules sell? Is anyone buying?", kind: "drop" },
  "2017-12": { t: "2017: the calmest year", d: "The S&P 500 went up every single month of 2017. No scares at all.", ask: "Calm years tempt people to take more risk. Is anyone tempted to drop their bonds or their stop loss right now?", kind: "boom" },
  "2018-12": { t: "The late 2018 drop", d: "Worries about rising interest rates and a trade war. Stocks fell three months in a row.", ask: "Whose rules sold? Will they get back in before the rebound?", kind: "drop" },
  "2019-12": { t: "2019: the rebound", d: "Right after the scary drop, 2019 turned into one of the best years of the decade.", ask: "Anyone who panicked and sold last December missed this. Did your rules get you back in? How fast?", kind: "boom" },
  "2020-03": { t: "The COVID crash", d: "The fastest crash in history. In a few weeks, everyone was selling.", ask: "Whose rules sold? Whose held? What does your pledge say to do right now?", kind: "drop" },
  "2020-08": { t: "Back to new highs", d: "Only five months after the crash, the S&P 500 hit a new all-time high.", ask: "Is anyone still sitting in the money market account? What would get them back in?", kind: "boom" },
  "2021-12": { t: "Peak hype", d: "Meme stocks, crypto and big tech all soared. It felt like you couldn't lose.", ask: "When everyone around you is getting rich, what do your rules say? Is anyone tempted to break them and go all in?", kind: "boom" },
  "2022-09": { t: "The 2022 slide", d: "Inflation and rising interest rates. This time stocks AND bonds fell together.", ask: "Did your bonds protect you this time? Whose theory held up best, and why?", kind: "drop" },
  "2023-12": { t: "The AI rally", d: "A handful of giant tech companies drove most of the market's gains this year.", ask: "If only a few stocks are winning, who owns them? Is owning the whole market a strength or a weakness here?", kind: "boom" },
  "2025-04": { t: "The tariff shock", d: "Stocks dropped almost 20% in a few days in early April on tariff news, then bounced back within weeks.", ask: "Monthly checks barely saw it. Is checking once a month a strength or a weakness?", kind: "drop" }
};
// Moments that come from the class's own numbers, built on the teacher board as the run plays.
export const DYNAMIC = {
  half: { t: "Halfway there", d: "Five years down, five to go.", ask: "Predict: who will be in first place at the end? How many theories will beat the S&P 500? Would you trade theories with anyone right now?" },
  pledge: { t: "Pledge check", ask: "This is exactly the moment pledges are for. Would they really keep it? What would you do?" },
  lead: { t: "New leader" }
};
export const GUT = [["yes", "I'd stick with my rules"], ["unsure", "I'm not sure"], ["no", "I'd break my rules"]];
