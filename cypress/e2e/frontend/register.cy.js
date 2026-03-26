describe('Frontend - Register', () => {
  const createdUserIds = []

  after(() => {
    createdUserIds.forEach((id) => {
      cy.deleteUserApi(id)
    })
  })

  beforeEach(() => {
    cy.visit('/cadastrarusuarios')
  })

  it('should register a new user successfully', () => {
    const email = `test_register_${Date.now()}@qa.com`

    cy.get('[data-testid="nome"]').type('Register Test User')
    cy.get('[data-testid="email"]').type(email)
    cy.get('[data-testid="password"]').type('teste123')
    cy.get('[data-testid="checkbox"]').check()
    cy.get('[data-testid="cadastrar"]').click()

    cy.url().should('include', '/admin')
    cy.get('[data-testid="logout"]').should('be.visible')

    // Get created user ID for cleanup
    const API_URL = Cypress.env('apiUrl')
    cy.request({
      method: 'GET',
      url: `${API_URL}/usuarios`,
      qs: { email }
    }).then((response) => {
      if (response.body.quantidade > 0) {
        createdUserIds.push(response.body.usuarios[0]._id)
      }
    })
  })

  it('should show error for duplicate email', () => {
    cy.createUserApi().then((user) => {
      createdUserIds.push(user._id)

      cy.get('[data-testid="nome"]').type('Duplicate User')
      cy.get('[data-testid="email"]').type(user.email)
      cy.get('[data-testid="password"]').type('teste123')
      cy.get('[data-testid="cadastrar"]').click()

      cy.get('.alert').should('contain', 'Este email já está sendo usado')
    })
  })

  it('should navigate to login page', () => {
    cy.contains('Entrar').click()

    cy.url().should('include', '/login')
  })
})
