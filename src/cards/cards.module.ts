import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Room } from '../rooms/room.model';
import { History } from '../history/history.model';
import { CardsService } from './cards.service';
import { Card } from './card.model';

@Module({
  providers: [CardsService],
  controllers: [],
  imports: [SequelizeModule.forFeature([Room, History, Card])],
})
export class CardsModule {}
