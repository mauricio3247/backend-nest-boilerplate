import { Injectable } from '@nestjs/common';
import { UserDb, UserDbDocument } from './user.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { UserEntity } from '../user.entity';

@Injectable()
export class UserRepository {
  constructor(@InjectModel(UserDb.name) private userModel: Model<UserDb>) {}

  toDomain(user: UserDbDocument): Promise<UserEntity> {
    return Promise.resolve(
      new UserEntity(
        user._id.toString(),
        user.email,
        user.country,
        user.password,
        user.first_name,
        user.last_name,
        user.address,
        user.active,
        user.platform,
        user.pharmacy,
        user.cart,
        user.info,
        user.roles,
        user.social_google_id,
        user.social_facebook_id,
      ),
    );
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.userModel.findById(id).exec();
    if (!user) return null;
    return this.toDomain(user);
  }
}
