// ============================================================
// prayer.js – Prayer Times, City Selector, Azan Alarm, Qibla
// ============================================================

let prayerInitialized = false;
let currentPrayers = null;
let countdownInterval = null;
let prayerLat = null, prayerLng = null;
let azanAlarmEnabled = LS ? LS.get('azan_alarm') !== false : true;
let lastAlertedPrayer = null;
let azanAudio = null;

// ─── СПИСОК АРАБСКИХ ГОРОДОВ ──────────────────────────────
const CITIES_BY_COUNTRY = [
    { country: 'السودان', flag: '🇸🇩', cities: ['الخرطوم', 'أم درمان', 'بورتسودان', 'كسلا', 'الأبيض', 'الفاشر', 'الجنينة', 'نيالا', 'عطبرة', 'مدني', 'القضارف', 'دنقلا', 'شندي', 'ربك', 'كوستي', 'سنار', 'الدمازين', 'كادقلي', 'الدلنج', 'زالنجي'] },
    { country: 'مصر', flag: '🇪🇬', cities: ['القاهرة', 'الإسكندرية', 'الجيزة', 'شبرا الخيمة', 'أسيوط', 'المنصورة', 'طنطا', 'الفيوم', 'الزقازيق', 'أسوان', 'الأقصر', 'بورسعيد', 'السويس', 'دمياط', 'سوهاج', 'قنا'] },
    { country: 'السعودية', flag: '🇸🇦', cities: ['الرياض', 'جدة', 'مكة المكرمة', 'المدينة المنورة', 'الدمام', 'الطائف', 'تبوك', 'بريدة', 'خميس مشيط', 'أبها', 'حائل', 'نجران', 'الجبيل', 'الخبر', 'ينبع'] },
    { country: 'الإمارات', flag: '🇦🇪', cities: ['دبي', 'أبوظبي', 'الشارقة', 'العين', 'عجمان', 'الفجيرة', 'رأس الخيمة', 'أم القيوين'] },
    { country: 'الكويت', flag: '🇰🇼', cities: ['الكويت'] },
    { country: 'قطر', flag: '🇶🇦', cities: ['الدوحة'] },
    { country: 'البحرين', flag: '🇧🇭', cities: ['المنامة'] },
    { country: 'عُمان', flag: '🇴🇲', cities: ['مسقط', 'صلالة', 'صحار', 'نزوى'] },
    { country: 'الأردن', flag: '🇯🇴', cities: ['عمان', 'الزرقاء', 'إربد', 'العقبة', 'مأدبا'] },
    { country: 'لبنان', flag: '🇱🇧', cities: ['بيروت', 'طرابلس', 'صيدا', 'صور'] },
    { country: 'سوريا', flag: '🇸🇾', cities: ['دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية'] },
    { country: 'العراق', flag: '🇮🇶', cities: ['بغداد', 'البصرة', 'الموصل', 'أربيل', 'السليمانية', 'كركوك'] },
    { country: 'اليمن', flag: '🇾🇪', cities: ['صنعاء', 'عدن', 'تعز', 'الحديدة', 'المكلا'] },
    { country: 'الصومال', flag: '🇸🇴', cities: ['مقديشو', 'هرجيسا', 'كيسمايو'] },
    { country: 'ليبيا', flag: '🇱🇾', cities: ['طرابلس', 'بنغازي', 'مصراتة', 'زليتن'] },
    { country: 'تونس', flag: '🇹🇳', cities: ['تونس', 'صفاقس', 'سوسة', 'بنزرت'] },
    { country: 'الجزائر', flag: '🇩🇿', cities: ['الجزائر', 'وهران', 'قسنطينة', 'عنابة', 'باتنة'] },
    { country: 'المغرب', flag: '🇲🇦', cities: ['الرباط', 'الدار البيضاء', 'فاس', 'مراكش', 'طنجة', 'أكادير'] },
    { country: 'موريتانيا', flag: '🇲🇷', cities: ['نواكشوط', 'نواذيبو'] },
    { country: 'تشاد', flag: '🇹🇩', cities: ['نجامينا', 'مونج'] },
    { country: 'النيجر', flag: '🇳🇪', cities: ['نيامي', 'زندر', 'مارادي'] },
    { country: 'نيجيريا', flag: '🇳🇬', cities: ['أبوجا', 'لاغوس', 'كانو', 'كادونا'] },
    { country: 'إثيوبيا', flag: '🇪🇹', cities: ['أديس أبابا', 'هرر'] },
    { country: 'إريتريا', flag: '🇪🇷', cities: ['أسمرة'] },
    { country: 'الصين', flag: '🇨🇳', cities: ['بكين', 'شنغهاي', 'أورومتشي'] },
    { country: 'تركيا', flag: '🇹🇷', cities: ['إسطنبول', 'أنقرة', 'إزمير', 'بورصة'] },
    { country: 'ماليزيا', flag: '🇲🇾', cities: ['كوالالمبور', 'جورج تاون', 'جوهور بهرو'] },
    { country: 'إندونيسيا', flag: '🇮🇩', cities: ['جاكرتا', 'سورابايا', 'ميدان'] },
    { country: 'باكستان', flag: '🇵🇰', cities: ['إسلام آباد', 'كراتشي', 'لاهور', 'فيصل آباد'] },
    { country: 'الهند', flag: '🇮🇳', cities: ['مومباي', 'دلهي', 'حيدر آباد'] },
    { country: 'بنغلاديش', flag: '🇧🇩', cities: ['دكا', 'شيتاغونغ'] },
    { country: 'المملكة المتحدة', flag: '🇬🇧', cities: ['لندن', 'برمنغهام', 'مانشستر'] },
    { country: 'ألمانيا', flag: '🇩🇪', cities: ['برلين', 'هامبورغ', 'ميونخ'] },
    { country: 'فرنسا', flag: '🇫🇷', cities: ['باريس', 'مرسيليا', 'ليون'] },
    { country: 'الولايات المتحدة', flag: '🇺🇸', cities: ['نيويورك', 'لوس أنجلوس', 'شيكاغو', 'هيوستن', 'واشنطن'] },
    { country: 'كندا', flag: '🇨🇦', cities: ['تورنتو', 'مونتريال', 'فانكوفر'] },
    { country: 'أستراليا', flag: '🇦🇺', cities: ['سيدني', 'ملبورن', 'بريزبن'] },
];

