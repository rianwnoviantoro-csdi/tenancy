import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { BaseTenantService } from '../common/base-tenant.service';
import { IUserService } from '../interfaces/user-service.interface';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UserService
  extends BaseTenantService<User>
  implements IUserService
{
  protected entityClass = User;

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const user = this.createEntity(createUserDto);
    return this.saveEntity(user);
  }

  async findAllUsers(): Promise<User[]> {
    return this.findAllEntities();
  }

  async findUserById(id: string): Promise<User> {
    return this.findEntityById(id);
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findUserById(id);
    Object.assign(user, updateUserDto);
    return this.saveEntity(user);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.findUserById(id);
    await this.removeEntity(user);
  }
}
