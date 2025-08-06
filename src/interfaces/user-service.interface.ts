import { User } from '../entities/user.entity';
import { CreateUserDto, UpdateUserDto } from '../user/dto/user.dto';

export interface IUserService {
  createUser(createUserDto: CreateUserDto): Promise<User>;
  findAllUsers(): Promise<User[]>;
  findUserById(id: string): Promise<User>;
  updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User>;
  deleteUser(id: string): Promise<void>;
}
