import { Module } from "@nestjs/common";
import { UserService } from "./use-cases/user.service";
import { UserRepository } from "./infra/user.repository";
import { UserDb, UserSchema } from "./infra/user.schema";
import { MongooseModule } from "@nestjs/mongoose";
import { UserController } from "./infra/user.controller";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: UserDb.name, schema: UserSchema, collection:'users' }]),
  ],
  controllers: [UserController],
  providers: [UserRepository, UserService],
  exports: [UserService],
})
export class UserModule {}