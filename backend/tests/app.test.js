const mongoose = require('mongoose');
const request = require('supertest');
const { app } = require('../server');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Tag = require('../models/Tag');
const { generateToken } = require('../utils/jwt');


// UNIT TESTS: Mongoose Model Validation

describe('Unit: User model validation', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  test('1. Should create a valid user', async () => {
    const user = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    });
    const saved = await user.save();
    expect(saved._id).toBeDefined();
    expect(saved.username).toBe('testuser');
    expect(saved.email).toBe('test@example.com');
    expect(saved.role).toBe('user');
  });

  test('2. Should fail validation without required fields', async () => {
    const user = new User({});
    let err;
    try {
      await user.save();
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    expect(err.name).toBe('ValidationError');
    expect(err.errors.username).toBeDefined();
    expect(err.errors.email).toBeDefined();
  });

  test('3. Should fail with invalid email format', async () => {
    const user = new User({
      username: 'testuser',
      email: 'not-an-email',
      password: 'password123',
    });
    let err;
    try {
      await user.save();
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    expect(err.errors.email).toBeDefined();
  });

  test('4. Should hash password before saving', async () => {
    const user = await User.create({
      username: 'hashtest',
      email: 'hash@example.com',
      password: 'plainpassword',
    });
    const found = await User.findById(user._id).select('+password');
    expect(found.password).not.toBe('plainpassword');
    expect(found.password.startsWith('$2')).toBe(true);
  });
});


// UNIT TESTS: Tag model validation

describe('Unit: Tag model validation', () => {
  let userId, projectId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    const user = await User.create({
      username: 'tagowner',
      email: 'tagowner@example.com',
      password: 'password123',
    });
    userId = user._id;
    const project = await Project.create({
      title: 'Tag Test Project',
      owner: userId,
      members: [userId],
    });
    projectId = project._id;
  });

  afterAll(async () => {
    await Tag.deleteMany({});
    await Project.deleteMany({});
    await User.deleteMany({ _id: userId });
  });

  test('5. Should validate hex color format', async () => {
    const tag = new Tag({
      name: 'test-tag',
      color: 'not-a-color',
      project: projectId,
      createdBy: userId,
    });
    let err;
    try {
      await tag.save();
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    expect(err.errors.color).toBeDefined();
  });

  test('6. Should enforce unique tag name per project', async () => {
    await Tag.create({
      name: 'unique-tag',
      color: '#ff0000',
      project: projectId,
      createdBy: userId,
    });
    let err;
    try {
      await Tag.create({
        name: 'unique-tag',
        color: '#00ff00',
        project: projectId,
        createdBy: userId,
      });
    } catch (e) {
      err = e;
    }
    expect(err).toBeDefined();
    expect(err.code).toBe(11000);
  });
});


// UNIT TESTS: Utility functions

describe('Unit: JWT utility functions', () => {
  test('7. generateToken returns a valid JWT string', () => {
    const fakeUser = { _id: new mongoose.Types.ObjectId(), username: 'test', role: 'user' };
    const token = generateToken(fakeUser);
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  test('8. verifyToken decodes the token correctly', () => {
    const { verifyToken } = require('../utils/jwt');
    const fakeUser = { _id: new mongoose.Types.ObjectId(), username: 'testuser', role: 'user' };
    const token = generateToken(fakeUser);
    const decoded = verifyToken(token);
    expect(decoded.username).toBe('testuser');
    expect(decoded.role).toBe('user');
  });
});


// INTEGRATION TESTS: Auth API

describe('Integration: Auth endpoints', () => {
  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
  });

  afterAll(async () => {
    await User.deleteMany({ email: /integration/ });
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('9. POST /api/auth/register - creates user and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'integrationuser',
      email: 'integration@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('integration@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  test('10. POST /api/auth/login - returns token for valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'integration@example.com',
      password: 'password123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('11. POST /api/auth/login - rejects invalid password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'integration@example.com',
      password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('12. GET /api/auth/me - returns user for valid token', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'integration@example.com',
      password: 'password123',
    });
    const token = loginRes.body.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('integration@example.com');
  });

  test('13. GET /api/auth/me - rejects request without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});


// INTEGRATION TESTS: Projects API

describe('Integration: Projects endpoints', () => {
  let token;
  let userId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    const user = await User.create({
      username: 'projecttester',
      email: 'projects@example.com',
      password: 'password123',
    });
    userId = user._id;
    token = generateToken(user);
  });

  afterAll(async () => {
    await Project.deleteMany({ owner: userId });
    await User.findByIdAndDelete(userId);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('14. POST /api/projects - creates a project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test Project', description: 'A test project', color: '#ff5733' });

    expect(res.status).toBe(201);
    expect(res.body.project.title).toBe('Test Project');
    expect(res.body.project.owner.username).toBe('projecttester');
  });

  test('15. GET /api/projects - returns user projects', async () => {
    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.projects)).toBe(true);
    expect(res.body.projects.length).toBeGreaterThan(0);
  });
});
