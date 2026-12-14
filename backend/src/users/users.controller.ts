import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import type { SafeUser } from '../auth/auth.service';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { BulkUpdateUserSkillsDto } from './dto/update-user-skills.dto';
import { UsersService } from './users.service';
import type { UserSkillView } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STUDENT, Role.ADMIN)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  getProfile(@CurrentUser() user: AuthenticatedUser): Promise<SafeUser> {
    return this.usersService.getProfile(user.userId);
  }

  @Patch('profile')
  updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateProfileDto,
  ): Promise<SafeUser> {
    return this.usersService.updateProfile(user.userId, dto);
  }

  @Get('skills')
  getUserSkills(@CurrentUser() user: AuthenticatedUser): Promise<UserSkillView[]> {
    return this.usersService.getUserSkills(user.userId);
  }

  @Put('skills')
  bulkUpdateUserSkills(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: BulkUpdateUserSkillsDto,
  ): Promise<UserSkillView[]> {
    return this.usersService.bulkUpdateUserSkills(user.userId, dto);
  }
}
