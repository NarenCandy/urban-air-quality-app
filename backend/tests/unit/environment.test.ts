import {
  getNodeEnvironment,
  getServerPort,
} from '../../src/config/environment';

describe('runtime environment configuration', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalPort = process.env.PORT;

  afterEach(() => {
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }

    if (originalPort === undefined) {
      delete process.env.PORT;
    } else {
      process.env.PORT = originalPort;
    }
  });

  it('uses the supported runtime environment values and defaults unknown values', () => {
    process.env.NODE_ENV = 'production';
    expect(getNodeEnvironment()).toBe('production');
    process.env.NODE_ENV = 'test';
    expect(getNodeEnvironment()).toBe('test');
    process.env.NODE_ENV = 'staging';
    expect(getNodeEnvironment()).toBe('development');
  });

  it('uses the configured port or the application default', () => {
    process.env.PORT = '4000';
    expect(getServerPort()).toBe(4000);
    delete process.env.PORT;
    expect(getServerPort()).toBe(3000);
  });
});
