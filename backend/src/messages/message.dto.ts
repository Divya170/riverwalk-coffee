import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Validation messages are the exact copy from the prototype so the UI
 * renders identical inline errors whether they come from the client-side
 * pre-check or from the server.
 */
export class CreateMessageDto {
  @IsString({ message: 'Please tell us your name.' })
  @MaxLength(120, { message: 'That name is longer than we can store.' })
  name: string;

  @IsString({ message: 'Please add an email so we can reply.' })
  @MaxLength(200, { message: 'That email address is too long.' })
  email: string;

  @IsString({ message: 'A little more detail helps us reply well.' })
  @MaxLength(5000, { message: 'Please keep the message under 5000 characters.' })
  message: string;

  @IsOptional() @IsString()
  sourcePage?: string;
}

export class UpdateMessageStatusDto {
  @IsIn(['new', 'read', 'replied', 'archived'])
  status: string;
}

export class QueryMessagesDto {
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() search?: string;
}
