import { themeOf } from "@/designs/registry";
import type { CategoryId } from "@/designs/types";
import type { Design } from "./design";
import { getDayTime } from "./time";

/* Lines that take turns on the live countdown, written for this app.
   They stand where the theme keeps its message, so they stay short: one line on every screen. */

export const MAX_QUOTE = 46;
/** How long each one stays, in seconds. */
export const QUOTE_SECONDS = 20;

interface Pool { always: readonly string[]; /** Only from December to the end of January. */ season: readonly string[] }

/** Provinces: courage, work, home, and the new year. */
const PLACES: Pool = {
  always: [
    "Start small. Start today.", "Slow steps still climb the mountain.", "Work quietly. Let the harvest speak.", "One good hour can turn a whole day.",
    "Be proud of how far you have come.", "The river never asks if it will arrive.", "Every temple began with a single stone.", "Rest if you must, then go on.",
    "Do it scared. Do it anyway.", "Your future is watching what you do now.", "Learn one new thing before tonight.", "Dream big, then wake up early.",
    "Small savings, big doors.", "Help someone up on your way up.", "Rice grows one season at a time. So do you.", "The road gets easier once you are on it.",
    "Discipline is love for your future self.", "Remember where you come from. Then fly.", "Try again, a little wiser this time.", "Kind hands build strong villages.",
  ],
  season: [
    "New year, same roots, taller tree.", "Leave the worry in the old year.", "A new year is a field ready to plant.", "Make this the year you finally begin.",
    "Carry the lesson. Put down the weight.", "Health, peace and good luck to your home.", "365 new mornings, and all of them yours.", "May this year bring you home more often.",
    "The best chapter can start at midnight.", "Thank the old year. Welcome the new one.", "New year, new courage.", "Wish big. Then work for it.",
  ],
};

const MOODS: Record<CategoryId, Pool> = {
  single: {
    always: ["My own company is good company.", "I am not waiting. I am living.", "Table for one, best seat in the house.", "Free is a beautiful way to be.", "I choose me, and it feels like home.", "No one to ask, everywhere to go.", "Peace looks good on me.", "I am whole, not half of anything.", "Love yourself loudly today.", "My heart is resting, not empty."],
    season: ["This year, I take myself everywhere.", "New year, and my heart is all mine.", "My resolution is more of me."],
  },
  couple: {
    always: ["You and me, and the rest can wait.", "Two hearts, one road.", "Everywhere is home if you are there.", "I still look for you in every room.", "Your hand fits mine. That is the plan.", "Us, on an ordinary day. Perfect.", "My best days all have you in them.", "Love is who you call first.", "Side by side is my favorite place.", "We laugh the same way now."],
    season: ["Another year, and it is still you.", "My first hug of the year is taken.", "All my wishes have your name in them."],
  },
  "broken-heart": {
    always: ["It is okay to miss them and move on.", "Tears are not weakness. They are rain.", "You will laugh again, and mean it.", "Healing is slow. It is still healing.", "Some goodbyes save you.", "You loved well. That was never a mistake.", "Be gentle with yourself tonight.", "The ache gets quieter. I promise.", "You lost someone, not yourself.", "One day this will be only a story."],
    season: ["Let the old year keep the pain.", "A new year does not need you healed.", "Next year has room for joy again."],
  },
  "long-distance": {
    always: ["Far from my eyes, never from my heart.", "Every night is one night less.", "Miles are only numbers.", "I fall asleep to your voice.", "We share one moon, and that helps.", "Save me the seat next to you.", "Worth every hour of waiting.", "The next hug will be a long one.", "You are my favorite notification.", "Love travels faster than planes."],
    season: ["This is the year we close the distance.", "Two midnights, one wish.", "Meet me somewhere in the new year."],
  },
  crush: {
    always: ["I like you. There, the wall knows now.", "You walked by. I forgot my own name.", "I smile at my phone. It is your fault.", "I take the long way to pass you.", "Say hi. The worst answer is a story.", "My heart does a little run for you.", "I know your laugh from across the room.", "Do you ever look back too?", "One look, and my whole day is good.", "Maybe you like me too. Maybe."],
    season: ["New year, new courage to say hello.", "My wish this year has your smile.", "This year I will text first."],
  },
  "fall-in-love": {
    always: ["I did not plan you. I am so glad.", "It feels like the first warm day.", "Everything is softer since you.", "I think about you between thoughts.", "You make ordinary Tuesdays glow.", "So this is what the songs meant.", "I fell slowly, then all at once.", "My heart learned your name by itself.", "Stay a little longer. Or always.", "You feel like somewhere I have been."],
    season: ["The year began, and so did we.", "My favorite surprise of the year: you.", "New year, and I am falling still."],
  },
  "love-alone": {
    always: ["I love you quietly. That is enough.", "You will never know, and that is fine.", "I am happy when you are happy.", "Some letters are written to be kept.", "I learned to love without holding.", "Your name is still my softest word.", "Loving you taught me to be patient.", "The heart keeps its own secrets.", "I wave from far away. You smile.", "One day I will love someone who stays."],
    season: ["I wish you a good year, from afar.", "This year I keep some love for me.", "New year, same quiet heart."],
  },
  family: {
    always: ["Home is people, not a place.", "Mom already knows. Call her anyway.", "Dad says it with a full tank of fuel.", "The rice is ready. Come home.", "We argue, we eat, we love.", "Family is the first friend you get.", "Hug your parents a little longer today.", "Grandma's kitchen fixes everything.", "No door here is ever locked for you.", "Together is the best thing we own."],
    season: ["Same family, one more year together.", "May everyone at this table stay well.", "The best gift is everyone at home."],
  },
  friend: {
    always: ["Friends are the family you choose.", "You bring the jokes, I bring the snacks.", "We will be loud and old together.", "Real friends know, and still stay.", "Call the friend you have been missing.", "Good friends make bad days funny.", "No plans, good people, great night.", "I would share my last fries with you.", "Our group chat deserves an award.", "Thank you for staying on my side."],
    season: ["New year, same crew.", "More trips, fewer excuses this year.", "To the friends who made this year good."],
  },
  "in-relationship": {
    always: ["Still my favorite hello.", "Thank you for choosing me every day.", "We grow, and we grow together.", "I love us on quiet evenings.", "You are my calm and my adventure.", "Love is listening, even when tired.", "Same team, always.", "I would say yes to you again.", "We fix things. We do not leave.", "You know me, and you love me still."],
    season: ["One more year of choosing you.", "New year, same hand to hold.", "Our best year is still ahead of us."],
  },
};

/** Everything that fits the theme on this day. The mood follows the picture, not the status picked for the words. */
export function quotesFor(d: Design, now: Date): string[] {
  const theme = themeOf(d), pool = theme.place ? PLACES : MOODS[theme.category];
  const { dayOfYear, month } = getDayTime(now);
  return month === "December" || dayOfYear <= 31 ? [...pool.always, ...pool.season] : [...pool.always];
}

/** In random order. The one people have just read never comes straight back. */
export function shuffleQuotes(list: readonly string[], last?: string | null): string[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  if (out.length > 1 && out[0] === last) out.push(out.shift()!);
  return out;
}

/** Someone who emptied the message wants no words there, so quotes stay away too. */
export const showsQuotes = (d: Design) => d.quotes && d.text.message !== "";
