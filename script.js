let allFilms = [];

async function loadData() {
    try {
        const res = await fetch('data.json');
        allFilms = await res.json();
        
        populateCountryFilter();
        renderFilms(allFilms);
    } catch (e) {
        console.error(e);
        document.getElementById('film-grid').innerHTML = `<p class="text-red-400 text-center col-span-full py-12 text-xl">Failed to load data.json</p>`;
    }
}

function populateCountryFilter() {
    const select = document.getElementById('country');
    const countries = new Set();
    allFilms.forEach(f => {
        if (f.country) {
            f.country.split(',').forEach(c => {
                const trimmed = c.trim();
                if (trimmed) countries.add(trimmed);
            });
        }
    });
    Array.from(countries).sort().forEach(country => {
        const opt = document.createElement('option');
        opt.value = country;
        opt.textContent = country;
        select.appendChild(opt);
    });
}

function formatBoxOffice(num) {
    if (!num || num < 1000000) return num ? '$' + num.toLocaleString() : '—';
    if (num >= 1000000000) return '$' + (num / 1000000000).toFixed(2) + ' billion';
    return '$' + (num / 1000000).toFixed(1) + ' million';
}

function renderFilms(films) {
    const container = document.getElementById('film-grid');
    container.innerHTML = '';

    document.getElementById('results').textContent = `Found ${films.length} films`;

    if (films.length === 0) {
        container.innerHTML = `<p class="text-sky-500 col-span-full text-center py-12 text-2xl">No matches found</p>`;
        return;
    }

    films.forEach(film => {
        const div = document.createElement('div');
        div.className = "film-card bg-white rounded-3xl overflow-hidden border border-sky-200 shadow-sm";
        
        div.innerHTML = `
            <div class="card-header p-6">
                <h3 class="text-2xl font-bold leading-tight text-slate-900">${film.title}</h3>
                <p class="text-sky-600 text-lg mt-1">${film.release_year || '—'}</p>
            </div>
            <div class="px-6 pb-6 space-y-3">
                <div>
                    <span class="text-sky-500 text-sm">Director(s)</span>
                    <p class="font-medium text-slate-800">${film.director || '—'}</p>
                </div>
                <div>
                    <span class="text-sky-500 text-sm">Country(ies)</span>
                    <p class="font-medium text-slate-800">${film.country || '—'}</p>
                </div>
                <div class="pt-4 border-t border-sky-100">
                    <span class="text-sky-500 text-sm">Box-office</span>
                    <p class="text-3xl font-bold text-pink-500">${formatBoxOffice(film.box_office)}</p>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function filterAndSort() {
    let filtered = [...allFilms];

    const searchTerm = document.getElementById('search').value.toLowerCase().trim();
    if (searchTerm) {
        filtered = filtered.filter(f => 
            (f.title && f.title.toLowerCase().includes(searchTerm)) ||
            (f.director && f.director.toLowerCase().includes(searchTerm))
        );
    }

    const yearMin = parseInt(document.getElementById('year-min').value);
    const yearMax = parseInt(document.getElementById('year-max').value);
    if (yearMin) filtered = filtered.filter(f => f.release_year >= yearMin);
    if (yearMax) filtered = filtered.filter(f => f.release_year <= yearMax);

    const countryFilter = document.getElementById('country').value;
    if (countryFilter) {
        filtered = filtered.filter(f => f.country && f.country.includes(countryFilter));
    }

    const sortMode = document.getElementById('sort').value;
    if (sortMode === 'box-desc') filtered.sort((a, b) => (b.box_office || 0) - (a.box_office || 0));
    else if (sortMode === 'year-desc') filtered.sort((a, b) => (b.release_year || 0) - (a.release_year || 0));
    else if (sortMode === 'year-asc') filtered.sort((a, b) => (a.release_year || 0) - (b.release_year || 0));
    else if (sortMode === 'title-asc') filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));

    renderFilms(filtered);
}

function resetFilters() {
    document.getElementById('search').value = '';
    document.getElementById('year-min').value = '';
    document.getElementById('year-max').value = '';
    document.getElementById('country').value = '';
    document.getElementById('sort').value = 'box-desc';
    filterAndSort();
}

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    ['search', 'sort', 'year-min', 'year-max', 'country'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', filterAndSort);
    });
});