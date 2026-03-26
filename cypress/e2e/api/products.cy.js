describe('API - Products', () => {
  const API_URL = Cypress.env('apiUrl')
  let adminUser
  let nonAdminUser
  const createdProductIds = []

  before(() => {
    cy.createUserAndGetToken({ administrador: 'true' }).then((user) => {
      adminUser = user
    })
    cy.createUserAndGetToken({ administrador: 'false' }).then((user) => {
      nonAdminUser = user
    })
  })

  after(() => {
    createdProductIds.forEach((id) => {
      cy.deleteProductApi(id, adminUser.token)
    })
    if (adminUser) cy.deleteUserApi(adminUser._id)
    if (nonAdminUser) cy.deleteUserApi(nonAdminUser._id)
  })

  it('should list all products', () => {
    cy.request({
      method: 'GET',
      url: `${API_URL}/produtos`
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('produtos')
      expect(response.body.produtos).to.be.an('array')
    })
  })

  it('should create a new product', () => {
    const productName = `Product_${Date.now()}`

    cy.request({
      method: 'POST',
      url: `${API_URL}/produtos`,
      headers: { Authorization: adminUser.token },
      body: {
        nome: productName,
        preco: 150,
        descricao: 'Test product creation',
        quantidade: 5
      }
    }).then((response) => {
      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body._id).to.be.a('string')
      createdProductIds.push(response.body._id)
    })
  })

  it('should get product by ID', () => {
    cy.createProductApi(adminUser.token).then((product) => {
      createdProductIds.push(product._id)

      cy.request({
        method: 'GET',
        url: `${API_URL}/produtos/${product._id}`
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.nome).to.eq(product.nome)
        expect(response.body.preco).to.eq(product.preco)
      })
    })
  })

  it('should update an existing product', () => {
    cy.createProductApi(adminUser.token).then((product) => {
      createdProductIds.push(product._id)
      const updatedName = `Updated_${Date.now()}`

      cy.request({
        method: 'PUT',
        url: `${API_URL}/produtos/${product._id}`,
        headers: { Authorization: adminUser.token },
        body: {
          nome: updatedName,
          preco: 250,
          descricao: 'Updated description',
          quantidade: 20
        }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro alterado com sucesso')
      })

      cy.request({
        method: 'GET',
        url: `${API_URL}/produtos/${product._id}`
      }).then((response) => {
        expect(response.body.nome).to.eq(updatedName)
        expect(response.body.preco).to.eq(250)
      })
    })
  })

  it('should delete a product', () => {
    cy.createProductApi(adminUser.token).then((product) => {
      cy.request({
        method: 'DELETE',
        url: `${API_URL}/produtos/${product._id}`,
        headers: { Authorization: adminUser.token }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro excluído com sucesso')
      })
    })
  })

  it('should return 401 when creating product without token', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/produtos`,
      body: {
        nome: `NoToken_${Date.now()}`,
        preco: 100,
        descricao: 'No auth test',
        quantidade: 5
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

  it('should return 403 when non-admin creates product', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/produtos`,
      headers: { Authorization: nonAdminUser.token },
      body: {
        nome: `NonAdmin_${Date.now()}`,
        preco: 100,
        descricao: 'Non admin test',
        quantidade: 5
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(403)
      expect(response.body.message).to.eq('Rota exclusiva para administradores')
    })
  })

  it('should return 400 for duplicate product name', () => {
    const productName = `Duplicate_${Date.now()}`

    cy.createProductApi(adminUser.token, { nome: productName }).then((product) => {
      createdProductIds.push(product._id)

      cy.request({
        method: 'POST',
        url: `${API_URL}/produtos`,
        headers: { Authorization: adminUser.token },
        body: {
          nome: productName,
          preco: 100,
          descricao: 'Duplicate test',
          quantidade: 5
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400)
        expect(response.body.message).to.eq('Já existe produto com esse nome')
      })
    })
  })

  it('should return 400 when required fields are missing', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/produtos`,
      headers: { Authorization: adminUser.token },
      body: {},
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.nome).to.eq('nome é obrigatório')
      expect(response.body.preco).to.eq('preco é obrigatório')
      expect(response.body.descricao).to.eq('descricao é obrigatório')
      expect(response.body.quantidade).to.eq('quantidade é obrigatório')
    })
  })

  it('should filter products by name', () => {
    const uniqueName = `FilterProd_${Date.now()}`

    cy.createProductApi(adminUser.token, { nome: uniqueName }).then((product) => {
      createdProductIds.push(product._id)

      cy.request({
        method: 'GET',
        url: `${API_URL}/produtos`,
        qs: { nome: uniqueName }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.quantidade).to.eq(1)
        expect(response.body.produtos[0].nome).to.eq(uniqueName)
      })
    })
  })

  it('should not delete product that is in a cart', () => {
    cy.createProductApi(adminUser.token).then((product) => {
      createdProductIds.push(product._id)

      // Add product to cart
      cy.request({
        method: 'POST',
        url: `${API_URL}/carrinhos`,
        headers: { Authorization: adminUser.token },
        body: {
          produtos: [{ idProduto: product._id, quantidade: 1 }]
        }
      })

      // Try to delete product in cart
      cy.request({
        method: 'DELETE',
        url: `${API_URL}/produtos/${product._id}`,
        headers: { Authorization: adminUser.token },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400)
        expect(response.body.message).to.eq('Não é permitido excluir produto que faz parte de carrinho')
      })

      // Cleanup: cancel cart
      cy.cancelCartApi(adminUser.token)
    })
  })
})
