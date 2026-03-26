describe('Frontend - Login', () => {
  let user

  before(() => {
    cy.createUserApi().then((created) => {
      user = created
    })
  })

  after(() => {
    if (user && user._id) {
      cy.deleteUserApi(user._id)
    }
  })

  beforeEach(() => {
    cy.visit('/login')
  })

  it('should login successfully with valid credentials', () => {
    cy.get('[data-testid="email"]').type(user.email)
    cy.get('[data-testid="senha"]').type(user.password)
    cy.get('[data-testid="entrar"]').click()

    cy.url().should('include', '/admin')
    cy.get('[data-testid="logout"]').should('be.visible')
  })

  it('should show error for invalid credentials', () => {
    cy.get('[data-testid="email"]').type(user.email)
    cy.get('[data-testid="senha"]').type('wrongpassword')
    cy.get('[data-testid="entrar"]').click()

    cy.contains('Email e/ou senha inválidos').should('be.visible')
  })

  it('should validate required fields', () => {
    cy.get('[data-testid="entrar"]').click()

    cy.url().should('include', '/login')
  })

  it('should navigate to register page', () => {
    cy.get('[data-testid="cadastrar"]').click()

    cy.url().should('include', '/cadastrarusuarios')
  })
})
