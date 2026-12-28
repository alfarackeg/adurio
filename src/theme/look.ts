/** The visitor's choice of look, kept on their device. */
export const LOOK_KEY = "adurio-theme";
/** Colour of the phone's own bar around the page, per look (the page backgrounds in globals.css). */
export const LOOK_BAR = { light: "#F8F1E5", dark: "#0D0907" };

/** Runs before the page is painted, so a visitor who chose the light look never sees a dark flash. */
export const lookScript = `try{if(localStorage.getItem("${LOOK_KEY}")==="light"){document.documentElement.dataset.theme="light";var m=document.querySelector('meta[name="theme-color"]');m&&(m.content="${LOOK_BAR.light}")}}catch(e){}`;