// Country → ISO code map for API
const COUNTRY_CODE_MAP = {
    'السودان': 'SD', 'مصر': 'EG', 'السعودية': 'SA', 'الإمارات': 'AE', 'الكويت': 'KW', 'قطر': 'QA',
    'البحرين': 'BH', 'عُمان': 'OM', 'الأردن': 'JO', 'لبنان': 'LB', 'سوريا': 'SY', 'العراق': 'IQ',
    'اليمن': 'YE', 'الصومال': 'SO', 'ليبيا': 'LY', 'تونس': 'TN', 'الجزائر': 'DZ', 'المغرب': 'MA',
    'موريتانيا': 'MR', 'تشاد': 'TD', 'النيجر': 'NE', 'نيجيريا': 'NG', 'إثيوبيا': 'ET', 'إريتريا': 'ER',
    'الصين': 'CN', 'تركيا': 'TR', 'ماليزيا': 'MY', 'إندونيسيا': 'ID', 'باكستان': 'PK', 'الهند': 'IN',
    'بنغلاديش': 'BD', 'المملكة المتحدة': 'GB', 'ألمانيا': 'DE', 'فرنسا': 'FR',
    'الولايات المتحدة': 'US', 'كندا': 'CA', 'أستراليا': 'AU',
};

// ─── INIT ─────────────────────────────────────────────────
function initPrayerTab() {
    if (prayerInitialized) return;
    prayerInitialized = true;

    renderCitySelector();

    const saved = LS ? LS.get('prayer_city_saved') : null;
    if (saved) {
        fetchPrayerTimesByCity(saved.city, saved.country);
        document.getElementById('prayer-city-name').textContent = `${saved.city}، ${saved.country}`;
    } else {
        // Sudanese default if no saved city, but invite user to pick
        fetchPrayerTimesByCity('الخرطوم', 'السودان');
        document.getElementById('prayer-city-name').textContent = 'الخرطوم، السودان';
        // show picker automatically if first time visiting prayer tab
        setTimeout(() => showCityPickerOverlay(), 1000);
    }

    initAzanAlarm();
    renderAlarmToggle();
}

