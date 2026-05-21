const bcrypt = require('bcrypt');
const Product = require('../api/models/product');
const User = require('../api/models/user');
const { ensureAdminUser, buildProductsFromRows } = require('./seed');

jest.mock('bcrypt', () => ({
  hash: jest.fn()
}));

jest.mock('../api/models/product', () => ({
  countDocuments: jest.fn(),
  deleteMany: jest.fn(),
  insertMany: jest.fn()
}));

jest.mock('../api/models/user', () => ({
  findOne: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  create: jest.fn()
}));

describe('Seed helpers', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      ADMIN_USERNAME: 'admin',
      ADMIN_EMAIL: 'admin@test.com',
      ADMIN_PASSWORD: 'secret123'
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('creates the admin user when it does not exist', async () => {
    User.findOne.mockResolvedValue(null);
    bcrypt.hash.mockResolvedValue('hashed-password');

    await ensureAdminUser();

    expect(User.findOne).toHaveBeenCalledWith({
      $or: [
        { email: 'admin@test.com' },
        { username: 'admin' }
      ]
    });
    expect(bcrypt.hash).toHaveBeenCalledWith('secret123', 10);
    expect(User.create).toHaveBeenCalledWith({
      username: 'admin',
      email: 'admin@test.com',
      password: 'hashed-password',
      role: 'admin',
      isActive: true
    });
  });

  it('upgrades an existing admin candidate instead of creating a duplicate', async () => {
    User.findOne.mockResolvedValue({ _id: 'user-1', email: 'admin@test.com' });

    await ensureAdminUser();

    expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user-1', {
      role: 'admin',
      isActive: true
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('upgrades an existing username match instead of creating a duplicate', async () => {
    User.findOne.mockResolvedValue({ _id: 'user-2', username: 'admin' });

    await ensureAdminUser();

    expect(User.findByIdAndUpdate).toHaveBeenCalledWith('user-2', {
      role: 'admin',
      isActive: true
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it('skips admin creation when config is incomplete', async () => {
    process.env.ADMIN_PASSWORD = '';

    await ensureAdminUser();

    expect(User.findOne).not.toHaveBeenCalled();
    expect(User.create).not.toHaveBeenCalled();
  });

  it('filters invalid product rows while preserving valid ones', () => {
    const products = buildProductsFromRows([
      { Title: 'Super Mario Bros', Console: 'NES', Year: '1985', Price: '45', Stock: '3', Genre: 'Platformer' },
      { Title: '', Console: 'NES', Year: '1985', Price: '45', Stock: '3', Genre: 'Platformer' },
      { Title: 'Sonic', Console: 'Mega Drive', Year: '1991', Price: '25', Stock: '7', Genre: 'Platformer' }
    ]);

    expect(products).toEqual([
      {
        title: 'Super Mario Bros',
        platform: 'NES',
        year: 1985,
        price: 45,
        stock: 3,
        genre: 'Platformer'
      },
      {
        title: 'Sonic',
        platform: 'Genesis',
        year: 1991,
        price: 25,
        stock: 7,
        genre: 'Platformer'
      }
    ]);
  });
});