describe('API - Login', () => {
  const API_URL = Cypress.env('apiUrl')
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

  it('should login successfully with valid credentials', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: user.email, password: user.password }
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body.message).to.eq('Login realizado com sucesso')
      expect(response.body.authorization).to.include('Bearer')
    })
  })

  it('should return 401 for invalid password', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: user.email, password: 'wrongpassword' },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Email e/ou senha inválidos')
    })
  })

  it('should return 401 for non-existent email', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: 'nonexistent@qa.com', password: 'teste123' },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Email e/ou senha inválidos')
    })
  })

  it('should return 400 when email is missing', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { password: 'teste123' },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.email).to.eq('email é obrigatório')
    })
  })

  it('should return 400 when password is missing', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: user.email },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.password).to.eq('password é obrigatório')
    })
  })
})