// ─── CITY SELECTOR ────────────────────────────────────────
function renderCitySelector() {
    const prayerHeader = document.querySelector('#tab-prayer .prayer-header');
    if (!prayerHeader || document.getElementById('city-selector-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'city-selector-btn';
    btn.style.cssText = `display:flex;align-items:center;gap:8px;background:var(--bg2);border:1px solid rgba(255,255,255,0.1);color:var(--text);border-radius:12px;padding:8px 14px;cursor:pointer;font-family:var(--font-main);font-size:.9rem;width:100%;margin-top:8px;`;
    btn.innerHTML = `<i class="fas fa-city" style="color:var(--accent);"></i> <span>اختر مدينتك</span> <i class="fas fa-chevron-down" style="margin-right:auto;"></i>`;
    btn.onclick = () => showCityPickerOverlay();
    prayerHeader.appendChild(btn);
}

function showCityPickerOverlay() {
    let overlay = document.getElementById('city-picker-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'city-picker-overlay';
        overlay.style.cssText = `position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,.95);display:flex;flex-direction:column;backdrop-filter:blur(4px);`;
        document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;padding:16px;border-bottom:1px solid rgba(255,255,255,.08);flex-shrink:0;">
      <button onclick="document.getElementById('city-picker-overlay').style.display='none'" style="background:rgba(255,255,255,.08);border:none;color:#fff;width:36px;height:36px;border-radius:10px;cursor:pointer;font-size:1rem;">✕</button>
      <h4 style="color:#fff;margin:0;font-family:Cairo,sans-serif;">اختر مدينتك</h4>
    </div>
    <div style="padding:12px;flex-shrink:0;">
      <div style="position:relative;">
        <input id="city-search-input" type="text" placeholder="ابحث عن مدينتك..." oninput="filterCityPicker()"
          style="width:100%;padding:10px 40px 10px 14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:12px;color:#fff;font-size:.95rem;font-family:Cairo,sans-serif;direction:rtl;box-sizing:border-box;">
        <i class="fas fa-search" style="position:absolute;right:12px;top:50%;transform:translateY(-50%);color:rgba(255,255,255,.4);"></i>
      </div>
    </div>
    <div id="city-picker-list" style="overflow-y:auto;flex:1;padding:0 12px 20px;"></div>`;

    renderCityPickerList('');
    overlay.style.display = 'flex';
    setTimeout(() => document.getElementById('city-search-input')?.focus(), 100);
}

function filterCityPicker() {
    const q = document.getElementById('city-search-input')?.value || '';
    renderCityPickerList(q);
}

function renderCityPickerList(query) {
    const list = document.getElementById('city-picker-list');
    if (!list) return;
    list.innerHTML = '';
    const q = query.trim().toLowerCase();

    CITIES_BY_COUNTRY.forEach(group => {
        const matchedCities = q ? group.cities.filter(c => c.includes(q) || group.country.includes(q)) : group.cities;
        if (!matchedCities.length) return;

        if (!q) {
            const groupHeader = document.createElement('div');
            groupHeader.style.cssText = `padding:10px 4px 4px;font-size:.78rem;color:rgba(255,255,255,.4);font-weight:700;letter-spacing:.05em;font-family:Cairo,sans-serif;`;
            groupHeader.textContent = `${group.flag} ${group.country}`;
            list.appendChild(groupHeader);
        }

        matchedCities.forEach(city => {
            const item = document.createElement('button');
            item.style.cssText = `display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;background:rgba(255,255,255,.04);border:none;border-radius:10px;color:#fff;font-size:.9rem;cursor:pointer;text-align:right;font-family:Cairo,sans-serif;margin-bottom:4px;`;
            item.innerHTML = `<span style="font-size:1.2rem;">${group.flag}</span> <span>${city}</span> <i class="fas fa-chevron-left" style="margin-right:auto;color:rgba(255,255,255,.3);font-size:.7rem;"></i>`;
            item.onclick = () => selectCity(city, group.country);
            list.appendChild(item);
        });
    });

    if (!list.children.length) {
        list.innerHTML = `<p style="text-align:center;color:rgba(255,255,255,.4);padding:30px 0;font-family:Cairo,sans-serif;">لا توجد مدينة بهذا الاسم</p>`;
    }
}

