import { Test } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(prismaService).toBeDefined();
  });

  it('should connect to database on module init', async () => {
    const connectSpy = jest.spyOn(prismaService, '$connect');
    await prismaService.onModuleInit();
    expect(connectSpy).toHaveBeenCalled();
  });

  it('should register shutdown hooks', () => {
    const mockApp = { close: jest.fn() } as any;
    const onSpy = jest.spyOn(process, 'on');

    prismaService.enableShutdownHooks(mockApp);

    expect(onSpy).toHaveBeenCalledWith('beforeExit', expect.any(Function));
  });
});
