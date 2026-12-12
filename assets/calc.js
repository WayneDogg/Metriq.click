;(() => {
  const el = id => document.getElementById('cac-' + id)
  if (!el('spend')) return
  const keys = ['spend', 'buyers', 'net', 'cost', 'target']
  const inputs = [...keys, 'repeat']
  const groupB = { spend:'34,000', repeat:'40' }
  const sample = (id, group) => group === 'B' && groupB[id] || el(id).defaultValue
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  const dollars = cents => money.format(cents / 100)
  const text = (id, value) => { if (el(id).textContent !== value) el(id).textContent = value }
  const decimal = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$|^\.\d{1,2}$/
  const whole = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/
  function read(id) {
    const field = el(id)
    const isCount = id === 'buyers'
    const raw = field.value.trim().replace(isCount ? /^$/ : /^\$\s*/, '')
    const signed = id === 'repeat' && raw.startsWith('-')
    const value = Number(raw.replaceAll(',', ''))
    let error = ''
    if (isCount && (!whole.test(raw) || value < 1)) error = 'Enter at least one new customer as a whole number.'
    else if (id === 'repeat' && raw === '') error = ''
    else if (!isCount && !decimal.test(signed ? raw.slice(1) : raw)) error = id === 'repeat' ? 'Enter a dollar amount with up to two decimal places or leave it blank.' : 'Enter a nonnegative dollar amount with up to two decimal places.'
    else if (Math.abs(value) > 99999999.99) error = 'Enter an amount between −99,999,999.99 and 99,999,999.99.'
    field.setAttribute('aria-invalid', String(!!error))
    text(id + '-error', error)
    el(id + '-error').hidden = !error
    return error ? null : Math.round(value * (isCount ? 1 : 100))
  }
  function refresh() {
    const values = keys.map(read)
    const repeat = read('repeat')
    const group = ['A','B'].find(g=>inputs.every(id=>el(id).value===sample(id,g)))
    text('source', group ? 'Hypothetical group ' + group + ' · USD' : 'Your figures · USD')
    el('swap').hidden = !group
    text('swap',group === 'A' ? 'Try group B · $68 CAC' : 'Try group A · $48 CAC')
    const bad = values.indexOf(null)
    if (bad !== -1) {
      for (const id of ['actual','max','margin','day90']) text(id, '—')
      text('repeat-note', 'Complete the first-sale calculation above.')
      text('message', el(keys[bad] + '-error').textContent)
      text('note', 'Correct the marked fields to see the comparison.')
      el('actual-bar').style.width = el('max-bar').style.width = '0%'
      return
    }
    const [spend, buyers, net, cost, target] = values
    const actual = spend / buyers
    const available = net - cost
    const limit = available - target
    const margin = available - actual
    const gap = limit - actual
    const reference = Math.max(1e-8, actual, limit)
    const actualLabel = dollars(actual)
    el('actual').classList.toggle('calc-wide', actualLabel.length > 7)
    text('actual', actualLabel)
    text('max', limit < 0 ? 'No room' : dollars(limit))
    text('margin', dollars(margin))
    el('actual-bar').style.width = (actual / reference * 100) + '%'
    el('max-bar').style.width = (Math.max(0,limit) / reference * 100) + '%'
    let message
    if (limit < 0) message = 'Even at zero CAC, you’d be ' + dollars(-limit) + ' short of your target per order.'
    else if (gap === 0) message = 'Your CAC exactly meets your first-order limit.'
    else {
      const amount = Math.abs(gap) < 1 ? 'less than $0.01' : dollars(Math.abs(gap))
      message = 'You’re ' + amount + (gap > 0 ? ' below' : ' above') + ' your first-order CAC limit.'
    }
    text('message', message)
    const result = margin < 0
      ? 'Each first order loses ' + (margin > -1 ? 'less than $0.01' : dollars(-margin)) + ' before overhead.'
      : 'This leaves ' + dollars(margin) + ' per order toward overhead and profit.'
    text('note', result + ' Your target is ' + dollars(target) + '.')
    if (repeat === null || !el('repeat').value.trim()) {
      text('day90','—')
      text('repeat-note','Enter contribution from repeat sales to compare 90 days with the first sale. Enter zero if nobody returned.')
    } else {
      text('day90', dollars(margin+repeat))
      const explanation = group ? 'Group ' + group + ' adds ' + dollars(repeat) + ' per customer from ' + (group==='A'?'50':'200') + ' repeat sales at $100 contribution each, spread across all 500 buyers.' : 'Includes ' + dollars(repeat) + ' per original customer from repeat sales.'
      text('repeat-note',explanation + (gap < 0 ? ' The first sale still falls short of your target.' : ''))
    }
  }
  for (const id of inputs) {
    const field = el(id)
    field.disabled = false
    field.addEventListener('input', () => {
      if (id !== 'repeat' && !el('swap').hidden) el('repeat').value = ''
      refresh()
    })
  }
  el('swap').addEventListener('click', () => {
    const next = el('spend').value === groupB.spend ? 'A' : 'B'
    for (const id of inputs) el(id).value = sample(id, next)
    refresh()
  })
  el('reset').hidden = false
  document.querySelector('.calc-private').hidden = false
  el('reset').addEventListener('click', () => {
    for (const id of inputs) el(id).value = el(id).defaultValue
    refresh()
    el('spend').focus({preventScroll:true})
  })
  refresh()
})()
