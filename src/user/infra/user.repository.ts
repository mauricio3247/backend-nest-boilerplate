import { Injectable } from "@nestjs/common";
import { UserDb, UserDbDocument } from "./user.schema";
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";
import { UserEntity } from "../user.entity";



@Injectable()
export class UserRepository {
  
  constructor (
    @InjectModel(UserDb.name) private userModel: Model<UserDb>,
  ) {}


  toDomain (user: UserDbDocument): Promise<UserEntity> {
    return Promise.resolve(new UserEntity(
      user._id.toString(),
      user.username,
      user.email,
    ));
  }

  async create (username: string, email: string): Promise<UserEntity> {
    const newUser = new this.userModel({ username, email });
    const savedUser = await newUser.save();
    return this.toDomain(savedUser);
  }

  async findById (id: string): Promise<UserEntity | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) return null;
    return this.toDomain(user);
  }
}