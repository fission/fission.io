(() => {
  const catalog = document.querySelector('[data-catalog]');
  const form = catalog.querySelector('form');
  const { q, language } = form.elements;
  const status = catalog.querySelector('[role="status"]');
  const groups = Array.from(catalog.querySelectorAll('[data-group]'), group => ({
    group,
    count: group.querySelector('.example-group__count'),
    items: Array.from(group.querySelectorAll('[data-item]'), item => ({
      item,
      text: [group.dataset.group, item.dataset.item, item.dataset.tags, item.textContent]
        .join(' ').toLowerCase().replace(/\s+/g, ' '),
      images: item.querySelectorAll('.env-badge').length
    }))
  }));

  function label(number, plural) {
    return number + ' ' + (number === 1 ? plural.slice(0, -1) : plural);
  }

  function filter() {
    const query = q.value.trim().toLowerCase();
    let total = 0;
    let visibleGroups = 0;
    for (const { group, items, count } of groups) {
      let visible = 0;
      for (const { item, text, images } of items) {
        const match = !language.value || language.value === group.dataset.group ||
          language.value === item.dataset.item;
        item.hidden = !match || !text.includes(query);
        if (!item.hidden) visible += images || 1;
      }
      group.hidden = !visible;
      if (visible) visibleGroups++;
      if (count) count.textContent = label(visible, 'examples');
      total += visible;
    }
    const type = catalog.dataset.catalog;
    status.textContent = total
      ? label(total, type) + (type === 'images' ? ' across ' + label(visibleGroups, 'environments') : '')
      : 'No ' + type + ' match. Try a different search or clear the filters.';
  }

  function update() {
    filter();
    const url = new URL(location.href);
    for (const field of [q, language]) {
      if (field.value) url.searchParams.set(field.name, field.value);
      else url.searchParams.delete(field.name);
    }
    history.replaceState(history.state, '', url);
  }

  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  language.value = params.get('language') || '';
  if (language.selectedIndex < 0) language.selectedIndex = 0;
  q.addEventListener('input', update);
  language.addEventListener('change', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    q.value = language.value = '';
    update();
    q.focus();
  });
  form.hidden = false;
  filter();
})();
