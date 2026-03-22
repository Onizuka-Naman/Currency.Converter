const API_BASE = 'https://api.exchangerate-api.com/v4/latest/';

const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'JPY', 'INR', 'AUD', 'CAD', 'CHF', 'CNY', 'HKD',
  'SGD', 'SEK', 'NOK', 'DKK', 'NZD', 'MXN', 'BRL', 'ZAR', 'RUB', 'KRW',
  'TRY', 'AED', 'SAR', 'THB', 'IDR', 'MYR', 'PHP', 'PLN', 'HUF', 'CZK'
];

// ─── DOM References ───────────────────────────────────────────────────────────

const fromSelect  = document.getElementById('from');
const toSelect    = document.getElementById('to');
const amountInput = document.getElementById('amount');
const convertBtn  = document.getElementById('convertBtn');
const resultBox   = document.getElementById('resultBox');
const resultValue = document.getElementById('resultValue');
const resultCode  = document.getElementById('resultCode');
const resultRate  = document.getElementById('resultRate');
const errorMsg    = document.getElementById('errorMsg');
const swapBtn     = document.getElementById('swapBtn');
const ratePill    = document.getElementById('ratePill');

// ─── Populate Currency Dropdowns ─────────────────────────────────────────────

CURRENCIES.forEach(currency => {
  fromSelect.add(new Option(currency, currency));
  toSelect.add(new Option(currency, currency));
});

fromSelect.value = 'USD';
toSelect.value   = 'INR';

// ─── UI State Helpers ─────────────────────────────────────────────────────────

function setLoading(state) {
  convertBtn.disabled = state;
  convertBtn.innerHTML = state
    ? '<span class="spinner"></span> Fetching Rates…'
    : 'Convert';
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.add('visible');
  resultBox.classList.remove('visible');
  ratePill.classList.remove('visible');
}

function clearError() {
  errorMsg.classList.remove('visible');
}

function showResult(converted, from, to, rate) {
  resultValue.textContent = parseFloat(converted).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  });
  resultCode.textContent = to;
  resultRate.innerHTML = `1 <span>${from}</span> = <span>${rate.toFixed(6)}</span> ${to}`;

  ratePill.textContent = `${from} → ${to} · ${rate.toFixed(4)}`;
  ratePill.classList.add('visible');

  // Re-trigger fade-in animation
  resultBox.classList.remove('visible');
  void resultBox.offsetWidth;
  resultBox.classList.add('visible');
}

// ─── Core Conversion Logic ────────────────────────────────────────────────────

async function convert() {
  const amount = parseFloat(amountInput.value);

  if (isNaN(amount) || amount <= 0) {
    showError('⚠ Please enter a valid positive amount.');
    return;
  }

  const from = fromSelect.value;
  const to   = toSelect.value;

  clearError();
  setLoading(true);
  resultBox.classList.remove('visible');
  ratePill.classList.remove('visible');

  try {
    const response = await fetch(`${API_BASE}${from}`);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.rates || !data.rates[to]) {
      throw new Error(`Rate for ${to} not available.`);
    }

    const rate      = data.rates[to];
    const converted = (amount * rate).toFixed(4);

    showResult(converted, from, to, rate);

  } catch (err) {
    showError(`⚠ ${err.message || 'Failed to fetch rates. Check your connection.'}`);
  } finally {
    setLoading(false);
  }
}

// ─── Event Listeners ──────────────────────────────────────────────────────────

convertBtn.addEventListener('click', convert);

amountInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') convert();
});

swapBtn.addEventListener('click', () => {
  const temp       = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value   = temp;

  if (resultBox.classList.contains('visible')) convert();
});

// ─── Auto-convert on Page Load ────────────────────────────────────────────────

convert();
