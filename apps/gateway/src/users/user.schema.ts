import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, index: true })
  clerkUserId: string;

  @Prop({ required: true, unique: true, index: true })
  email: string;

  @Prop({ required: false })
  phone_number: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['user', 'admin'], default: 'user' })
  role: string;

  @Prop({ required: true })
  lastSeenAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index(
  { phone_number: 1 },
  {
    unique: true,
    partialFilterExpression: { phone_number: { $type: 'string' } },
  },
);
