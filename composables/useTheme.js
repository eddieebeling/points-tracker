// Same theme mechanism as eddieebeling.com: dark by default, data-theme="light" on <html>, saved as "ee-theme".
const STORAGE_KEY = "ee-theme";
// surface.page from tokens/dark.json and tokens/light.json, for the browser/OS chrome around the installed app.
const CHROME_COLORS = { dark: "#0b0916", light: "#fcfaff" };

export const useTheme = () => {
  const theme = useState("theme", () => "dark");

  const setTheme = (nextTheme) => {
    theme.value = nextTheme;
    if (nextTheme === "light") document.documentElement.dataset.theme = "light";
    else document.documentElement.removeAttribute("data-theme");
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", CHROME_COLORS[nextTheme]));
    localStorage.setItem(STORAGE_KEY, nextTheme);
  };

  const restoreTheme = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    setTheme(saved === "light" ? "light" : "dark");
  };

  const toggleTheme = () => setTheme(theme.value === "dark" ? "light" : "dark");

  return { theme, setTheme, toggleTheme, restoreTheme };
};
