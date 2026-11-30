import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import * as bcrypt from "bcryptjs";
@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) throw new ConflictException("An account with this email already exists.");
    const org = await this.prisma.organization.create({ data: { name: dto.organizationName } });
    const user = await this.prisma.user.create({ data: { orgId: org.id, name: dto.name, email: dto.email.toLowerCase(), passwordHash: await bcrypt.hash(dto.password, 12), role: "owner" } });
    return this.issue(user, org.name);
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() }, include: { organization: true } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException("Email or password is incorrect.");
    return this.issue(user, user.organization.name);
  }
  private async issue(user: {id:string;orgId:string;email:string;name:string;role:string}, organizationName: string) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, orgId: user.orgId, email: user.email, role: user.role });
    return { accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role, organizationName } };
  }
}
