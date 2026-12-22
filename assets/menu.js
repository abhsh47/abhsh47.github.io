const darkMode = document.querySelector("#dark-mode");

if (darkMode) {
  const themeKey = "portfolio-theme";
  const themeColor = document.querySelector('meta[name="theme-color"]');

  try {
    darkMode.checked = localStorage.getItem(themeKey) === "dark";
  } catch {
    // The checkbox still changes the theme when storage is unavailable.
  }

  function syncTheme() {
    document.documentElement.dataset.theme = darkMode.checked ? "dark" : "light";
    if (themeColor) {
      themeColor.content = getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
    }
  }

  syncTheme();
  darkMode.addEventListener("change", () => {
    syncTheme();
    try {
      localStorage.setItem(themeKey, darkMode.checked ? "dark" : "light");
    } catch {
      // The current page still follows the checkbox.
    }
  });
}

const groups = [...document.querySelectorAll(".has-menu")].map((item) => ({
  item,
  toggle: item.querySelector(".submenu-toggle"),
  menu: item.querySelector(".submenu"),
  pinned: false,
}));

function setOpen(group, open) {
  group.menu.hidden = !open;
  group.toggle.setAttribute("aria-expanded", String(open));
  if (!open) group.pinned = false;
}

function openMenu(group) {
  for (const other of groups) {
    if (other !== group) setOpen(other, false);
  }
  setOpen(group, true);
}

for (const group of groups) {
  group.toggle.hidden = false;
  group.item.addEventListener("pointerenter", (event) => {
    const anotherMenuInUse = groups.some((other) =>
      other !== group && (other.pinned || other.menu.contains(document.activeElement))
    );
    if (event.pointerType === "mouse" && !anotherMenuInUse) {
      openMenu(group);
    }
  });
  group.item.addEventListener("pointerleave", () => {
    if (!group.pinned && !group.menu.contains(document.activeElement)) {
      setOpen(group, false);
    }
  });
  group.toggle.addEventListener("click", () => {
    if (group.pinned) {
      setOpen(group, false);
      return;
    }
    openMenu(group);
    group.pinned = true;
  });
  group.item.addEventListener("focusout", (event) => {
    if (!group.item.contains(event.relatedTarget)) setOpen(group, false);
  });
  group.item.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !group.menu.hidden) {
      setOpen(group, false);
      group.toggle.focus();
    }
  });
}

document.addEventListener("pointerdown", (event) => {
  for (const group of groups) {
    if (!group.item.contains(event.target)) setOpen(group, false);
  }
});
