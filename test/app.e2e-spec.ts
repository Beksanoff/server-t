import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { RoomsController } from '../src/rooms/rooms.controller';
import { RoomsService } from '../src/rooms/rooms.service';

describe('RoomsController (e2e)', () => {
  let app: INestApplication;
  const roomsService = {
    getInfo: jest.fn().mockResolvedValue({ total: 2 }),
  };

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      controllers: [RoomsController],
      providers: [{ provide: RoomsService, useValue: roomsService }],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('GET /rooms/total returns the room count', async () => {
    await request(app.getHttpServer())
      .get('/rooms/total')
      .expect(200)
      .expect({ total: 2 });

    expect(roomsService.getInfo).toHaveBeenCalledTimes(1);
  });
});
