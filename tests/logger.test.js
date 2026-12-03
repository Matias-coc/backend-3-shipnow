import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { expect } from 'chai';
import request from 'supertest';
import winston from 'winston';
import app from '../src/app.js';
import { buildTransports } from '../src/config/logger.js';
import { expectSuccess } from './helpers/assertions.js';

describe('Logger API', () => {
  it('GET /loggerTest debería generar los logs y responder 200', async () => {
    const response = await request(app).get('/loggerTest');

    expectSuccess(response, 200);
    expect(response.body.message).to.equal('Logs generados correctamente');
  });
});

describe('Transportes del logger', () => {
  let logDir;
  const created = [];

  const build = (nodeEnv) => {
    const transports = buildTransports({ nodeEnv, logDir });
    created.push(...transports);
    return transports;
  };

  const isConsole = (transport) => transport instanceof winston.transports.Console;
  const files = (transports) =>
    transports
      .filter((transport) => transport instanceof winston.transports.File)
      .map((transport) => transport.filename)
      .sort();

  before(() => {
    logDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shipnow-logs-'));
  });

  after(() => {
    created.forEach((transport) => transport.close?.());
    try {
      fs.rmSync(logDir, { recursive: true, force: true });
    } catch {
      return;
    }
  });

  it('en development debería usar consola, error.log y combined.log', () => {
    const transports = build('development');

    expect(transports.some(isConsole)).to.equal(true);
    expect(files(transports)).to.deep.equal(['combined.log', 'error.log']);
  });

  it('en production no debería usar consola y sí error.log y combined.log', () => {
    const transports = build('production');

    expect(transports.some(isConsole)).to.equal(false);
    expect(files(transports)).to.deep.equal(['combined.log', 'error.log']);
  });

  it('error.log debería registrar solo errores y combined.log todos los niveles', () => {
    const transports = build('production');
    const byName = Object.fromEntries(transports.map((transport) => [transport.filename, transport]));

    expect(byName['error.log'].level).to.equal('error');
    expect(byName['combined.log'].level).to.equal(undefined);
  });

  it('en test no debería abrir ningún transporte', () => {
    expect(build('test')).to.have.length(0);
  });
});
