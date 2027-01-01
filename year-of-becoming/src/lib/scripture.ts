export const SCRIPTURES = [
  {
    ref: "Jeremiah 29:11",
    text: "For I know the thoughts that I think toward you, says the Lord, thoughts of peace, and not of evil, to give you hope and a future.",
  },
  {
    ref: "Proverbs 16:3",
    text: "Commit your works to the Lord, and your thoughts shall be established.",
  },
  {
    ref: "Philippians 1:6",
    text: "Being confident of this very thing, that he who began a good work in you will complete it until the day of Jesus Christ.",
  },
  {
    ref: "Isaiah 41:10",
    text: "Don’t be afraid, for I am with you. Don’t be dismayed, for I am your God. I will strengthen you. Yes, I will help you.",
  },
  {
    ref: "Psalm 37:5",
    text: "Commit your way to the Lord. Trust also in him, and he will do this.",
  },
  {
    ref: "Lamentations 3:22-23",
    text: "It is because of the Lord’s loving kindnesses that we are not consumed, because his compassion doesn’t fail. They are new every morning. Great is your faithfulness.",
  },
  {
    ref: "Colossians 3:23",
    text: "And whatever you do, work heartily, as for the Lord, and not for men.",
  },
  {
    ref: "Micah 6:8",
    text: "He has shown you, O man, what is good. What does the Lord require of you, but to act justly, to love mercy, and to walk humbly with your God?",
  },
  {
    ref: "Psalm 90:17",
    text: "Let the favour of the Lord our God be on us. Establish the work of our hands for us. Yes, establish the work of our hands.",
  },
  {
    ref: "Romans 12:2",
    text: "Don’t be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.",
  },
  {
    ref: "Joshua 1:9",
    text: "Haven’t I commanded you? Be strong and courageous. Don’t be afraid. Don’t be dismayed, for the Lord your God is with you wherever you go.",
  },
  {
    ref: "Proverbs 3:5-6",
    text: "Trust in the Lord with all your heart, and don’t lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight.",
  },
];

export const MOTIVATIONS = [
  "God is at the centre. You are building with intention.",
  "Small, faithful steps still become a beautiful year.",
  "You do not have to do everything perfectly. You are becoming.",
  "Consistency is a quiet kind of devotion.",
  "The life you are praying for is being shaped in ordinary days.",
  "Gratitude keeps the work from becoming only pressure.",
  "Your wedding day matters. So does the marriage you are preparing for.",
  "A home, a business, a softer heart — all of it can be built with care.",
  "Rest is part of discipline, not a pause from it.",
  "2027 is for growing into the woman you are called to become.",
];

export function scriptureFor(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86400000);
  return SCRIPTURES[day % SCRIPTURES.length];
}
