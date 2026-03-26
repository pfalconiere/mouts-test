const API_URL = Cypress.env('apiUrl')

Cypress.Commands.add('loginViaGui', (email, password) => {
  cy.visit('/login')
  cy.get('[data-testid="email"]').type(email)
  cy.get('[data-testid="senha"]').type(password)
  cy.get('[data-testid="entrar"]').click()
})

Cypress.Commands.add('loginViaApi', (email, password) => {
  cy.request({
    method: 'POST',
    url: `${API_URL}/login`,
    body: { email, password }
  }).then((response) => {
    const token = response.body.authorization
    cy.window().then((win) => {
      win.localStorage.setItem('serverest/userToken', token)
    })
  })
})

Cypress.Commands.add('fillProductForm', (product) => {
  cy.get('[data-testid="nome"]').clear().type(product.nome)
  cy.get('[data-testid="preco"]').clear().type(product.preco)
  cy.get('[data-testid="descricao"]').clear().type(product.descricao)
  cy.get('[data-testid="quantity"]').clear().type(product.quantidade)
  cy.get('[data-testid="cadastarProdutos"]').click()
})
