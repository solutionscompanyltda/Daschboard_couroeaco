// api_local.js (Roda no PC do Cliente)
const express = require('express');
const sql = require('mssql');
const cors = require('cors'); // Importante para permitir acesso externo

const app = express();
app.use(cors()); // Libera acesso de qualquer lugar
const PORT = 4009;

const dbConfig = {
    user: 'sa',
    password: 'qaz@123',
    server: '26.12.205.138', // Como roda no PC do banco, pode ser localhost
    port: 5433, 
    database: 'BaseEspacoCouro_GERENCIAL',
    options: { encrypt: false, trustServerCertificate: true }
};

// Rota que entrega os dados mastigados
app.get('/api/dados', async (req, res) => {
    try {
        await sql.connect(dbConfig);

        // Recebe filtros da URL
        const { dtInicio, dtFim, tipo, pedido, vendedor, cliente, valorMin } = req.query;

        const request = new sql.Request();
        request.input('dtInicio', sql.Date, dtInicio);
        request.input('dtFim', sql.Date, dtFim);

        // ... (Aqui vai aquela mesma lógica de montar o WHERE que fizemos antes) ...
        // Vou resumir para caber na resposta, mas você usa o mesmo bloco 'whereClause'
        
        let whereClause = ` WHERE T1.[Data da Venda] BETWEEN @dtInicio AND @dtFim AND T1.Cancelado = 0 `;
        // ... adicione os ifs dos filtros aqui ...

        // Queries
        let queryChart = `SELECT T1.TipoPrecoVenda as Label, SUM(T1.[valor pago]) as Valor 
                          FROM [Cadastro de Vendas] AS T1 ... JOINS ... ${whereClause} GROUP BY T1.TipoPrecoVenda`;
        
        let queryList = `SELECT ... FROM [Cadastro de Vendas] AS T1 ... JOINS ... ${whereClause} ORDER BY ...`;

        const resultChart = await request.query(queryChart);
        const resultList = await request.query(queryList);

        // RETORNA APENAS JSON
        res.json({
            grafico: resultChart.recordset,
            lista: resultList.recordset
        });

    } catch (err) {
        res.status(500).json({ erro: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🔌 API Ponte rodando na porta ${PORT}`);
});