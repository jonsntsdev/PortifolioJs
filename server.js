// ========================================
// Servidor Node.js - Portfólio Jonathan Gandra
// ========================================

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// ========================================
// Middleware
// ========================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ========================================
// Configuração do Email (Nodemailer)
// ========================================
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'seu-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'sua-senha-app'
    }
});

// ========================================
// Rotas da API
// ========================================

// API Projetos - retorna lista de projetos
app.get('/api/projetos', (req, res) => {
  try {
    const projetos = require('./data/projetos.json');
    res.json(projetos);
  } catch (error) {
    console.error('Erro ao carregar projetos:', error);
    res.status(500).json({ 
      sucesso: false, 
      mensagem: 'Erro ao carregar projetos' 
    });
  }
});

// Rota para enviar mensagem de contato
app.post('/api/contato', async (req, res) => {
    const { nome, email, assunto, mensagem } = req.body;

    // Validação básica
    if (!nome || !email || !assunto || !mensagem) {
        return res.status(400).json({ 
            sucesso: false, 
            mensagem: 'Todos os campos são obrigatórios' 
        });
    }

    // Configuração do email
    const mailOptions = {
        from: process.env.EMAIL_USER || 'seu-email@gmail.com',
        to: 'contato@jonathangandra.com',
        subject: `Contato Portfólio: ${assunto}`,
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
                .content { padding: 20px; background: #f9f9f9; }
                .field { margin-bottom: 15px; }
                .label { font-weight: bold; color: #2563eb; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h2>Novo Contato via Portfólio</h2>
                </div>
                <div class='content'>
                    <div class='field'>
                        <span class='label'>Nome:</span> ${nome}
                    </div>
                    <div class='field'>
                        <span class='label'>Email:</span> ${email}
                    </div>
                    <div class='field'>
                        <span class='label'>Assunto:</span> ${assunto}
                    </div>
                    <div class='field'>
                        <span class='label'>Mensagem:</span>
                        <p>${mensagem.replace(/\n/g, '<br>')}</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        
        res.json({ 
            sucesso: true, 
            mensagem: 'Mensagem enviada com sucesso!' 
        });
    } catch (error) {
        console.error('Erro ao enviar email:', error);
        res.status(500).json({ 
            sucesso: false, 
            mensagem: 'Erro ao enviar mensagem. Tente novamente.' 
        });
    }
});

// ========================================
// Rota para servir o index.html
// ========================================
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ========================================
// Iniciar servidor
// ========================================
app.listen(PORT, () => {
    console.log(`\n🚀 Servidor rodando em: http://localhost:${PORT}`);
    console.log(`📧 API de contato disponível em: http://localhost:${PORT}/api/contato\n`);
});
