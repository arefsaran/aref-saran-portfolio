(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const menuButton = header?.querySelector('.menu-toggle');
  const navigation = header?.querySelector('#primary-nav');
  if (!menuButton || !navigation) return;

  const setMenu = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.dataset.open = String(open);
  };
  const isOpen = () => menuButton.getAttribute('aria-expanded') === 'true';

  menuButton.addEventListener('click', () => setMenu(!isOpen()));
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !header.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', (event) => {
    if (isOpen() && !header.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.matchMedia('(min-width: 62rem)').addEventListener('change', () => setMenu(false));

  document.documentElement.dataset.enhanced = 'true';
})();
