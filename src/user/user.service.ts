import { Injectable } from '@nestjs/common';
import { User } from './user';
import { CreateUserDto } from './dto/create-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly prismaservice: PrismaService) {}
  getUser(): string {
    return '111234578';
  }

  async createuser(user: CreateUserDto) {
    const per = await this.prismaservice.user.create({
      data: {
        name: user.name,
        email: user.email,
        role: user.role ?? 'user',
        password: user.password,
      },
    });
    return {
      success: true,
      message: `User ${user.name} created successfully`,
      data: per,
    };
  }

  getUserList(page: number, size: number) {
    return [
      {
        id: 122,
        name: 'John Doe',
        age: 30,
        email: 'john.doe@example.com',
      },
      {
        id: 123,
        name: 'Jane Smith',
        age: 25,
        email: 'jane.smith@example.com',
      },
    ];
  }

  async findAll() {
    const users = await this.prismaservice.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    return {
      success: true,
      total: users.length,
      message: 'Users retrieved successfully',
      data: users,
    };
  }

  async findOne(id: string) {
    const user = await this.prismaservice.user.findUnique({
      where: {
        id: parseInt(id),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        posts: {
          select: {
            id: true,
            title: true,
            content: true,
            createdAt: true,
            updatedAt: true,
            published: true,
          },
        },
      },
    });
    if (!user) {
      return {
        success: false,
        message: `User with id ${id} not found`,
      };
    }
    return {
      success: true,
      message: 'User retrieved successfully',
      data: user,
    };
  }

  async deleteUser(id: string) {
    return await this.prismaservice.user
      .delete({
        where: {
          id: parseInt(id),
        },
      })
      .then(() => {
        return {
          success: true,
          message: `User with id ${id} deleted successfully`,
        };
      })
      .catch((error) => {
        return {
          success: false,
          message: `Failed to delete user with id ${id}: ${error.message}`,
        };
      });
  }

  async updateUser(id: string, user: UpdateUserDto) {
    return await this.prismaservice.user
      .update({
        where: {
          id: parseInt(id),
        },
        data: {
          name: user.name,
          email: user.email,
          role: user.role,
          password: user.password,
        },
      })
      .then((updatedUser) => {
        return {
          success: true,
          message: `User with id ${id} updated successfully`,
          data: updatedUser,
        };
      })
      .catch((error) => {
        return {
          success: false,
          message: `Failed to update user with id ${id}: ${error.message}`,
        };
      });
  }

  async searchUsers(query: QueryUserDto) {
    const { page = '1', size = '10', name, role } = query;
    const skip = (parseInt(page) - 1) * parseInt(size);
    const take = parseInt(size);

    const whereClause: any = {};
    if (name) {
      whereClause.name = { contains: name, mode: 'insensitive' }; // 模糊搜索，忽略大小写
    }
    if (role) {
      whereClause.role = { equals: role };
    }

    const [totalCount, users] = await this.prismaservice.$transaction([
      this.prismaservice.user.count({ where: whereClause }), // 获取总数
      this.prismaservice.user.findMany({
        where: whereClause,
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
    ]);
    console.log('Total Count:', totalCount, users);
    const totalPages = Math.ceil(totalCount / take);
    return {
      pagination: {
        total: totalCount,
        totalPages,
        currentPage: parseInt(page),
        pageSize: take,
      },
      success: true,
      message: 'Users retrieved successfully',
      data: users,
    };
  }

  // return this.prismaservice.user
  //   .findMany({
  //     where: {
  //       name: name ? { contains: name } : undefined,
  //       role: role ? { equals: role } : undefined,
  //     },
  //     skip,
  //     take,
  //     orderBy: {
  //       createdAt: 'desc',
  //     },
  //   })
  //   .then((users) => {
  //     return {
  //       success: true,
  //       total: users.length,
  //       message: 'Users retrieved successfully',
  //       data: users,
  //     };
  //   })
  //   .catch((error) => {
  //     return {
  //       success: false,
  //       message: `Failed to search users: ${error.message}`,
  //     };
  //   });
}