function selectCity(city, country) {
    document.getElementById('city-picker-overlay').style.display = 'none';
    document.getElementById('prayer-city-name').textContent = `${city}، ${country}`;
    if (LS) LS.set('prayer_city_saved', { city, country });
    showToast(`📍 جارٍ تحميل أوقات صلاة ${city}...`);
    fetchPrayerTimesByCity(city, country);
}

async function fetchPrayerTimesByCity(city, country) {
    const countryCode = COUNTRY_CODE_MAP[country] || country;
    try {
        const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${countryCode}&method=4`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 200) {
            processPrayerData(data.data, 0, 0);
        } else {
            showToast('خطأ في جلب أوقات صلاة هذه المدينة');
        }
    } catch {
        showToast('تعذر الاتصال بخادم أوقات الصلاة');
    }
}

async function fetchPrayerTimes(lat, lng) {
    try {
        const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`);
        const geoData = await geoRes.json();
        const cityName = geoData.city || geoData.locality || 'موقعك الحالي';
        document.getElementById('prayer-city-name').textContent = cityName;

        const url = `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=4`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === 200) {
            processPrayerData(data.data, lat, lng);
        }
    } catch {
        showToast('تعذر تحديد موقعك، اختر مدينة يدوياً');
    }
}

function processPrayerData(data, lat, lng) {
    const timings = data.timings;
    const date = data.date;

    document.getElementById('hijri-date').textContent = `${date.hijri.day} ${date.hijri.month.ar} ${date.hijri.year} هـ`;
    document.getElementById('gregorian-date').textContent = `${date.gregorian.day} ${date.gregorian.month.en} ${date.gregorian.year} م`;

    currentPrayers = {
        'Fajr': { name: 'الفجر', time: timings.Fajr, icon: '🌙' },
        'Sunrise': { name: 'الشروق', time: timings.Sunrise, icon: '🌅' },
        'Dhuhr': { name: 'الظهر', time: timings.Dhuhr, icon: '☀️' },
        'Asr': { name: 'العصر', time: timings.Asr, icon: '🌤️' },
        'Maghrib': { name: 'المغرب', time: timings.Maghrib, icon: '🌇' },
        'Isha': { name: 'العشاء', time: timings.Isha, icon: '🌃' },
    };

    renderPrayersGrid();
    startCountdown();

    if (lat && lng) {
        const qiblaAngle = calculateQibla(lat, lng);
        setupQiblaCompass(qiblaAngle);
    }
}

// ─── PRAYER GRID ──────────────────────────────────────────
function renderPrayersGrid() {
    const grid = document.getElementById('prayers-grid');
    grid.innerHTML = '';
    if (!currentPrayers) return;

    Object.keys(currentPrayers).forEach(key => {
        const p = currentPrayers[key];
        const card = document.createElement('div');
        card.className = 'prayer-card';
        card.id = `prayer-card-${key}`;

        const timeParts = p.time.split(':');
        let h = parseInt(timeParts[0]);
        const ampm = h >= 12 ? 'م' : 'ص';
        h = h % 12 || 12;
        const displayTime = `${h}:${timeParts[1]} ${ampm}`;

        card.innerHTML = `
      <div class="prayer-icon">${p.icon}</div>
      <div class="prayer-name">${p.name}</div>
      <div class="prayer-time">${displayTime}</div>
    `;
        grid.appendChild(card);
    });
}

// ─── AZAN ALARM ───────────────────────────────────────────
function initAzanAlarm() {
    azanAlarmEnabled = LS ? (LS.get('azan_alarm') !== false) : true;
}

