export const INTRO_KEY = "fiamma-intro-seen";

/** Runs before first paint, so people who've seen the intro never get a flash of it. */
export const introScript = `try{if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="seen"}catch(e){}`;
