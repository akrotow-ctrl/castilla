const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

// Добавим проверку, что сервер вообще жив
app.get('/', (req, res) => {
    res.send('Server is running and ready to scrape!');
});

app.get('/api/scrape', async (req, res) => {
    const targetUrl = req.query.url;
    console.log('Fetching URL:', targetUrl); // Лог в консоль Render

    if (!targetUrl) return res.status(400).json({ error: 'No URL provided' });

    try {
        const { data } = await axios.get(targetUrl, {
            headers: { 
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36' 
            }
        });
        const $ = cheerio.load(data);
        const players = [];

        $('.m_info_player').each((i, el) => {
            const name = $(el).find('.m_info_player_name').text().trim();
            const number = $(el).find('.m_info_player_number').text().trim();
            let img = $(el).find('img').attr('data-src') || $(el).find('img').attr('src');
            
            if (img && !img.startsWith('http')) {
                img = 'https://www.realmadrid.com' + img;
            }

            if (name) players.push({ name, number, img });
        });

        console.log('Found players:', players.length);
        res.json(players);
    } catch (error) {
        console.error('Scrape error:', error.message);
        res.status(500).json({ error: 'Failed to fetch data', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
