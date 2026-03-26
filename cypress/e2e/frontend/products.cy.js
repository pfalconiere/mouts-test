describe('Frontend - Products', () => {
  let user
  const createdProductIds = []

  before(() => {
    cy.createUserAndGetToken({ administrador: 'true' }).then((created) => {
      user = created
    })
  })

  after(() => {
    createdProductIds.forEach((id) => {
      cy.deleteProductApi(id, user.token)
    })
    if (user) cy.deleteUserApi(user._id)
  })

  beforeEach(() => {
    cy.loginViaApi(user.email, user.password)
    cy.visit('/admin/listarprodutos')
  })

  it('should list products page', () => {
    cy.get('[data-testid="logout"]').should('be.visible')
    cy.contains('Lista dos Produtos').should('be.visible')
  })

  it('should register a new product', () => {
    const productName = `FrontProd_${Date.now()}`

    cy.contains('a', 'Cadastrar Produtos').click()
    cy.url().should('include', '/admin/cadastrarprodutos')

    cy.fillProductForm({
      nome: productName,
      preco: 150,
      descricao: 'Frontend test product',
      quantidade: 10
    })

    cy.contains('Lista dos Produtos').should('be.visible')

    // Get product ID for cleanup
    const API_URL = Cypress.env('apiUrl')
    cy.request({
      method: 'GET',
      url: `${API_URL}/produtos`,
      qs: { nome: productName }
    }).then((response) => {
      if (response.body.quantidade > 0) {
        createdProductIds.push(response.body.produtos[0]._id)
      }
    })
  })

  it('should show error for duplicate product name', () => {
    const productName = `DupFront_${Date.now()}`

    // Create product via API first
    cy.createProductApi(user.token, { nome: productName }).then((product) => {
      createdProductIds.push(product._id)

      cy.contains('a', 'Cadastrar Produtos').click()

      cy.fillProductForm({
        nome: productName,
        preco: 100,
        descricao: 'Duplicate test',
        quantidade: 5
      })

      cy.contains('Já existe produto com esse nome').should('be.visible')
    })
  })

  it('should delete a product', () => {
    const productName = `DeleteFront_${Date.now()}`

    // Create product via API
    cy.createProductApi(user.token, { nome: productName }).then(() => {
      cy.visit('/admin/listarprodutos')

      // Find the product row and click delete
      cy.contains('td', productName)
        .parent('tr')
        .contains('button', 'Excluir')
        .click()

      cy.contains(productName).should('not.exist')
    })
  })

  it('should navigate between admin sections', () => {
    cy.contains('Cadastrar Produtos').should('be.visible')
    cy.get('[data-testid="logout"]').should('be.visible')

    cy.get('[data-testid="logout"]').click()
    cy.url().should('include', '/login')
  })
})
