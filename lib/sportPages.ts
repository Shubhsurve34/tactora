/**
 * Copy for the per-sport landing pages (/tactics-board/<sport>). Written for
 * coaches searching for "<sport> tactics board", so each page says plainly
 * what the board does for that sport.
 */

import type { SportId } from "./sports";

export type SportPage = {
  /** Search-style heading, e.g. "Kabaddi tactics board". */
  heading: string;
  intro: string;
  tools: string[];
  highlights: string[];
};

export const SPORT_PAGES: Record<SportId, SportPage> = {
  football: {
    heading: "Football tactics board",
    intro: "Draw football moves step by step on a 105 × 68 m pitch and play them back. Tactora works out space control, team shape in metres and the offside line live as you drag.",
    tools: ["Runs", "Passes", "Press and space zones", "Marking links", "Text notes"],
    highlights: ["Six formations from 4-3-3 to 3-5-2", "Live offside line, cover shadows and passing lanes", "Full pitch, attacking half and final-third views", "Ready-made moves: overlaps, gegenpress, third-man runs and corners"],
  },
  futsal: {
    heading: "Futsal tactics board",
    intro: "Plan futsal rotations and set plays on a real 40 × 20 m court. Build each step of a move, play it back and share it with one link.",
    tools: ["Runs", "Passes", "Press and space zones", "Marking links", "Text notes"],
    highlights: ["1-2-1, 2-2, 3-1 and 4-0 set-ups", "Space control and passing lanes on the court", "Half-court view for attacking patterns", "A ready-made pivot wall pass to start from"],
  },
  sevens: {
    heading: "7-a-side football tactics board",
    intro: "A tactics board sized for 7-a-side football: 55 × 37 m, keeper plus six, with the same step-by-step animation and live analysis as the full game.",
    tools: ["Runs", "Passes", "Press and space zones", "Marking links", "Text notes"],
    highlights: ["2-3-1, 3-2-1, 2-1-2-1 and 3-1-2 formations", "Team shape and space control in metres", "Great for grassroots and five-a-side leagues", "A ready-made switch-and-overload move"],
  },
  cricket: {
    heading: "Cricket field placement board",
    intro: "Set cricket fields on a full oval with the 30-yard circle and named fielding positions. Tactora checks your field against the T20 fielding restrictions as you move fielders.",
    tools: ["Shots", "Runs", "Throws", "Gaps", "Text notes"],
    highlights: ["Pace, spin, death-overs and defensive fields", "Powerplay and later-overs circle limits checked live", "Leg-side behind-square rule", "A ready-made cover drive for two"],
  },
  basketball: {
    heading: "Basketball play designer",
    intro: "Draw basketball plays on a FIBA court with proper diagram symbols: cuts, passes, dribbles and screens. Play them back step by step and share them with your team.",
    tools: ["Cuts", "Passes", "Dribbles", "Screens", "Help zones", "Guard links"],
    highlights: ["5-out, 4-out 1-in, Horns and 1-3-1 offense sets", "Man-to-man, 2-3, 3-2 and 1-3-1 defenses", "Paint and spacing check", "A ready-made pick and roll"],
  },
  hockey: {
    heading: "Field hockey tactics board",
    intro: "Plan field hockey shapes and set pieces on a 91.4 × 55 m blue turf with shooting circles and 23 m lines.",
    tools: ["Runs", "Passes", "Press and space zones", "Marking links", "Text notes"],
    highlights: ["4-3-3, 3-3-1-3, 4-4-2 and full-press shapes", "Space control and passing lanes", "Half and final-23 views", "A ready-made penalty corner slap and deflect"],
  },
  handball: {
    heading: "Handball tactics board",
    intro: "Draw handball attacks against real defensive systems on a 40 × 20 m court with the 6 m area and the dashed 9 m line.",
    tools: ["Runs", "Passes", "Blocks", "Press and space zones", "Marking links"],
    highlights: ["3-3 and 2-4 attack against 6-0, 5-1 and 3-2-1 defence", "Pivot blocks drawn with proper symbols", "Half-court view", "A ready-made pivot block for the back"],
  },
  volleyball: {
    heading: "Volleyball rotation tool",
    intro: "Set volleyball rotations, serve receive and defence on an 18 × 9 m court. Tactora flags overlap faults at the serve, so you can check a rotation before you teach it.",
    tools: ["Player moves", "Serves", "Passes and sets", "Attacks", "Target zones"],
    highlights: ["Serve receive, serving and base defence", "Live rotation (overlap) check for both teams", "Named roles: setter, outside, middle, opposite, libero", "A ready-made quick middle attack"],
  },
  kabaddi: {
    heading: "Kabaddi tactics board",
    intro: "Plan kabaddi raids and defensive chains on a 13 × 10 m mat with baulk lines, bonus lines and lobbies. Tactora tells you when a bonus counts and when a super tackle is on.",
    tools: ["Raid paths", "Tackles", "Trap zones", "Text notes"],
    highlights: ["Named positions: corners, covers, ins and centre", "Standard arc, deep defence and side blocks", "Raid check: baulk, bonus with 6+ defenders, super tackle", "A ready-made running hand touch"],
  },
  rugby: {
    heading: "Rugby tactics board",
    intro: "Draw rugby union plays on a 100 × 70 m pitch with in-goals, 22s and dashed 10, 5 and 15 m lines. Tactora draws the offside line through the ball and flags defenders who are offside and runners ahead of the ball.",
    tools: ["Run lines", "Passes", "Kicks", "Rush zones", "Tackles", "Text notes"],
    highlights: ["Phase attack, scrum and lineout set-ups, shirts 1 to 15", "Flat line, scrum and lineout defence", "Offside line check for both teams", "A ready-made scrum move: the 13 on the inside ball"],
  },
  netball: {
    heading: "Netball tactics board",
    intro: "Plan netball centre passes and circle play on a 30.5 × 15.25 m court in thirds. Tactora knows every position's playing area and flags anyone who strays offside.",
    tools: ["Leads", "Passes", "Shots", "Space", "Zones", "Marks"],
    highlights: ["Named positions: GS, GA, WA, C, WD, GD, GK", "Centre pass and circle set-ups for both teams", "Playing-area check for every position", "A ready-made centre pass to the circle"],
  },
  ultimate: {
    heading: "Ultimate frisbee playbook",
    intro: "Draw ultimate frisbee plays on a 64 × 37 m field with 18 m end zones and brick marks. Set up a vertical or horizontal stack, then play the cuts and throws back step by step.",
    tools: ["Cuts", "Throws", "Hucks", "Lanes", "Zones", "Marks"],
    highlights: ["Vertical stack, horizontal stack and pull set-ups", "Person D, cup zone and pull defence", "Space control and throwing lanes", "A ready-made vertical stack score"],
  },
};
