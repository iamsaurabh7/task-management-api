import { Module, Global } from '@nestjs/common';
import { AllExceptionsFilter } from './filters';
import { CustomValidationPipe } from './pipes';
import { LoggingInterceptor, TransformInterceptor } from './interceptors';

@Global()
@Module({
  providers: [
    AllExceptionsFilter,
    CustomValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
  ],
  exports: [
    AllExceptionsFilter,
    CustomValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
  ],
})
export class UtilsModule {}
