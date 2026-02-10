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

// new: expose package version for quick checks
app.get('/version', (req, res) => {
    try {
        const pkg = require('./package.json');
        return res.json({ version: pkg.version || 'unknown' });
    } catch (e) {
        return res.json({ version: 'unknown' });
    }
});

app.post('/api/send-whatsapp', async (req, res) => {
    const { name, email, phone, service, message } = req.body || {};

    if (!name || !phone || !service) {
        return res.status(400).json({ error: 'name, phone and service are required' });
    }

    const text = `Nouveau rendez-vous:\nNom: ${name}\nTéléphone: ${phone}\nEmail: ${email || '-'}\nService: ${service}\nMessage: ${message || '-'} `;

    try {
        const url = `https://graph.facebook.com/v17.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`;

        // Send notification to admin
        const adminBody = {
            messaging_product: 'whatsapp',
            to: ADMIN_WHATSAPP_NUMBER,
            type: 'text',
            text: { body: text }
        };

        const adminResp = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(adminBody)
        });

        const adminJson = await adminResp.json();

        if (!adminResp.ok) {
            console.error('WhatsApp API error (admin)', adminJson);
            return res.status(502).json({ error: 'WhatsApp API error (admin)', details: adminJson });
        }

        // Optionally send a confirmation message to the client (requires client opt-in to receive WhatsApp messages)
        let clientResult = null;
        if (phone) {
            try {
                // Normalize phone (keep digits only, no +)
                const clientPhone = phone.replace(/\D/g, '');
                const clientText = `Bonjour ${name}, votre demande de rendez-vous pour ${service} a bien été reçue. Nous vous contacterons bientôt. Centre Nasroullah`;

                const clientBody = {
                    messaging_product: 'whatsapp',
                    to: clientPhone,
                    type: 'text',
                    text: { body: clientText }
                };

                const clientResp = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(clientBody)
                });

                clientResult = await clientResp.json();

                if (!clientResp.ok) {
                    console.warn('WhatsApp API warning (client)', clientResult);
                }
            } catch (errClient) {
                console.warn('Failed to send client confirmation via WhatsApp', errClient);
            }
        }

        return res.json({ success: true, admin: adminJson, client: clientResult });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'internal error' });
    }
});

app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
