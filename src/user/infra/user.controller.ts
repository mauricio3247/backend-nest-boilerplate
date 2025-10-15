import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { UserService } from "../use-cases/user.service";


@Controller('users')
export class UserController {

  constructor(private userService: UserService) {}


  @Post()
  async createUser(
    @Body('username') username: string,
    @Body('email') email: string,
  ) {
    // Call the userService to create a user
    const user = await this.userService.createUser(username, email);
    return user;
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    return this.userService.getUserById(id);
  }
}