import { IsEmail, IsNotEmpty, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty({ message: 'Không được bỏ trống' })
  @IsEmail({}, { message: 'Không đúng định dạng email' })
  email!: string;

  @IsNotEmpty({ message: 'Không được bỏ trống' })
  @MinLength(6, { message: 'Tối thiếu 6 kí tự' })
  @MaxLength(13, { message: 'Tối đa 13 kí tự' })
  password!: string;
}
