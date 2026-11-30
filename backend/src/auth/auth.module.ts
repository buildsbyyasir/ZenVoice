import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
@Module({ imports: [JwtModule.register({ global: true, secret: process.env.JWT_SECRET ?? "development-only-replace-this-secret", signOptions: { expiresIn: "1d" } })], controllers: [AuthController], providers: [AuthService], exports: [JwtModule] })
export class AuthModule {}
