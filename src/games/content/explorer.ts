import type { WorldContent } from '../types'

const content: WorldContent = {
  id: 'explorer',
  levels: [
    {
      id: 'explorer-1', kind: 'pick', title: 'AI Discovery',
      brief: 'Artificial Intelligence is already all around you. Spot where AI is at work.',
      instructions: 'Select ALL the items that use AI, then press SCAN.',
      rounds: [
        {
          prompt: 'Which of these use Artificial Intelligence?',
          items: [
            { label: 'Voice assistant answering questions', correct: true, why: 'It understands your speech using AI.' },
            { label: 'A wall clock', correct: false, why: 'It just keeps time. No learning involved.' },
            { label: 'Face unlock on a phone', correct: true, why: 'AI recognises your face.' },
            { label: 'YouTube recommending videos', correct: true, why: 'AI learns what you like to watch.' },
            { label: 'A simple light switch', correct: false, why: 'It only opens or closes a circuit.' },
            { label: 'Maps predicting traffic', correct: true, why: 'AI predicts traffic from millions of trips.' },
          ],
        },
        {
          prompt: 'Scan again: which of these use AI?',
          items: [
            { label: 'Email spam filter', correct: true, why: 'AI learns what spam looks like.' },
            { label: 'A pencil', correct: false, why: 'No electronics, no AI!' },
            { label: 'Chatbot answering customers', correct: true, why: 'AI understands and replies to questions.' },
            { label: 'Language translation app', correct: true, why: 'AI translates between languages.' },
            { label: 'A ceiling fan', correct: false, why: 'It just spins at a fixed speed.' },
            { label: 'Self-driving car detecting people', correct: true, why: 'AI vision spots people and obstacles.' },
          ],
        },
      ],
    },
    {
      id: 'explorer-2', kind: 'match', title: 'Robotics Mission',
      brief: 'Robots are built for special jobs. Assign each robot to its mission.',
      instructions: 'Tap a robot, then tap the job it does. Match all five.',
      prompt: 'Match each robot to its mission.',
      pairs: [
        { left: 'Robotic arm', art: 'robot-arm', right: 'Assembling cars in a factory', why: 'Industrial arms do precise, repeated work.' },
        { left: 'Planet rover', art: 'rover', right: 'Exploring the surface of Mars', why: 'Rovers drive and take samples on other planets.' },
        { left: 'Surgical robot', art: 'surgical', right: 'Helping doctors with precise operations', why: 'Surgeons control it for tiny, steady movements.' },
        { left: 'Delivery drone', art: 'drone', right: 'Dropping parcels from the air', why: 'Drones fly over traffic to deliver quickly.' },
        { left: 'Robot vacuum', art: 'vacuum', right: 'Cleaning floors at home', why: 'Sensors help it map and clean rooms.' },
      ],
    },
    {
      id: 'explorer-3', kind: 'mcq', title: 'Cloud Explorer',
      brief: 'The cloud is someone else’s powerful computers, reached over the internet.',
      instructions: 'Choose the best answer for each cloud scenario.',
      questions: [
        { prompt: 'You save a photo to Google Drive on your phone and open it on a laptop. Where was it stored?', options: ['Only on your phone', 'On internet servers (the cloud)', 'Inside the charger', 'On the laptop screen'], answer: 1, why: 'Cloud storage keeps files on remote servers you can reach from any device.' },
        { prompt: 'Which of these is a cloud storage service?', options: ['Pen drive', 'Google Drive / OneDrive', 'CD-ROM', 'Printer'], answer: 1, why: 'Google Drive and OneDrive store files online.' },
        { prompt: 'What do you usually need to open your cloud files?', options: ['An internet connection', 'A printer', 'A new SIM card', 'A bigger screen'], answer: 0, why: 'The cloud is reached over the internet.' },
        { prompt: 'A video app plays movies without downloading the whole file first. This is called…', options: ['Printing', 'Streaming from the cloud', 'Formatting', 'Charging'], answer: 1, why: 'Streaming sends small pieces of the video from cloud servers as you watch.' },
      ],
    },
    {
      id: 'explorer-4', kind: 'sort', title: 'IoT Challenge',
      brief: 'The Internet of Things connects everyday objects to the internet. Which ones are smart?',
      instructions: 'Drag each object into CONNECTED (IoT) or NOT CONNECTED.',
      bins: [
        { id: 'iot', label: 'Connected (IoT)', hint: 'Sends or receives data', tone: 'good' },
        { id: 'plain', label: 'Not connected', hint: 'Works on its own', tone: 'neutral' },
      ],
      items: [
        { id: 'i1', label: 'Smartwatch syncing steps to a phone', bin: 'iot', why: 'It sends your health data over Bluetooth and the internet.' },
        { id: 'i2', label: 'Smart bulb controlled by an app', bin: 'iot', why: 'You can switch it from anywhere using Wi-Fi.' },
        { id: 'i3', label: 'Paper notebook', bin: 'plain', why: 'No electronics, no connection.' },
        { id: 'i4', label: 'CCTV you can watch on your phone', bin: 'iot', why: 'It streams video over the internet.' },
        { id: 'i5', label: 'Wooden chair', bin: 'plain', why: 'Just furniture!' },
        { id: 'i6', label: 'Smart meter sending electricity readings', bin: 'iot', why: 'It reports usage automatically to the power company.' },
        { id: 'i7', label: 'Ordinary bicycle', bin: 'plain', why: 'A normal bicycle has no connection.' },
        { id: 'i8', label: 'Soil sensor that alerts farmers', bin: 'iot', why: 'Smart farming sensors send moisture data to the farmer’s phone.' },
      ],
    },
    {
      id: 'explorer-5', kind: 'mixed', title: 'Future Technology Mission',
      brief: 'Your final mission across the smart city: AI, IoT, cloud and robots all together.',
      instructions: 'Complete each stage of the mission in a row.',
      steps: [
        { kind: 'mcq', questions: [{ prompt: 'A phone camera that blurs the background automatically uses…', options: ['Artificial Intelligence', 'A bigger battery', 'A louder speaker', 'A thicker case'], answer: 0, why: 'AI detects the person and separates them from the background.' }] },
        { kind: 'sort', bins: [{ id: 'cloud', label: 'Cloud', hint: 'Online services', tone: 'good' }, { id: 'device', label: 'Local device', hint: 'Stored on the gadget', tone: 'neutral' }], items: [
          { id: 'm1', label: 'Online video call', bin: 'cloud', why: 'Video calls run through internet servers.' },
          { id: 'm2', label: 'Calculator app with no internet', bin: 'device', why: 'It works fully offline on your phone.' },
          { id: 'm3', label: 'Shared Google Doc', bin: 'cloud', why: 'Everyone edits the same file stored online.' },
          { id: 'm4', label: 'Photo saved only on a pen drive', bin: 'device', why: 'It stays on that one device.' },
        ] },
        { kind: 'pick', rounds: [{ prompt: 'Which of these are robots?', items: [
          { label: 'Line-following robot car', correct: true, why: 'It senses a line and steers itself.' },
          { label: 'Teddy bear', correct: false, why: 'No sensors or motors.' },
          { label: 'Warehouse picking robot', correct: true, why: 'It moves goods around on its own.' },
          { label: 'Paper map', correct: false, why: 'It just shows information.' },
        ] }] },
        { kind: 'mcq', questions: [{ prompt: 'Which department at KIOT can help you build all of these technologies?', options: ['Information Technology', 'Only the canteen', 'The parking area', 'None'], answer: 0, why: 'IT brings together AI, cloud, IoT, security and programming. Welcome to your future!' }] },
      ],
    },
  ],
}
export default content
