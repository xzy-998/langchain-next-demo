import { ref } from "vue";

const storageKey = "electron-workbench-theme";
const theme = ref<"light" | "dark">("light");

function applyTheme(value: "light" | "dark") {
  theme.value = value;
  document.documentElement.setAttribute("data-theme", value);
  localStorage.setItem(storageKey, value);
}

export function useTheme() {
  function loadTheme() {
    const saved = localStorage.getItem(storageKey);
    applyTheme(saved === "dark" ? "dark" : "light");
  }

  function toggleTheme() {
    applyTheme(theme.value === "dark" ? "light" : "dark");
  }

  return { loadTheme, theme, toggleTheme };
}
