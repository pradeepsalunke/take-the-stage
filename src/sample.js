// A made-up run for people without a microphone. Always labelled as a sample.
import { STEP } from './speech.js'
export const SAMPLE = 'The best advice I ignored was from my grandmother. She said, write things down. I said, basically, I will remember. You know what happened. I forgot a birthday, a train and, like, one very important exam form. So now I basically carry a small notebook. And people trust you more when you write down what they say. They feel heard. It was never about memory. It was about paying attention.'
export function sampleMic() {
  let t = 0; const gaps = [[7.6, 9.2], [15, 16.3], [23.4, 25.1]]
  return { rms() { t += STEP; if (t < 0.9 || gaps.some(([a, b]) => t > a && t < b) || t > 28.8) return 0.003; return Math.max(0.004, 0.05 + 0.035 * Math.sin(t * 9) * Math.sin(t * 2.1) + 0.02 * Math.sin(t * 23) - (Math.sin(t * 5.3) > 0.93 ? 0.05 : 0)) }, close() {} }
}
export const sampleLevels = () => { const m = sampleMic(); return Array.from({ length: 30 / STEP }, () => m.rms()) }
