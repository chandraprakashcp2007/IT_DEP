import type { WorldContent } from '../types'

const content: WorldContent = {
  id: 'circuit',
  levels: [
    {
      id: 'circuit-1', kind: 'mcq', title: 'Component Explorer',
      brief: 'Every gadget is built from tiny components. Identify each one on the lab bench.',
      instructions: 'Look closely at the component and choose its name.',
      questions: [
        { prompt: 'Which component is this?', art: 'resistor', options: ['Capacitor', 'Resistor', 'Diode', 'Battery'], answer: 1, why: 'A resistor has coloured bands that tell its value. It limits the flow of current.' },
        { prompt: 'Which component is this?', art: 'led', options: ['LED', 'Bulb', 'Switch', 'Resistor'], answer: 0, why: 'An LED (Light Emitting Diode) has a long leg (+) and a short leg (−).' },
        { prompt: 'Which component is this?', art: 'capacitor', options: ['Battery', 'Fuse', 'Capacitor', 'LED'], answer: 2, why: 'A capacitor stores electric charge and releases it quickly.' },
        { prompt: 'Which component is this?', art: 'battery', options: ['Battery', 'Resistor', 'Speaker', 'Switch'], answer: 0, why: 'A battery supplies the voltage that pushes current around a circuit.' },
        { prompt: 'Which component is this?', art: 'switch', options: ['Capacitor', 'Diode', 'Switch', 'LED'], answer: 2, why: 'A switch opens or closes the circuit, turning things on and off.' },
      ],
    },
    {
      id: 'circuit-2', kind: 'wire', title: 'Circuit Connection',
      brief: 'Current only flows in a complete loop. Wire up the components to light the LED.',
      instructions: 'Tap one terminal, then another, to draw a wire. Tap a wire to remove it. Then press TEST.',
      rounds: [
        {
          prompt: 'Make a loop: battery → resistor → LED → back to the battery.',
          components: [
            { id: 'bat', kind: 'battery', x: 18, y: 50, terminals: ['+', '-'] },
            { id: 'res', kind: 'resistor', x: 50, y: 18, terminals: ['a', 'b'] },
            { id: 'led', kind: 'led', x: 82, y: 50, terminals: ['+', '-'] },
          ],
        },
        {
          prompt: 'Add a switch to the loop, test it, then close the switch to switch on the light.',
          components: [
            { id: 'bat', kind: 'battery', x: 18, y: 50, terminals: ['+', '-'] },
            { id: 'res', kind: 'resistor', x: 50, y: 16, terminals: ['a', 'b'] },
            { id: 'led', kind: 'led', x: 82, y: 50, terminals: ['+', '-'] },
            { id: 'sw', kind: 'switch', x: 50, y: 84, terminals: ['a', 'b'] },
          ],
        },
      ],
    },
    {
      id: 'circuit-3', kind: 'match', title: 'Electronic Detective',
      brief: 'Engineers draw circuits with symbols. Decode each symbol.',
      instructions: 'Tap a symbol, then tap its name. Match all six.',
      prompt: 'Match each circuit symbol to its component.',
      pairs: [
        { left: 'Resistor symbol', art: 'sym-resistor', right: 'Resistor', why: 'A zig-zag line (or a rectangle) means resistor.' },
        { left: 'Battery symbol', art: 'sym-battery', right: 'Battery', why: 'Long and short lines: the long line is +.' },
        { left: 'LED symbol', art: 'sym-led', right: 'LED', why: 'A diode triangle with arrows showing light coming out.' },
        { left: 'Switch symbol', art: 'sym-switch', right: 'Switch', why: 'A line that can lift open, breaking the circuit.' },
        { left: 'Capacitor symbol', art: 'sym-capacitor', right: 'Capacitor', why: 'Two parallel plates with a small gap.' },
        { left: 'Ground symbol', art: 'sym-ground', right: 'Ground', why: 'Stacked lines getting shorter: the 0 V reference point.' },
      ],
    },
    {
      id: 'circuit-4', kind: 'ohm', title: 'Voltage Challenge',
      brief: 'Ohm’s law: Current = Voltage ÷ Resistance. Tune the circuit to hit the target current.',
      instructions: 'Slide to adjust the value. Watch the meter, then press LOCK IN when the current matches.',
      rounds: [
        { solveFor: 'V', fixed: 2, targetI: 3, min: 0, max: 12, why: 'I = V ÷ R → 6 V ÷ 2 Ω = 3 A.' },
        { solveFor: 'V', fixed: 4, targetI: 2, min: 0, max: 12, why: 'I = V ÷ R → 8 V ÷ 4 Ω = 2 A.' },
        { solveFor: 'R', fixed: 9, targetI: 3, min: 1, max: 10, why: 'R = V ÷ I → 9 V ÷ 3 A = 3 Ω.' },
      ],
    },
    {
      id: 'circuit-5', kind: 'tiles', title: 'Light Up the Circuit',
      brief: 'The power grid is scrambled. Rotate the circuit tiles to carry current from the battery to the bulb.',
      instructions: 'Tap a tile to rotate it. Glowing tiles are powered. Light the bulb to win.',
      puzzles: [
        {
          cols: 3, rows: 3,
          tiles: [
            { t: 'source', r: 1, s: 0 }, { t: 'straight', r: 1, s: 1 }, { t: 'corner', r: 2, s: 2 },
            { t: 'corner', r: 0, s: 1 }, { t: 'tee', r: 0, s: 2 }, { t: 'straight', r: 0, s: 1 },
            { t: 'straight', r: 1, s: 0 }, { t: 'corner', r: 1, s: 3 }, { t: 'sink', r: 0, s: 0 },
          ],
        },
        {
          cols: 4, rows: 4,
          tiles: [
            { t: 'corner', r: 0, s: 2 }, { t: 'straight', r: 0, s: 1 }, { t: 'tee', r: 2, s: 1 }, { t: 'sink', r: 2, s: 0 },
            { t: 'corner', r: 1, s: 1 }, { t: 'straight', r: 1, s: 1 }, { t: 'corner', r: 2, s: 3 }, { t: 'straight', r: 0, s: 1 },
            { t: 'straight', r: 0, s: 1 }, { t: 'corner', r: 3, s: 1 }, { t: 'corner', r: 0, s: 2 }, { t: 'corner', r: 3, s: 2 },
            { t: 'source', r: 0, s: 0 }, { t: 'tee', r: 1, s: 2 }, { t: 'straight', r: 1, s: 1 }, { t: 'corner', r: 2, s: 1 },
          ],
        },
        {
          cols: 5, rows: 4,
          tiles: [
            { t: 'source', r: 1, s: 0 }, { t: 'straight', r: 1, s: 1 }, { t: 'tee', r: 1, s: 2 }, { t: 'empty', r: 0, s: 0 }, { t: 'corner', r: 0, s: 1 },
            { t: 'corner', r: 2, s: 1 }, { t: 'corner', r: 1, s: 2 }, { t: 'corner', r: 3, s: 1 }, { t: 'straight', r: 0, s: 1 }, { t: 'tee', r: 0, s: 1 },
            { t: 'straight', r: 1, s: 1 }, { t: 'straight', r: 0, s: 1 }, { t: 'corner', r: 2, s: 2 }, { t: 'corner', r: 3, s: 3 }, { t: 'straight', r: 0, s: 1 },
            { t: 'corner', r: 0, s: 3 }, { t: 'corner', r: 0, s: 2 }, { t: 'straight', r: 1, s: 1 }, { t: 'straight', r: 1, s: 3 }, { t: 'sink', r: 3, s: 0 },
          ],
        },
      ],
    },
  ],
}
export default content
