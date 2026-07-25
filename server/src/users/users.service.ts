import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import bcrypt from 'bcryptjs';

import { CaslAbilityFactory } from 'common/casl/casl-ability.factory/casl-ability.factory';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { Action } from 'common/enums/action.enum';
import { USER_REPOSITORY } from 'common/const';
import { User } from './entities/user.entity';
import { Role } from 'common/enums/role.enum';

@Injectable()
export class UsersService {
  constructor(
    @Inject(USER_REPOSITORY)
    private usersRepository: Repository<User>,

    private caslAbilityFactory: CaslAbilityFactory,
  ) {}

  async findAll(user: User) {
    if (!user) {
      throw new UnauthorizedException();
    }

    const ability = this.caslAbilityFactory.createForUser(user);
    ability.can(Action.READ, user);

    const query = this.usersRepository.createQueryBuilder('user');
    const myRoles = user.roles;

    if (myRoles.includes(Role.ADMIN)) {
      // Admin: Thấy hết trừ các Admin khác (hoặc chính mình)
      query.where('NOT (:adminRole = ANY(user.roles))', {
        adminRole: Role.ADMIN,
      });
    } else if (myRoles.includes(Role.MANAGER)) {
      // Editor: Chỉ thấy những người là USER thuần túy
      // Không được chứa admin, không được chứa editor
      query
        .where(':userRole = ANY(user.roles)', {
          userRole: Role.EDITOR && Role.USER,
        })
        .andWhere(
          'NOT (user.roles && ARRAY[:...forbidden]::user_roles_enum[])',
          {
            forbidden: [Role.ADMIN, Role.MANAGER],
          },
        );
    } else if (myRoles.includes(Role.EDITOR)) {
      // Editor: Chỉ thấy những người là USER thuần túy
      // Không được chứa admin, không được chứa editor
      query
        .where(':userRole = ANY(user.roles)', { userRole: Role.USER })
        .andWhere(
          'NOT (user.roles && ARRAY[:...forbidden]::user_roles_enum[])',
          {
            forbidden: [Role.ADMIN, Role.EDITOR],
          },
        );
    } else {
      // User thường: Chỉ thấy các user khác
      query
        .where(':userRole = ANY(user.roles)', { userRole: Role.USER })
        .andWhere(
          'NOT (user.roles && ARRAY[:...forbidden]::user_roles_enum[])',
          {
            forbidden: [Role.ADMIN, Role.EDITOR, Role.MANAGER],
          },
        );
    }

    return query.getMany();
  }

  // Create
  async create(createUserDto: CreateUserDto) {
    const salt = bcrypt.genSaltSync(10);

    const hashPassword = bcrypt.hashSync(createUserDto.password, salt);

    const exsitUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (exsitUser) {
      return {
        success: false,
        message: 'Tài khoản đã tồn tại',
      };
    }

    const newUser = this.usersRepository.create({
      email: createUserDto.email,
      password: hashPassword,
    });

    const save = await this.usersRepository.save(newUser);

    return {
      result: save.email,
      success: true,
      message: 'Tạo tài khoản thành công',
    };
  }

  async findOneByEmail(email: string) {
    const exsitUser = await this.usersRepository.findOne({
      where: { email },
    });

    return exsitUser;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const salt = bcrypt.genSaltSync(10);
    const exsitUser = await this.usersRepository.findOneBy({ id: id });

    if (!exsitUser) {
      throw new UnauthorizedException();
    }

    const hashPassword = bcrypt.hashSync(updateUserDto.password!, salt);

    exsitUser.username = updateUserDto.email!;
    exsitUser.password = hashPassword;

    await this.usersRepository.save(exsitUser);

    return {
      success: true,
      message: 'Cập nhật thành công',
    };
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
