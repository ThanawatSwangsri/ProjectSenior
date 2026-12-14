import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AnalysisService } from './analysis.service';
import type { CareerMatchResponse } from './interfaces/career-match.interface';

@Controller('analysis')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.STUDENT, Role.ADMIN)
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @Get('career-match')
  getCareerMatch(@CurrentUser() user: AuthenticatedUser): Promise<CareerMatchResponse> {
    return this.analysisService.analyzeCareerMatch(user.userId);
  }
}
