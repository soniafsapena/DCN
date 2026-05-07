const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const port = process.env.PORT || 3000;

const HOST = '0.0.0.0';

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    res.send(`
      <form action="/saludo" method="post">
        <label for="nombre">Ingrese su nombre:</label><br>
        <input type="text" id="nombre" name="nombre"><br>
        <button type="submit">Enviar</button>
      </form>
    `);
});


app.post('/saludo', (req, res) => {
    const { nombre } = req.body;
    if (!nombre) {
        res.status(400).send('Falta el parámetro "nombre"');
    } else {
        res.send(`¡Hola, ${nombre}! Gracias por visitar la aplicación.`);
    }
});

// Iniciar el servidor
app.listen(port, HOST, () => {
    console.log(`Running on http://${HOST}:${port}`);
});
