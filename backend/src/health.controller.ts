import { Controller, Get } from "@nestjs/common";
@Controller("health") export class HealthController { @Get() get(){return {status:"ok",service:process.env.npm_package_name??"saas-api",timestamp:new Date().toISOString()};} }
