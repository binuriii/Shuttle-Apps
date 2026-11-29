// HowWeWork.js — copy + tiny state (edit the text freely)
import { ref } from 'vue'

export const howWeWorkContent = {
  title: 'How we like to work',
  intro:
    'Working at Shuttle Apps means making fewer things, and making each one properly. These three ideas guide how we work together.',
  items: [
    {
      title: 'Keep it simple',
      text: 'We would rather do one thing beautifully than ten things badly. That goes for our apps and for how we work.',
      chip: { title: 'One focus this week', sub: 'Nine ideas parked for later' },
    },
    {
      title: 'Care about the details',
      text: 'The small things people feel but rarely notice are what make an app a pleasure to use. We take the time to get them right.',
      chip: { title: '4 of 4 details checked', sub: 'Before anything ships' },
    },
    {
      title: 'Say it plainly',
      text: 'We are honest and clear, with each other and with the people who use our apps. No jargon, no spin.',
      chip: { title: 'Plain words only', sub: 'No jargon, no spin' },
    },
  ],
}

/** Which principle is shown in the preview. Hover, focus or tap an item to change it. */
export function useHowWeWork() {
  const active = ref(0)
  const select = (i) => { active.value = i }
  return { active, select }
}