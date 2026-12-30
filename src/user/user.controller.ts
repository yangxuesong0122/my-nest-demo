import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Get()
  getUser(): string {
    return this.userService.getUser();
  }

  @Post('add')
  createUser(@Body() user: CreateUserDto) {
    return this.userService.createuser(user);
  }

  @Get('list')
  findAll() {
    return this.userService.findAll();
  }

  @Get('search')
  searchUsers(@Query() query: QueryUserDto) {
    return this.userService.searchUsers(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Delete(':id')
  deleteUser(@Param('id') id: string) {
    return this.userService.deleteUser(id);
  }

  @Put(':id')
  updateUser(@Param('id') id: string, @Body() user: UpdateUserDto) {
    return this.userService.updateUser(id, user);
  }

  // @Get('u/:id')
  // getUserById(@Param('id') id: number) {
  //   return this.userService.getUserById(id);
  // }

  // @Get('list1')
  // getUserList(@Query('page') page: number, @Query('size') size: number) {
  //   return this.userService.getUserList(page, size);
  // }
}
