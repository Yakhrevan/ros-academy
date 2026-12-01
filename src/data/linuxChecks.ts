/** The knowledge check shown for each published Linux command step. */
export function linuxCheckFor(stepId: string) {
  if (stepId === 'pwd') return {
    question: 'What does pwd print?',
    options: ['The current working directory path', 'All files in the directory', 'The Linux user password'],
    correct: 0,
    explanation: 'pwd prints the absolute path of the current working directory.',
  };
  if (stepId.startsWith('cd')) return {
    question: 'What is the main effect of cd ros2_ws when that folder exists?',
    options: ['It deletes ros2_ws', 'It changes the shell into ros2_ws', 'It prints every file in ros2_ws'],
    correct: 1,
    explanation: 'cd changes the shell’s current working directory; it normally prints no output on success.',
  };
  if (stepId === 'ls' || stepId === 'ls-details') return {
    question: 'What does ls do by itself?',
    options: ['Moves into the first folder', 'Lists directory entries', 'Changes file permissions'],
    correct: 1,
    explanation: 'ls lists directory entries. Options such as -l add details; -a includes hidden entries.',
  };
  return {
    question: 'What is the safest way to verify what a command did?',
    options: ['Assume it worked if there is no error', 'Run random commands until the output changes', 'Compare the result with the expected state and inspect it'],
    correct: 2,
    explanation: 'Compare the output and system state with your prediction; inspect before making further changes.',
  };
}
