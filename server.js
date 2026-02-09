const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const WHATSAPP_TOKEN = process.env.WHATSAPP_API_TOKEN; // Bearer token
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID; // phone number id (from FB/Meta)
const ADMIN_WHATSAPP_NUMBER = process.env.ADMIN_WHATSAPP_NUMBER; // recipient number (international, no +, e.g. 221783306666)

if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID || !ADMIN_WHATSAPP_NUMBER) {
    console.warn('Missing WhatsApp environment variables. See .env.example');
}

app.use(express.json());

// Serve static site (index.html + assets)
app.use(express.static(path.join(__dirname)));

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/api/send-whatsapp', async (req, res) => {
    const { name, email, phone, service, message } = req.body || {};

    if (!name || !phone || !service) {
        return res.status(400).json({ error: 'name, phone and service are required' });
    }

    const text = `Nouveau rendez-vous:\nNom: ${name}\nTéléphone: ${phone}\nEmail: ${email || '-'}\nService: ${service}\nMessage: ${message || '-'} `;

    try {
        const url = `https://graph.facebook.com/v17.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;

        const body = {
            messaging_product: 'whatsapp',
            to: ADMIN_WHATSAPP_NUMBER,
            type: 'text',
            text: { body: text }
        };

        const resp = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const json = await resp.json();

        if (!resp.ok) {
            console.error('WhatsApp API error', json);
            return res.status(502).json({ error: 'WhatsApp API error', details: json });
        }

        return res.json({ success: true, result: json });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'internal error' });
    }
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
