import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import cookieParser from 'cookie-parser';
import { DataSource } from 'typeorm';

describe('Auth and Products (e2e)', () => {
  let app: INestApplication;
  let jwtCookie: string;
  let dataSource: DataSource;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    app.use(cookieParser());
    await app.init();

    dataSource = app.get(DataSource);
    await dataSource.dropDatabase();
    await dataSource.synchronize();

    // Register a user for subsequent tests
    await request(app.getHttpServer())
      .post('/users/register')
      .send({ username: 'testuser', password: 'password123' })
      .expect(201);

    // Login the user and get JWT cookie
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'testuser', password: 'password123' })
      .expect(200);

    jwtCookie = response.headers['set-cookie'][0];
    expect(jwtCookie).toBeDefined();

    // Create a product for subsequent tests
    await request(app.getHttpServer())
      .post('/products')
      .set('Cookie', jwtCookie)
      .send({ name: 'Test Product', description: 'This is a test product', price: 99.99 })
      .expect(201);
  });

  afterEach(async () => {
    await app.close();
  });

  it('/auth/login (POST) - Login with the registered user and get JWT cookie', async () => {
    // This test is now redundant as login is handled in beforeEach, but keeping it for clarity or if specific login assertions are needed.
    // The actual login and cookie setting happens in beforeEach.
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'testuser', password: 'password123' })
      .expect(200);

    expect(response.headers['set-cookie'][0]).toBeDefined();
  });

  it('/products (POST) - Create a new product (protected route)', async () => {
    // This test is now redundant as product creation is handled in beforeEach, but keeping it for clarity or if specific creation assertions are needed.
    // The actual product creation happens in beforeEach.
    const response = await request(app.getHttpServer())
      .post('/products')
      .set('Cookie', jwtCookie)
      .send({ name: 'Another Test Product', description: 'This is another test product', price: 199.99 })
      .expect(201);
    expect(response.body.name).toEqual('Another Test Product');
  });

  it('/products (GET) - Get all products (protected route)', async () => {
    const response = await request(app.getHttpServer())
      .get('/products')
      .set('Cookie', jwtCookie)
      .expect(200);

    expect(response.body.length).toBeGreaterThan(0);
    expect(response.body[0].name).toEqual('Test Product');
  });

  it('/products/:id (GET) - Get a single product (protected route)', async () => {
    const productsResponse = await request(app.getHttpServer())
      .get('/products')
      .set('Cookie', jwtCookie);
    const productId = productsResponse.body[0].id;

    const response = await request(app.getHttpServer())
      .get(`/products/${productId}`)
      .set('Cookie', jwtCookie)
      .expect(200);

    expect(response.body.name).toEqual('Test Product');
  });

  it('/products/:id (PUT) - Update a product (protected route)', async () => {
    const productsResponse = await request(app.getHttpServer())
      .get('/products')
      .set('Cookie', jwtCookie);
    const productId = productsResponse.body[0].id;

    const response = await request(app.getHttpServer())
      .put(`/products/${productId}`)
      .set('Cookie', jwtCookie)
      .send({ name: 'Updated Product', price: 129.99 })
      .expect(200);

    expect(response.body.name).toEqual('Updated Product');
  });

  it('/products/:id (DELETE) - Delete a product (protected route)', async () => {
    const productsResponse = await request(app.getHttpServer())
      .get('/products')
      .set('Cookie', jwtCookie);
    const productId = productsResponse.body[0].id;

    await request(app.getHttpServer())
      .delete(`/products/${productId}`)
      .set('Cookie', jwtCookie)
      .expect(200);

    const getResponse = await request(app.getHttpServer())
      .get('/products')
      .set('Cookie', jwtCookie);

    expect(getResponse.body.length).toEqual(0);
  });
});