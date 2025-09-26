import React, { useState, useEffect } from 'react';
import { StyleSheet, View, SafeAreaView, Text, ScrollView, Alert, Platform, TouchableOpacity } from 'react-native';
import * as Location from 'expo-location';
import WeatherService from './src/api';
import SearchBar from './src/components/SearchBar';
import WeatherCard from './src/components/WeatherCard';
import HourlyForecast from './src/components/HourlyForecast';
import ErrorMessage from './src/components/ErrorMessage';

export default function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [isAutoLocation, setIsAutoLocation] = useState(false);

  // 请求位置权限
  const requestLocationPermission = async () => {
    try {
      console.log('检查现有权限...');
      const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
      console.log('现有权限状态:', existingStatus);
      
      if (existingStatus === 'granted') {
        return true;
      }
      
      console.log('请求位置权限...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log('权限请求结果:', status);
      
      if (status !== 'granted') {
        throw new Error(`位置权限被拒绝: ${status}`);
      }
      return true;
    } catch (error) {
      console.error('权限请求失败:', error);
      return false;
    }
  };

  // 获取当前位置
  const getCurrentLocation = async () => {
    try {
      console.log('开始获取位置...');
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced, // 降低精度要求，提高成功率
        timeout: 20000, // 增加超时时间
        maximumAge: 60000, // 增加缓存时间
      });
      
      console.log('位置获取成功:', location);
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('获取位置失败:', error);
      console.error('错误代码:', error.code);
      console.error('错误消息:', error.message);
      
      // 提供更友好的错误信息
      if (error.code === 'E_LOCATION_SERVICES_DISABLED') {
        throw new Error('位置服务已关闭，请在设置中开启位置服务');
      } else if (error.code === 'E_LOCATION_TIMEOUT') {
        throw new Error('定位超时，请检查网络连接或稍后重试');
      } else if (error.code === 'E_LOCATION_UNAVAILABLE') {
        throw new Error('无法获取位置信息，请检查设备设置');
      } else {
        throw new Error(`定位失败: ${error.message}`);
      }
    }
  };

  // 自动定位获取天气
  const getWeatherByLocation = async () => {
    try {
      console.log('开始自动定位...');
      setLoading(true);
      setError(null);
      setIsAutoLocation(true);

      console.log('请求位置权限...');
      const hasPermission = await requestLocationPermission();
      console.log('权限状态:', hasPermission);
      
      if (!hasPermission) {
        throw new Error('位置权限被拒绝，无法获取当前位置天气');
      }

      console.log('获取当前位置...');
      const location = await getCurrentLocation();
      console.log('当前位置:', location);

      console.log('根据位置获取天气数据...');
      const data = await WeatherService.getWeatherByLocation(
        location.latitude,
        location.longitude
      );
      
      console.log('天气数据获取成功:', data);
      setWeatherData(data);
    } catch (err) {
      console.error('自动定位失败:', err);
      console.error('错误详情:', err.message, err.code);
      setError(`自动定位失败: ${err.message}`);
    } finally {
      setLoading(false);
      setIsAutoLocation(false);
    }
  };

  // 组件挂载时自动定位
  useEffect(() => {
    getWeatherByLocation();
  }, []);

  const handleSearch = async (cityName) => {
    setLoading(true);
    setError(null);
    setIsAutoLocation(false); // 取消自动定位状态
    
    try {
      const data = await WeatherService.getWeatherData(cityName);
      setWeatherData(data);
    } catch (err) {
      setError(err.message);
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    // 如果之前是自动定位失败，重新尝试定位
    if (isAutoLocation) {
      getWeatherByLocation();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>天气查询</Text>
        <Text style={styles.subtitle}>
          {isAutoLocation ? '正在定位中...' : '实时天气信息'}
        </Text>
      </View>
      
      <SearchBar onSearch={handleSearch} loading={loading} />
      
      <ScrollView style={styles.content}>
        {error && <ErrorMessage message={error} onRetry={handleRetry} />}
        {weatherData && (
          <>
            <WeatherCard weatherData={weatherData} />
            <HourlyForecast hourlyData={weatherData.hourly} />
          </>
        )}
        
        {!weatherData && !error && !loading && !isAutoLocation && (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>请输入城市名称查询天气</Text>
          </View>
        )}
        
        {isAutoLocation && (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>📍 正在获取您的位置...</Text>
          </View>
        )}
        
        {error && error.includes('自动定位失败') && (
          <View style={styles.retryContainer}>
            <Text style={styles.retryText}>自动定位失败，您可以：</Text>
            <TouchableOpacity 
              style={styles.retryButton} 
              onPress={getWeatherByLocation}
            >
              <Text style={styles.retryButtonText}>🔄 重新定位</Text>
            </TouchableOpacity>
            <Text style={styles.orText}>或</Text>
            <Text style={styles.searchHint}>在下方输入城市名称搜索</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#e3f2fd',
  },
  content: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  placeholderText: {
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
  },
  retryContainer: {
    backgroundColor: '#fff3cd',
    borderRadius: 15,
    padding: 20,
    margin: 20,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  retryText: {
    fontSize: 16,
    color: '#856404',
    marginBottom: 15,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#ffc107',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 10,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 5,
  },
  searchHint: {
    fontSize: 14,
    color: '#856404',
    fontStyle: 'italic',
  },
});
