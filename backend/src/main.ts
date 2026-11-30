import "reflect-metadata";
import "dotenv/config";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { AppModule } from "./app.module";
async function bootstrap(){
 const app=await NestFactory.create(AppModule);
 app.setGlobalPrefix("api"); app.use(helmet());
 app.enableCors({origin:(process.env.CORS_ORIGIN??"http://localhost:3000").split(","),credentials:true});
 app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
 const swagger=new DocumentBuilder().setTitle("ZenVoice API").setDescription("Workspace, records, workflow and dashboard API").setVersion("1.0.0").addBearerAuth().build();
 SwaggerModule.setup("api/docs",app,SwaggerModule.createDocument(app,swagger));
 await app.listen(Number(process.env.PORT)||4000,"0.0.0.0");
}
bootstrap();
