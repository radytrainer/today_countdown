import type { CategoryId } from "./types";

export interface Category {
  id: CategoryId;
  label: string;
  /** Shown while picking a status. */
  blurb: string;
  headline: string;
  caption: string;
  nameA: string;
  nameB: string;
  /** The first one is the default message; all feed the daily quote. */
  quotes: string[];
}

export const CATEGORIES: Category[] = [
  {
    id: "single", label: "Single", blurb: "Independent and doing great",
    headline: "Today is your day", caption: "solo era", nameA: "Me, myself & I", nameB: "",
    quotes: ["Nobody to wait for. Go make it a good one.", "Your own company is a very good table to sit at.", "Freedom looks like an unplanned afternoon.", "Be the plot, not the plus-one."],
  },
  {
    id: "couple", label: "Couple", blurb: "Two people, one calendar",
    headline: "Together, all day long", caption: "you & me", nameA: "You", nameB: "Me",
    quotes: ["Every hour is better when it is split two ways.", "Ordinary days are where we keep the good stuff.", "Hold my hand, we have a few hours left.", "Home is wherever your laugh is."],
  },
  {
    id: "broken-heart", label: "Broken heart", blurb: "It hurts, and it will pass",
    headline: "This day ends too", caption: "healing", nameA: "", nameB: "",
    quotes: ["You only have to get through what is left of today.", "Some nights the bravest thing you do is sleep.", "Broken is not the same as finished.", "Miss them today. Need them a little less tomorrow."],
  },
  {
    id: "long-distance", label: "Long distance", blurb: "Different skies, same clock",
    headline: "One day closer to you", caption: "miles away", nameA: "You", nameB: "Me",
    quotes: ["When this reaches zero, we are one day closer.", "Your good morning is my good night, and I love both.", "Distance is just a long way of saying wait for me.", "Same moon. Look up when you miss me."],
  },
  {
    id: "crush", label: "Crush", blurb: "Butterflies, constantly",
    headline: "I still have time to say hi", caption: "it's a crush", nameA: "Me", nameB: "You",
    quotes: ["You smiled at me at 9:14. I have been useless since.", "I rehearsed hello eleven times today.", "My stomach is a butterfly sanctuary.", "If you are reading this, yes, it is about you."],
  },
  {
    id: "fall-in-love", label: "Falling in love", blurb: "Everything looks pink",
    headline: "Falling for you", caption: "in love", nameA: "You", nameB: "Me",
    quotes: ["Every hour today, another petal opens.", "I was going to be sensible, and then you laughed.", "It happened slowly, and then before lunch.", "Suddenly every song knows your name."],
  },
  {
    id: "love-alone", label: "Loving alone", blurb: "Quiet, one-sided, still love",
    headline: "I loved you quietly today", caption: "just me", nameA: "", nameB: "",
    quotes: ["Some love never asks to be answered.", "I kept a seat for you beside the water.", "The moon does not need the sea to notice.", "I will put this feeling down when the day does."],
  },
  {
    id: "family", label: "Family", blurb: "The people who save you a plate",
    headline: "Be home for dinner", caption: "our family", nameA: "All of us", nameB: "",
    quotes: ["The best part of today is around this table.", "We are loud, late and always on each other's side.", "Call your mom. There is still time.", "Leave the light on, somebody is always coming home."],
  },
  {
    id: "friend", label: "Friends", blurb: "Your favorite bad influences",
    headline: "Plans? We are the plan", caption: "besties", nameA: "You", nameB: "The crew",
    quotes: ["There is still time to do something silly today.", "Ten years from now, we will still be telling this one.", "Send the voice note. All six minutes of it.", "Friends: free therapy, terrible advice."],
  },
  {
    id: "in-relationship", label: "In a relationship", blurb: "Official, happy, still flirting",
    headline: "Still choosing you", caption: "taken", nameA: "You", nameB: "Me",
    quotes: ["Same person, brand new day. I would pick you again.", "Love is a decision we keep making over breakfast.", "Not perfect. Ours.", "You are my favorite part of the schedule."],
  },
];

export const getCategory = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

/** A different quote every day, the same one all day long. */
export const dailyQuote = (id: CategoryId, dayOfYear: number) => {
  const { quotes } = getCategory(id);
  return quotes[dayOfYear % quotes.length];
};
