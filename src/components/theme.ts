/** localStorage key holding the visitor's explicit theme choice. */
export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in <head> before first paint: applies a stored explicit choice to
 * <html data-theme>. With no stored choice the CSS follows the system setting.
 */
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
