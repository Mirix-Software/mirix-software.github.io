(() => {
  const now = new Date(), day = (now.getMonth() + 1) * 100 + now.getDate(), root = document.documentElement;
  if (day < 1215 && day > 114) return;
  let snow;
  try { snow = localStorage.getItem('snow'); } catch { /* the choice is just not remembered */ }
  root.classList.add('season');
  root.classList.toggle('winter', snow !== 'off');
})();
