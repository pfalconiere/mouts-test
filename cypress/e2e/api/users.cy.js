describe('API - Users', () => {
  const API_URL = Cypress.env('apiUrl')
  const createdUserIds = []

  afterEach(function () {
    // Clean up users created during each test
  })

  after(() => {
    createdUserIds.forEach((id) => {
      cy.deleteUserApi(id)
    })
  })

  it('should list all users', () => {
    cy.request({
      method: 'GET',
      url: `${API_URL}/usuarios`
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('usuarios')
      expect(response.body.usuarios).to.be.an('array')
    })
  })

  it('should create a new user', () => {
    const email = `test_create_${Date.now()}@qa.com`

    cy.request({
      method: 'POST',
      url: `${API_URL}/usuarios`,
      body: {
        nome: 'New User',
        email,
        password: 'teste123',
        administrador: 'true'
      }
    }).then((response) => {
      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body._id).to.be.a('string')
      createdUserIds.push(response.body._id)
    })
  })

  it('should get user by ID', () => {
    cy.createUserApi().then((user) => {
      createdUserIds.push(user._id)

      cy.request({
        method: 'GET',
        url: `${API_URL}/usuarios/${user._id}`
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.nome).to.eq(user.nome)
        expect(response.body.email).to.eq(user.email)
      })
    })
  })

  it('should update an existing user', () => {
    cy.createUserApi().then((user) => {
      createdUserIds.push(user._id)
      const updatedName = 'Updated User Name'

      cy.request({
        method: 'PUT',
        url: `${API_URL}/usuarios/${user._id}`,
        body: {
          nome: updatedName,
          email: user.email,
          password: user.password,
          administrador: user.administrador
        }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro alterado com sucesso')
      })

      cy.request({
        method: 'GET',
        url: `${API_URL}/usuarios/${user._id}`
      }).then((response) => {
        expect(response.body.nome).to.eq(updatedName)
      })
    })
  })

  it('should delete a user', () => {
    cy.createUserApi().then((user) => {
      cy.request({
        method: 'DELETE',
        url: `${API_URL}/usuarios/${user._id}`
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro excluído com sucesso')
      })
    })
  })

  it('should filter users by name', () => {
    const uniqueName = `FilterUser_${Date.now()}`
    cy.createUserApi({ nome: uniqueName }).then((user) => {
      createdUserIds.push(user._id)

      cy.request({
        method: 'GET',
        url: `${API_URL}/usuarios`,
        qs: { nome: uniqueName }
      }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.quantidade).to.eq(1)
        expect(response.body.usuarios[0].nome).to.eq(uniqueName)
      })
    })
  })

  it('should return 400 for duplicate email', () => {
    const email = `test_dup_${Date.now()}@qa.com`

    cy.createUserApi({ email }).then((user) => {
      createdUserIds.push(user._id)

      cy.request({
        method: 'POST',
        url: `${API_URL}/usuarios`,
        body: {
          nome: 'Duplicate User',
          email,
          password: 'teste123',
          administrador: 'true'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(400)
        expect(response.body.message).to.eq('Este email já está sendo usado')
      })
    })
  })

  it('should return 400 when required fields are missing', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/usuarios`,
      body: {},
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.nome).to.eq('nome é obrigatório')
      expect(response.body.email).to.eq('email é obrigatório')
      expect(response.body.password).to.eq('password é obrigatório')
      expect(response.body.administrador).to.eq('administrador é obrigatório')
    })
  })

  it('should return 400 for invalid email format', () => {
    cy.request({
      method: 'POST',
      url: `${API_URL}/usuarios`,
      body: {
        nome: 'Invalid Email User',
        email: 'invalid-email',
        password: 'teste123',
        administrador: 'true'
      },
      failOnStatusCode: false
    }).then((response) => {
      expect(response.status).to.eq(400)
      expect(response.body.email).to.eq('email deve ser um email válido')
    })
  })

  it('should not delete user with active cart', () => {
    cy.createUserAndGetToken().then((user) => {
      createdUserIds.push(user._id)

      // Create a product first
      cy.createProductApi(user.token).then((product) => {
        // Add product to cart
        cy.request({
          method: 'POST',
          url: `${API_URL}/carrinhos`,
          headers: { Authorization: user.token },
          body: {
            produtos: [{ idProduto: product._id, quantidade: 1 }]
          }
        })

        // Try to delete user with active cart
        cy.request({
          method: 'DELETE',
          url: `${API_URL}/usuarios/${user._id}`,
          failOnStatusCode: false
        }).then((response) => {
          expect(response.status).to.eq(400)
          expect(response.body.message).to.eq('Não é permitido excluir usuário com carrinho cadastrado')
        })

        // Cleanup: cancel cart then delete product
        cy.cancelCartApi(user.token)
        cy.deleteProductApi(product._id, user.token)
      })
    })
  })
})
