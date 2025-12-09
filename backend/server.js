const express = require('express');
const mysql = require('mysql2/promise'); // Usamos a versão promise para async/await
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json()); // Permite que o Express leia JSON do corpo da requisição

// Configurações de conexão com o banco de dados MySQL
const dbConfig = {
  host: 'localhost',
  user: 'root',      // SEU USUÁRIO DO MYSQL
  password: '',  // SUA SENHA DO MYSQL
  database: 'CONTATOS'
};

// Middleware para conectar ao DB em cada requisição (ou crie um pool de conexões)
const getConnection = async () => {
    return await mysql.createConnection(dbConfig);
};

// End-point: Listar todos os contatos (GET) localhost:3000/contato
app.get('/contato', async (req, res) => {
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute('SELECT * FROM contato ORDER BY nome ASC');
    connection.end();
    res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao listar contatos' });
  }
});

// End-point: Listar contato pelo id (GET) localhost:3000/contato/id
app.get('/contato/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute('SELECT * FROM contato WHERE id = ?', [id]);
    connection.end();

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Contato não encontrado' });
    }
    res.status(200).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao buscar contato' });
  }
});

// End-point: Salvar contato (POST) localhost:3000/contato
app.post('/contato', async (req, res) => {
  const { nome, telefone, email } = req.body;
  if (!nome || !telefone || !email) {
      return res.status(400).json({ message: 'Nome, telefone e email são obrigatórios.' });
  }
  try {
    const connection = await getConnection();
    const [result] = await connection.execute(
      'INSERT INTO contato (nome, telefone, email) VALUES (?, ?, ?)',
      [nome, telefone, email]
    );
    connection.end();
    res.status(201).json({ id: result.insertId, nome, telefone, email, message: 'Contato salvo com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao salvar contato' });
  }
});

// End-point: Atualizar contato (PUT) localhost:3000/contato/id
app.put('/contato/:id', async (req, res) => {
  const { id } = req.params;
  const { nome, telefone, email } = req.body;
  try {
    const connection = await getConnection();
    const [result] = await connection.execute(
      'UPDATE contato SET nome = ?, telefone = ?, email = ? WHERE id = ?',
      [nome, telefone, email, id]
    );
    connection.end();

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Contato não encontrado para atualização' });
    }

    res.status(200).json({ id, nome, telefone, email, message: 'Contato atualizado com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao atualizar contato' });
  }
});

// End-point: Excluir contato (DELETE) localhost:3000/contato/id
app.delete('/contato/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const connection = await getConnection();
    const [result] = await connection.execute('DELETE FROM contato WHERE id = ?', [id]);
    connection.end();

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Contato não encontrado para exclusão' });
    }

    res.status(200).json({ message: `Contato com id ${id} excluído com sucesso` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erro ao excluir contato' });
  }
});


app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
