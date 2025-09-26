import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const HourlyForecast = ({ hourlyData }) => {
  if (!hourlyData || hourlyData.length === 0) return null;

  // 只显示未来24小时的数据
  const futureHours = hourlyData.slice(0, 24);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>24小时预报</Text>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {futureHours.map((hour, index) => (
          <HourItem key={index} hourData={hour} />
        ))}
      </ScrollView>
    </View>
  );
};

const HourItem = ({ hourData }) => {
  const { fxTime, temp, text, icon, pop, windDir, windScale } = hourData;
  
  // 格式化时间
  const time = new Date(fxTime);
  const hour = time.getHours();
  const timeStr = hour === 0 ? '00:00' : `${hour.toString().padStart(2, '0')}:00`;
  
  // 判断是否是当前时间
  const now = new Date();
  const isCurrentHour = time.getHours() === now.getHours() && 
                       time.getDate() === now.getDate();

  return (
    <View style={[styles.hourItem, isCurrentHour && styles.currentHour]}>
      <Text style={[styles.time, isCurrentHour && styles.currentTimeText]}>
        {timeStr}
      </Text>
      <Text style={styles.icon}>{getWeatherEmoji(icon)}</Text>
      <Text style={[styles.temp, isCurrentHour && styles.currentTimeText]}>
        {Math.round(temp)}°
      </Text>
      <Text style={styles.weather}>{text}</Text>
      <Text style={styles.pop}>降水{pop}%</Text>
      <Text style={styles.wind}>{windDir}{windScale}级</Text>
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
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    margin: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  scrollView: {
    flexDirection: 'row',
  },
  hourItem: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    minWidth: 80,
  },
  currentHour: {
    backgroundColor: '#2196F3',
  },
  time: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  currentTimeText: {
    color: '#fff',
  },
  icon: {
    fontSize: 24,
    marginBottom: 4,
  },
  temp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  weather: {
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    marginBottom: 2,
  },
  pop: {
    fontSize: 9,
    color: '#2196F3',
    marginBottom: 2,
  },
  wind: {
    fontSize: 9,
    color: '#999',
  },
});

export default HourlyForecast;
