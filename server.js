const express = require('express');
const { v4: uuidv4, validate } = require('uuid');
//crear un servidor basico con express que escuche en el puerto 3000
const app = express();
app.use(express.json());

// crear un array de tareas de ejemplo:
let tareas = [
    { id: uuidv4(), titulo: 'Aprender middleware', completada: false },
    { id: uuidv4(), titulo: 'Aprender Express', completada: true },
    { id: uuidv4(), titulo: 'Aprender autenticacion', completada: false }

];

app.get('/', (req, res) => {
    res.send('Hello, world!');
});

// crear una ruta GET para /tareas que retorne el array de tareas en formato json
app.get('/tareas', (req, res) => {
    res.json(tareas);
});

//eliminar tareas completadas
app.delete('/tareas/completed', (req, res) => {
    console.log('Deleting completed tasks');
    tareas = tareas.filter(tarea => !tarea.completada);
    res.status(204).send();
});

//crear el middleware validateid que valide el id sea uuid y existente, si no retornar un error 404
const validateId = (req, res, next) => {
    const { id } = req.params;
    console.log(`Validating ID: ${id}`);
    console.log(`Is valid UUID: ${validate(id)}`);
    
    if (!validate(id)) {
        console.log('ID is not a valid UUID');
        return res.status(400).json({ error: 'ID inválido' });
    }
    const tarea = tareas.find(t => t.id == id);
    if (!tarea) {
        console.log('Task not found');
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    console.log('Validation passed');
    next();
};

app.use('/tareas/:id', validateId);

//crear middleware logger que imprime metodo, url y timestamp
const logger = (req, res, next) => {
    const { method, url } = req;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${method} ${url}`);
    next();
};

app.use(logger);

//Crear ruta post
app.post('/tareas', (req, res) => {
    const nuevaTarea = {
        id: uuidv4(),
        titulo: req.body.titulo,
        completada: false
    };
    if (tareas.find(tarea => tarea.titulo === req.body.titulo)) {
        return res.status(400).json({ error: 'El título ya existe' });
    }   
    tareas.push(nuevaTarea);
    res.status(201).json(nuevaTarea);
    
});

//Update de tarea
app.put('/tareas/:id', (req, res) => {
   const {titulo, completada} = req.body;
   const tarea = tareas.find(t => t.id == req.params.id);

    if(titulo) { 
        tarea.titulo = titulo;  

    }
    if(completada !== undefined) {
        tarea.completada = completada;
    }   

    res.json(tarea);
});

//Delete de tareas
app.delete('/tareas/:id', (req, res) => {
    const tareaIndex = tareas.findIndex(t => t.id == req.params.id);
    tareas.splice(tareaIndex, 1);
    res.status(204).send();
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

