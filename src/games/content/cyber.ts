import type { WorldContent } from '../types'

const content: WorldContent = {
  id: 'cyber',
  levels: [
    {
      id: 'cyber-1', kind: 'sort', title: 'Password Detective',
      brief: 'Hackers guess weak passwords in seconds. Can you tell which passwords are strong?',
      instructions: 'Drag each password into STRONG or WEAK. You can also tap a password, then tap a zone.',
      bins: [
        { id: 'strong', label: 'Strong', hint: 'Long, mixed, hard to guess', tone: 'good' },
        { id: 'weak', label: 'Weak', hint: 'Short, common or personal', tone: 'bad' },
      ],
      items: [
        { id: 'p1', label: 'password123', bin: 'weak', why: 'A common word followed by simple numbers is one of the first guesses hackers try.' },
        { id: 'p2', label: 'Tiger!Mango#River27', bin: 'strong', why: 'Long, with unrelated words, symbols and numbers: very hard to guess.' },
        { id: 'p3', label: 'Rahul2008', bin: 'weak', why: 'A name plus a birth year is easy to guess from social media.' },
        { id: 'p4', label: 'G7#kP2!vQ9zL', bin: 'strong', why: '12 random characters mixing cases, numbers and symbols.' },
        { id: 'p5', label: 'qwerty', bin: 'weak', why: 'It is just a row of keys on the keyboard. Very common!' },
        { id: 'p6', label: 'Blue-Kite-Jumps-42!', bin: 'strong', why: 'A passphrase is long, memorable for you and hard for computers to crack.' },
        { id: 'p7', label: '123456', bin: 'weak', why: 'The most commonly used password in the world.' },
        { id: 'p8', label: 'salem', bin: 'weak', why: 'Short, all lowercase and a well-known place name.' },
      ],
    },
    {
      id: 'cyber-2', kind: 'hotspot', title: 'Phishing Hunter',
      brief: 'Scammers send fake messages to steal passwords and money. Hunt down the warning signs.',
      instructions: 'Tap every suspicious part of each message. Find all the red flags to move on.',
      messages: [
        {
          channel: 'email',
          from: 'Scholarship Cell <rewards@kiot-awards-free.xyz>',
          subject: 'URGENT!!! Claim your ₹50,000 scholarship in 1 hour',
          segments: [
            { text: 'Sender: rewards@kiot-awards-free.xyz', suspicious: true, why: 'The sender address uses a strange free domain, not an official college address.', block: true },
            { text: 'URGENT!!! Claim in 1 hour', suspicious: true, why: 'Fake urgency pushes you to act before you think.', block: true },
            { text: 'Dear Student,', block: true },
            { text: 'Congratulations on your hard work this year.' },
            { text: 'Verify here: http://kiot-scholarship.verify-now.xyz/login', suspicious: true, why: 'The link points to an unknown website pretending to be official.', block: true },
            { text: 'Reply with your bank OTP and password to receive the money.', suspicious: true, why: 'No genuine organization ever asks for your OTP or password.' },
            { text: 'Regards, Scholarship Team', block: true },
          ],
        },
        {
          channel: 'sms',
          from: '+91 7X0XX XXX21',
          segments: [
            { text: 'Dear customer, your parcel is on hold.' },
            { text: 'Pay a ₹25 re-delivery fee', suspicious: true, why: 'A small unexpected fee is bait to collect your card details.' },
            { text: 'at bit.ly/pcl-redeliver', suspicious: true, why: 'Shortened links hide where they really go.' },
            { text: 'within 2 hours or it will be destroyed!', suspicious: true, why: 'Threats and deadlines are classic scam pressure.' },
            { text: 'Thank you.' },
          ],
        },
      ],
    },
    {
      id: 'cyber-3', kind: 'sort', title: 'Safe or Unsafe?',
      brief: 'Your daily online habits decide how safe you are. Sort each action.',
      instructions: 'Drag each action into SAFE or UNSAFE. Tap-to-place works too.',
      bins: [
        { id: 'safe', label: 'Safe', hint: 'Protects you', tone: 'good' },
        { id: 'unsafe', label: 'Unsafe', hint: 'Puts you at risk', tone: 'bad' },
      ],
      items: [
        { id: 's1', label: 'Locking your phone with a PIN', bin: 'safe', why: 'A screen lock stops others from opening your phone.' },
        { id: 's2', label: 'Telling your OTP to a caller from "the bank"', bin: 'unsafe', why: 'Banks never ask for your OTP. Never share it with anyone.' },
        { id: 's3', label: 'Installing app updates when they arrive', bin: 'safe', why: 'Updates fix security holes that attackers use.' },
        { id: 's4', label: 'Posting your home address publicly', bin: 'unsafe', why: 'Strangers can misuse personal details you post online.' },
        { id: 's5', label: 'Logging out of shared lab computers', bin: 'safe', why: 'The next user cannot open your accounts.' },
        { id: 's6', label: 'Downloading games from unknown websites', bin: 'unsafe', why: 'Unofficial downloads often hide malware.' },
        { id: 's7', label: 'Turning on two-step verification', bin: 'safe', why: 'Even if someone learns your password, they still cannot log in.' },
        { id: 's8', label: 'Using the same password everywhere', bin: 'unsafe', why: 'One leak would unlock all your accounts.' },
      ],
    },
    {
      id: 'cyber-4', kind: 'mcq', title: 'Digital Security Challenge',
      brief: 'Real situations, real decisions. Choose the action a security expert would take.',
      instructions: 'Read each incident and pick the best response.',
      questions: [
        {
          prompt: 'Your friend’s account sends you: “Is this you in this video?? 😱” with a link.',
          options: ['Click it quickly to see', 'Check with your friend another way before clicking', 'Forward it to everyone', 'Log in with your password to watch'],
          answer: 1, why: 'Hacked accounts often send bait links. Confirm with your friend by call or in person first.',
        },
        {
          prompt: 'A pop-up flashes: “VIRUS FOUND! Call this number now to fix your laptop!”',
          options: ['Call the number', 'Pay to remove the virus', 'Close the tab and run your real antivirus', 'Install the tool from the pop-up'],
          answer: 2, why: 'Scary pop-ups are fake “scareware”. Close them and use trusted security software.',
        },
        {
          prompt: 'You find a USB pen drive in the college parking area.',
          options: ['Plug it in to find the owner', 'Hand it to the college office without plugging it in', 'Copy the files first', 'Format it and keep it'],
          answer: 1, why: 'Unknown USB drives can carry malware that runs when plugged in.',
        },
        {
          prompt: 'A new calculator app asks for permission to read your contacts and messages.',
          options: ['Allow everything', 'Deny: a calculator does not need that', 'Allow, then forget about it', 'Share your contacts manually'],
          answer: 1, why: 'Apps should only get the permissions they truly need.',
        },
      ],
    },
    {
      id: 'cyber-5', kind: 'defense', title: 'Protect the System',
      brief: 'Data packets are racing toward the core server. Block the threats, let safe files through.',
      instructions: 'Tap a packet to BLOCK it. Block 8 threats to secure the system. Let safe files pass.',
      goal: 8, shields: 5,
      packets: [
        { label: 'virus.exe', threat: true, why: 'An unknown .exe file can run malicious code.' },
        { label: 'notes.pdf', threat: false, why: 'A normal study document.' },
        { label: 'free-recharge.apk', threat: true, why: '“Free” offers in app files are a common malware trick.' },
        { label: 'photo.jpg', threat: false, why: 'A normal picture.' },
        { label: 'keylogger.dll', threat: true, why: 'Keyloggers record everything you type.' },
        { label: 'lab-report.docx', threat: false, why: 'A normal report file.' },
        { label: 'phish-login.link', threat: true, why: 'A fake login link steals passwords.' },
        { label: 'timetable.xlsx', threat: false, why: 'A normal spreadsheet.' },
        { label: 'worm.bat', threat: true, why: 'A worm copies itself across the network.' },
        { label: 'song.mp3', threat: false, why: 'A normal audio file.' },
        { label: 'fake-update.exe', threat: true, why: 'Fake updates install malware.' },
        { label: 'project.pptx', threat: false, why: 'A normal presentation.' },
        { label: 'ransomware.zip', threat: true, why: 'Ransomware locks your files and demands money.' },
        { label: 'spyware.app', threat: true, why: 'Spyware secretly watches what you do.' },
        { label: 'trojan-game.exe', threat: true, why: 'A Trojan hides malware inside a “free” game.' },
      ],
    },
  ],
}
export default content
