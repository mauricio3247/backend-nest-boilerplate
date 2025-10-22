import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes } from 'mongoose';

export type UserDbDocument = HydratedDocument<UserDb>;

@Schema({ timestamps: true })
export class UserDb {
  @Prop({ type: String })
  country: string;

  @Prop({ type: String })
  password: string;

  @Prop({ type: String })
  first_name: string;

  @Prop({ type: String })
  last_name: string;

  @Prop({ type: String, index: true })
  email: string;

  @Prop({ type: [SchemaTypes.Mixed] })
  address: any[];

  @Prop({ type: Boolean, default: false })
  active: boolean;

  @Prop({ type: String })
  platform: string;

  @Prop({ type: String })
  pharmacy: string;

  @Prop({ type: Array, default: [] })
  cart: any[];

  @Prop({
    type: {
      first_name: String,
      last_name: String,
      phone: String,
      sex: String,
      rut: String,
      age: String,
    },
  })
  info: {
    first_name: string;
    last_name: string;
    phone: string;
    sex: string;
    rut: string;
    age: string;
  };

  @Prop({ type: [String], default: ['user'] })
  roles: string[];

  @Prop({ type: String })
  social_google_id: string;

  @Prop({ type: String })
  social_facebook_id: string;
}

export const UserSchema = SchemaFactory.createForClass(UserDb);
