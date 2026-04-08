import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

// 内存存储用户和角色
interface Role {
  id: string;
  role_key: string;
  role_name: string;
  created_at: Date;
  updated_at: Date;
}

interface User {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  status: string;
  created_at: Date;
  updated_at: Date;
  roles: Role[];
}

@Injectable()
export class AuthService {
  private users: User[] = [];
  private roles: Role[] = [];

  constructor(private jwtService: JwtService) {
    // 初始化默认角色
    this.roles = [
      {
        id: '1',
        role_key: 'admin',
        role_name: 'Admin',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '2',
        role_key: 'user',
        role_name: 'User',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    // 初始化默认用户
    const hashedPassword = bcrypt.hashSync('password123', 10);
    this.users = [
      {
        id: '1',
        email: 'admin@example.com',
        password_hash: hashedPassword,
        display_name: 'Admin User',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
        roles: [this.roles[0]],
      },
      {
        id: '2',
        email: 'user@example.com',
        password_hash: hashedPassword,
        display_name: 'Test User',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
        roles: [this.roles[1]],
      },
    ];
  }

  async validateUser(email: string, password: string): Promise<User> {
    const user = this.users.find(
      (u) => u.email === email && u.status === 'active',
    );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    const payload = {
      sub: user.id,
      email: user.email,
      roles: user.roles.map((role) => role.role_key),
    };

    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '1h' }),
      refresh_token: this.jwtService.sign(payload, { expiresIn: '7d' }),
      user: {
        id: user.id,
        email: user.email,
        display_name: user.display_name,
        roles: user.roles.map((role) => role.role_key),
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      const user = this.users.find(
        (u) => u.id === payload.sub && u.status === 'active',
      );

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const newPayload = {
        sub: user.id,
        email: user.email,
        roles: user.roles.map((role) => role.role_key),
      };

      return {
        access_token: this.jwtService.sign(newPayload, { expiresIn: '1h' }),
        refresh_token: this.jwtService.sign(newPayload, { expiresIn: '7d' }),
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getMe(userId: string) {
    const user = this.users.find(
      (u) => u.id === userId && u.status === 'active',
    );

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      roles: user.roles.map((role) => role.role_key),
      created_at: user.created_at,
    };
  }

  async register(email: string, password: string, displayName: string) {
    const existingUser = this.users.find((u) => u.email === email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser: User = {
      id: (this.users.length + 1).toString(),
      email,
      password_hash: hashedPassword,
      display_name: displayName,
      status: 'active',
      created_at: new Date(),
      updated_at: new Date(),
      roles: [this.roles[1]], // 默认角色为user
    };

    this.users.push(newUser);

    return {
      id: newUser.id,
      email: newUser.email,
      display_name: newUser.display_name,
      created_at: newUser.created_at,
    };
  }
}
