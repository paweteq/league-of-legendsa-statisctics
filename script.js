// Konfiguracja API
const API_CONFIG = {
    // UWAGA: Potrzebujesz API key od Riot Games
    // Zarejestruj się na: https://developer.riotgames.com/
    API_KEY: 'RGAPI-3e221f14-9acc-4202-8dec-fbb180cd6955',
    BASE_URL: 'https://{region}.api.riotgames.com',
};

// Mapowanie regionów do endpointów API
const REGION_MAPPING = {
    'euw1': 'euw1',
    'eun1': 'eun1',
    'na1': 'na1',
    'kr': 'kr',
    'br1': 'br1',
    'la1': 'la1',
    'la2': 'la2',
    'oc1': 'oc1',
    'tr1': 'tr1',
    'ru': 'ru',
    'jp1': 'jp1'
};

// Elementy DOM
const playerForm = document.getElementById('player-form');
const playerNameInput = document.getElementById('player-name');
const regionSelect = document.getElementById('region-select');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error-message');
const statsDiv = document.getElementById('player-stats');

// Obsługa formularza
playerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const playerName = playerNameInput.value.trim();
    const region = regionSelect.value;
    
    if (!playerName) {
        showError('Proszę wpisać nazwę gracza');
        return;
    }

    if (API_CONFIG.API_KEY === 'YOUR_RIOT_API_KEY_HERE') {
        showError('⚠️ UWAGA: Ta aplikacja wymaga API key od Riot Games. Zobacz plik README.md po instrukcje.');
        return;
    }

    await loadPlayerStats(playerName, region);
});

// Główna funkcja ładowania statystyk
async function loadPlayerStats(playerName, region) {
    showLoading();
    hideError();
    hideStats();

    try {
        const summonerData = await fetchSummoner(playerName, region);
        await displayStats(summonerData, region);
    } catch (error) {
        console.error('Error loading stats:', error);
        showError(error.message || 'Nie udało się załadować statystyk. Sprawdź nazwę gracza i region.');
    } finally {
        hideLoading();
    }
}

// Funkcje API
async function fetchSummoner(playerName, region) {
    const url = `${API_CONFIG.BASE_URL.replace('{region}', region)}/lol/summoner/v4/summoners/by-name/${encodeURIComponent(playerName)}?api_key=${API_CONFIG.API_KEY}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Nie znaleziono gracza. Sprawdź nazwę i region.');
        } else if (response.status === 403) {
            throw new Error('API key jest nieważny lub wygasł.');
        }
        throw new Error('Błąd serwera: ' + response.status);
    }
    
    return await response.json();
}

async function fetchRank(summonerId, region) {
    const url = `${API_CONFIG.BASE_URL.replace('{region}', region)}/lol/league/v4/entries/by-summoner/${summonerId}?api_key=${API_CONFIG.API_KEY}`;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.find(queue => queue.queueType === 'RANKED_SOLO_5x5') || data[0];
}

async function fetchChampionMastery(summonerId, region) {
    const url = `${API_CONFIG.BASE_URL.replace('{region}', region)}/lol/champion-mastery/v4/champion-masteries/by-summoner/${summonerId}?api_key=${API_CONFIG.API_KEY}`;
    
    const response = await fetch(url);
    if (!response.ok) return [];
    
    return await response.json();
}

async function fetchMatchHistory(puuid, region) {
    // Ta funkcja wymaga dodatkowych endpointów API
    // Tutaj jest tylko szkielet
    return [];
}

// Wyświetlanie statystyk
async function displayStats(summonerData, region) {
    // Podstawowe informacje gracza
    document.getElementById('summoner-name').textContent = summonerData.name;
    document.getElementById('summoner-id').textContent = `ID: ${summonerData.id}`;
    document.getElementById('summoner-level').textContent = `Level ${summonerData.summonerLevel}`;
    
    // Ikona profilu
    const iconUrl = `https://ddragon.leagueoflegends.com/cdn/13.24.1/img/profileicon/${summonerData.profileIconId}.png`;
    document.getElementById('profile-icon').src = iconUrl;
    
    // Rank
    const rankInfo = await fetchRank(summonerData.id, region);
    const rankDiv = document.getElementById('rank-info');
    if (rankInfo) {
        rankDiv.innerHTML = `
            <img class="rank-icon" src="https://opgg-static.akamaized.net/images/medals/${rankInfo.tier?.toLowerCase() || 'unranked'}.png" alt="${rankInfo.tier}">
            <div class="rank-details">
                <h3>${rankInfo.tier || 'Unranked'} ${rankInfo.rank || ''}</h3>
                <p>${rankInfo.leaguePoints || 0} LP | ${rankInfo.wins || 0}W ${rankInfo.losses || 0}L</p>
                <p>Win Rate: ${rankInfo.wins && rankInfo.losses ? Math.round((rankInfo.wins / (rankInfo.wins + rankInfo.losses)) * 100) : 0}%</p>
            </div>
        `;
    } else {
        rankDiv.innerHTML = `
            <div class="rank-details">
                <h3>Unranked</h3>
                <p>Gracz jeszcze nie ma rankingu</p>
            </div>
        `;
    }
    
    // Champion Mastery
    const masteryData = await fetchChampionMastery(summonerData.id, region);
    displayChampionMastery(masteryData);
    
    // Pokazujemy sekcję ze statystykami
    showStats();
}

async function displayChampionMastery(masteryData) {
    const masteryList = document.getElementById('champion-mastery-list');
    
    if (!masteryData || masteryData.length === 0) {
        masteryList.innerHTML = '<div class="no-data">Brak danych o mistrzostwie championów</div>';
        return;
    }
    
    // Pobierz listę championów
    const championsUrl = 'https://ddragon.leagueoflegends.com/cdn/13.24.1/data/en_US/champion.json';
    const championsResponse = await fetch(championsUrl);
    const championsData = await championsResponse.json();
    const champions = championsData.data;
    
    // Wyświetl top 5 championów
    const topChampions = masteryData.slice(0, 5);
    
    masteryList.innerHTML = topChampions.map(mastery => {
        // Znajdź nazwę championa po ID
        const championName = Object.keys(champions).find(
            key => champions[key].key === mastery.championId.toString()
        );
        
        if (!championName) {
            return '';
        }
        
        const championIcon = `https://ddragon.leagueoflegends.com/cdn/13.24.1/img/champion/${championName}.png`;
        
        return `
            <div class="champion-card">
                <img class="champion-icon" src="${championIcon}" alt="${championName}">
                <div class="champion-info">
                    <h4>${championName}</h4>
                    <p>Level ${mastery.championLevel} • Chest ${mastery.chestGranted ? '✓' : '✗'}</p>
                </div>
                <div class="mastery-points">
                    ${mastery.championPoints.toLocaleString()} pts
                </div>
            </div>
        `;
    }).join('');
}

// Funkcje pomocnicze do zarządzania widocznością
function showLoading() {
    loadingDiv.classList.remove('hidden');
}

function hideLoading() {
    loadingDiv.classList.add('hidden');
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.classList.add('hidden');
}

function showStats() {
    statsDiv.classList.remove('hidden');
}

function hideStats() {
    statsDiv.classList.add('hidden');
}