function renderAlarmToggle() {
    const prayerHeader = document.querySelector('#tab-prayer .prayer-header');
    if (!prayerHeader || document.getElementById('alarm-toggle-btn')) return;

    const row = document.createElement('div');
    row.style.cssText = `display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:10px 14px;background:var(--bg2);border-radius:12px;border:1px solid rgba(255,255,255,.06);`;
    row.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;">
            <i class="fas fa-bell" style="color:var(--accent);"></i>
            <span style="font-size:.9rem;color:var(--text);">منبه الأذان</span>
        </div>
        <button id="alarm-toggle-btn" onclick="toggleAzanAlarm()"
            style="width:48px;height:26px;border-radius:13px;border:none;cursor:pointer;position:relative;transition:background .3s;background:${azanAlarmEnabled ? '#2ecc71' : 'rgba(255,255,255,.15)'};">
            <span style="position:absolute;top:3px;border-radius:50%;width:20px;height:20px;background:#fff;transition:left .3s;left:${azanAlarmEnabled ? '25px' : '3px'};"></span>
        </button>`;
    prayerHeader.appendChild(row);
}

function toggleAzanAlarm() {
    azanAlarmEnabled = !azanAlarmEnabled;
    if (LS) LS.set('azan_alarm', azanAlarmEnabled);
    const btn = document.getElementById('alarm-toggle-btn');
    if (btn) {
        btn.style.background = azanAlarmEnabled ? '#2ecc71' : 'rgba(255,255,255,.15)';
        btn.querySelector('span').style.left = azanAlarmEnabled ? '25px' : '3px';
    }
    showToast(azanAlarmEnabled ? '🔔 منبه الأذان مفعّل' : '🔕 منبه الأذان متوقف');
}

// ─── COUNTDOWN + ALARM CHECK ─────────────────────────────
function startCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);
}

function updateCountdown() {
    if (!currentPrayers) return;

    const now = new Date();
    const currentTotalMins = now.getHours() * 60 + now.getMinutes();

    let nextPrayer = null, nextPrayerTimeMins = null, isTomorrow = false;
    const keys = Object.keys(currentPrayers);

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        if (key === 'Sunrise') continue;
        const pTime = currentPrayers[key].time.split(':');
        const pMins = parseInt(pTime[0]) * 60 + parseInt(pTime[1]);
        if (pMins > currentTotalMins) {
            nextPrayer = { key, ...currentPrayers[key] };
            nextPrayerTimeMins = pMins;
            break;
        }
    }

    if (!nextPrayer) {
        nextPrayer = { key: 'Fajr', ...currentPrayers['Fajr'] };
        const pTime = nextPrayer.time.split(':');
        nextPrayerTimeMins = parseInt(pTime[0]) * 60 + parseInt(pTime[1]) + 24 * 60;
        isTomorrow = true;
    }

    // Highlight current prayer card
    document.querySelectorAll('.prayer-card').forEach(c => c.classList.remove('current'));
    const nextIdx = keys.indexOf(nextPrayer.key);
    let currentIdx = nextIdx - 1;
    if (currentIdx < 0) currentIdx = keys.length - 1;
    if (keys[currentIdx] === 'Sunrise') currentIdx--;
    const currentCard = document.getElementById(`prayer-card-${keys[currentIdx]}`);
    if (currentCard) currentCard.classList.add('current');

    // Countdown
    const targetDate = new Date();
    if (isTomorrow) targetDate.setDate(targetDate.getDate() + 1);
    const [ph, pm] = nextPrayer.time.split(':').map(Number);
    targetDate.setHours(ph, pm, 0, 0);

    const diff = targetDate.getTime() - now.getTime();
    if (diff <= 0) {
        checkAndFireAzan(nextPrayer);
        setTimeout(updateCountdown, 61000);
        document.getElementById('prayer-countdown').textContent = '00:00:00';
        return;
    }

    // Check if prayer time is NOW (within 60 seconds window)
    const secsDiff = Math.floor(diff / 1000);
    if (secsDiff <= 60 && secsDiff > 0) {
        // Will fire in less than a minute - just a heads up 
    }

    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById('next-prayer-name').textContent = nextPrayer.name;
    document.getElementById('prayer-countdown').textContent =
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function checkAndFireAzan(prayer) {
    if (!azanAlarmEnabled) return;
    if (prayer.key === 'Sunrise') return;
    if (lastAlertedPrayer === prayer.key + '_' + new Date().toDateString()) return;

    lastAlertedPrayer = prayer.key + '_' + new Date().toDateString();
    playAzan(prayer.name);
}

function playAzan(prayerName) {
    // Use a free azan audio URL
    const azanUrl = 'https://download.quranicaudio.com/quran/azan/makkah.mp3';

    if (azanAudio) { azanAudio.pause(); azanAudio = null; }

    azanAudio = new Audio(azanUrl);
    azanAudio.volume = 0.9;

    // Show azan notification banner
    showAzanBanner(prayerName);

    azanAudio.play().catch(() => {
        // Autoplay blocked - show prompt
        showAzanBanner(prayerName, true);
    });
}

function showAzanBanner(prayerName, manualPlay = false) {
    let banner = document.getElementById('azan-banner');
    if (!banner) {
        banner = document.createElement('div');
        banner.id = 'azan-banner';
        banner.style.cssText = `
            position:fixed; top:0; left:0; right:0; z-index:9999;
            background:linear-gradient(135deg, #1a6b3c, #0d4025);
            color:#fff; padding:0; display:flex; flex-direction:column;
            box-shadow:0 4px 30px rgba(0,0,0,0.5);
            transform:translateY(-100%); transition:transform .4s cubic-bezier(.4,0,.2,1);
        `;
        document.body.appendChild(banner);
    }

    banner.innerHTML = `
        <div style="padding:max(20px, env(safe-area-inset-top)) 20px 16px; display:flex; align-items:center; gap:14px;">
            <div style="width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;font-size:1.6rem;flex-shrink:0;">🕌</div>
            <div style="flex:1;">
                <div style="font-size:1rem;font-weight:700;color:#f0d580;">حان وقت صلاة ${prayerName}</div>
                <div style="font-size:.82rem;color:rgba(255,255,255,.75);margin-top:2px;">الله أكبر الله أكبر...</div>
            </div>
            <button onclick="stopAzan()" style="background:rgba(255,255,255,.1);border:none;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:.9rem;flex-shrink:0;">✕</button>
        </div>
        ${manualPlay ? `<div style="padding:0 20px 14px;"><button onclick="playAzanManual()" style="background:#f0d580;color:#0d3d2b;border:none;border-radius:10px;padding:8px 20px;cursor:pointer;font-family:Cairo,sans-serif;font-size:.9rem;font-weight:700;width:100%;">▶ استمع للأذان</button></div>` : ''}
    `;

    requestAnimationFrame(() => {
        banner.style.transform = 'translateY(0)';
    });

    // Auto-hide after 5 minutes
    setTimeout(() => stopAzan(), 5 * 60 * 1000);
}

function playAzanManual() {
    const azanUrl = 'https://download.quranicaudio.com/quran/azan/makkah.mp3';
    if (azanAudio) { azanAudio.pause(); azanAudio = null; }
    azanAudio = new Audio(azanUrl);
    azanAudio.volume = 0.9;
    azanAudio.play().catch(() => showToast('تعذر تشغيل الأذان'));
}

function stopAzan() {
    if (azanAudio) { azanAudio.pause(); azanAudio.src = ''; azanAudio = null; }
    const banner = document.getElementById('azan-banner');
    if (banner) {
        banner.style.transform = 'translateY(-100%)';
        setTimeout(() => banner.remove(), 500);
    }
}

// ─── QIBLA COMPASS ────────────────────────────────────────
function calculateQibla(latitude, longitude) {
    const meccaLat = 21.422487, meccaLng = 39.826206;
    const phiK = meccaLat * Math.PI / 180;
    const lambdaK = meccaLng * Math.PI / 180;
    const phi = latitude * Math.PI / 180;
    const lambda = longitude * Math.PI / 180;
    const y = Math.sin(lambdaK - lambda);
    const x = Math.cos(phi) * Math.tan(phiK) - Math.sin(phi) * Math.cos(lambdaK - lambda);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function setupQiblaCompass(qiblaAngle) {
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const compassEl = document.getElementById('qibla-compass');
        compassEl.onclick = async () => {
            try {
                const permission = await DeviceOrientationEvent.requestPermission();
                if (permission === 'granted') {
                    window.addEventListener('deviceorientation', e => handleOrientation(e, qiblaAngle));
                    showToast('تم تمكين البوصلة');
                }
            } catch { showToast('تعذر الوصول لحساسات الاتجاه'); }
        };
        showToast('اضغط على البوصلة لتمكينها');
    } else if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', e => handleOrientation(e, qiblaAngle));
    } else {
        document.getElementById('compass-needle').style.transform = `rotate(${qiblaAngle}deg)`;
    }
}

function handleOrientation(e, qiblaAngle) {
    let alpha = e.webkitCompassHeading || Math.abs(e.alpha - 360);
    if (alpha === null || isNaN(alpha)) return;
    document.getElementById('compass-needle').style.transform = `rotate(${qiblaAngle - alpha}deg)`;
}
