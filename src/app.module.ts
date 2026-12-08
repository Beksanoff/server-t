import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { Room } from './rooms/room.model';
import { RoomsModule } from './rooms/rooms.module';
import { HistoryModule } from './history/history.module';
import { History } from './history/history.model';
import { CardsModule } from './cards/cards.module';
import { Card } from './cards/card.model';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get<string>('POSTGRES_HOST'),
        port: Number(config.get<string>('POSTGRES_PORT') || 5432),
        username: config.get<string>('POSTGRES_USERNAME'),
        password: config.get<string>('POSTGRES_PASSWORD'),
        database: config.get<string>('POSTGRES_DB'),
        models: [Room, History, Card],
        autoLoadModels: true,
        synchronize: config.get<string>('DB_SYNC') === 'true',
        logging: config.get<string>('DB_LOGGING') === 'true',
      }),
    }),
    RoomsModule,
    HistoryModule,
    CardsModule,
  ],
})
export class AppModule {}
