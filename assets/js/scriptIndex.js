console.log("JavaScript carregado!")

// Pegar produtos do localStorage
const produtosLocalStorage = JSON.parse(
    localStorage.getItem("Produtos")
) || []

console.log("Produtos encontrados:", produtosLocalStorage)

// Encontrar elemento HTML

const listaProdutos = document.getElementById("lista-produtos")

console.log("Elemento encontrado:", listaProdutos)

// Mostrar produtos

// Pegar favoritos salvos no navegador
const favoritos = JSON.parse(
    localStorage.getItem("favoritos")
) || []
function escreverNatela(produtosLocalStorage) {
    listaProdutos.innerHTML = produtosLocalStorage.map((produto) => `
        <article>

            <h3>${produto.nome}</h3>

            <p>Preço: R$ ${produto.preco}</p>

            <p>Categoria: ${produto.categoria}</p>
            <button class= "btn btn-brand m-2" onclick="adicionarAoCarrinho(${produto.id})"> adcionar ao carrinho </button>
<button 
    class="btn btn-favorito"
    data-favorito="${produto.id}"
    onclick="alternarFavorito(${produto.id})">
    ${favoritos.some(item => item.id == produto.id) ? "♥" : "♡"}
</button>
        </article>

    `).join("")
}
escreverNatela(produtosLocalStorage)
// passo 1 pegar o select do html
const filtroCategoria = document.getElementById("filtroCategoria")
// passo 2 pegar as categorias e transforma-las em unicas
const categorias = produtosLocalStorage.map((produtos) => produtos.categoria)
const categoriasUnicas = [...new Set(categorias)]

// passo 3 escrever as categorias na tela
filtroCategoria.innerHTML += categoriasUnicas.map(categoria => `
    <option>${categoria}</option>
`).join("")


filtroCategoria.addEventListener("change", () => {
    const categoriaSelecionada = filtroCategoria.value
    let produtosFiltrados = []

    if (categoriaSelecionada == "Todas") {
        produtosFiltrados = produtosLocalStorage
    } else {
        produtosFiltrados = produtosLocalStorage.filter((produto) =>
            produto.categoria == categoriaSelecionada
        )
    }

    escreverNatela(produtosFiltrados)
})

// Ordenação dos produtos por preço

const ordenarPreco = document.getElementById("ordenarPreco")

ordenarPreco.addEventListener("change", () => {

    const ordemSelecionada = ordenarPreco.value
    let produtosOrdenados = [...produtosLocalStorage]

    // Aplicar filtro de categoria
    const categoriaSelecionada = filtroCategoria.value

    if (categoriaSelecionada != "Todas") {
        produtosOrdenados = produtosOrdenados.filter((produto) =>
            produto.categoria == categoriaSelecionada
        )
    }

    // Ordenar por preço
    if (ordemSelecionada == "menor") {
        produtosOrdenados.sort((a, b) => a.preco - b.preco)

    } else if (ordemSelecionada == "maior") {
        produtosOrdenados.sort((a, b) => b.preco - a.preco)
    }

    escreverNatela(produtosOrdenados)
})

// Atualizar ordenação quando mudar a categoria
filtroCategoria.addEventListener("change", () => {
    ordenarPreco.dispatchEvent(new Event("change"))
})

const carrinho = JSON.parse(localStorage.getItem("carrinho")) || []

function adicionarAoCarrinho(id) {
    // 1 - pegar o produto da lista principal
    const produto = produtosLocalStorage.find(produto => produto.id === id)
    console.log(produto)
    // 2 - verificar se ja tem no carrinho
    const item = carrinho.find(produto => produto.id == id)
    if (item) {
        // se tiver aumenta a quantidade
        item.quantidade++
    } else {
        // se não tiver Adciona a quantidade 1
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: 1
        })
    }
    // 3 - salvar no localStorage
    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    console.table(carrinho)
    desenhaCarrinho()
}

