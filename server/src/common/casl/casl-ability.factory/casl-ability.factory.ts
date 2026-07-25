import {
  AbilityBuilder,
  createMongoAbility,
  ExtractSubjectType,
  InferSubjects,
  MongoAbility,
} from '@casl/ability';
import { Injectable } from '@nestjs/common';

import { Product } from 'products/entities/product.entity';
import { Action } from 'common/enums/action.enum';
import { User } from 'users/entities/user.entity';

type Subjects = InferSubjects<typeof Product | typeof User> | 'all';

export type AppAbility = MongoAbility<[Action, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: User) {
    const { can, build } = new AbilityBuilder(createMongoAbility);

    if (user.isAdmin) {
      can(Action.MANAGE, 'all'); // read-write access to everything

      //   if (user.roles.includes(Role.Editor)) {
      //     can(Action.Create, 'all');
      //     can(Action.Read, 'all');
      //     can(Action.Update, 'all');
      //   }
    } else {
      can(Action.READ, 'all'); // read-only access to everything
    }

    // can(Action.Update, Product, { authorId: user.id });
    // cannot(Action.Delete, Product, { isPublished: true });

    return build({
      // Read https://casl.js.org/v6/en/guide/subject-type-detection#use-classes-as-subject-types for details
      detectSubjectType: (item) =>
        item.constructor as ExtractSubjectType<Subjects>,
    });
  }
}
