// 和风天气API服务
class WeatherService {
  constructor() {
    this.baseURL = 'https://qm7fbyvtyx.re.qweatherapi.com';
    this.apiKey = 'e4aec243347c4462b999c50579b9914b'; // 请替换为您的和风天气API密钥
    this.cache = new Map(); // 内存缓存
    this.cacheTimeout = 10 * 60 * 1000; // 10分钟缓存过期时间
  }

  // 获取城市位置信息
  async getCityLocation(cityName) {
    try {
      const url = `${this.baseURL}/geo/v2/city/lookup?location=${encodeURIComponent(cityName)}&key=${this.apiKey}`;
      console.log('请求城市位置API:', url);
      
      const response = await fetch(url);

      if (!response.ok) {
        console.error('API请求失败:', response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('城市位置API响应:', data);
      
      if (data.code !== '200') {
        console.error('API返回错误:', data.code, data.codeDesc);
        throw new Error(`API错误: ${data.codeDesc || '未知错误'}`);
      }
      
      if (!data.location || data.location.length === 0) {
        throw new Error('城市不存在，请检查城市名称');
      }

      return data.location[0];
    } catch (error) {
      console.error('获取城市位置失败:', error);
      if (error.message.includes('API错误')) {
        throw error;
      }
      throw new Error('城市不存在，请检查城市名称');
    }
  }

  // 获取实时天气数据
  async getCurrentWeather(cityName) {
    try {
      // 检查缓存
      const cacheKey = `current_${cityName.toLowerCase()}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // 先获取城市位置
      const location = await this.getCityLocation(cityName);
      console.log(location,'location');
      
      
      // 获取实事天气
      const response = await fetch(
        `${this.baseURL}/v7/weather/now?location=${location.id}&key=${this.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.code !== '200') {
        throw new Error(data.code || '获取天气数据失败');
      }

      // 组合数据
      const weatherData = {
        ...data.now,
        cityName: location.name,
        adm1: location.adm1,
        adm2: location.adm2
      };
      
      // 缓存数据
      this.setCachedData(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      console.error('获取实时天气失败:', error);
      throw new Error(this.getErrorMessage(error));
    }
  }

  // 获取逐小时天气预报
  async getHourlyWeather(cityName) {
    try {
      // 检查缓存
      const cacheKey = `hourly_${cityName.toLowerCase()}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // 先获取城市位置
      const location = await this.getCityLocation(cityName);
      
      // 获取24小时预报
      const response = await fetch(
        `${this.baseURL}/v7/weather/24h?location=${location.id}&key=${this.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.code !== '200') {
        throw new Error(data.code || '获取小时预报失败');
      }

      // 缓存数据
      this.setCachedData(cacheKey, data.hourly);
      
      return data.hourly;
    } catch (error) {
      console.error('获取小时预报失败:', error);
      throw new Error(this.getErrorMessage(error));
    }
  }

  // 根据经纬度获取城市信息
  async getCityByLocation(lat, lon) {
    try {
      const locationStr = `${parseFloat(lon).toFixed(2)},${parseFloat(lat).toFixed(2)}`;
      const url = `${this.baseURL}/geo/v2/city/lookup?location=${locationStr}&key=${this.apiKey}`;
      console.log('城市查询API请求:', url);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('城市查询API响应:', data);
      
      if (data.code !== '200') {
        throw new Error(`API错误: ${data.codeDesc || '未知错误'}`);
      }
      
      if (!data.location || data.location.length === 0) {
        throw new Error('无法获取城市信息');
      }

      return data.location[0];
    } catch (error) {
      console.error('获取城市信息失败:', error);
      throw error;
    }
  }

  // 根据经纬度获取天气数据
  async getWeatherByLocation(lat, lon) {
    try {
      // 格式化经纬度，限制小数点后两位
      const formattedLat = parseFloat(lat).toFixed(2);
      const formattedLon = parseFloat(lon).toFixed(2);
      const locationStr = `${formattedLon},${formattedLat}`;
      
      console.log('格式化后的位置参数:', locationStr);
      
      // 检查缓存
      const cacheKey = `location_${formattedLat}_${formattedLon}`;
      const cachedData = this.getCachedData(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // 并行获取城市信息和天气数据
      const [cityInfo, currentResponse, hourlyResponse] = await Promise.all([
        this.getCityByLocation(lat, lon),
        fetch(`${this.baseURL}/v7/weather/now?location=${locationStr}&key=${this.apiKey}`),
        fetch(`${this.baseURL}/v7/weather/24h?location=${locationStr}&key=${this.apiKey}`)
      ]);

      console.log('获取到的城市信息:', cityInfo);

      // 处理实时天气响应
      if (!currentResponse.ok) {
        throw new Error(`HTTP error! status: ${currentResponse.status}`);
      }

      const currentData = await currentResponse.json();
      console.log('实时天气API响应:', currentData);
      
      if (currentData.code !== '200') {
        throw new Error(`API错误: ${currentData.codeDesc || '未知错误'}`);
      }

      // 处理24小时预报响应
      if (!hourlyResponse.ok) {
        throw new Error(`HTTP error! status: ${hourlyResponse.status}`);
      }

      const hourlyData = await hourlyResponse.json();
      console.log('24小时预报API响应:', hourlyData);
      
      if (hourlyData.code !== '200') {
        throw new Error(`API错误: ${hourlyData.codeDesc || '未知错误'}`);
      }

      // 组合数据，添加城市信息
      const weatherData = {
        current: {
          ...currentData.now,
          cityName: cityInfo.name,
          adm1: cityInfo.adm1,
          adm2: cityInfo.adm2
        },
        hourly: hourlyData.hourly
      };
      
      // 缓存数据
      this.setCachedData(cacheKey, weatherData);
      
      return weatherData;
    } catch (error) {
      console.error('根据位置获取天气失败:', error);
      throw new Error(this.getErrorMessage(error));
    }
  }

  // 获取完整天气数据（实时+小时预报）
  async getWeatherData(cityName) {
    try {
      const [currentWeather, hourlyWeather] = await Promise.all([
        this.getCurrentWeather(cityName),
        this.getHourlyWeather(cityName)
      ]);

      return {
        current: currentWeather,
        hourly: hourlyWeather
      };
    } catch (error) {
      console.error('获取天气数据失败:', error);
      throw new Error(this.getErrorMessage(error));
    }
  }

  // 获取缓存的天气数据
  getCachedData(cityName) {
    const cached = this.cache.get(cityName);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  // 设置缓存数据
  setCachedData(cityName, data) {
    this.cache.set(cityName, {
      data,
      timestamp: Date.now()
    });
  }

  // 获取错误信息
  getErrorMessage(error) {
    if (error.message.includes('城市不存在')) {
      return '城市不存在，请检查城市名称';
    } else if (error.message.includes('401')) {
      return 'API密钥无效，请联系开发者';
    } else if (error.message.includes('429')) {
      return '请求过于频繁，请稍后再试';
    } else if (error.message.includes('Network')) {
      return '网络连接失败，请检查网络设置';
    } else if (error.message.includes('403')) {
      return 'API访问被拒绝，请检查API密钥';
    } else if (error.message.includes('500')) {
      return '服务器内部错误，请稍后再试';
    } else {
      return '获取天气信息失败，请稍后再试';
    }
  }

  // 清除缓存
  clearCache() {
    this.cache.clear();
  }
}

export default new WeatherService();
