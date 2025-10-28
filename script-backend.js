// Konfiguracja - używa backendu Express
const API_CONFIG = {
    // Używamy lokalnego serwera
    BASE_URL: 'http://localhost:3000/api',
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

    await loadPlayerStats(playerName, region);
});

// Główna funkcja ładowania statystyk
async function loadPlayerStats(playerName, region) {
    console.log('🚀 TEST: loadPlayerStats started with:', playerName, region);
    showLoading();
    hideError();
    hideStats();

    try {
        console.log('🚀 TEST: Calling fetchSummoner...');
        const summonerData = await fetchSummoner(playerName, region);
        console.log('🚀 TEST: Summoner data received:', summonerData);
        console.log('🚀 TEST: Calling displayStats...');
        await displayStats(summonerData, region);
        console.log('🚀 TEST: Display stats completed');
    } catch (error) {
        console.error('❌ TEST: Error loading stats:', error);
        showError(error.message || 'Nie udało się załadować statystyk. Sprawdź nazwę gracza i region.');
    } finally {
        hideLoading();
        console.log('🚀 TEST: loadPlayerStats finished');
    }
}

// Funkcje API - używają backendu
async function fetchSummoner(playerName, region) {
    // Jeśli już ma #, użyj bezpośrednio
    if (playerName.includes('#')) {
        const url = `${API_CONFIG.BASE_URL}/summoner/${region}/${encodeURIComponent(playerName)}`;
        console.log('🔍 Zapytanie 1/3: Summoner data...');
        const response = await fetch(url);
        
        if (!response.ok) {
            const error = await response.json();
            if (response.status === 404) {
                throw new Error('Nie znaleziono gracza. Sprawdź nazwę i region.');
            } else if (response.status === 500) {
                throw new Error(error.error || 'API key nie jest skonfigurowany. Zobacz README.md');
            }
            throw new Error(error.error || 'Błąd serwera');
        }
        
        console.log('✅ Summoner data otrzymana');
        return await response.json();
    }
    
    // Jeśli nie ma #, spróbuj popularne tagi
    const popularTags = ['001', 'EUW', 'EUNE', 'NA', '0001', '000'];
    
    for (const tag of popularTags) {
        try {
            const fullName = `${playerName}#${tag}`;
            const url = `${API_CONFIG.BASE_URL}/summoner/${region}/${encodeURIComponent(fullName)}`;
            const response = await fetch(url);
            
            if (response.ok) {
                return await response.json();
            }
        } catch (e) {
            // Próbuj dalej
            continue;
        }
    }
    
    throw new Error(`Nie znaleziono gracza "${playerName}". Spróbuj z pełnym Riot ID: Playername#TAG`);
}

async function fetchRank(summonerId, region) {
    const url = `${API_CONFIG.BASE_URL}/rank/${region}/${summonerId}`;
    
    console.log('🔍 Zapytanie 2/3: Ranking...');
    const response = await fetch(url);
    if (!response.ok) {
        console.log('⚠️ Ranking error:', response.status);
        return null;
    }
    
    const data = await response.json();
    console.log('✅ Ranking data otrzymana:', data ? 'ranked' : 'unranked');
    return data;
}

async function fetchChampionMastery(summonerId, region) {
    const url = `${API_CONFIG.BASE_URL}/mastery/${region}/${summonerId}`;
    
    console.log('🔍 Zapytanie 3/3: Champion Mastery...');
    const response = await fetch(url);
    if (!response.ok) {
        console.log('⚠️ Mastery error:', response.status);
        return [];
    }
    
    const data = await response.json();
    console.log(`✅ Mastery data otrzymana: ${data.length} champions`);
    return data;
}

// Wyświetlanie statystyk
async function displayStats(summonerData, region) {
    console.log('🚀 TEST: displayStats called with:', { summonerData, region });
    // summonerData zawiera teraz: puuid, profileIconId, revisionDate, summonerLevel
    const puuid = summonerData.puuid;
    console.log('🚀 TEST: PUUID extracted:', puuid);
    
    // Pobierz nazwę gracza z Riot Account API
    const continent = region.startsWith('eu') ? 'europe' : region.startsWith('na') || region.startsWith('br') || region.startsWith('la') ? 'americas' : 'asia';
    
    let gameName = 'Player';
    let playerNameInput = document.getElementById('player-name').value;
    if (playerNameInput.includes('#')) {
        gameName = playerNameInput.split('#')[0];
    } else {
        gameName = playerNameInput;
    }
    console.log('🚀 TEST: Game name:', gameName);
    
    // Wyświetl informacje
    document.getElementById('summoner-name').textContent = gameName;
    document.getElementById('summoner-id').textContent = `PUUID: ${puuid.substring(0, 16)}...`;
    document.getElementById('summoner-level').textContent = `Level ${summonerData.summonerLevel}`;
    
    // Ikona profilu
    const iconUrl = `https://ddragon.leagueoflegends.com/cdn/13.24.1/img/profileicon/${summonerData.profileIconId}.png`;
    document.getElementById('profile-icon').src = iconUrl;
    
    // Rank - używamy PUUID zamiast ID
    console.log('🚀 TEST: Fetching rank for PUUID:', puuid);
    const rankInfo = await fetchRank(puuid, region);
    console.log('🚀 TEST: Rank info:', rankInfo);
    const rankDiv = document.getElementById('rank-info');
    
    // Sprawdź czy rankInfo istnieje i nie jest null/undefined
    if (rankInfo && rankInfo !== null && typeof rankInfo === 'object' && rankInfo.tier) {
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
    
    // Champion Mastery - używamy PUUID
    console.log('🚀 TEST: Fetching mastery for PUUID:', puuid);
    const masteryData = await fetchChampionMastery(puuid, region);
    console.log('🚀 TEST: Mastery data received, champions:', masteryData?.length);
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

