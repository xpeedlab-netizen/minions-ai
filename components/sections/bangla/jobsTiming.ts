/** The running order of the jobs scene, shared by the 3D and the words over it. */
export const FIRST = 0.02;
export const STEP = 0.115;
/** When all six come out together. The rest of the scroll holds that picture still to be read. */
export const ALL = [0.7, 0.8] as const;

/** Where each job ends up, as a share of the screen from its top left. */
export const SPOTS = [
  [0.19, 0.205], [0.19, 0.485], [0.19, 0.765],
  [0.81, 0.205], [0.81, 0.485], [0.81, 0.765],
] as const;
/** How far below its object a job's words start. */
export const WORDS_BELOW = 0.105;
