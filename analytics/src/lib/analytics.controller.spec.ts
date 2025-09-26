import { Test } from '@nestjs/testing';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsController', () => {
  let controller: AnalyticsController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [AnalyticsService],
      controllers: [AnalyticsController],
    }).compile();

    controller = module.get(AnalyticsController);
  });

  it('should be defined', () => {
    expect(controller).toBeTruthy();
  });
});