function desenhaCarrinho() {
    let linhas = ""
    let unidades = 0
    let totalCentavos = 0
    for (let index = 0; index < carrinho.length; index++) {
        const item = carrinho[index];
        unidades += item.quantidade
        console.log(unidades)
        const precoCentavos = Math.round(item.preco * 100)
        totalCentavos += precoCentavos * item.quantidade

        linhas += `
            <div> 
                <strong>${item.nome}</strong>
                <div>${item.quantidade} x ${item.preco}</div>
                <button class="btn btn-sm btn-outline-success" onclick="adicionarAoCarrinho(${item.id})">+</button>
                <button class="btn btn-sm btn-outline-secundary" onclick="retirarDoCarrinho(${item.id})">-</button>
                 <button class="btn btn-sm btn-outline-secundary btn-danger" onclick="apagarDoCarrinho(${item.id})">x</button>
            </div>
        `
    }
    document.getElementById("itens-carrinho").innerHTML = linhas
    document.getElementById("contador-carrinho").innerHTML = unidades
    document.getElementById("total-carrinho").innerHTML = (totalCentavos / 100)
}

desenhaCarrinho()

const btnCarrinho = document.getElementById("btn-carrinho")
const carrinhoLateral = document.getElementById("meu-carrinho")

btnCarrinho.addEventListener("click", () => {
    carrinhoLateral.hidden = !carrinhoLateral.hidden
})

function retirarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id == id)
    const item = carrinho[index]
    if (item.quantidade > 1) {
        item.quantidade--
    } else {
        carrinho.splice(index, 1)
        localStorage.setItem("carrinho", JSON.stringify(carrinho))
        desenhaCarrinho()
    }

    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function limparCarrinho() {
    carrinho.length = 0
    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}

function apagarDoCarrinho(id) {
    const index = carrinho.findIndex(item => item.id == id)
    carrinho.splice(index, 1)

    localStorage.setItem("carrinho", JSON.stringify(carrinho))
    desenhaCarrinho()
}


// ALTERNAR FAVORITOS

function alternarFavorito(id) {

    // Verificar se o produto já está nos favoritos
    const index = favoritos.findIndex(item => item.id == id)

    if (index >= 0) {

        // Se já existe, remover
        favoritos.splice(index, 1)

    } else {

        // Procurar o produto no catálogo
        const produto = produtosLocalStorage.find(item => item.id == id)

        // Adicionar aos favoritos
        favoritos.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco
        })
    }

    // Salvar no localStorage
    localStorage.setItem("favoritos", JSON.stringify(favoritos))

    // Atualizar o coração
    const botao = document.querySelector(`[data-favorito="${id}"]`)

    if (botao) {
        botao.innerHTML = favoritos.some(item => item.id == id) ? "♥" : "♡"
    }

    desenhaFavoritos()
}


// MOSTRAR FAVORITOS

function desenhaFavoritos() {

    const listaFavoritos = document.getElementById("lista-favoritos")

    let linhas = ""

    favoritos.forEach(item => {

        linhas += `
            <div>
                <strong>${item.nome}</strong>

                <p>Preço: R$ ${item.preco}</p>

                <button onclick="adicionarAoCarrinho(${item.id})">
                    Adicionar ao carrinho
                </button>

                <button onclick="removerFavorito(${item.id})">
                    Remover
                </button>
            </div>

            <hr>
        `
    })

    if (favoritos.length == 0) {
        linhas = "<p>Você ainda não possui favoritos.</p>"
    }

    listaFavoritos.innerHTML = linhas
}


// REMOVER FAVORITO

function removerFavorito(id) {

    const index = favoritos.findIndex(item => item.id == id)

    if (index >= 0) {
        favoritos.splice(index, 1)
    }

    localStorage.setItem("favoritos", JSON.stringify(favoritos))

    const botao = document.querySelector(`[data-favorito="${id}"]`)

    if (botao) {
        botao.innerHTML = "♡"
    }

    desenhaFavoritos()
}


// MOSTRAR FAVORITOS AO CARREGAR A PÁGINA

desenhaFavoritos()
