import type { WorldContent } from '../types'

const content: WorldContent = {
  id: 'brain',
  levels: [
    {
      id: 'brain-1', kind: 'mcq', title: 'Pattern Finder',
      brief: 'Every pattern has a rule. Discover the rule and predict what comes next.',
      instructions: 'Study the sequence and choose the item that comes next.',
      questions: [
        { prompt: 'What comes next?', tokens: [{ shape: 'circle' }, { shape: 'square' }, { shape: 'circle' }, { shape: 'square' }, { shape: 'circle' }], options: ['Triangle', 'Square', 'Circle', 'Hexagon'], optionTokens: [{ shape: 'triangle' }, { shape: 'square' }, { shape: 'circle' }, { shape: 'hex' }], answer: 1, why: 'The shapes alternate: circle, square, circle, square…' },
        { prompt: 'What comes next?', tokens: [{ shape: 'hex', color: 'cyan' }, { shape: 'hex', color: 'violet' }, { shape: 'hex', color: 'gold' }, { shape: 'hex', color: 'cyan' }, { shape: 'hex', color: 'violet' }], options: ['Cyan', 'Violet', 'Gold', 'White'], optionTokens: [{ shape: 'hex', color: 'cyan' }, { shape: 'hex', color: 'violet' }, { shape: 'hex', color: 'gold' }, { shape: 'hex', color: 'white' }], answer: 2, why: 'The colours repeat in threes: cyan, violet, gold.' },
        { prompt: 'What comes next?', tokens: [{ shape: 'dots', count: 1 }, { shape: 'dots', count: 2 }, { shape: 'dots', count: 3 }, { shape: 'dots', count: 4 }], options: ['4 dots', '6 dots', '5 dots', '1 dot'], optionTokens: [{ shape: 'dots', count: 4 }, { shape: 'dots', count: 6 }, { shape: 'dots', count: 5 }, { shape: 'dots', count: 1 }], answer: 2, why: 'One more dot each time: 1, 2, 3, 4, 5.' },
        { prompt: 'Which way does the next arrow point?', tokens: [{ shape: 'arrow', rot: 0 }, { shape: 'arrow', rot: 90 }, { shape: 'arrow', rot: 180 }], options: ['Up', 'Right', 'Down', 'Left'], optionTokens: [{ shape: 'arrow', rot: 0 }, { shape: 'arrow', rot: 90 }, { shape: 'arrow', rot: 180 }, { shape: 'arrow', rot: 270 }], answer: 3, why: 'The arrow turns a quarter clockwise each step: up, right, down, left.' },
      ],
    },
    {
      id: 'brain-2', kind: 'numpad', title: 'Number Master',
      brief: 'Numbers hide clever puzzles. Use the holo-keypad to enter each answer.',
      instructions: 'Type your answer on the keypad and press ENTER.',
      questions: [
        { prompt: '2, 4, 6, 8, ?', answer: 10, why: 'Add 2 each time.' },
        { prompt: '7 + ? = 15', answer: 8, why: '15 − 7 = 8.' },
        { prompt: 'Half of 64 = ?', answer: 32, why: '64 ÷ 2 = 32.' },
        { prompt: '5, 10, 20, 40, ?', answer: 80, why: 'Double each time.' },
        { prompt: 'A tray has 3 rows of 4 chips. How many chips?', answer: 12, why: '3 × 4 = 12.' },
      ],
    },
    {
      id: 'brain-3', kind: 'memory', title: 'Memory Matrix',
      brief: 'The matrix flashes a pattern of lights. Watch carefully, then repeat it in order.',
      instructions: 'Watch the cells light up, then tap them in the same order.',
      grid: 3, rounds: [3, 4, 5],
    },
    {
      id: 'brain-4', kind: 'mcq', title: 'Logic Explorer',
      brief: 'Think step by step. Use pure logic to crack each question.',
      instructions: 'Read carefully and choose the answer that must be true.',
      questions: [
        { prompt: 'All robots are machines. Robo-7 is a robot. So Robo-7 is…', options: ['a human', 'a machine', 'a plant', 'not sure'], answer: 1, why: 'Every robot is a machine, and Robo-7 is a robot.' },
        { prompt: 'Arun is taller than Bala. Bala is taller than Charan. Who is the shortest?', options: ['Arun', 'Bala', 'Charan', 'All equal'], answer: 2, why: 'Arun > Bala > Charan, so Charan is the shortest.' },
        { prompt: 'If today is Monday, what day is it after 3 days?', options: ['Wednesday', 'Thursday', 'Friday', 'Sunday'], answer: 1, why: 'Tuesday, Wednesday, Thursday.' },
        { prompt: 'Which one is the odd one out?', options: ['Keyboard', 'Mouse', 'Monitor', 'Banana'], answer: 3, why: 'The others are computer devices.' },
        { prompt: 'A light is OFF. You press its switch 5 times. Is it ON or OFF?', options: ['ON', 'OFF'], answer: 0, why: 'Each press flips it. After an odd number of presses it is ON.' },
      ],
    },
    {
      id: 'brain-5', kind: 'mixed', title: 'Brain Champion',
      brief: 'The final arena mixes everything: patterns, numbers, memory and logic.',
      instructions: 'Clear every challenge in a row to become the Brain Champion.',
      steps: [
        { kind: 'mcq', questions: [{ prompt: 'What comes next?', tokens: [{ shape: 'triangle', color: 'gold' }, { shape: 'triangle', color: 'gold' }, { shape: 'diamond', color: 'cyan' }, { shape: 'triangle', color: 'gold' }, { shape: 'triangle', color: 'gold' }], options: ['Gold triangle', 'Cyan diamond', 'Violet circle', 'White square'], optionTokens: [{ shape: 'triangle', color: 'gold' }, { shape: 'diamond', color: 'cyan' }, { shape: 'circle', color: 'violet' }, { shape: 'square', color: 'white' }], answer: 1, why: 'Two triangles, then a diamond. The pattern repeats.' }] },
        { kind: 'numpad', questions: [{ prompt: '1, 4, 9, 16, ?', answer: 25, why: 'Square numbers: 1², 2², 3², 4², 5².' }, { prompt: '100 − 37 = ?', answer: 63, why: '100 − 37 = 63.' }] },
        { kind: 'memory', grid: 3, rounds: [4] },
        { kind: 'mcq', questions: [{ prompt: 'A coder writes 3 apps every 2 days. How many apps in 6 days?', options: ['6', '9', '12', '3'], answer: 1, why: '6 days is 3 lots of 2 days, so 3 × 3 = 9 apps.' }] },
      ],
    },
  ],
}
export default content
