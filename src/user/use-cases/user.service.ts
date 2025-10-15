import { Injectable } from "@nestjs/common";
import { UserRepository } from "../infra/user.repository";

@Injectable()
export class UserService {

  constructor (
    private userRepository: UserRepository
  ) {}

  async createUser (username: string, email: string) {
    return this.userRepository.create(username, email);
  }

  async getUserById (id: string) {
    return this.userRepository.findById(id);
  }
}