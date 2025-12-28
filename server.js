const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');


const app = express();
// Порт будет назначен облачным сервисом автоматически
const PORT = process.env.PORT || 3000;


app.use(cors());


app.get('/api/scrape', async (req, res) => {
    const targetUrl = req.query.url;
    if (!targetUrl) return res.status(400).json({ error: 'No URL provided' });


    try {
        const { data } = await axios.get(targetUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        const $ = cheerio.load(data);
        const players = [];


        // Парсинг структуры сайта Real Madrid
        $('.m_info_player').each((i, el) => {
            const name = $(el).find('.m_info_player_name').text().trim();
            const number = $(el).find('.m_info_player_number').text().trim();
            let img = $(el).find('img').attr('data-src') || $(el).find('img').attr('src');
            
            if (img && !img.startsWith('http')) {
                img = 'https://www.realmadrid.com' + img;
            }


            if (name) {
                players.push({ name, number, img });
            }
        });


        res.json(players);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});