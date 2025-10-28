const express = require('express');
const axios = require('axios');
const path = require('path');
const cors = require('cors'); // <-- 1. DODAJ TĘ LINIĘ
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(cors()); // <-- 2. DODAJ TĘ LINIĘ

// Routes FIRST (before static)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index-backend.html'));
});
// ... reszta kodu bez zmian

// Przekierowanie index.html do index-backend.html
app.get('/index.html', (req, res) => {
    res.redirect('/');
});

// Static files LAST
app.use(express.static('.', { index: false }));

// Konfiguracja API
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

// Routing regionów do kontynentów
const REGION_TO_CONTINENT = {
    'euw1': 'europe',
    'eun1': 'europe',
    'na1': 'americas',
    'br1': 'americas',
    'la1': 'americas',
    'la2': 'americas',
    'oc1': 'americas',
    'kr': 'asia',
    'jp1': 'asia',
    'tr1': 'europe',
    'ru': 'europe'
};

// Endpoint do pobierania danych summonera - próbuje stare API (v4 by-name)
app.get('/api/summoner/:region/:playerName', async (req, res) => {
    try {
        const { region, playerName } = req.params;
        const apiKey = process.env.RIOT_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: 'API Key not configured' });
        }

        // Development key nie ma dostępu do by-name, więc zawsze używamy Riot Account API
        const continent = REGION_TO_CONTINENT[region] || 'europe';
        
        // Parsuj Riot ID - jeśli użytkownik nie podał #, to frontend już próbował różne tagi
        // Więc jeśli dotarło do backendu, to albo ma # albo frontend zakończył bez powodzenia
        if (!playerName.includes('#')) {
            throw new Error('Nie znaleziono gracza. Spróbuj z pełnym Riot ID: Playername#TAG');
        }
        
        const [gameName, tagLine] = playerName.split('#');
        
        // 1. Znajdź gracza przez Riot Account API
        const accountUrl = `https://${continent}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
        const accountResponse = await axios.get(accountUrl, {
            headers: { 'X-Riot-Token': apiKey }
        });
        const puuid = accountResponse.data.puuid;
        
        // 2. Znajdź region gracza próbując różnych regionów
        const testRegions = ['euw1', 'eun1', 'na1', 'kr', 'br1', 'la1', 'la2', 'oc1', 'tr1', 'ru', 'jp1'];
        for (const testRegion of testRegions) {
            try {
                const summonerUrl = `https://${testRegion}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${puuid}`;
                const summonerResponse = await axios.get(summonerUrl, {
                    headers: { 'X-Riot-Token': apiKey }
                });
                return res.json(summonerResponse.data);
            } catch (e) {
                continue; // Spróbuj następny region
            }
        }
        
        throw new Error('Nie znaleziono gracza w żadnym regionie');
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json({ 
                error: error.response.data.status?.message || 'API Error' 
            });
        } else {
            res.status(500).json({ error: error.message || 'Server Error' });
        }
    }
});

// Endpoint do pobierania rankingu (używa PUUID)
app.get('/api/rank/:region/:summonerId', async (req, res) => {
    try {
        const { region, summonerId } = req.params; // To jest PUUID
        const apiKey = process.env.RIOT_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: 'API Key not configured' });
        }

        // Nowy endpoint używa by-puuid
        const url = `https://${region}.api.riotgames.com/lol/league/v4/entries/by-puuid/${summonerId}`;
        const response = await axios.get(url, {
            headers: {
                'X-Riot-Token': apiKey
            }
        });

        // Znajdź solo queue ranking
        const soloQueue = response.data.find(queue => queue.queueType === 'RANKED_SOLO_5x5');
        if (soloQueue) {
            return res.json(soloQueue);
        }
        if (response.data.length > 0) {
            return res.json(response.data[0]);
        }
        // Pusta tablica - gracz jest unranked
        return res.json(null);
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json({ 
                error: error.response.data.status?.message || 'API Error' 
            });
        } else {
            res.status(500).json({ error: 'Server Error' });
        }
    }
});

// Endpoint do pobierania champion mastery (używa PUUID)
app.get('/api/mastery/:region/:summonerId', async (req, res) => {
    try {
        const { region, summonerId } = req.params; // To jest PUUID
        const apiKey = process.env.RIOT_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: 'API Key not configured' });
        }

        // Nowy endpoint używa by-puuid
        const url = `https://${region}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${summonerId}`;
        const response = await axios.get(url, {
            headers: {
                'X-Riot-Token': apiKey
            }
        });

        res.json(response.data);
    } catch (error) {
        if (error.response) {
            res.status(error.response.status).json({ 
                error: error.response.data.status?.message || 'API Error' 
            });
        } else {
            res.status(500).json({ error: 'Server Error' });
        }
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log('⚠️  Make sure to set RIOT_API_KEY in .env file!');
});

