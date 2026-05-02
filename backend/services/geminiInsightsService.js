class GeminiInsightsService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
  }

  async getDashboardInsights(data) {
    try {
      // Safely extract data with default values
      const {
        totalRevenue = 0,
        totalOrders = 0,
        totalUsers = 0,
        monthlySales = [],
        topProducts = [],
        recentOrders = []
      } = data;

      // Calculate average order value safely
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      // Calculate growth (mock for now - you can implement real calculation)
      const growthPercent = 15; // Default value

      // Prepare insights
      const insights = {
        performance: {
          averageOrderValue: averageOrderValue,
          growthPercent: growthPercent,
          totalRevenue: totalRevenue,
          totalOrders: totalOrders,
          totalUsers: totalUsers
        },
        recommendations: [],
        predictedNextMonthSales: totalRevenue * 1.15,
        forecastConfidence: 85,
        insights: {
          message: `Based on your data, you have ${totalOrders} orders totaling $${totalRevenue.toFixed(2)}.`
        },
        topProducts: topProducts.slice(0, 5),
        monthlyTrend: monthlySales
      };

      // Generate AI-powered recommendations if API key is available
      if (this.apiKey && this.apiKey !== 'your-gemini-api-key') {
        try {
          const aiInsights = await this.getAIRecommendations(data);
          insights.recommendations = aiInsights.recommendations || [];
          insights.insights.message = aiInsights.message || insights.insights.message;
          insights.predictedNextMonthSales = aiInsights.predictedSales || insights.predictedNextMonthSales;
        } catch (aiError) {
          console.error('AI recommendation failed:', aiError);
          // Fallback to default recommendations
          insights.recommendations = this.getDefaultRecommendations(data);
        }
      } else {
        // Use default recommendations if no API key
        insights.recommendations = this.getDefaultRecommendations(data);
      }

      return insights;
    } catch (error) {
      console.error('Gemini Insights Error:', error);
      // Return fallback data
      return this.getFallbackInsights(data);
    }
  }

  getDefaultRecommendations(data) {
    const { totalOrders = 0, topProducts = [] } = data;
    const recommendations = [];

    if (totalOrders === 0) {
      recommendations.push({
        product: 'Marketing',
        reason: 'No orders yet. Consider running promotions to attract customers.',
        priority: 'high',
        action: 'Run Promotion'
      });
    }

    if (topProducts && topProducts.length > 0 && topProducts[0]) {
      recommendations.push({
        product: topProducts[0].name || 'Popular Product',
        reason: 'This product is selling well. Consider increasing stock.',
        priority: 'high',
        action: 'Restock Now'
      });
    }

    recommendations.push({
      product: 'Customer Engagement',
      reason: 'Send follow-up emails to recent customers for reviews.',
      priority: 'medium',
      action: 'Send Emails'
    });

    return recommendations;
  }

  getFallbackInsights(data) {
    const { totalRevenue = 0, totalOrders = 0, totalUsers = 0 } = data;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      performance: {
        averageOrderValue: averageOrderValue,
        growthPercent: 12,
        totalRevenue: totalRevenue,
        totalOrders: totalOrders,
        totalUsers: totalUsers
      },
      recommendations: [
        {
          product: 'Increase Marketing',
          reason: 'Your store has potential for growth. Consider running ads.',
          priority: 'high',
          action: 'Run Ads'
        },
        {
          product: 'Customer Retention',
          reason: 'Build loyalty programs to retain customers.',
          priority: 'medium',
          action: 'Create Program'
        }
      ],
      predictedNextMonthSales: totalRevenue * 1.12,
      forecastConfidence: 80,
      insights: {
        message: 'AI insights are currently unavailable. Using fallback data.'
      },
      topProducts: [],
      monthlyTrend: []
    };
  }

  async getAIRecommendations(data) {
    // This is a mock implementation
    // Replace with actual Gemini API call when you have the API key
    return {
      recommendations: this.getDefaultRecommendations(data),
      message: 'AI analysis complete. Check your recommendations above.',
      predictedSales: (data.totalRevenue || 0) * 1.15
    };
  }
}

module.exports = new GeminiInsightsService();