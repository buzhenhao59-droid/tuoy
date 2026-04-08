import { Controller, Get, Query, Param } from '@nestjs/common';
import { InfluencerService } from './influencer.service';

@Controller('influencers')
export class InfluencerController {
  constructor(private influencerService: InfluencerService) {}

  @Get('search')
  async searchInfluencers(
    @Query('keyword') keyword?: string,
    @Query('countries') countries?: string,
    @Query('languages') languages?: string,
    @Query('platforms') platforms?: string,
    @Query('categories') categories?: string,
    @Query('minFollowers') minFollowers?: number,
    @Query('maxFollowers') maxFollowers?: number,
    @Query('minEngagementRate') minEngagementRate?: number,
    @Query('maxEngagementRate') maxEngagementRate?: number,
    @Query('minQuote') minQuote?: number,
    @Query('maxQuote') maxQuote?: number,
    @Query('minGrowthRate') minGrowthRate?: number,
    @Query('maxGrowthRate') maxGrowthRate?: number,
    @Query('tags') tags?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // Parse array parameters
    const parsedCountries = countries ? countries.split(',') : undefined;
    const parsedLanguages = languages ? languages.split(',') : undefined;
    const parsedPlatforms = platforms ? platforms.split(',') : undefined;
    const parsedCategories = categories ? categories.split(',') : undefined;
    const parsedTags = tags ? tags.split(',') : undefined;

    return this.influencerService.searchInfluencers({
      keyword,
      countries: parsedCountries,
      languages: parsedLanguages,
      platforms: parsedPlatforms,
      categories: parsedCategories,
      minFollowers: minFollowers ? Number(minFollowers) : undefined,
      maxFollowers: maxFollowers ? Number(maxFollowers) : undefined,
      minEngagementRate: minEngagementRate
        ? Number(minEngagementRate)
        : undefined,
      maxEngagementRate: maxEngagementRate
        ? Number(maxEngagementRate)
        : undefined,
      minQuote: minQuote ? Number(minQuote) : undefined,
      maxQuote: maxQuote ? Number(maxQuote) : undefined,
      minGrowthRate: minGrowthRate ? Number(minGrowthRate) : undefined,
      maxGrowthRate: maxGrowthRate ? Number(maxGrowthRate) : undefined,
      tags: parsedTags,
      sortBy: sortBy || 'employment_value_score_30d',
      sortOrder: sortOrder || 'desc',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get('shop/search')
  async searchShopInfluencers(
    @Query('keyword') keyword?: string,
    @Query('minFollowers') minFollowers?: number,
    @Query('maxFollowers') maxFollowers?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.influencerService.searchShopInfluencers({
      keyword,
      minFollowers: minFollowers ? Number(minFollowers) : undefined,
      maxFollowers: maxFollowers ? Number(maxFollowers) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Get(':id')
  async getInfluencerById(@Param('id') id: string) {
    return this.influencerService.getInfluencerById(id);
  }

  @Get(':id/metrics')
  async getInfluencerMetrics(
    @Param('id') id: string,
    @Query('days') days?: number,
  ) {
    return this.influencerService.getInfluencerMetrics(
      id,
      days ? Number(days) : 30,
    );
  }
}
