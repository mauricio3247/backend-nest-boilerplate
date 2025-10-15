import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDbDocument = HydratedDocument<UserDb>;

@Schema()
export class UserDb {
  @Prop({type: String, required: true, unique: true})
  username: string;

  @Prop({type: String, required: true, unique: true})
  email: string;

}

export const UserSchema = SchemaFactory.createForClass(UserDb);