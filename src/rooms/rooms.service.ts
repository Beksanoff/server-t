import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { RoomCreateDto, RoomСomparison } from './dto/create-room.dto';
import { Room } from './room.model';
import { History } from '../history/history.model';
import { Card } from '../cards/card.model';

@Injectable()
export class RoomsService {
  constructor(
    @InjectModel(Room) private roomRepository: typeof Room,
    @InjectModel(History) private historyRepository: typeof History,
    @InjectModel(Card) private cardRepository: typeof Card,
  ) {}

  async createRoom(dto: RoomCreateDto) {
    const keys = dto?.keyWithAccess;
    if (
      !Array.isArray(keys) ||
      keys.length === 0 ||
      keys.some((key) => typeof key !== 'string' || key.trim().length === 0)
    ) {
      throw new HttpException('Ключ доступа не указан', HttpStatus.BAD_REQUEST);
    }

    const uniqueKeys = [...new Set(keys.map((key) => key.trim()))];

    await Promise.all(
      uniqueKeys.map((key) =>
        this.cardRepository.findOrCreate({
          where: { key },
          defaults: { key },
        }),
      ),
    );

    return this.roomRepository.create({
      keyWithAccess: uniqueKeys,
      authorizedСards: [],
    });
  } // This method is only for filling the table by the developer

  async getInfo() {
    const result = await this.roomRepository.findAll();

    return {
      total: result.length,
    };
  }

  async getAllRoom(number: number) {
    if (!Number.isInteger(Number(number))) {
      throw new HttpException('Номер комнаты указан неверно', HttpStatus.BAD_REQUEST);
    }
    return this.roomRepository.findOne({ where: { number: Number(number) } });
  }

  async updateStatus(number: number, cardKey: string) {
    const room = await this.roomRepository.findByPk(number);
    if (!room) {
      throw new HttpException(
        'Данная комната не существует',
        HttpStatus.BAD_REQUEST,
      );
    }

    const authorizedCards = room.authorizedСards || [];
    if (!authorizedCards.includes(cardKey)) {
      room.authorizedСards = [...authorizedCards, cardKey];
      await room.save();
    }

    return room;
  }

  async roomСomparison(dto: RoomСomparison) {
    const roomNumber = dto.roomNumber ?? dto.RoomNumber;
    const roomCard = dto.roomCard ?? dto.RoomCard;

    if (!Number.isInteger(Number(roomNumber))) {
      throw new HttpException('Номер комнаты указан неверно', HttpStatus.BAD_REQUEST);
    }
    if (typeof roomCard !== 'string' || roomCard.trim().length === 0) {
      throw new HttpException('Ключ карточки не указан', HttpStatus.BAD_REQUEST);
    }

    const normalizedCard = roomCard.trim();
    const room = await this.roomRepository.findOne({
      where: { number: Number(roomNumber) },
    });

    if (!room) {
      throw new HttpException(
        'Данная комната не существует',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!room.keyWithAccess.includes(normalizedCard)) {
      throw new HttpException(
        'Данная карточка не от этой комнаты',
        HttpStatus.BAD_REQUEST,
      );
    }

    const card = await this.cardRepository.findOne({
      where: { key: normalizedCard },
    });
    if (!card) {
      throw new HttpException(
        'Данная карточка не существует',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!(room.authorizedСards || []).includes(normalizedCard)) {
      await this.updateStatus(room.number, normalizedCard);
    }

    await this.historyRepository.create({
      dateOfAuthorization: new Date().toISOString(),
      roomNumber: room.number,
      authorizationKey: normalizedCard,
    });

    return this.historyRepository.findAll({
      where: {
        roomNumber: room.number,
      },
    });
  }
}
