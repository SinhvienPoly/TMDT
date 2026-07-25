import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Đảm bảo @Exclude() (vd: password) luôn được ẩn khi trả response
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const config = new DocumentBuilder()
    .setTitle('Inventory Management API')
    .setDescription(
      'API quản lý tồn kho: sản phẩm, danh mục, nhập/xuất kho, người dùng',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 8080);
  console.log(`🚀 Server chạy tại: http://localhost:${process.env.PORT}/api`);
  console.log(
    `📘 Swagger docs tại: http://localhost:${process.env.PORT}/api/docs`,
  );
}
void bootstrap();
