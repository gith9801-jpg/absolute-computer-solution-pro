const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI with your API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Use Gemini 3.1 Flash Lite for cost-effective AI operations
const MODEL_NAME = 'gemini-3.1-flash-lite-preview';

class GeminiAIService {
  
  // 1. Analyze sales performance and generate insights
  static async analyzeSalesPerformance(salesData) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Analyze the following e-commerce sales data and provide:
        1. Key insights about sales trends
        2. Identify top performing products
        3. Suggest improvement areas
        4. Predict next month sales based on trends
        
        Sales Data:
        - Total Orders: ${salesData.totalOrders}
        - Total Revenue: $${salesData.totalRevenue}
        - Growth Rate: ${salesData.growthPercent}%
        - Average Order Value: $${salesData.averageOrderValue}
        - Top Products: ${JSON.stringify(salesData.topProducts)}
        
        Provide a concise analysis with actionable recommendations.
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 2. Generate product recommendations based on customer behavior
  static async getProductRecommendations(products, orders, customers) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Based on the following data, suggest:
        1. Products that should be promoted together (bundles)
        2. Products that need discounts due to low sales
        3. Products that are trending and should be restocked
        4. Personalized recommendations for VIP customers
        
        Products: ${JSON.stringify(products.slice(0, 20))}
        Orders: ${JSON.stringify(orders.slice(0, 20))}
        Customers: ${customers.length} total customers
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 3. Analyze customer sentiment from testimonials
  static async analyzeCustomerSentiment(testimonials) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Analyze the following customer reviews and provide:
        1. Overall sentiment score (1-10)
        2. Common positive themes
        3. Common negative themes
        4. Actionable improvements
        
        Reviews: ${JSON.stringify(testimonials.map(t => ({ rating: t.rating, comment: t.comment })))}
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 4. Generate automated chat responses for customer support
  static async generateAutoResponse(customerMessage, context) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        You are an AI customer support assistant for Absolute Computer Solution.
        Generate a helpful, professional response to this customer inquiry.
        
        Customer Message: "${customerMessage}"
        Context: ${context}
        
        Response should be friendly, helpful, and solve the customer's issue.
        Keep response concise and actionable.
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return "Thank you for your message. Our support team will get back to you shortly.";
    }
  }
  
  // 5. Predict inventory needs and reorder suggestions
  static async predictInventoryNeeds(products, salesHistory) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Based on sales history, predict:
        1. Which products will run out of stock in the next 30 days
        2. Recommended reorder quantities
        3. Seasonal demand predictions
        
        Products: ${JSON.stringify(products.map(p => ({ name: p.name, stock: p.stock, salesCount: p.salesCount })))}
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 6. Generate marketing campaign ideas
  static async generateMarketingIdeas(products, salesData) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Generate 5 creative marketing campaign ideas for an e-commerce computer store.
        Based on:
        - Top selling products: ${JSON.stringify(salesData.topProducts)}
        - Slow moving items: ${JSON.stringify(salesData.lowPerforming)}
        - Upcoming seasons/holidays
        
        Include campaign name, target audience, offer type, and expected ROI.
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 7. Classify task complexity and route appropriately
  static async classifyTaskComplexity(userQuery) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Classify this user query into SIMPLE or COMPLEX.
        
        Query: "${userQuery}"
        
        SIMPLE tasks: Basic info, FAQs, navigation help
        COMPLEX tasks: Multi-step operations, troubleshooting, data analysis
        
        Return JSON: {"complexity": "SIMPLE" or "COMPLEX", "reason": "brief explanation"}
      `;
      
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return { complexity: 'SIMPLE', reason: 'Default classification' };
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return { complexity: 'SIMPLE', reason: 'Error in classification' };
    }
  }
  
  // 8. Generate executive summary report
  static async generateExecutiveReport(stats, orders, products, customers) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Generate an executive summary report for the e-commerce store with:
        
        1. Performance Overview
        - Total Revenue: $${stats.totalRevenue}
        - Total Orders: ${stats.totalOrders}
        - Customer Growth: ${customers.length} customers
        
        2. Key Achievements
        3. Areas Needing Improvement
        4. Risk Factors
        5. Strategic Recommendations for next quarter
        
        Be concise and actionable.
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 9. Smart order processing suggestion
  static async processOrderWithAI(orderDetails) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        Analyze this order and provide:
        1. Fraud risk assessment (Low/Medium/High)
        2. Shipping optimization suggestions
        3. Potential upselling opportunities
        
        Order: ${JSON.stringify(orderDetails)}
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 10. Smart dashboard insights (combines all)
  static async getSmartDashboardInsights(data) {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      
      const prompt = `
        You are an AI business analyst for Absolute Computer Solution.
        
        Analyze this dashboard data and provide:
        
        1. TOP 3 CRITICAL ISSUES to address immediately
        2. TOP 3 OPPORTUNITIES to maximize growth
        3. PREDICTED NEXT MONTH SALES (with confidence %)
        4. 3 ACTIONABLE RECOMMENDATIONS
        
        Dashboard Data:
        - Sales: ${JSON.stringify(data.salesData)}
        - Inventory: ${JSON.stringify(data.inventoryData)}
        - Customers: ${data.customerCount} active customers
        - Top Products: ${JSON.stringify(data.topProducts)}
        
        Format as JSON: 
        {
          "criticalIssues": ["issue1", "issue2", "issue3"],
          "opportunities": ["opportunity1", "opportunity2", "opportunity3"],
          "predictedSales": number,
          "confidence": number,
          "recommendations": ["rec1", "rec2", "rec3"]
        }
      `;
      
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      // Extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return {
        criticalIssues: ["No critical issues detected"],
        opportunities: ["Add more products", "Improve marketing", "Enhance customer service"],
        predictedSales: data.salesData.totalRevenue * 1.15,
        confidence: 75,
        recommendations: ["Monitor inventory", "Run promotions", "Engage customers"]
      };
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return null;
    }
  }
  
  // 11. Quick test to verify API key works
  static async testConnection() {
    try {
      const model = genAI.getGenerativeModel({ model: MODEL_NAME });
      const result = await model.generateContent("Say 'API connection successful!'");
      return result.response.text();
    } catch (error) {
      console.error('Gemini Connection Error:', error);
      return null;
    }
  }
}

module.exports = GeminiAIService;