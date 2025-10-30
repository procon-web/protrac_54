import AsyncStorage from '@react-native-async-storage/async-storage';

const OPENWEATHERMAP_API_KEY = process.env.EXPO_PUBLIC_OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export type WeatherData = {
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  cloudCoverage: number;
  visibility: number;
  description: string;
  mainCondition: string;
  icon: string;
  timestamp: string;
  sunrise?: string;
  sunset?: string;
};

export type WeatherDelay = {
  id: string;
  date: string;
  projectId: string;
  buildingId?: string;
  reason: 'rain' | 'storm' | 'wind' | 'temperature' | 'other';
  description: string;
  delayHours: number;
  weatherData: WeatherData;
  affectedActivities: string[];
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

export type ConcreteTemperatureLog = {
  id: string;
  date: string;
  projectId: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  roomId?: string;
  roomName?: string;
  pourType: string;
  startTime: string;
  endTime?: string;
  temperatures: {
    time: string;
    ambientTemp: number;
    concreteTemp: number;
    weatherData: WeatherData;
  }[];
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};

type LocationCoords = {
  latitude: number;
  longitude: number;
};

export class WeatherService {
  private cachedWeather: Map<string, { data: WeatherData; timestamp: number }> = new Map();
  private cacheTimeout = 10 * 60 * 1000;

  async getCurrentWeather(location: LocationCoords): Promise<WeatherData | null> {
    if (!OPENWEATHERMAP_API_KEY) {
      console.warn('OpenWeatherMap API key not configured');
      return null;
    }

    const cacheKey = `${location.latitude},${location.longitude}`;
    const cached = this.cachedWeather.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      console.log('Using cached weather data');
      return cached.data;
    }

    try {
      const url = `${BASE_URL}/weather?lat=${location.latitude}&lon=${location.longitude}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      
      const weatherData: WeatherData = {
        temperature: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        windSpeed: data.wind.speed,
        windDirection: data.wind.deg,
        cloudCoverage: data.clouds.all,
        visibility: data.visibility,
        description: data.weather[0].description,
        mainCondition: data.weather[0].main,
        icon: data.weather[0].icon,
        timestamp: new Date().toISOString(),
        sunrise: data.sys.sunrise ? new Date(data.sys.sunrise * 1000).toISOString() : undefined,
        sunset: data.sys.sunset ? new Date(data.sys.sunset * 1000).toISOString() : undefined,
      };

      this.cachedWeather.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now(),
      });

      await this.saveWeatherToHistory(location, weatherData);

      return weatherData;
    } catch (error) {
      console.error('Error fetching weather:', error);
      return null;
    }
  }

  async getHistoricalWeather(location: LocationCoords, date: Date): Promise<WeatherData | null> {
    if (!OPENWEATHERMAP_API_KEY) {
      console.warn('OpenWeatherMap API key not configured');
      return null;
    }

    try {
      const timestamp = Math.floor(date.getTime() / 1000);
      const url = `${BASE_URL}/onecall/timemachine?lat=${location.latitude}&lon=${location.longitude}&dt=${timestamp}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      const current = data.data[0];
      
      const weatherData: WeatherData = {
        temperature: Math.round(current.temp),
        feelsLike: Math.round(current.feels_like),
        humidity: current.humidity,
        pressure: current.pressure,
        windSpeed: current.wind_speed,
        windDirection: current.wind_deg,
        cloudCoverage: current.clouds,
        visibility: current.visibility || 10000,
        description: current.weather[0].description,
        mainCondition: current.weather[0].main,
        icon: current.weather[0].icon,
        timestamp: new Date(current.dt * 1000).toISOString(),
      };

      return weatherData;
    } catch (error) {
      console.error('Error fetching historical weather:', error);
      
      const storedWeather = await this.getStoredHistoricalWeather(location, date);
      if (storedWeather) {
        return storedWeather;
      }
      
      return null;
    }
  }

  async getForecast(location: LocationCoords, days: number = 5): Promise<WeatherData[]> {
    if (!OPENWEATHERMAP_API_KEY) {
      console.warn('OpenWeatherMap API key not configured');
      return [];
    }

    try {
      const url = `${BASE_URL}/forecast?lat=${location.latitude}&lon=${location.longitude}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Weather API error: ${response.status}`);
      }

      const data = await response.json();
      
      return data.list.slice(0, days * 8).map((item: any) => ({
        temperature: Math.round(item.main.temp),
        feelsLike: Math.round(item.main.feels_like),
        humidity: item.main.humidity,
        pressure: item.main.pressure,
        windSpeed: item.wind.speed,
        windDirection: item.wind.deg,
        cloudCoverage: item.clouds.all,
        visibility: item.visibility,
        description: item.weather[0].description,
        mainCondition: item.weather[0].main,
        icon: item.weather[0].icon,
        timestamp: new Date(item.dt * 1000).toISOString(),
      }));
    } catch (error) {
      console.error('Error fetching forecast:', error);
      return [];
    }
  }

  formatWeatherString(weather: WeatherData): string {
    return `${weather.description}, ${weather.temperature}°C (feels like ${weather.feelsLike}°C), Humidity: ${weather.humidity}%, Wind: ${weather.windSpeed} m/s`;
  }

  formatWeatherSummary(weather: WeatherData): string {
    return `${weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}, ${weather.temperature}°C`;
  }

  async saveWeatherToHistory(location: LocationCoords, weather: WeatherData): Promise<void> {
    try {
      const key = `weather_history_${new Date(weather.timestamp).toISOString().split('T')[0]}`;
      const stored = await AsyncStorage.getItem(key);
      const history = stored ? JSON.parse(stored) : {};
      
      const locationKey = `${location.latitude.toFixed(4)},${location.longitude.toFixed(4)}`;
      history[locationKey] = weather;
      
      await AsyncStorage.setItem(key, JSON.stringify(history));
      console.log('Weather data saved to history');
    } catch (error) {
      console.error('Error saving weather to history:', error);
    }
  }

  async getStoredHistoricalWeather(location: LocationCoords, date: Date): Promise<WeatherData | null> {
    try {
      const key = `weather_history_${date.toISOString().split('T')[0]}`;
      const stored = await AsyncStorage.getItem(key);
      
      if (!stored) return null;
      
      const history = JSON.parse(stored);
      const locationKey = `${location.latitude.toFixed(4)},${location.longitude.toFixed(4)}`;
      
      return history[locationKey] || null;
    } catch (error) {
      console.error('Error getting stored historical weather:', error);
      return null;
    }
  }

  async saveWeatherDelay(delay: WeatherDelay): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('weather_delays');
      const delays: WeatherDelay[] = stored ? JSON.parse(stored) : [];
      delays.push(delay);
      await AsyncStorage.setItem('weather_delays', JSON.stringify(delays));
      console.log('Weather delay saved');
    } catch (error) {
      console.error('Error saving weather delay:', error);
      throw error;
    }
  }

  async getWeatherDelays(projectId: string, startDate?: string, endDate?: string): Promise<WeatherDelay[]> {
    try {
      const stored = await AsyncStorage.getItem('weather_delays');
      if (!stored) return [];
      
      let delays: WeatherDelay[] = JSON.parse(stored);
      
      delays = delays.filter(d => d.projectId === projectId);
      
      if (startDate) {
        delays = delays.filter(d => d.date >= startDate);
      }
      
      if (endDate) {
        delays = delays.filter(d => d.date <= endDate);
      }
      
      return delays.sort((a, b) => b.date.localeCompare(a.date));
    } catch (error) {
      console.error('Error getting weather delays:', error);
      return [];
    }
  }

  async saveConcreteTemperatureLog(log: ConcreteTemperatureLog): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('concrete_temperature_logs');
      const logs: ConcreteTemperatureLog[] = stored ? JSON.parse(stored) : [];
      logs.push(log);
      await AsyncStorage.setItem('concrete_temperature_logs', JSON.stringify(logs));
      console.log('Concrete temperature log saved');
    } catch (error) {
      console.error('Error saving concrete temperature log:', error);
      throw error;
    }
  }

  async getConcreteTemperatureLogs(projectId: string, startDate?: string, endDate?: string): Promise<ConcreteTemperatureLog[]> {
    try {
      const stored = await AsyncStorage.getItem('concrete_temperature_logs');
      if (!stored) return [];
      
      let logs: ConcreteTemperatureLog[] = JSON.parse(stored);
      
      logs = logs.filter(l => l.projectId === projectId);
      
      if (startDate) {
        logs = logs.filter(l => l.date >= startDate);
      }
      
      if (endDate) {
        logs = logs.filter(l => l.date <= endDate);
      }
      
      return logs.sort((a, b) => b.date.localeCompare(a.date));
    } catch (error) {
      console.error('Error getting concrete temperature logs:', error);
      return [];
    }
  }

  shouldRecommendDelayForWeather(weather: WeatherData): { shouldDelay: boolean; reason?: string } {
    if (weather.mainCondition === 'Thunderstorm') {
      return { shouldDelay: true, reason: 'Thunderstorm - unsafe working conditions' };
    }
    
    if (weather.mainCondition === 'Rain' && weather.windSpeed > 10) {
      return { shouldDelay: true, reason: 'Heavy rain with strong winds' };
    }
    
    if (weather.windSpeed > 15) {
      return { shouldDelay: true, reason: 'High winds - unsafe for crane operations' };
    }
    
    if (weather.temperature > 38) {
      return { shouldDelay: true, reason: 'Extreme heat - worker safety concern' };
    }
    
    if (weather.visibility < 1000) {
      return { shouldDelay: true, reason: 'Low visibility' };
    }
    
    return { shouldDelay: false };
  }

  async getProjectLocation(projectId: string): Promise<LocationCoords | null> {
    try {
      const stored = await AsyncStorage.getItem('project_locations');
      if (!stored) return null;
      
      const locations: Record<string, LocationCoords> = JSON.parse(stored);
      return locations[projectId] || null;
    } catch (error) {
      console.error('Error getting project location:', error);
      return null;
    }
  }

  async setProjectLocation(projectId: string, location: LocationCoords): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('project_locations');
      const locations: Record<string, LocationCoords> = stored ? JSON.parse(stored) : {};
      
      locations[projectId] = location;
      
      await AsyncStorage.setItem('project_locations', JSON.stringify(locations));
      console.log('Project location saved');
    } catch (error) {
      console.error('Error setting project location:', error);
      throw error;
    }
  }
}

export const weatherService = new WeatherService();
