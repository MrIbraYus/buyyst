/** Runs before the first paint, so a dark-mode visitor never sees a white flash. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}})()`;
