import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization as string | undefined;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Sign in to continue.");
    try { request.user = await this.jwt.verifyAsync(header.slice(7)); return true; }
    catch { throw new UnauthorizedException("Your session is invalid or expired. Please sign in again."); }
  }
}
