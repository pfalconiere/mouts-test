const API_URL = Cypress.env('apiUrl')

Cypress.Commands.add('createUserApi', (overrides = {}) => {
  const user = {
    nome: overrides.nome || 'QA User',
    email: overrides.email || `test_${Date.now()}@qa.com`,
    password: overrides.password || 'teste123',
    administrador: overrides.administrador || 'true'
  }

  return cy.request({
    method: 'POST',
    url: `${API_URL}/usuarios`,
    body: user,
    failOnStatusCode: false
  }).then((response) => {
    return { ...user, _id: response.body._id, response }
  })
})

Cypress.Commands.add('getAuthToken', (email, password) => {
  return cy.request({
    method: 'POST',
    url: `${API_URL}/login`,
    body: { email, password }
  }).then((response) => {
    return response.body.authorization
  })
})

Cypress.Commands.add('createUserAndGetToken', (overrides = {}) => {
  const user = {
    nome: overrides.nome || 'QA User',
    email: overrides.email || `test_${Date.now()}@qa.com`,
    password: overrides.password || 'teste123',
    administrador: overrides.administrador || 'true'
  }

  return cy.request({
    method: 'POST',
    url: `${API_URL}/usuarios`,
    body: user
  }).then((createRes) => {
    return cy.request({
      method: 'POST',
      url: `${API_URL}/login`,
      body: { email: user.email, password: user.password }
    }).then((loginRes) => {
      return {
        ...user,
        _id: createRes.body._id,
        token: loginRes.body.authorization
      }
    })
  })
})

Cypress.Commands.add('deleteUserApi', (userId, token) => {
  return cy.request({
    method: 'DELETE',
    url: `${API_URL}/usuarios/${userId}`,
    headers: { Authorization: token },
    failOnStatusCode: false
  })
})

Cypress.Commands.add('createProductApi', (token, overrides = {}) => {
  const product = {
    nome: overrides.nome || `Product ${Date.now()}`,
    preco: overrides.preco || 100,
    descricao: overrides.descricao || 'Test product',
    quantidade: overrides.quantidade || 10
  }

  return cy.request({
    method: 'POST',
    url: `${API_URL}/produtos`,
    headers: { Authorization: token },
    body: product,
    failOnStatusCode: false
  }).then((response) => {
    return { ...product, _id: response.body._id, response }
  })
})

Cypress.Commands.add('deleteProductApi', (productId, token) => {
  return cy.request({
    method: 'DELETE',
    url: `${API_URL}/produtos/${productId}`,
    headers: { Authorization: token },
    failOnStatusCode: false
  })
})

Cypress.Commands.add('cancelCartApi', (token) => {
  return cy.request({
    method: 'DELETE',
    url: `${API_URL}/carrinhos/cancelar-compra`,
    headers: { Authorization: token },
    failOnStatusCode: false
  })
})
