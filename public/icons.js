// Bộ icon SVG nội bộ (stroke, đồng bộ 24x24) — thay toàn bộ emoji trên giao diện.
const P = {
  bolt: '<path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z"/>',
  play: '<path d="M6 4.5v15l13-7.5-13-7.5Z"/>',
  pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/>',
  expand: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>',
  reset: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  power: '<path d="M12 3v8"/><path d="M6.3 6.5a8 8 0 1 0 11.4 0"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  battery: '<rect x="2.5" y="8" width="16" height="8" rx="2"/><path d="M21.5 10.5v3"/><path d="M11 9.5 7.5 12.5h3L10 15.5"/>',
  gauge: '<path d="M4 14a8 8 0 1 1 16 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.4"/><path d="M4 18h16"/>',
  fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h14"/><path d="M15 8h2a2 2 0 0 1 2 2v5a2 2 0 0 0 4 0V9l-2.5-2.5"/><path d="M8 7h4v4H8z"/>',
  wind: '<path d="M3 8h9a3 3 0 1 0-3-3"/><path d="M2 12h13a3 3 0 1 1-3 3"/><path d="M3 16h6a2.5 2.5 0 1 1-2.5 2.5"/>',
  frame: '<path d="M3 21h18"/><path d="M5 21v-8M19 21v-8M5 13h14"/><path d="M8 17h.01M12 17h.01M16 17h.01"/>',
  fan: '<circle cx="12" cy="12" r="1.8"/><path d="M12 10.2c.8-2.6 2.4-4.2 4.6-4.6.5 2.2-.7 4.2-3 5"/><path d="M13.5 13c2.4 1.2 3.6 3.1 3.4 5.4-2.2.2-4.1-.9-5-3"/><path d="M10.2 12c-.8 2.6-2.4 4.2-4.6 4.6-.5-2.2.7-4.2 3-5"/>',
  swap: '<path d="M4 7h13M14 4l3 3-3 3"/><path d="M20 17H7M10 20l-3-3 3-3"/>',
  coil: '<path d="M5 5v14M19 5v14M5 8h14M5 12h14M5 16h14"/>',
  check: '<path d="M4 12.5 9.5 18 20 6.5"/>',
  chevL: '<path d="m14.5 5-6 7 6 7"/>',
  chevR: '<path d="m9.5 5 6 7-6 7"/>',
  ruler: '<rect x="3" y="9" width="18" height="7" rx="1.5"/><path d="M7 9v3M11 9v3M15 9v3M18.5 9v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  tag: '<path d="M12.6 3H4a1 1 0 0 0-1 1v8.6c0 .5.2 1 .6 1.4l8 8a2 2 0 0 0 2.8 0l6.8-6.8a2 2 0 0 0 0-2.8l-8-8c-.4-.4-.9-.6-1.4-.6Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  mouse: '<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v4"/>',
  pin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/>',
};
export function icon(name, size = 18) {
  const body = P[name] ?? P.info;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
export function mountIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const size = Number(el.dataset.iconSize || 18);
    el.innerHTML = icon(el.dataset.icon, size);
  });
}
