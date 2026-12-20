(() => {
  const catalog = document.querySelector('[data-catalog]');
  const form = catalog.querySelector('form');
  const { q } = form.elements;
  const options = form.querySelectorAll('input[type="checkbox"]');
  // Match whole tags so, for example, a Redis-backed app is not a queue trigger.
  const TAG_FACETS = {
    HTTP: ['request response', 'api', 'webhook'],
    'Message Queue': ['message queue trigger', 'keda', 'kafka', 'rabbit mq', 'nats', 'kinesis', 'sqs', 'pubsub'],
    WebSocket: ['websocket'],
    Starter: ['hello world'],
    Application: ['application'],
    Spec: ['spec']
  };
  const status = catalog.querySelector('[role="status"]');
  const groups = Array.from(catalog.querySelectorAll('[data-group]'), group => ({
    group,
    count: group.querySelector('.example-group__count'),
    items: Array.from(group.querySelectorAll('[data-item]'), item => ({
      item,
      tags: item.dataset.tags.toLowerCase().split('|'),
      text: [group.dataset.group, item.dataset.item, item.dataset.tags.replaceAll('|', ' '), item.textContent]
        .join(' ').toLowerCase().replace(/\s+/g, ' '),
      images: item.querySelectorAll('.env-badge').length
    }))
  }));

  function label(number, plural) {
    return number + ' ' + (number === 1 ? plural.slice(0, -1) : plural);
  }

  function filter() {
    const query = q.value.trim().toLowerCase();
    const selected = new FormData(form);
    const languages = selected.getAll('language');
    const facets = ['trigger', 'level'].map(key => selected.getAll(key).flatMap(value => TAG_FACETS[value]));
    let total = 0;
    let visibleGroups = 0;
    for (const { group, items, count } of groups) {
      let visible = 0;
      for (const { item, text, tags, images } of items) {
        const languageMatch = !languages.length || languages.includes(group.dataset.group) ||
          languages.includes(item.dataset.item);
        const tagMatch = facets.every(values => !values.length || values.some(tag => tags.includes(tag)));
        item.hidden = !languageMatch || !tagMatch || !text.includes(query) ||
          (selected.has('builder') && !item.hasAttribute('data-builder'));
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
    for (const name of new Set([q.name, ...Array.from(options, option => option.name)])) {
      url.searchParams.delete(name);
    }
    for (const [name, value] of new FormData(form)) {
      if (value) url.searchParams.append(name, value);
    }
    history.replaceState(history.state, '', url);
  }

  const params = new URLSearchParams(location.search);
  q.value = params.get('q') || '';
  for (const option of options) {
    option.checked = params.getAll(option.name).includes(option.value);
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('reset', event => {
    event.preventDefault();
    q.value = '';
    for (const option of options) option.checked = false;
    update();
    q.focus();
  });
  form.hidden = false;
  filter();
})();
