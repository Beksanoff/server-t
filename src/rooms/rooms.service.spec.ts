import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/sequelize';
import { Card } from '../cards/card.model';
import { History } from '../history/history.model';
import { Room } from './room.model';
import { RoomsService } from './rooms.service';

describe('RoomsService', () => {
  let module: TestingModule;
  let service: RoomsService;
  const roomRepository = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    roomRepository.findAll.mockResolvedValue([{ number: 101 }, { number: 102 }]);

    module = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: getModelToken(Room), useValue: roomRepository },
        { provide: getModelToken(History), useValue: {} },
        { provide: getModelToken(Card), useValue: {} },
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
  });

  afterEach(async () => {
    await module.close();
    jest.clearAllMocks();
  });

  it('returns the total number of rooms', async () => {
    await expect(service.getInfo()).resolves.toEqual({ total: 2 });
    expect(roomRepository.findAll).toHaveBeenCalledTimes(1);
  });
});
