import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const WeatherCard = ({ weatherData }) => {
  if (!weatherData) return null;

  const { current } = weatherData;
  if (!current) return null;

  const { cityName, temp, text, icon, windDir, windScale, humidity, vis } = current;
  const temperature = Math.round(temp);
  const weatherDescription = text;

  return (
    <View style={styles.card}>
      <Text style={styles.cityName}>{cityName}</Text>
      <Text style={styles.temperature}>{temperature}°C</Text>
      <Text style={styles.description}>{weatherDescription}</Text>
      <Text style={styles.icon}>{getWeatherEmoji(icon)}</Text>
      
      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>风向</Text>
          <Text style={styles.detailValue}>{windDir}</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>风力</Text>
          <Text style={styles.detailValue}>{windScale}级</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>湿度</Text>
          <Text style={styles.detailValue}>{humidity}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>能见度</Text>
          <Text style={styles.detailValue}>{vis}km</Text>
        </View>
      </View>
    </View>
  );
};

// 根据和风天气图标代码返回对应的表情符号
const getWeatherEmoji = (iconCode) => {
  const iconMap = {
    '100': '☀️', // 晴
    '101': '⛅', // 多云
    '102': '⛅', // 少云
    '103': '☁️', // 晴间多云
    '104': '☁️', // 阴
    '150': '🌙', // 晴（夜）
    '151': '☁️', // 多云（夜）
    '152': '☁️', // 少云（夜）
    '153': '☁️', // 晴间多云（夜）
    '300': '🌧️', // 阵雨
    '301': '🌧️', // 强阵雨
    '302': '⛈️', // 雷阵雨
    '303': '⛈️', // 强雷阵雨
    '304': '⛈️', // 雷阵雨伴有冰雹
    '305': '🌧️', // 小雨
    '306': '🌧️', // 中雨
    '307': '🌧️', // 大雨
    '308': '🌧️', // 极大雨
    '309': '🌧️', // 毛毛雨/细雨
    '310': '🌧️', // 暴雨
    '311': '🌧️', // 大暴雨
    '312': '🌧️', // 特大暴雨
    '313': '🌧️', // 冻雨
    '314': '🌧️', // 小到中雨
    '315': '🌧️', // 中到大雨
    '316': '🌧️', // 大到暴雨
    '317': '🌧️', // 暴雨到大暴雨
    '318': '🌧️', // 大暴雨到特大暴雨
    '350': '🌧️', // 阵雨（夜）
    '351': '🌧️', // 强阵雨（夜）
    '399': '🌧️', // 雨
    '400': '❄️', // 小雪
    '401': '❄️', // 中雪
    '402': '❄️', // 大雪
    '403': '❄️', // 暴雪
    '404': '🌨️', // 雨夹雪
    '405': '🌨️', // 雨雪天气
    '406': '🌨️', // 阵雨夹雪
    '407': '🌨️', // 阵雪
    '408': '❄️', // 小到中雪
    '409': '❄️', // 中到大雪
    '410': '❄️', // 大到暴雪
    '456': '🌨️', // 雨夹雪（夜）
    '457': '🌨️', // 雨雪天气（夜）
    '499': '❄️', // 雪
    '500': '🌫️', // 薄雾
    '501': '🌫️', // 雾
    '502': '🌫️', // 浓雾
    '503': '🌫️', // 强浓雾
    '504': '🌫️', // 大雾
    '507': '🌫️', // 沙尘暴
    '508': '🌫️', // 强沙尘暴
    '509': '🌫️', // 浮尘
    '510': '🌫️', // 扬沙
    '511': '🌫️', // 强沙尘暴
    '512': '🌫️', // 浓雾（夜）
    '513': '🌫️', // 强浓雾（夜）
    '514': '🌫️', // 大雾（夜）
    '515': '🌫️', // 大雾（夜）
    '900': '🌡️', // 热
    '901': '❄️', // 冷
    '999': '🌤️', // 未知
  };
  return iconMap[iconCode] || '🌤️';
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  cityName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 10,
  },
  description: {
    fontSize: 18,
    color: '#666',
    marginBottom: 15,
    textTransform: 'capitalize',
  },
  icon: {
    fontSize: 60,
    marginBottom: 20,
  },
  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 10,
  },
  detailItem: {
    alignItems: 'center',
    marginVertical: 8,
    minWidth: '22%',
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default WeatherCard;
