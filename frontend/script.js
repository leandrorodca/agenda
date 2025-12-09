const API_URL = 'http://localhost:3000/contato';

const contactForm = document.getElementById('contactForm');
const contactList = document.getElementById('contactList');
const contactIdInput = document.getElementById('contactId');
const submitButton = document.getElementById('submitButton');
const cancelButton = document.getElementById('cancelButton');

// Função para buscar e exibir todos os contatos
async function fetchContacts() {
    try {
        const response = await fetch(API_URL);
        const contacts = await response.json();
        contactList.innerHTML = '';
        contacts.forEach(contact => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${contact.id}</td>
                <td>${contact.nome}</td>
                <td>${contact.telefone}</td>
                <td>${contact.email}</td>
                <td>
                    <button class="edit-btn" onclick="editContact(${contact.id}, '${contact.nome}', '${contact.telefone}', '${contact.email}')">Editar</button>
                    <button class="delete-btn" onclick="deleteContact(${contact.id})">Excluir</button>
                </td>
            `;
            contactList.appendChild(row);
        });
    } catch (error) {
        console.error('Erro ao buscar contatos:', error);
    }
}

// Função para lidar com o envio do formulário (Salvar/Atualizar)
contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = contactIdInput.value;
    const nome = document.getElementById('nome').value;
    const telefone = document.getElementById('telefone').value;
    const email = document.getElementById('email').value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nome, telefone, email }),
        });

        if (response.ok) {
            // Limpar formulário e redefinir estado após sucesso
            resetForm();
            fetchContacts();
        } else {
            console.error('Erro na operação:', await response.json());
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
    }
});

// Função para preencher o formulário para edição
function editContact(id, nome, telefone, email) {
    contactIdInput.value = id;
    document.getElementById('nome').value = nome;
    document.getElementById('telefone').value = telefone;
    document.getElementById('email').value = email;
    submitButton.textContent = 'Atualizar Contato';
    cancelButton.style.display = 'inline';
}

// Função para excluir um contato
async function deleteContact(id) {
    if (!confirm('Tem certeza que deseja excluir este contato?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });

        if (response.ok) {
            fetchContacts();
        } else {
            console.error('Erro ao excluir contato:', await response.json());
        }
    } catch (error) {
        console.error('Erro na requisição:', error);
    }
}

// Função para limpar o formulário e reverter o botão
function resetForm() {
    contactForm.reset();
    contactIdInput.value = '';
    submitButton.textContent = 'Salvar Contato';
    cancelButton.style.display = 'none';
}
function maskPhone(){
     // Seleciona o elemento de input
        const inputTelefone = document.getElementById('telefone');

        // Adiciona um listener para o evento 'input' (disparado a cada tecla digitada/colada)
        inputTelefone.addEventListener('input', function (e) {
            // Pega o valor atual do input e remove tudo que não for dígito
            let valor = e.target.value.replace(/\D/g, "");
            let formato = "";

            // Se o valor tiver mais de 10 dígitos (celular com 9 na frente)
            if (valor.length > 10) {
                // (DD) 9XXXX-XXXX
                formato = valor.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
            }
            // Se o valor tiver 10 dígitos (telefone fixo ou celular antigo)
            else if (valor.length > 5) {
                // (DD) XXXX-XXXX
                formato = valor.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
            }
            // Se tiver só o DDD
            else if (valor.length > 2) {
                // (DD) XXXX
                formato = valor.replace(/^(\d{2})(\d{0,5}).*/, '($1) $2');
            }
            // Se tiver só os 2 primeiros dígitos
            else if (valor.length > 0) {
                // (DD
                formato = valor.replace(/^(\d*)/, '($1');
            }

            // Atribui o valor formatado de volta ao input
            e.target.value = formato;
        });

}
cancelButton.addEventListener('click', resetForm);


function campoPesquisa(){
// 1. Seleciona os elementos necessários
        const campoBusca = document.getElementById('campoBusca');
        const tabela = document.getElementById('contactTable');
        // Pega todas as linhas do corpo da tabela
        //const linhas = tabela.getElementsByTagName('tr');
        const linhas = tabela.getElementsByTagName('tbody')[0].getElementsByTagName('tr');
        // 2. Adiciona um "ouvinte" de evento ao campo de busca
        campoBusca.addEventListener('keyup', function() {
            // Pega o valor digitado e converte para minúsculo para facilitar a comparação
            const filtro = campoBusca.value.toLowerCase();

            // 3. Itera sobre todas as linhas da tabela (começa em 1 para pular o thead se necessário, mas neste exemplo linhas já pega só o tbody)
            // Se o seu thead estiver dentro do getElementsByTagName('tr'), comece em i=1.
            // Aqui vamos iterar sobre todas as linhas do tbody:
            for (let i = 0; i < linhas.length; i++) {
                let linhaVisivel = false;
                // Pega todas as células (td) da linha atual
                const celulas = linhas[i].getElementsByTagName('td');

                // 4. Itera sobre as células da linha
                for (let j = 0; j < celulas.length; j++) {
                    const textoCelula = celulas[j].textContent || celulas[j].innerText; // Pega o texto da célula

                    // 5. Verifica se o texto da célula inclui o termo de busca
                    if (textoCelula.toLowerCase().indexOf(filtro) > -1) {
                        linhaVisivel = true;
                        // Se encontrou em uma célula, não precisa verificar as outras da mesma linha
                        break;
                    }
                }

                // 6. Mostra ou esconde a linha com base no resultado
                if (linhaVisivel) {
                    linhas[i].classList.remove('escondido');
                } else {
                    linhas[i].classList.add('escondido');
                }
            }
        });
}


// Carregar contatos ao carregar a página
document.addEventListener('DOMContentLoaded', campoPesquisa);
document.addEventListener('DOMContentLoaded', maskPhone);
document.addEventListener('DOMContentLoaded', fetchContacts);
