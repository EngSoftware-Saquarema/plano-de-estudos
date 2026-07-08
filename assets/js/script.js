const reader = new FileReader();

const db = 'https://ars-db.vercel.app';

const materiasCache = {};

async function fetchMateriasPorPeriodo(periodo) {
    if (materiasCache[periodo]) {
        return materiasCache[periodo];
    }
    const response = await axios.get(`${db}/matriz?periodo=${periodo}`);
    const data = response.data; // array of { periodo, disciplina }
    materiasCache[periodo] = data;
    return data;
}

const materiasFill = async (childEl) => {
    const periodo = childEl.value;
    if (!periodo) return;
    
    const thisParentEl = childEl.parentElement;
    if (!thisParentEl) return;
    const parentEl = thisParentEl.parentElement;
    if (!parentEl) return;
    const parentId = parentEl.id;
    if (!parentId || !parentId.startsWith('row_')) {
        // Top-level student info period select
        return;
    }
    
    const parentRow = document.getElementById(parentId);
    var materiaCell = parentRow.querySelector('.materiaCell');
    if (materiaCell !== null) {
        materiaCell.innerHTML = '<span style="color: #666; font-size: 0.9em;">Carregando...</span>';
    }
    
    try {
        const data = await fetchMateriasPorPeriodo(periodo);
        if (materiaCell !== null) {
            materiaCell.innerHTML = '';
        }
        var materiaSelect = document.createElement('select');
        materiaSelect.required = true;
        materiaSelect.innerHTML = "<option value='' selected disabled>Selecione</option> <option value='Livre'>Livre</option>";
        
        data.forEach((item) => {
            const option = new Option(item.disciplina, item.disciplina);
            materiaSelect.add(option);
        });
        materiaCell.appendChild(materiaSelect);
    } catch (error) {
        console.error('Erro ao buscar matérias:', error);
        if (materiaCell !== null) {
            materiaCell.innerHTML = '<span style="color: red; font-size: 0.9em;">Erro ao carregar</span>';
        }
    }
}

// Função para adicionar novas linhas à tabela
function addTableRow() {
    const table = document.getElementById('horarios-table').getElementsByTagName('tbody')[0];
    const rowCount = table.rows.length;
    const newRow = table.insertRow(rowCount);
    newRow.setAttribute('id', `row_${rowCount + 1}`);
    
    // Célula Dias de Aula
    const cell1 = newRow.insertCell(0);
    cell1.innerHTML = `
        <select name="dia_semana_${rowCount + 1}">
            <option value="">Selecione</option>
            <option value="segunda">Segunda-feira</option>
            <option value="terca">Terça-feira</option>
            <option value="quarta">Quarta-feira</option>
            <option value="quinta">Quinta-feira</option>
            <option value="sexta">Sexta-feira</option>
            <option value="sabado">Sábado</option>
        </select>
    `;
    
    // Célula Período
    const periodoSelect = document.createElement('select');
    periodoSelect.name = `periodo`;
    periodoSelect.classList.add('periodoSelect');
    periodoSelect.setAttribute('onchange', 'materiasFill(this)');
    periodoSelect.innerHTML = `
        <option value="" selected disabled>Selecione</option>
        <option value="1">1° Período</option>
        <option value="2">2° Período</option>
        <option value="3">3° Período</option>
        <option value="4">4° Período</option>
        <option value="5">5° Período</option>
        <option value="6">6° Período</option>
        <option value="7">7° Período</option>
        <option value="8">8° Período</option>
    `;
    const cell2 = newRow.insertCell(1);
    cell2.appendChild(periodoSelect);
    
    // Célula Disciplina (vazia)
    const cell3 = newRow.insertCell(2);
    cell3.classList.add('materiaCell');
    cell3.attributes['required'] = true;

    // Célula Situação
    const cell4 = newRow.insertCell(3);
    cell4.innerHTML = `
        <select name="situacao_${rowCount + 1}">
            <option value="">Selecione</option>
            <option value="Remoto">Remoto</option>
            <option value="Presencial">Presencial</option>
            <option value="EAD (Digital)">EAD Digital</option> 
            <option value="Livre">Livre</option>
        </select>
    `;

    
    // Célula Professor
    const cell5 = newRow.insertCell(4);
    cell5.innerHTML = `
        <select name="professor_${rowCount + 1}">
            <option value="">Selecione</option>
            <option value="André Ricardo Saraiva">André Ricardo Saraiva</option>
            <option value="Altemar Sales de Oliveira">Altemar Sales de Oliveira</option>
            <option value="Diego Ramos Inácio">Diego Ramos Inácio</option>
            <option value="Gioliano Barbosa Bertoni">Gioliano Barbosa Bertoni</option>
            <option value="João Batista Lopes Coelho Júnior">João Batista Lopes Coelho Júnior</option>
            <option value="Luciano Barbosa da Silva">Luciano Barbosa da Silva</option>
            <option value="Mukenge Shay">Mukenge Shay</option>
            <option value="Rodrigo Galdino Ximenes">Rodrigo Galdino Ximenes</option>
            <option value="Sergio Santos Filho">Sergio Santos Filho</option>
            <option value="Sergio de Oliveira Santos">Sergio de Oliveira Santos</option>
        </select>
    `;
}

// Função para formatar a data atual no formato dd/mm/aaaa
function formatarDataAtual() {
    const data = new Date();
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0'); // Mês começa em 0
    const ano = data.getFullYear();
    return `${dia}/${mes}/${ano}`;
}

// Função para preencher as datas automaticamente
function preencherDatas() {
    const dataFormatada = formatarDataAtual();
    document.getElementById('data-coordenador').textContent = dataFormatada;
    document.getElementById('data-aluno').textContent = dataFormatada;
}

// Executa quando a página carregar
window.onload = preencherDatas;

// Autocomplete para o campo de curso
document.addEventListener('DOMContentLoaded', function() {
    const cursoInput = document.querySelector('.curso');
    const cursos = ['Engenharia de Software', 'Engenharia Civil'];
    
    cursoInput.addEventListener('input', function(e) {
        const input = e.target.value.toLowerCase();
        
        // Limpa sugestões anteriores
        const datalist = document.getElementById('curso-suggestions');
        if (datalist) {
            datalist.remove();
        }
        
        if (input.length < 3) return; // Mostra sugestões após 3 caracteres
        
        const matches = cursos.filter(curso => 
            curso.toLowerCase().includes(input)
        );
        
        if (matches.length > 0) {
            const newDatalist = document.createElement('datalist');
            newDatalist.id = 'curso-suggestions';
            
            matches.forEach(match => {
                const option = document.createElement('option');
                option.value = match;
                newDatalist.appendChild(option);
            });
            
            document.body.appendChild(newDatalist);
            cursoInput.setAttribute('list', 'curso-suggestions');
        }
    });
    
    // Fechar sugestões quando clicar fora
    document.addEventListener('click', function(e) {
        if (e.target !== cursoInput) {
            const datalist = document.getElementById('curso-suggestions');
            if (datalist) {
                datalist.remove();
            }
        }
    });
});

// Essa função vai excluir a última linha da tabela
function deleteTableRow() {
    const tableBody = document.getElementById('horarios-table').getElementsByTagName('tbody')[0];
    const rowCount = tableBody.rows.length;
    
    // Deleta a linha apenas se houver mais de 6 linhas (as 6 iniciais)
    if (rowCount > 6) {
        tableBody.deleteRow(rowCount - 1);
    }
}