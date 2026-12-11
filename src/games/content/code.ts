import type { WorldContent } from '../types'

const content: WorldContent = {
  id: 'code',
  levels: [
    {
      id: 'code-1', kind: 'mcq', title: 'Logic Starter',
      brief: 'Computers follow instructions exactly. Predict what each program prints.',
      instructions: 'Read the Python code and choose the output.',
      questions: [
        { prompt: 'What does this program print?', code: 'x = 5\ny = 3\nprint(x + y)', options: ['53', '8', '2', 'x + y'], answer: 1, why: 'x is 5 and y is 3, so x + y is 8.' },
        { prompt: 'What does this program print?', code: 'name = "KIOT"\nprint(name)', options: ['name', 'KIOT', '"name"', 'Error'], answer: 1, why: 'print(name) shows the value stored in the variable name.' },
        { prompt: 'How many times does the loop run, and what is printed?', code: 'count = 0\nfor i in range(3):\n    count = count + 1\nprint(count)', options: ['0', '1', '3', '2'], answer: 2, why: 'range(3) runs the loop 3 times, adding 1 each time.' },
        { prompt: 'What does this program print?', code: 'age = 17\nif age >= 18:\n    print("Adult")\nelse:\n    print("Student")', options: ['Adult', 'Student', 'Both', 'Nothing'], answer: 1, why: '17 is not ≥ 18, so the else block runs.' },
        { prompt: 'What does this program print?', code: 'print(10 > 7)', options: ['True', 'False', '10', '3'], answer: 0, why: '10 is greater than 7, so the comparison is True.' },
      ],
    },
    {
      id: 'code-2', kind: 'codebug', title: 'Find the Bug',
      brief: 'Every programmer hunts bugs. Spot the line that breaks each program.',
      instructions: 'Tap the line that contains the bug.',
      snippets: [
        { title: 'Pass or fail', lang: 'python', lines: ['marks = 85', 'if marks >= 40', '    print("Pass")'], bug: 1, why: 'In Python, an if statement must end with a colon.', fix: 'if marks >= 40:' },
        { title: 'Add two numbers', lang: 'python', lines: ['a = 10', 'b = 20', 'total = a - b', 'print("Sum:", total)'], bug: 2, why: 'We want the sum, but the code subtracts.', fix: 'total = a + b' },
        { title: 'Say hello', lang: 'python', lines: ['name = input("Name: ")', 'print("Hello, " + nme)'], bug: 1, why: 'Typo! The variable is called name, not nme.', fix: 'print("Hello, " + name)' },
        { title: 'Count to five', lang: 'python', lines: ['for i in range(5):', 'print(i)'], bug: 1, why: 'The loop body must be indented so Python knows it belongs to the loop.', fix: '    print(i)' },
      ],
    },
    {
      id: 'code-3', kind: 'binary', title: 'Number Challenge',
      brief: 'Computers think in 1s and 0s. Flip the bits to build each number in binary.',
      instructions: 'Tap the switches ON (1) or OFF (0). Each switch adds its value. Match the target!',
      bits: 6, targets: [5, 12, 25, 42],
    },
    {
      id: 'code-4', kind: 'order', title: 'Algorithm Adventure',
      brief: 'An algorithm is a list of steps in the right order. Put each one together.',
      instructions: 'Tap the steps in the correct order. Tap a placed step to remove it.',
      rounds: [
        { prompt: 'Send a WhatsApp message', steps: ['Unlock your phone', 'Open WhatsApp', 'Choose the contact', 'Type the message', 'Tap Send'], why: 'Each step depends on the one before it.' },
        { prompt: 'Find the bigger of two numbers', steps: ['Read number A', 'Read number B', 'Compare A and B', 'Print the bigger number'], why: 'You must have both numbers before comparing them.' },
        { prompt: 'Print a document', steps: ['Open the document', 'Click Print', 'Choose the printer', 'Press OK', 'Collect the paper'], why: 'A computer cannot print until it knows which printer to use.' },
      ],
    },
    {
      id: 'code-5', kind: 'robot', title: 'Mini Coding Mission',
      brief: 'Program the rover to reach the glowing target. Plan your commands, then run your code.',
      instructions: 'Add FORWARD, LEFT and RIGHT commands, then press RUN. Turns happen on the spot.',
      puzzles: [
        { size: 5, start: { x: 0, y: 4, dir: 0 }, goal: { x: 0, y: 1 }, walls: [], maxSteps: 6, hint: 'The rover faces up. How many steps forward?' },
        { size: 5, start: { x: 0, y: 4, dir: 1 }, goal: { x: 3, y: 2 }, walls: [[1, 3], [2, 3]], maxSteps: 8, hint: 'Go right 3 squares, turn LEFT to face up, then go forward 2.' },
        { size: 5, start: { x: 0, y: 0, dir: 1 }, goal: { x: 4, y: 4 }, walls: [[2, 0], [2, 1], [2, 2], [0, 4], [3, 3]], maxSteps: 12, hint: 'Move one step, then turn RIGHT to go down the left side before turning toward the target.' },
      ],
    },
  ],
}
export default content
