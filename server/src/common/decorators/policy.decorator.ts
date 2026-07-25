import { AppAbility } from 'common/casl/casl-ability.factory/casl-ability.factory';
import { Action } from 'common/enums/action.enum';
import { User } from 'users/entities/user.entity';

interface IPolicyHandler {
  handle(ability: AppAbility): boolean;
}

type PolicyHandlerCallback = (ability: AppAbility) => boolean;

export class ReadArticlePolicyHandler implements IPolicyHandler {
  handle(ability: AppAbility) {
    return ability.can(Action.READ, User);
  }
}

export type PolicyHandler = IPolicyHandler | PolicyHandlerCallback;
