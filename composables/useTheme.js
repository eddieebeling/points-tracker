// Same theme mechanism as eddieebeling.com: dark by default, data-theme="light" on <html>, saved as "ee-theme".
const STORAGE_KEY = "ee-theme";

export const useTheme = () => {
  const theme = useState("theme", () => "dark");

  const setTheme = (nextTheme) => {
    theme.value = nextTheme;
    if (nextTheme === "light") document.documentElement.dataset.theme = "light";
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem(STORAGE_KEY, nextTheme);
  };

  const restoreTheme = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") setTheme(saved);
  };

  const toggleTheme = () => setTheme(theme.value === "dark" ? "light" : "dark");

  return { theme, toggleTheme, restoreTheme };
};
