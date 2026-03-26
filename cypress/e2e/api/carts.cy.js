describe('API - Carts', () => {
  const API_URL = Cypress.env('apiUrl')
  let adminUser
  let product

  before(() => {
    cy.createUserAndGetToken({ administrador: 'true' }).then((user) => {
      adminUser = user

      cy.createProductApi(adminUser.token, { quantidade: 50 }).then((p) => {
        product = p
      })
    })
  })

  afterEach(() => {
    // Cancel any cart to restore inventory
    if (adminUser) {
      cy.cancelCartApi(adminUser.token)
    }
  })

  after(() => {
    if (product) cy.deleteProductApi(product._id, adminUser.token)
    if (adminUser) cy.deleteUserApi(adminUser._id)
  })

  it('should list all carts', () => {
    cy.request({
      method: 'GET',
      url: `${API_URL}/carrinhos`
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array')
    })
  })

  it('should create a cart', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      headers: { Authorization: adminUser.token },
      body: {
        produtos: [{ idProduto: product._id, quantidade: 1 }]
      }
    }).then((response) => {
      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body._id).to.be.a('string')
    })
  })

  it('should get cart by ID', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      headers: { Authorization: adminUser.token },
      body: {
        produtos: [{ idProduto: product._id, quantidade: 1 }]
      }
    }).then((createRes) => {
      cy.request({
        method: 'GET',
        url: `${API_URL}/carrinhos/${createRes.body._id}`
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.produtos).to.be.an('array')
        expect(response.body.produtos[0].idProduto).to.eq(product._id)
      })
    })
  })

  it('should not allow more than one cart per user', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      headers: { Authorization: adminUser.token },
      body: {
        produtos: [{ idProduto: product._id, quantidade: 1 }]
      }
    })

    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      headers: { Authorization: adminUser.token },
      body: {
        produtos: [{ idProduto: product._id, quantidade: 1 }]
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.message).to.eq('Não é permitido ter mais de 1 carrinho')
    })
  })

  it('should complete purchase and remove cart', () => {
    // Get initial product quantity
    cy.request({
      method: 'GET',
      url: `${API_URL}/produtos/${product._id}`
    }).then((initialRes) => {
      const initialQty = initialRes.body.quantidade

      cy.request({
        method: 'POST',
        url: `${API_URL}/carrinhos`,
        headers: { Authorization: adminUser.token },
        body: {
          produtos: [{ idProduto: product._id, quantidade: 2 }]
        }
      })

      cy.request({
        method: 'DELETE',
        url: `${API_URL}/carrinhos/concluir-compra`,
        headers: { Authorization: adminUser.token }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro excluído com sucesso')
      })

      // Quantity should NOT be restored after completing purchase
      cy.request({
        method: 'GET',
        url: `${API_URL}/produtos/${product._id}`
      }).then((finalRes) => {
        expect(finalRes.body.quantidade).to.eq(initialQty - 2)
      })
    })
  })

  it('should cancel purchase and restore inventory', () => {
    // Get initial product quantity
    cy.request({
      method: 'GET',
      url: `${API_URL}/produtos/${product._id}`
    }).then((initialRes) => {
      const initialQty = initialRes.body.quantidade

      cy.request({
        method: 'POST',
        url: `${API_URL}/carrinhos`,
        headers: { Authorization: adminUser.token },
        body: {
          produtos: [{ idProduto: product._id, quantidade: 3 }]
        }
      })

      cy.request({
        method: 'DELETE',
        url: `${API_URL}/carrinhos/cancelar-compra`,
        headers: { Authorization: adminUser.token }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.include('Registro excluído com sucesso')
      })

      // Quantity should be restored after canceling
      cy.request({
        method: 'GET',
        url: `${API_URL}/produtos/${product._id}`
      }).then((finalRes) => {
        expect(finalRes.body.quantidade).to.eq(initialQty)
      })
    })
  })

  it('should return 401 when creating cart without token', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      body: {
        produtos: [{ idProduto: product._id, quantidade: 1 }]
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

  it('should return 400 for non-existent product in cart', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/carrinhos`,
      headers: { Authorization: adminUser.token },
      body: {
        produtos: [{ idProduto: 'nonexistent123', quantidade: 1 }]
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.message).to.eq('Produto não encontrado')
    })
  })
})
