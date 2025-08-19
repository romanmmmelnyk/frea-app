import { NestFactory } from '@nestjs/core';
import { Logger as NestLogger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { CommandFactory } from 'nest-commander';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { join } from 'path';

async function bootstrap() {
  console.log('🚀 Starting FREA Property Analysis API...');
  
  try {
    console.log('📦 Creating NestJS application...');
    const isProduction = process.env.NODE_ENV !== 'production';
    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
      bufferLogs: true,
    });
    console.log('✅ NestJS application created successfully');

    if (isProduction) {
      console.log('🔒 Enabling trust proxy...');
      app.enable('trust proxy');
    }

    console.log('🔧 Setting up global pipes...');
    app.useGlobalPipes(new ValidationPipe());
    console.log('✅ Global pipes configured');

    console.log('🍪 Setting up cookie parser...');
    app.use(cookieParser());
    console.log('✅ Cookie parser configured');

    console.log('🌐 Setting up CORS...');
    const allowedOrigins = [
      'http://localhost:3004',
      'http://127.0.0.1:3004',
      'http://localhost:3000',
      'http://127.0.0.1:3000'
    ];
    
    // Add production origins if needed
    if (process.env.ALLOWED_ORIGINS) {
      allowedOrigins.push(...process.env.ALLOWED_ORIGINS.split(','));
    }
    
    app.enableCors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    });
    console.log(`✅ CORS configured for origins: ${allowedOrigins.join(', ')}`);

    console.log('📁 Setting up static file serving...');
    app.useStaticAssets(join(__dirname, '..', 'uploads'), {
      prefix: '/uploads/',
    });
    console.log('✅ Static file serving configured for /uploads/');

    console.log('📚 Setting up Swagger documentation...');
    const config = new DocumentBuilder()
      .setTitle('FREA Property Analysis API')
      .setDescription('API for property estimation and comparison analysis')
      .setVersion('1.0')
      .addTag('estimate', 'Property estimation and comparison endpoints')
      .addTag('auth', 'Authentication endpoints')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
    console.log('✅ Swagger documentation configured');

    const port = process.env.PORT || 3000;
    console.log(`🌐 Starting HTTP server on port ${port}...`);
    await app.listen(port);
    console.log(`✅ HTTP server started successfully on port ${port}`);
    
    const url = app.getUrl();
    console.log(`🎯 Application URL: ${url}`);
    return url;
  } catch (error) {
    console.error('❌ Error during bootstrap:', error);
    throw error;
  }
}

(async (): Promise<void> => {
  try {
    console.log('🔄 Bootstrap process started...');
    const url = await bootstrap();
    NestLogger.log(url, 'Bootstrap');
    console.log('🎉 Application started successfully!');
    console.log(`📖 Swagger documentation available at: ${url}/api/docs`);
  } catch (error) {
    console.error('💥 Bootstrap failed:', error);
    NestLogger.error(error, 'Bootstrap');
    process.exit(1);
  }
})();
